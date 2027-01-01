import dns from 'node:dns';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import type { Express, NextFunction, Request, Response } from 'express';
import {
  SUPERADMIN_EMAIL,
  extractBearerToken,
  securityCheckRateLimit,
  verifyFirebaseIdToken,
} from '../auth';
import { pruneTtlCache, resolveClientIp } from '../httpSecurity';

// -------------------------------------------------------------
// Proteção Anti-Wayback Machine (Extensão AntiWaybackMachineExtension)
// -------------------------------------------------------------
interface ServerWaybackPolicy {
  enabled: boolean;
  enforceServerBlocking: boolean;
  blockOtherArchivers: boolean;
  injectNoArchiveMeta: boolean;
  updatedAt: string;
}

const serverWaybackPolicy: ServerWaybackPolicy = {
  enabled: true,
  enforceServerBlocking: true,
  blockOtherArchivers: true,
  injectNoArchiveMeta: true,
  updatedAt: new Date().toISOString(),
};

const INTERNET_ARCHIVE_IPV4_CIDRS = ['207.241.224.0/20'];
const WAYBACK_UA_REGEX =
  /\b(ia_archiver|ia_archiver-web\.archive\.org|archive\.org_bot|archive\.org|archive-it|heritrix|wayback|savepagenow|spn-crawler|wayback_machine)\b/i;
const OTHER_ARCHIVER_UA_REGEX =
  /\b(archive\.today|archive\.is|archive\.ph|archive\.md|archive\.vn|archive\.fo|archive\.li|megalodon\.jp|perma\.cc|webcitation)\b/i;
const WAYBACK_REF_HOSTS = [
  'web.archive.org',
  'archive.org',
  'archive-it.org',
  'pragma.archivelab.org',
];
const OTHER_ARCHIVER_REF_HOSTS = [
  'archive.today',
  'archive.is',
  'archive.ph',
  'archive.md',
  'archive.vn',
  'archive.fo',
  'archive.li',
];

function matchesHostList(rawUrl: string, hostList: string[]): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    return hostList.some((h) => host === h || host.endsWith('.' + h));
  } catch {
    return false;
  }
}

let lastWaybackPolicyFirestoreSync = 0;

async function refreshWaybackPolicyFromFirestore(): Promise<void> {
  const now = Date.now();
  if (now - lastWaybackPolicyFirestoreSync < 60_000) return;
  lastWaybackPolicyFirestoreSync = now;
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return;
    const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    const { initializeApp, getApps } = await import('firebase/app');
    const { getFirestore, doc, getDoc } = await import('firebase/firestore');
    const appName = 'wiki-wayback-policy-reader';
    const fbApp = getApps().find((a) => a.name === appName) || initializeApp(cfg, appName);
    const db = cfg.firestoreDatabaseId
      ? getFirestore(fbApp, cfg.firestoreDatabaseId)
      : getFirestore(fbApp);
    const snap = await getDoc(doc(db, 'wiki_extension_registry', 'global_states'));
    if (snap.exists()) {
      const data = snap.data() as any;
      const extEnabled = data?.states?.AntiWaybackMachineExtension;
      const extSettings = data?.settings?.AntiWaybackMachineExtension;
      if (typeof extEnabled === 'boolean') {
        serverWaybackPolicy.enabled = extEnabled && extSettings?.enabled !== false;
      }
      if (extSettings && typeof extSettings === 'object') {
        if (typeof extSettings.enforceServerBlocking === 'boolean') {
          serverWaybackPolicy.enforceServerBlocking =
            serverWaybackPolicy.enabled && extSettings.enforceServerBlocking;
        }
        if (typeof extSettings.blockOtherArchivers === 'boolean') {
          serverWaybackPolicy.blockOtherArchivers =
            serverWaybackPolicy.enabled && extSettings.blockOtherArchivers;
        }
        if (typeof extSettings.injectNoArchiveMeta === 'boolean') {
          serverWaybackPolicy.injectNoArchiveMeta =
            serverWaybackPolicy.enabled && extSettings.injectNoArchiveMeta;
        }
      }
      serverWaybackPolicy.updatedAt = new Date().toISOString();
    }
  } catch {
    // Mantém política padrão segura em caso de falha na leitura remota
  }
}

// -------------------------------------------------------------
// Helpers de verificação CIDR IPv4/IPv6 (WMF / VPN / Wayback)
// -------------------------------------------------------------
const WMF_IPV4_CIDRS = [
  '185.15.56.0/22',
  '91.198.174.0/24',
  '195.200.68.0/24',
  '193.46.90.0/24',
  '198.35.26.0/23',
  '208.80.152.0/22',
  '103.102.166.0/24',
  '185.71.138.0/24',
];

const WMF_IPV6_CIDRS = ['2a02:ec80::/29', '2620:0:860::/46', '2001:df2:e500::/48'];

const SERVER_VPN_ASNS = [
  'AS9009',
  'AS60068',
  'AS202425',
  'AS136787',
  'AS42303',
  'AS39351',
  'AS62371',
  'AS209854',
  'AS35908',
  'AS61317',
  'AS205461',
  'AS200052',
  'AS394711',
  'AS208323',
  'AS206092',
  'AS11878',
  'AS20473',
  'AS14061',
  'AS63949',
  'AS16276',
  'AS35540',
  'AS24940',
  'AS16265',
  'AS28753',
  'AS59711',
  'AS46562',
  'AS208294',
  'AS13335',
  'AS15169',
  'AS16509',
  'AS8075',
  'AS31898',
];

const SERVER_VPN_CIDRS = [
  '185.156.172.0/22',
  '185.220.100.0/22',
  '185.220.101.0/24',
  '185.220.102.0/24',
  '176.10.99.0/24',
  '193.138.218.0/24',
  '194.242.110.0/24',
  '185.213.154.0/24',
  '185.159.157.0/24',
  '185.159.158.0/24',
  '149.102.242.0/24',
  '185.107.56.0/24',
  '195.181.160.0/22',
  '185.156.174.0/23',
];

const PRIORITY_WMF_ADMINS = [
  'Chronus',
  'LittleSunshine',
  'Johannnes89',
  'Teles',
  'Conde Edmond Dantés',
];

const ALL_WMF_ADMINS = [
  ...PRIORITY_WMF_ADMINS,
  'Conde Edmond Dantes',
  'Érico',
  'Erico',
  'Alberto leoncio',
  'Albertoleoncio',
  'Athena in Wonderland',
  'Beria Lima',
  'Beria',
  'RadiX',
  'Fabiano',
  'Gogan',
  'GoEThe',
  'Leonprimer',
  'Stuckkey',
  'DarwIn',
  'He7d3r',
  'HV',
  'Vitor Mazuco',
  'Chicocvenancio',
  'Mwalcoff',
  'JMagalhães',
  'JMagalhaes',
  'João Xavier',
  'Joao Xavier',
  'HCa',
  'GFontenelle',
  'Escaravelho',
  'Luizdl',
  'EVitor',
  'DARIO SEVERI',
  'Alchimista',
  'Rei-artur',
  'TXiKi',
  'Geno-V',
  'Nemo bis',
  'Taketa',
  'Trijnstel',
  'DerHexer',
  'Vituzzu',
  'Callanecc',
  'Stryn',
  'Billinghurst',
  'Mardetanha',
  'Hasley',
  'MF-Warburg',
  'Superzerocool',
  'DanCharly',
  'Jimbo Wales',
  'Jimmy Wales',
  'Drmies',
  'Fram',
  'Bishonen',
  'Barkeep49',
  'Moneytrees',
  'Yamla',
  'Kudpung',
  'Primefac',
  'Taivo',
  'Cyberpower678',
  'Materialscientist',
  'Widr',
  'Gilliam',
  'Favonian',
  'Ymblanter',
  'Ladsgroup',
  'Kaldari',
  'DannyS712',
  'WikiSysop',
  'WMFOffice',
  'Wikimedia Foundation',
];

const vpnIpCache = new Map<string, { data: any; timestamp: number }>();
const VPN_CACHE_TTL_MS = 10 * 60 * 1000;

function checkIpv4Cidr(ip: string, cidr: string): boolean {
  const [rangeIp, prefixStr] = cidr.split('/');
  const prefix = parseInt(prefixStr, 10);
  if (isNaN(prefix) || prefix < 0 || prefix > 32) return false;

  const toNum = (s: string) => {
    const parts = s.trim().split('.');
    if (parts.length !== 4) return null;
    let n = 0;
    for (let i = 0; i < 4; i++) {
      const o = parseInt(parts[i], 10);
      if (isNaN(o) || o < 0 || o > 255) return null;
      n = (n << 8) + o;
    }
    return n >>> 0;
  };

  const ipNum = toNum(ip);
  const rangeNum = toNum(rangeIp);
  if (ipNum === null || rangeNum === null) return false;
  if (prefix === 0) return true;
  const mask = (~0 << (32 - prefix)) >>> 0;
  return (ipNum & mask) === (rangeNum & mask);
}

function checkIpv6Cidr(ip: string, cidr: string): boolean {
  try {
    const [rangeIp, prefixStr] = cidr.split('/');
    const prefix = parseInt(prefixStr, 10);
    if (isNaN(prefix) || prefix < 0 || prefix > 128) return false;

    const toBigInt = (raw: string): bigint | null => {
      let clean = raw.trim().toLowerCase();
      if (clean.includes('.')) {
        const lastCol = clean.lastIndexOf(':');
        if (lastCol !== -1) {
          const v4Part = clean.slice(lastCol + 1).split('.');
          if (v4Part.length === 4) {
            const v4Num =
              (parseInt(v4Part[0], 10) << 24) +
              (parseInt(v4Part[1], 10) << 16) +
              (parseInt(v4Part[2], 10) << 8) +
              parseInt(v4Part[3], 10);
            const hex = (v4Num >>> 0).toString(16).padStart(8, '0');
            clean = `${clean.slice(0, lastCol)}:${hex.slice(0, 4)}:${hex.slice(4)}`;
          }
        }
      }
      const halves = clean.split('::');
      let groups: string[] = [];
      if (halves.length === 2) {
        const l = halves[0] ? halves[0].split(':') : [];
        const r = halves[1] ? halves[1].split(':') : [];
        const m = 8 - (l.length + r.length);
        if (m < 0) return null;
        groups = [...l, ...new Array(m).fill('0'), ...r];
      } else if (halves.length === 1) {
        groups = clean.split(':');
        if (groups.length !== 8) return null;
      } else {
        return null;
      }
      let res = 0n;
      for (const g of groups) {
        res = (res << 16n) + BigInt(parseInt(g || '0', 16));
      }
      return res;
    };

    const ipBig = toBigInt(ip);
    const rangeBig = toBigInt(rangeIp);
    if (ipBig === null || rangeBig === null) return false;
    if (prefix === 0) return true;
    const shift = 128n - BigInt(prefix);
    return (ipBig >> shift) === (rangeBig >> shift);
  } catch {
    return false;
  }
}

function evaluateWikimediaIp(rawIp: string): { isWikimedia: boolean; matchedRange?: string } {
  let ip = (rawIp || '').trim();
  if (ip.startsWith('::ffff:')) ip = ip.replace('::ffff:', '');
  if (ip.startsWith('[') && ip.includes(']')) ip = ip.slice(1, ip.indexOf(']'));
  if (ip.includes(':') && ip.indexOf(':') === ip.lastIndexOf(':') && ip.includes('.')) {
    ip = ip.split(':')[0];
  }

  for (const cidr of WMF_IPV4_CIDRS) {
    if (checkIpv4Cidr(ip, cidr)) {
      return { isWikimedia: true, matchedRange: cidr };
    }
  }
  for (const cidr of WMF_IPV6_CIDRS) {
    if (checkIpv6Cidr(ip, cidr)) {
      return { isWikimedia: true, matchedRange: cidr };
    }
  }
  return { isWikimedia: false };
}

function normStr(s: string): string {
  return (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

/**
 * Registra o middleware global anti-Wayback Machine, `/robots.txt` e as rotas
 * de verificação de IP Wikimedia, VPN/Proxy/Tor e apelidos administrativos WMF.
 */
export function registerSecurityAndWaybackRoutes(app: Express): void {
  // Middleware global de cabeçalhos noarchive e bloqueio de crawlers do Wayback Machine
  app.use((req: Request, res: Response, next: NextFunction) => {
    void refreshWaybackPolicyFromFirestore();

    if (!serverWaybackPolicy.enabled) {
      return next();
    }

    res.setHeader('X-Robots-Tag', [
      'noarchive',
      'ia_archiver: noindex, nofollow, noarchive, nosnippet, nocache',
      'archive.org_bot: noindex, nofollow, noarchive, nosnippet, nocache',
    ]);

    if (req.path === '/robots.txt' || req.path === '/api/health') {
      return next();
    }

    if (serverWaybackPolicy.enforceServerBlocking) {
      const ua = String(req.headers['user-agent'] || '');
      const referer = String(req.headers['referer'] || '');
      const origin = String(req.headers['origin'] || '');
      const via = String(req.headers['via'] || '').toLowerCase();
      const hasArchiveHeader = Boolean(
        req.headers['x-archive-orig-host'] ||
          req.headers['x-archive-src'] ||
          req.headers['x-wayback-machine'] ||
          via.includes('archive.org') ||
          via.includes('wayback')
      );

      const isWaybackUa = WAYBACK_UA_REGEX.test(ua);
      const isOtherArchiverUa =
        serverWaybackPolicy.blockOtherArchivers && OTHER_ARCHIVER_UA_REGEX.test(ua);
      const isWaybackRef =
        matchesHostList(referer, WAYBACK_REF_HOSTS) ||
        matchesHostList(origin, WAYBACK_REF_HOSTS) ||
        (serverWaybackPolicy.blockOtherArchivers &&
          (matchesHostList(referer, OTHER_ARCHIVER_REF_HOSTS) ||
            matchesHostList(origin, OTHER_ARCHIVER_REF_HOSTS)));

      const clientIp = resolveClientIp(req);
      const isInternetArchiveIp = INTERNET_ARCHIVE_IPV4_CIDRS.some((cidr) =>
        checkIpv4Cidr(clientIp, cidr)
      );

      if (
        isWaybackUa ||
        isOtherArchiverUa ||
        isWaybackRef ||
        hasArchiveHeader ||
        isInternetArchiveIp
      ) {
        res.status(403);
        res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet, nocache');
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
        if (
          req.path.startsWith('/api/') ||
          String(req.headers.accept || '').includes('application/json')
        ) {
          return res.json({
            error:
              'Arquivamento bloqueado pela extensão AntiWaybackMachineExtension da WikiWorldWeb.',
          });
        }
        return res
          .type('text/plain; charset=utf-8')
          .send(
            '403 Forbidden — O arquivamento no Wayback Machine (Internet Archive) está bloqueado por política do site.'
          );
      }
    }

    next();
  });

  // Entrega dinâmica de /robots.txt refletindo o estado da extensão AntiWaybackMachineExtension
  app.get('/robots.txt', (_req: Request, res: Response) => {
    const publicRobots = path.resolve(process.cwd(), 'public', 'robots.txt');
    const distRobots = path.resolve(process.cwd(), 'dist', 'robots.txt');
    const filePath = fs.existsSync(publicRobots) ? publicRobots : distRobots;

    let content = '';
    if (fs.existsSync(filePath)) {
      content = fs.readFileSync(filePath, 'utf-8');
    } else {
      content = 'User-agent: *\nAllow: /\n';
    }

    if (!serverWaybackPolicy.enabled) {
      content = content.replace(
        /# --- ANTI-WAYBACK-START ---[\s\S]*?# --- ANTI-WAYBACK-END ---\r?\n?/g,
        ''
      );
    } else if (!serverWaybackPolicy.blockOtherArchivers) {
      content = content.replace(
        /User-agent:\s*archive\.(?:today|is|ph)\r?\nDisallow:\s*\/\r?\n?/gi,
        ''
      );
    }

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.send(content);
  });

  app.get('/api/security/wayback-policy', (_req: Request, res: Response) => {
    res.json({ policy: serverWaybackPolicy });
  });

  app.post('/api/security/wayback-policy', async (req: Request, res: Response) => {
    try {
      const token = extractBearerToken(req);
      if (!token) {
        return res
          .status(401)
          .json({ error: 'Autenticação necessária via Firebase ID Token.' });
      }

      const verified = await verifyFirebaseIdToken(token);
      if (!verified || !verified.uid) {
        return res.status(403).json({ error: 'Token Firebase inválido ou expirado.' });
      }

      let isAuthorized =
        verified.email === SUPERADMIN_EMAIL && verified.emailVerified === true;
      if (!isAuthorized) {
        try {
          const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
          if (fs.existsSync(configPath)) {
            const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
            const { initializeApp, getApps } = await import('firebase/app');
            const { getFirestore, doc, getDoc } = await import('firebase/firestore');
            const appName = 'wiki-wayback-policy-reader';
            const fbApp =
              getApps().find((a) => a.name === appName) || initializeApp(cfg, appName);
            const db = cfg.firestoreDatabaseId
              ? getFirestore(fbApp, cfg.firestoreDatabaseId)
              : getFirestore(fbApp);
            const dbId = cfg.firestoreDatabaseId || '(default)';
            const checkAdminRest = async (colName: string) => {
              try {
                const r = await fetch(
                  `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(dbId)}/documents/${colName}/${encodeURIComponent(verified.uid)}`,
                  { headers: { Authorization: `Bearer ${token}` } }
                );
                return r.ok;
              } catch {
                return false;
              }
            };
            const [isInAdmins, isInSuperadmins, userPageDoc, userDoc] = await Promise.all([
              checkAdminRest('admins'),
              checkAdminRest('superadmins'),
              getDoc(doc(db, 'userpage', verified.uid)).catch(() => null),
              getDoc(doc(db, 'users', verified.uid)).catch(() => null),
            ]);
            const checkRole = (snap: any) => {
              if (!snap || !snap.exists()) return false;
              const d = snap.data() || {};
              const role = String(d.role || '').toLowerCase();
              const group = String(d.group || '').toLowerCase();
              return (
                role === 'admin' ||
                role === 'administrador' ||
                role === 'superadmin' ||
                group.includes('burocrata') ||
                group === 'admin'
              );
            };
            isAuthorized =
              isInAdmins ||
              isInSuperadmins ||
              checkRole(userPageDoc) ||
              checkRole(userDoc);
          }
        } catch {
          isAuthorized = false;
        }
      }

      if (!isAuthorized) {
        return res.status(403).json({
          error:
            'Acesso negado: apenas burocratas ou administradores podem alterar a política Anti-Wayback Machine.',
        });
      }

      const body = req.body && typeof req.body === 'object' ? req.body : {};
      if (typeof body.enabled === 'boolean') serverWaybackPolicy.enabled = body.enabled;
      if (typeof body.enforceServerBlocking === 'boolean') {
        serverWaybackPolicy.enforceServerBlocking =
          serverWaybackPolicy.enabled && body.enforceServerBlocking;
      }
      if (typeof body.blockOtherArchivers === 'boolean') {
        serverWaybackPolicy.blockOtherArchivers =
          serverWaybackPolicy.enabled && body.blockOtherArchivers;
      }
      if (typeof body.injectNoArchiveMeta === 'boolean') {
        serverWaybackPolicy.injectNoArchiveMeta =
          serverWaybackPolicy.enabled && body.injectNoArchiveMeta;
      }
      serverWaybackPolicy.updatedAt = new Date().toISOString();

      return res.json({ success: true, policy: serverWaybackPolicy });
    } catch (err: any) {
      return res
        .status(500)
        .json({ error: err?.message || 'Falha ao atualizar política Anti-Wayback Machine.' });
    }
  });

  // Verificação de IP da Wikimedia Foundation
  app.all(
    '/api/auth/check-wikimedia-ip',
    securityCheckRateLimit,
    async (req: Request, res: Response) => {
      const reqIp =
        (typeof req.query.ip === 'string' && req.query.ip) || (req.body && req.body.ip);
      let clientIp =
        typeof reqIp === 'string' && reqIp.trim()
          ? reqIp.trim().slice(0, 64)
          : resolveClientIp(req);

      if (clientIp.startsWith('::ffff:')) clientIp = clientIp.replace('::ffff:', '');

      const check = evaluateWikimediaIp(clientIp);

      let reverseHost: string | null = null;
      if (
        !check.isWikimedia &&
        net.isIP(clientIp) !== 0 &&
        !clientIp.startsWith('127.') &&
        !clientIp.startsWith('192.168.') &&
        !clientIp.startsWith('10.')
      ) {
        try {
          const hostnames = await dns.promises.reverse(clientIp);
          if (Array.isArray(hostnames) && hostnames.length > 0) {
            reverseHost = hostnames[0];
            if (
              reverseHost.endsWith('.wikimedia.org') ||
              reverseHost.endsWith('.wmnet') ||
              reverseHost.endsWith('.wmflabs.org') ||
              reverseHost.endsWith('.wikipedia.org')
            ) {
              check.isWikimedia = true;
              check.matchedRange = 'rDNS: ' + reverseHost;
            }
          }
        } catch {
          // Ignora falha de DNS reverso
        }
      }

      res.json({
        isWikimedia: check.isWikimedia,
        blocked: check.isWikimedia,
        ip: clientIp,
        matchedRange: check.matchedRange || null,
        reverseHost,
        asn: 'AS14907',
        org: 'Wikimedia Foundation, Inc.',
        reason: check.isWikimedia
          ? 'O login foi bloqueado para este endereço de IP por pertencer à infraestrutura oficial da Wikimedia Foundation (AS14907).'
          : null,
      });
    }
  );

  // Verificação de VPN, Proxy e Tor
  app.all(
    '/api/security/check-vpn',
    securityCheckRateLimit,
    async (req: Request, res: Response) => {
      const reqIp =
        (typeof req.query.ip === 'string' && req.query.ip) || (req.body && req.body.ip);
      let clientIp =
        typeof reqIp === 'string' && reqIp.trim()
          ? reqIp.trim().slice(0, 64)
          : resolveClientIp(req);

      if (clientIp.startsWith('::ffff:')) clientIp = clientIp.replace('::ffff:', '');
      if (clientIp.startsWith('[') && clientIp.includes(']')) {
        clientIp = clientIp.slice(1, clientIp.indexOf(']'));
      }
      if (
        clientIp.includes(':') &&
        clientIp.indexOf(':') === clientIp.lastIndexOf(':') &&
        clientIp.includes('.')
      ) {
        clientIp = clientIp.split(':')[0];
      }

      const cached = vpnIpCache.get(clientIp);
      if (cached && Date.now() - cached.timestamp < VPN_CACHE_TTL_MS) {
        return res.json(cached.data);
      }

      for (const cidr of SERVER_VPN_CIDRS) {
        if (checkIpv4Cidr(clientIp, cidr)) {
          const isTor = cidr.startsWith('185.220.');
          const result = {
            ip: clientIp,
            isVpn: !isTor,
            isProxy: true,
            isTor,
            isHosting: true,
            blocked: true,
            confidence: 'high',
            riskScore: isTor ? 99 : 94,
            provider: isTor ? 'Tor Project Exit Node' : 'Servidor VPN Comercial',
            matchedCidr: cidr,
            reason: isTor
              ? `Endereço IP identificado como Nó de Saída Tor (${cidr}). Autenticações anônimas não são permitidas na Wiki.`
              : `Endereço IP pertencente à faixa registrada de servidor VPN (${cidr}). O login com VPN está desabilitado por política comunitária.`,
            checkedAt: new Date().toISOString(),
          };
          pruneTtlCache(vpnIpCache, VPN_CACHE_TTL_MS, 1000);
          vpnIpCache.set(clientIp, { data: result, timestamp: Date.now() });
          return res.json(result);
        }
      }

      let reverseDns: string | null = null;
      let isVpnByDns = false;
      let isTorByDns = false;
      let isHostingByDns = false;
      let detectedProvider: string | null = null;

      if (
        net.isIP(clientIp) !== 0 &&
        !clientIp.startsWith('127.') &&
        !clientIp.startsWith('192.168.') &&
        !clientIp.startsWith('10.')
      ) {
        try {
          const hostnames = await dns.promises.reverse(clientIp);
          if (Array.isArray(hostnames) && hostnames.length > 0) {
            reverseDns = hostnames[0].toLowerCase();
            if (reverseDns.includes('tor') || reverseDns.includes('exit')) {
              isTorByDns = true;
              isVpnByDns = true;
              detectedProvider = 'Tor Exit Node';
            } else if (
              reverseDns.includes('vpn') ||
              reverseDns.includes('m247') ||
              reverseDns.includes('datacamp') ||
              reverseDns.includes('mullvad') ||
              reverseDns.includes('nordvpn') ||
              reverseDns.includes('proton') ||
              reverseDns.includes('expressvpn') ||
              reverseDns.includes('proxy') ||
              reverseDns.includes('tunnel')
            ) {
              isVpnByDns = true;
              detectedProvider = 'Rede VPN Comercial (' + hostnames[0] + ')';
            } else if (
              reverseDns.includes('hosting') ||
              reverseDns.includes('vps') ||
              reverseDns.includes('linode') ||
              reverseDns.includes('digitalocean') ||
              reverseDns.includes('hetzner') ||
              reverseDns.includes('ovh') ||
              reverseDns.includes('leaseweb') ||
              reverseDns.includes('amazon') ||
              reverseDns.includes('googleusercontent') ||
              reverseDns.includes('azure')
            ) {
              isHostingByDns = true;
              detectedProvider = 'Datacenter / Servidor em Nuvem';
            }
          }
        } catch {
          // Ignora falha de DNS reverso
        }
      }

      let apiData: any = null;
      if (
        net.isIP(clientIp) !== 0 &&
        !clientIp.startsWith('127.') &&
        !clientIp.startsWith('192.168.') &&
        !clientIp.startsWith('10.')
      ) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 2500);
          const apiResp = await fetch(
            `http://ip-api.com/json/${encodeURIComponent(clientIp)}?fields=status,message,country,city,isp,org,as,asname,reverse,mobile,proxy,hosting,query`,
            { signal: controller.signal }
          );
          clearTimeout(timeoutId);
          if (apiResp.ok) {
            apiData = await apiResp.json();
          }
        } catch {
          // Falha ou timeout na API externa
        }
      }

      const isProxyFromApi = apiData?.proxy === true;
      const isHostingFromApi = apiData?.hosting === true;
      const orgAsUpper = `${apiData?.as || ''} ${apiData?.org || ''} ${apiData?.isp || ''}`.toUpperCase();

      let isKnownAsn = false;
      for (const asn of SERVER_VPN_ASNS) {
        if (orgAsUpper.includes(asn)) {
          isKnownAsn = true;
          break;
        }
      }

      const isVpn = isVpnByDns || isProxyFromApi || isKnownAsn;
      const isTor =
        isTorByDns || orgAsUpper.includes('TOR') || (reverseDns && reverseDns.includes('tor'));
      const isHosting = isHostingByDns || isHostingFromApi || isKnownAsn;
      const isBlocked = isVpn || isTor || isProxyFromApi || (isHosting && !apiData?.mobile);

      const riskScore = isTor
        ? 99
        : isProxyFromApi
          ? 95
          : isKnownAsn
            ? 90
            : isVpn
              ? 88
              : isHosting
                ? 80
                : 10;
      const confidence =
        isProxyFromApi || isKnownAsn || isVpnByDns ? 'high' : isHosting ? 'medium' : 'low';

      const provider =
        detectedProvider ||
        apiData?.org ||
        apiData?.isp ||
        (isBlocked ? 'Provedor de VPN / Datacenter' : 'Conexão Residencial Comum');

      let reason = 'Conexão residencial verificada. Autenticação permitida na WikiWorldWeb.';
      if (isBlocked) {
        if (isTor) {
          reason =
            'Conexão através da rede Tor detectada. Por razões de transparência editorial e prevenção de vandalismo anônimo, o login está bloqueado.';
        } else if (isVpn || isProxyFromApi) {
          reason = `Conexão através de VPN ou Proxy anônimo detectada (${provider}). O login na WikiWorldWeb está desabilitado para conexões VPN para prevenir contas fantoches (sockpuppets) e evasão de bloqueios.`;
        } else if (isHosting) {
          reason = `Conexão originada de servidor em Datacenter/Hosting (${provider}). O acesso de usuário requer endereço IP de conexão residencial ou móvel legítima.`;
        }
      }

      const finalResult = {
        ip: clientIp,
        isVpn: !!isVpn,
        isProxy: !!(isProxyFromApi || isVpnByDns),
        isTor: !!isTor,
        isHosting: !!isHosting,
        blocked: !!isBlocked,
        confidence,
        riskScore,
        provider,
        asn: apiData?.as || undefined,
        org: apiData?.org || undefined,
        country: apiData?.country || undefined,
        city: apiData?.city || undefined,
        reverseDns: reverseDns || apiData?.reverse || undefined,
        reason,
        checkedAt: new Date().toISOString(),
      };

      pruneTtlCache(vpnIpCache, VPN_CACHE_TTL_MS, 1000);
      vpnIpCache.set(clientIp, { data: finalResult, timestamp: Date.now() });

      res.json(finalResult);
    }
  );

  // Verificação de nicknames administrativos da Wikimedia Foundation
  app.all('/api/auth/check-wikimedia-admin', (req: Request, res: Response) => {
    const username =
      (typeof req.query.username === 'string' && req.query.username) ||
      (req.body && req.body.username) ||
      '';
    const email =
      (typeof req.query.email === 'string' && req.query.email) ||
      (req.body && req.body.email) ||
      '';

    const testNorm = normStr(username);
    const emailPrefixNorm = email.includes('@') ? normStr(email.split('@')[0]) : '';

    let matched: string | null = null;
    let isPriority = false;

    for (const prio of PRIORITY_WMF_ADMINS) {
      const pNorm = normStr(prio);
      if (testNorm === pNorm || (emailPrefixNorm && emailPrefixNorm === pNorm)) {
        matched = prio;
        isPriority = true;
        break;
      }
    }

    if (!matched) {
      for (const admin of ALL_WMF_ADMINS) {
        const aNorm = normStr(admin);
        if (testNorm === aNorm || (emailPrefixNorm && emailPrefixNorm === aNorm)) {
          matched = admin;
          break;
        }
      }
    }

    res.json({
      isBlocked: !!matched,
      matchedAdmin: matched,
      isPriority,
      reason: matched
        ? `O nickname '${matched}' possui bloqueio institucional por constar na lista de administradores/operadores da Wikimedia Foundation.`
        : null,
    });
  });
}
