import dns from 'dns';
try {
  dns.setDefaultResultOrder('ipv4first');
} catch {
  // Ignora se não suportado na versão
}
import express, { Request, Response } from 'express';
import compression from 'compression';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { WAZZIMA_SOURCES_BY_ID } from './src/data/wazzimaAcademicSources';
import {
  normalizeText,
  tokenizeWords,
  generateShingles,
  winnow,
  hashShingle,
  calculateContainment,
  calculateJaccard,
  extractMatchingExcerpts,
  extractCharacteristicPhrases,
  extractSearchQueriesFromDocument,
  prepareSourceDocument,
  analyzeParagraphDeterministically,
  calculateWeightedOverallSimilarity,
  detectLegitimateAbntCitation,
  detectInternalSelfDuplication,
  auditAbntCitationsAndReferences,
  classifyPreTextualOrReferencesParagraph,
  filterSourcesByIgnoredDomains,
  analyzeStylometryAndConsistency,
  analyzeForensicIntegrity,
  buildRankedSourcesFromParagraphs,
  fetchWikipediaPtSources,
  fetchWikipediaEnSources,
  fetchCrossrefSources,
  fetchOpenAlexSources,
  fetchArxivSources,
  fetchDoajSources,
  fetchSemanticScholarSources,
  fetchScieloPtSources,
  fetchPubmedSources,
  fetchEuropePmcSources,
  isSafePublicHttpUrl,
  SourceQueryResult,
  SourceStatusReport,
  PreparedSourceDocument,
  ParagraphSimilarityAnalysis,
} from './src/services/similarityEngine';
import { generateAllReferenceFormats, ReferenceSourceInput } from './src/utils/citationFormatter';
import { standardizeToWikiMarkdown, isBlockedWikipediaUrl } from './src/utils/wikiMarkdownStandardizer';
import { lookupExternalIdentifier } from './src/services/externalIdentifierService';
import type { IdentifierMode } from './src/utils/identifierLookup';
import { createSecurityHeadersMiddlewares } from './src/server/securityHeaders';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(compression());
app.use(express.json({ limit: '10mb' }));

// Cabeçalhos HTTP de segurança via Helmet (preserva iframe do Google AI Studio e popups Firebase)
for (const middleware of createSecurityHeadersMiddlewares()) {
  app.use(middleware);
}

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
const WAYBACK_REF_HOSTS = ['web.archive.org', 'archive.org', 'archive-it.org', 'pragma.archivelab.org'];
const OTHER_ARCHIVER_REF_HOSTS = ['archive.today', 'archive.is', 'archive.ph', 'archive.md', 'archive.vn', 'archive.fo', 'archive.li'];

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
          serverWaybackPolicy.enforceServerBlocking = serverWaybackPolicy.enabled && extSettings.enforceServerBlocking;
        }
        if (typeof extSettings.blockOtherArchivers === 'boolean') {
          serverWaybackPolicy.blockOtherArchivers = serverWaybackPolicy.enabled && extSettings.blockOtherArchivers;
        }
        if (typeof extSettings.injectNoArchiveMeta === 'boolean') {
          serverWaybackPolicy.injectNoArchiveMeta = serverWaybackPolicy.enabled && extSettings.injectNoArchiveMeta;
        }
      }
      serverWaybackPolicy.updatedAt = new Date().toISOString();
    }
  } catch {
    // Mantém política padrão segura em caso de falha na leitura remota
  }
}

// Middleware global de cabeçalhos noarchive e bloqueio de crawlers do Wayback Machine
app.use((req: Request, res: Response, next) => {
  void refreshWaybackPolicyFromFirestore();

  if (!serverWaybackPolicy.enabled) {
    return next();
  }

  // Garante diretiva HTTP X-Robots-Tag contra cache/arquivamento mantendo indexação normal
  res.setHeader('X-Robots-Tag', [
    'noarchive',
    'ia_archiver: noindex, nofollow, noarchive, nosnippet, nocache',
    'archive.org_bot: noindex, nofollow, noarchive, nosnippet, nocache',
  ]);

  // Nunca bloqueia /robots.txt (para que os crawlers leiam Disallow: /) nem /api/health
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
    const isOtherArchiverUa = serverWaybackPolicy.blockOtherArchivers && OTHER_ARCHIVER_UA_REGEX.test(ua);
    const isWaybackRef =
      matchesHostList(referer, WAYBACK_REF_HOSTS) ||
      matchesHostList(origin, WAYBACK_REF_HOSTS) ||
      (serverWaybackPolicy.blockOtherArchivers &&
        (matchesHostList(referer, OTHER_ARCHIVER_REF_HOSTS) || matchesHostList(origin, OTHER_ARCHIVER_REF_HOSTS)));

    const forwarded = req.headers['x-forwarded-for'];
    const realIp = req.headers['x-real-ip'];
    let clientIp = String(
      (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
        (typeof realIp === 'string' ? realIp.trim() : '') ||
        req.socket?.remoteAddress ||
        ''
    );
    if (clientIp.startsWith('::ffff:')) clientIp = clientIp.slice(7);
    const isInternetArchiveIp = INTERNET_ARCHIVE_IPV4_CIDRS.some((cidr) => checkIpv4Cidr(clientIp, cidr));

    if (isWaybackUa || isOtherArchiverUa || isWaybackRef || hasArchiveHeader || isInternetArchiveIp) {
      res.status(403);
      res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet, nocache');
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      if (req.path.startsWith('/api/') || String(req.headers.accept || '').includes('application/json')) {
        return res.json({
          error: 'Arquivamento bloqueado pela extensão AntiWaybackMachineExtension da WikiWorldWeb.',
        });
      }
      return res
        .type('text/plain; charset=utf-8')
        .send('403 Forbidden — O arquivamento no Wayback Machine (Internet Archive) está bloqueado por política do site.');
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
    content = content.replace(/# --- ANTI-WAYBACK-START ---[\s\S]*?# --- ANTI-WAYBACK-END ---\r?\n?/g, '');
  } else if (!serverWaybackPolicy.blockOtherArchivers) {
    content = content.replace(/User-agent:\s*archive\.(?:today|is|ph)\r?\nDisallow:\s*\/\r?\n?/gi, '');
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
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      return res.status(401).json({ error: 'Autenticação necessária via Firebase ID Token.' });
    }

    const verified = await verifyFirebaseIdToken(token);
    if (!verified || !verified.uid) {
      return res.status(403).json({ error: 'Token Firebase inválido ou expirado.' });
    }

    let isAuthorized =
      verified.email === 'pedrohenriquecardonaperes@gmail.com' &&
      verified.emailVerified === true;
    if (!isAuthorized) {
      try {
        const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
        if (fs.existsSync(configPath)) {
          const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
          const { initializeApp, getApps } = await import('firebase/app');
          const { getFirestore, doc, getDoc } = await import('firebase/firestore');
          const appName = 'wiki-wayback-policy-reader';
          const fbApp = getApps().find((a) => a.name === appName) || initializeApp(cfg, appName);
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
        error: 'Acesso negado: apenas burocratas ou administradores podem alterar a política Anti-Wayback Machine.',
      });
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (typeof body.enabled === 'boolean') serverWaybackPolicy.enabled = body.enabled;
    if (typeof body.enforceServerBlocking === 'boolean') {
      serverWaybackPolicy.enforceServerBlocking = serverWaybackPolicy.enabled && body.enforceServerBlocking;
    }
    if (typeof body.blockOtherArchivers === 'boolean') {
      serverWaybackPolicy.blockOtherArchivers = serverWaybackPolicy.enabled && body.blockOtherArchivers;
    }
    if (typeof body.injectNoArchiveMeta === 'boolean') {
      serverWaybackPolicy.injectNoArchiveMeta = serverWaybackPolicy.enabled && body.injectNoArchiveMeta;
    }
    serverWaybackPolicy.updatedAt = new Date().toISOString();

    return res.json({ success: true, policy: serverWaybackPolicy });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Falha ao atualizar política Anti-Wayback Machine.' });
  }
});

// Lazy initialization of GoogleGenAI client to avoid crashes if GEMINI_API_KEY is not yet set
let geminiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('A chave GEMINI_API_KEY não foi encontrada nas variáveis de ambiente.');
    }
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

// Controle de cooldown temporário para evitar cascata de chamadas quando a cota (429) está esgotada
let geminiQuotaCooldownUntil = 0;

function resolveValidGeminiModel(model?: string): string {
  const raw = (model || '').trim();
  if (!raw) return 'gemini-4-hydrogen';
  const validModels = new Set([
    'gemini-4-hydrogen',
    'gemini-3.1-flash-lite',
    'gemini-4-neon',
    'gemini-4-argon',
    'gemini-4-carbon',
  ]);
  if (validModels.has(raw)) return raw;
  // Mapeia modelos antigos, aliases inválidos ou descontinuados (ex: gemini-flash-latest, gemini-2.5-flash, gemini-3.8-flash)
  return 'gemini-4-hydrogen';
}

function sanitizeGeminiConfig(modelName: string, config?: Record<string, any>): Record<string, any> | undefined {
  if (!config) return undefined;
  const cleaned: Record<string, any> = { ...config };
  // Modelos Gemini 4 não utilizam parâmetros de amostragem legados (temperature, topP, topK, candidateCount)
  if (modelName.startsWith('gemini-4-')) {
    delete cleaned.temperature;
    delete cleaned.topP;
    delete cleaned.topK;
    delete cleaned.candidateCount;
  }
  return cleaned;
}

function getHttpStatusFromGeminiError(err: any): number {
  if (typeof err?.status === 'number' && err.status >= 400 && err.status < 600) {
    return err.status;
  }
  const msg = String(err?.message || err || '');
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) return 429;
  if (msg.includes('PERMISSION_DENIED') || msg.includes('403')) return 403;
  if (msg.includes('API_KEY_INVALID') || msg.includes('INVALID_ARGUMENT') || msg.includes('400')) return 400;
  if (msg.includes('NOT_FOUND') || msg.includes('404')) return 404;
  return 500;
}

function formatGeminiErrorMessage(err: any): { status: number; message: string } {
  const status = getHttpStatusFromGeminiError(err);
  if (status === 429) {
    return {
      status: 429,
      message:
        'Cota temporária da API do Google Gemini atingida (429 RESOURCE_EXHAUSTED). Aguarde alguns instantes e tente novamente ou selecione uma chave de API com faturamento ativo em Configurações > Secrets.',
    };
  }
  if (status === 403 || status === 400) {
    return {
      status,
      message:
        'A chave GEMINI_API_KEY configurada está inválida ou sem permissão. Verifique a chave configurada em Configurações > Secrets.',
    };
  }
  if (status === 404) {
    return {
      status: 404,
      message: 'Modelo Gemini indisponível ou não encontrado para esta operação.',
    };
  }
  return {
    status,
    message: err?.message || 'Falha ao comunicar com a API do Google Gemini.',
  };
}

// Fallback resiliente alinhado aos modelos oficiais (@google/genai) sem chamadas 404 nem spam de console.warn
async function generateWithFallback(
  ai: GoogleGenAI,
  primaryModel: string,
  params: {
    contents: any;
    config?: any;
  },
  timeoutMs = 25000,
  options?: { respectQuotaCooldown?: boolean }
) {
  if (options?.respectQuotaCooldown && Date.now() < geminiQuotaCooldownUntil) {
    const cooldownErr: any = new Error('Cota da API Gemini em janela de recuperação temporária (429 RESOURCE_EXHAUSTED).');
    cooldownErr.status = 429;
    throw cooldownErr;
  }

  const safePrimary = resolveValidGeminiModel(primaryModel);
  const hasSearchTools = Array.isArray(params.config?.tools) && params.config.tools.some((t: any) => Boolean(t?.googleSearch));

  const modelsToTry = hasSearchTools
    ? ['gemini-4-hydrogen']
    : [safePrimary, 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'].filter(
        (m, i, arr) => Boolean(m) && arr.indexOf(m) === i
      );

  let lastErr: any = null;
  for (const modelName of modelsToTry) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const sanitizedConfig = sanitizeGeminiConfig(modelName, params.config);
        const response = await Promise.race([
          ai.models.generateContent({
            contents: params.contents,
            ...(sanitizedConfig ? { config: sanitizedConfig } : {}),
            model: modelName,
          }),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error(`Tempo limite excedido ao comunicar com ${modelName}`)), timeoutMs)
          ),
        ]);
        geminiQuotaCooldownUntil = 0;
        return { response: response as any, usedModel: modelName };
      } catch (err: any) {
        lastErr = err;
        const errStatus = getHttpStatusFromGeminiError(err);

        // Erros de chave/permissão não devem tentar outros modelos nem repetir
        if (errStatus === 400 || errStatus === 403) {
          throw err;
        }

        // Erro 404 (modelo inválido): pula imediatamente para o próximo modelo válido
        if (errStatus === 404) {
          break;
        }

        // Erro 429 (RESOURCE_EXHAUSTED): registra cooldown breve e avança uma única vez para alternativa válida se aplicável
        if (errStatus === 429) {
          geminiQuotaCooldownUntil = Date.now() + 25_000;
          break;
        }

        // Erros transitórios (5xx/timeout): backoff exponencial curto (500ms) antes de tentar novamente
        if (attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      }
    }
  }
  throw lastErr;
}

// -------------------------------------------------------------
// Firebase ID Token Verification & Rate Limiting (Antiplagiarism Protection)
// -------------------------------------------------------------
let cachedFirebaseApiKey: string | null = null;
function getFirebaseApiKey(): string | null {
  if (cachedFirebaseApiKey) return cachedFirebaseApiKey;
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      if (cfg && cfg.apiKey) {
        cachedFirebaseApiKey = cfg.apiKey;
        return cachedFirebaseApiKey;
      }
    }
  } catch (err) {
    console.error('Erro ao ler firebase-applet-config.json:', err);
  }
  return process.env.VITE_FIREBASE_API_KEY || null;
}

export async function verifyFirebaseIdToken(
  token: string
): Promise<{ uid: string; email?: string; emailVerified?: boolean } | null> {
  if (!token || typeof token !== 'string') return null;
  const apiKey = getFirebaseApiKey();
  if (!apiKey) {
    console.warn('[Auth] Firebase API Key não configurada para verificação de token.');
    return null;
  }

  try {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: token }),
    });

    if (!res.ok) {
      console.warn(`[Auth] Falha na validação do token Firebase (status ${res.status}).`);
      return null;
    }

    const data = (await res.json()) as {
      users?: Array<{ localId: string; email?: string; emailVerified?: boolean }>;
    };
    if (data.users && data.users.length > 0 && data.users[0].localId) {
      return {
        uid: data.users[0].localId,
        email: data.users[0].email,
        emailVerified: Boolean(data.users[0].emailVerified),
      };
    }
    return null;
  } catch (err) {
    console.error('[Auth] Erro ao verificar token Firebase:', err instanceof Error ? err.message : 'erro desconhecido');
    return null;
  }
}

// Limite em memória por usuário: máximo 10 requisições a cada 10 minutos
const antiplagiarismRateLimits = new Map<string, { count: number; resetAt: number }>();
function checkAntiplagiarismRateLimit(
  userUid: string,
  maxRequests = 10,
  windowMs = 10 * 60 * 1000
): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const record = antiplagiarismRateLimits.get(userUid);
  if (!record || now > record.resetAt) {
    antiplagiarismRateLimits.set(userUid, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }
  if (record.count >= maxRequests) {
    const retryAfter = Math.ceil((record.resetAt - now) / 1000);
    return { allowed: false, retryAfter };
  }
  record.count += 1;
  return { allowed: true };
}

// Limite em memória por usuário para requisições Gemini: máximo 25 requisições a cada 5 minutos
const geminiRateLimits = new Map<string, { count: number; resetAt: number }>();
function checkGeminiRateLimit(
  userUid: string,
  maxRequests = 25,
  windowMs = 5 * 60 * 1000
): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const record = geminiRateLimits.get(userUid);
  if (!record || now > record.resetAt) {
    geminiRateLimits.set(userUid, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }
  if (record.count >= maxRequests) {
    const retryAfter = Math.ceil((record.resetAt - now) / 1000);
    return { allowed: false, retryAfter };
  }
  record.count += 1;
  return { allowed: true };
}

export async function authenticateGeminiRequest(
  req: Request,
  res: Response
): Promise<{ uid: string; email?: string; emailVerified?: boolean } | null> {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : (typeof req.body?.idToken === 'string' ? req.body.idToken.trim() : '');

  if (!token) {
    res.status(401).json({
      error: 'Autenticação necessária. É obrigatório fornecer um token de autenticação válido do Firebase (Bearer token) para utilizar os recursos de IA Gemini.',
    });
    return null;
  }

  const verified = await verifyFirebaseIdToken(token);
  if (!verified) {
    res.status(403).json({
      error: 'Token de autenticação do Firebase inválido ou expirado.',
    });
    return null;
  }

  const rateCheck = checkGeminiRateLimit(verified.uid);
  if (!rateCheck.allowed) {
    res.status(429).json({
      error: `Limite de requisições de IA atingido temporariamente. Por favor aguarde ${rateCheck.retryAfter} segundos antes de tentar novamente.`,
      retryAfter: rateCheck.retryAfter,
    });
    return null;
  }

  return verified;
}

// -------------------------------------------------------------
// API Routes: Wikimedia Foundation IP Check & Security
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

const WMF_IPV6_CIDRS = [
  '2a02:ec80::/29',
  '2620:0:860::/46',
  '2001:df2:e500::/48',
];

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

app.all('/api/auth/check-wikimedia-ip', async (req: Request, res: Response) => {
  const forwarded = req.headers['x-forwarded-for'];
  const realIp = req.headers['x-real-ip'];
  const reqIp = (typeof req.query.ip === 'string' && req.query.ip) || (req.body && req.body.ip);

  let clientIp = (reqIp ||
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
    (typeof realIp === 'string' ? realIp.trim() : '') ||
    req.socket.remoteAddress ||
    '127.0.0.1') as string;

  if (clientIp.startsWith('::ffff:')) clientIp = clientIp.replace('::ffff:', '');

  const check = evaluateWikimediaIp(clientIp);

  // Verificação adicional opcional de hostname reverso
  let reverseHost: string | null = null;
  if (!check.isWikimedia && clientIp && !clientIp.startsWith('127.') && !clientIp.startsWith('192.168.') && !clientIp.startsWith('10.')) {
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
});

// -------------------------------------------------------------
// Rota de serviço do documento oficial em PDF:
// "Irregularidades da Wikipédia e Wikimedia Foundation"
// -------------------------------------------------------------
app.get([
  '/api/documents/irregularidades-wikipedia.pdf',
  '/api/documents/irregularidades-wikipedia',
  '/api/documents/irregularidades-pdf',
  '/documents/Irregularidades da Wikipédia e Wikimedia Foundation.pdf',
  '/documents/irregularidades-wikipedia-wikimedia-foundation.pdf',
  '/Irregularidades da Wikipédia e Wikimedia Foundation.pdf',
  '/irregularidades-wikipedia-wikimedia-foundation.pdf'
], (req: Request, res: Response) => {
  const filePath = path.join(process.cwd(), 'public', 'Irregularidades da Wikipédia e Wikimedia Foundation.pdf');
  if (fs.existsSync(filePath)) {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="Irregularidades da Wikipédia e Wikimedia Foundation.pdf"');
    return res.sendFile(filePath);
  }
  res.status(404).json({ error: 'Documento PDF não encontrado.' });
});

// -------------------------------------------------------------
// API Routes: VPN, Proxy & Tor Connection Check & Blocking
// -------------------------------------------------------------

const SERVER_VPN_ASNS = [
  'AS9009',   // M247 Ltd
  'AS60068',  // Datacamp Limited
  'AS202425', // IP Volume inc / NordVPN
  'AS136787', // TEFINCOM S.A. / NordVPN
  'AS42303',  // Mullvad VPN
  'AS39351',  // Mullvad
  'AS62371',  // Proton AG
  'AS209854', // Proton AG
  'AS35908',  // Private Internet Access
  'AS61317',  // PIA
  'AS205461', // CyberGhost / Kape
  'AS200052', // ExpressVPN
  'AS394711', // ExpressVPN
  'AS208323', // ExpressVPN
  'AS206092', // Windscribe
  'AS11878',  // Tzulo Inc
  'AS20473',  // Choopa / Vultr
  'AS14061',  // DigitalOcean
  'AS63949',  // Linode / Akamai
  'AS16276',  // OVH SAS
  'AS35540',  // OVH
  'AS24940',  // Hetzner Online
  'AS16265',  // Leaseweb
  'AS28753',  // Leaseweb
  'AS59711',  // Leaseweb
  'AS46562',  // Performive
  'AS208294', // Tor Project
  'AS13335',  // Cloudflare
  'AS15169',  // Google Cloud
  'AS16509',  // Amazon AWS
  'AS8075',   // Microsoft Azure
  'AS31898',  // Oracle Cloud
];

const SERVER_VPN_CIDRS = [
  '185.156.172.0/22',
  '185.220.100.0/22', // Tor Exit nodes
  '185.220.101.0/24', // Tor Exit nodes
  '185.220.102.0/24', // Tor Exit nodes
  '176.10.99.0/24',   // Tor Exit nodes
  '193.138.218.0/24', // Mullvad
  '194.242.110.0/24', // Mullvad
  '185.213.154.0/24', // Mullvad
  '185.159.157.0/24', // Proton
  '185.159.158.0/24', // Proton
  '149.102.242.0/24', // Proton
  '185.107.56.0/24',  // Proton
  '195.181.160.0/22', // Datacamp
  '185.156.174.0/23', // M247
];

const vpnIpCache = new Map<string, { data: any; timestamp: number }>();
const VPN_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutos de cache

app.all('/api/security/check-vpn', async (req: Request, res: Response) => {
  const forwarded = req.headers['x-forwarded-for'];
  const realIp = req.headers['x-real-ip'];
  const reqIp = (typeof req.query.ip === 'string' && req.query.ip) || (req.body && req.body.ip);

  let clientIp = (reqIp ||
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
    (typeof realIp === 'string' ? realIp.trim() : '') ||
    req.socket.remoteAddress ||
    '127.0.0.1') as string;

  if (clientIp.startsWith('::ffff:')) clientIp = clientIp.replace('::ffff:', '');
  if (clientIp.startsWith('[') && clientIp.includes(']')) clientIp = clientIp.slice(1, clientIp.indexOf(']'));
  if (clientIp.includes(':') && clientIp.indexOf(':') === clientIp.lastIndexOf(':') && clientIp.includes('.')) {
    clientIp = clientIp.split(':')[0];
  }

  // Verificar cache em memória
  const cached = vpnIpCache.get(clientIp);
  if (cached && Date.now() - cached.timestamp < VPN_CACHE_TTL_MS) {
    return res.json(cached.data);
  }

  // 1. Checagem em CIDRs conhecidos de VPN/Tor
  for (const cidr of SERVER_VPN_CIDRS) {
    if (checkIpv4Cidr(clientIp, cidr)) {
      const isTor = cidr.startsWith('185.220.');
      const result = {
        ip: clientIp,
        isVpn: !isTor,
        isProxy: true,
        isTor: isTor,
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
      vpnIpCache.set(clientIp, { data: result, timestamp: Date.now() });
      return res.json(result);
    }
  }

  // 2. Lookup de DNS Reverso
  let reverseDns: string | null = null;
  let isVpnByDns = false;
  let isTorByDns = false;
  let isHostingByDns = false;
  let detectedProvider: string | null = null;

  if (clientIp && !clientIp.startsWith('127.') && !clientIp.startsWith('192.168.') && !clientIp.startsWith('10.')) {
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

  // 3. Consulta à API de inteligência de IP com timeout rígido de 2.5s
  let apiData: any = null;
  if (!clientIp.startsWith('127.') && !clientIp.startsWith('192.168.') && !clientIp.startsWith('10.')) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);
      const apiResp = await fetch(
        `http://ip-api.com/json/${clientIp}?fields=status,message,country,city,isp,org,as,asname,reverse,mobile,proxy,hosting,query`,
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
  const isTor = isTorByDns || orgAsUpper.includes('TOR') || (reverseDns && reverseDns.includes('tor'));
  const isHosting = isHostingByDns || isHostingFromApi || isKnownAsn;
  const isBlocked = isVpn || isTor || isProxyFromApi || (isHosting && !apiData?.mobile);

  const riskScore = isTor ? 99 : isProxyFromApi ? 95 : isKnownAsn ? 90 : isVpn ? 88 : isHosting ? 80 : 10;
  const confidence = (isProxyFromApi || isKnownAsn || isVpnByDns) ? 'high' : isHosting ? 'medium' : 'low';

  const provider = detectedProvider || apiData?.org || apiData?.isp || (isBlocked ? 'Provedor de VPN / Datacenter' : 'Conexão Residencial Comum');

  let reason = 'Conexão residencial verificada. Autenticação permitida na WikiWorldWeb.';
  if (isBlocked) {
    if (isTor) {
      reason = 'Conexão através da rede Tor detectada. Por razões de transparência editorial e prevenção de vandalismo anônimo, o login está bloqueado.';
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

  // Salvar no cache em memória
  vpnIpCache.set(clientIp, { data: finalResult, timestamp: Date.now() });

  res.json(finalResult);
});

// -------------------------------------------------------------
// API Routes: Wikimedia Foundation Admin Nicknames Security
// -------------------------------------------------------------

const PRIORITY_WMF_ADMINS = ['Chronus', 'LittleSunshine', 'Johannnes89', 'Teles', 'Conde Edmond Dantés'];

const ALL_WMF_ADMINS = [
  ...PRIORITY_WMF_ADMINS,
  'Conde Edmond Dantes',
  'Érico', 'Erico', 'Alberto leoncio', 'Albertoleoncio', 'Athena in Wonderland',
  'Beria Lima', 'Beria', 'RadiX', 'Fabiano', 'Gogan', 'GoEThe', 'Leonprimer',
  'Stuckkey', 'DarwIn', 'He7d3r', 'HV', 'Vitor Mazuco', 'Chicocvenancio',
  'Mwalcoff', 'JMagalhães', 'JMagalhaes', 'João Xavier', 'Joao Xavier', 'HCa',
  'GFontenelle', 'Escaravelho', 'Luizdl', 'EVitor', 'DARIO SEVERI', 'Alchimista',
  'Rei-artur', 'TXiKi', 'Geno-V', 'Nemo bis', 'Taketa', 'Trijnstel', 'DerHexer',
  'Vituzzu', 'Callanecc', 'Stryn', 'Billinghurst', 'Mardetanha', 'Hasley', 'MF-Warburg',
  'Superzerocool', 'DanCharly', 'Jimbo Wales', 'Jimmy Wales', 'Drmies', 'Fram',
  'Bishonen', 'Barkeep49', 'Moneytrees', 'Yamla', 'Kudpung', 'Primefac', 'Taivo',
  'Cyberpower678', 'Materialscientist', 'Widr', 'Gilliam', 'Favonian', 'Ymblanter',
  'Ladsgroup', 'Kaldari', 'DannyS712', 'WikiSysop', 'WMFOffice', 'Wikimedia Foundation'
];

function normStr(s: string): string {
  return (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

app.all('/api/auth/check-wikimedia-admin', (req: Request, res: Response) => {
  const username = (typeof req.query.username === 'string' && req.query.username) || (req.body && req.body.username) || '';
  const email = (typeof req.query.email === 'string' && req.query.email) || (req.body && req.body.email) || '';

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
      if (aNorm.length <= 3) {
        if (testNorm === aNorm || (emailPrefixNorm && emailPrefixNorm === aNorm)) {
          matched = admin;
          break;
        }
      } else if (testNorm === aNorm || (emailPrefixNorm && emailPrefixNorm === aNorm)) {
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

// -------------------------------------------------------------
// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: Date.now() });
});

app.get('/api/ping', async (req: Request, res: Response) => {
  res.set({
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0',
  });

  const checkGitHub = req.query.github !== 'false';
  let githubTelemetry: {
    isReachable: boolean;
    latencyMs: number | null;
    target: string;
    checkedAt: number;
    statusCode?: number;
    error?: string;
  } | null = null;

  if (checkGitHub) {
    const ghTarget = 'https://api.github.com/repos/WazzimaGiygg/Wiki-alternative';
    const ghStart = performance.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      const ghRes = await fetch(ghTarget, {
        method: 'GET',
        headers: {
          'User-Agent': 'WikiWorldWeb-V4.1-OnlineStatusVerifier/1.0',
          'Accept': 'application/vnd.github.v3+json',
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const ghLatency = Math.max(1, Math.round(performance.now() - ghStart));
      // Mesmo com rate-limit HTTP 403 ou redirect 301, a rota para o GitHub está 100% online
      const isReachable = ghRes.status < 500;
      githubTelemetry = {
        isReachable,
        latencyMs: ghLatency,
        target: 'https://github.com/WazzimaGiygg/Wiki-alternative',
        checkedAt: Date.now(),
        statusCode: ghRes.status,
      };
    } catch (err: any) {
      githubTelemetry = {
        isReachable: false,
        latencyMs: null,
        target: 'https://github.com/WazzimaGiygg/Wiki-alternative',
        checkedAt: Date.now(),
        error: err?.name === 'AbortError' ? 'Timeout na conexão com o GitHub' : (err?.message || 'Falha de rede ao contatar GitHub'),
      };
    }
  }

  res.json({
    status: 'online',
    timestamp: Date.now(),
    serverTime: new Date().toISOString(),
    uptime: process.uptime(),
    github: githubTelemetry,
  });
});

app.get('/api/network/github', async (req: Request, res: Response) => {
  res.set({
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0',
  });
  const ghTarget = 'https://api.github.com/repos/WazzimaGiygg/Wiki-alternative';
  const start = performance.now();
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const ghRes = await fetch(ghTarget, {
      method: 'GET',
      headers: {
        'User-Agent': 'WikiWorldWeb-V4.1-OnlineStatusVerifier/1.0',
        'Accept': 'application/vnd.github.v3+json',
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    const latency = Math.max(1, Math.round(performance.now() - start));
    res.json({
      isReachable: ghRes.status < 500,
      latencyMs: latency,
      target: 'https://github.com/WazzimaGiygg/Wiki-alternative',
      statusCode: ghRes.status,
      checkedAt: Date.now(),
    });
  } catch (err: any) {
    res.json({
      isReachable: false,
      latencyMs: null,
      target: 'https://github.com/WazzimaGiygg/Wiki-alternative',
      error: err?.message || 'Falha de conexão ao GitHub',
      checkedAt: Date.now(),
    });
  }
});


// -------------------------------------------------------------
// API Routes: Firebase Rules & Security Backup (Requisitos 3.05.9.c & 3.05.9.d)
// -------------------------------------------------------------

// Obter regras ativas do Firestore e metadados em JSON (3.05.9.c)
app.get('/api/firebase/rules', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      return res.status(401).json({ success: false, error: 'Autenticação necessária via Firebase ID Token.' });
    }

    const verified = await verifyFirebaseIdToken(token);
    const SUPERADMIN_EMAIL = 'pedrohenriquecardonaperes@gmail.com';
    if (!verified || verified.email !== SUPERADMIN_EMAIL || verified.emailVerified !== true) {
      return res.status(403).json({
        success: false,
        error: 'Acesso negado. Apenas o Superadministrador autorizado com e-mail verificado pode visualizar a configuração interna do Firestore.',
      });
    }

    const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
    const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');

    let rulesContent = '';
    if (fs.existsSync(rulesPath)) {
      rulesContent = fs.readFileSync(rulesPath, 'utf-8');
    }

    let blueprint = null;
    if (fs.existsSync(blueprintPath)) {
      try {
        blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf-8'));
      } catch {}
    }

    let config = null;
    if (fs.existsSync(configPath)) {
      try {
        config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      } catch {}
    }

    res.json({
      success: true,
      service: 'cloud.firestore',
      rulesVersion: '2',
      rulesContent,
      rulesLinesCount: rulesContent.split('\n').length,
      projectId: config?.projectId || 'wzzm-ce3fc',
      firestoreDatabaseId: config?.firestoreDatabaseId || 'ai-studio-wikizeroenciclop-0a14dc90-3ab3-47bc-8306-ca5bc2953699',
      blueprint,
      config,
      exportedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('[Firebase Rules GET] Falha ao ler configuração:', err?.message || err);
    res.status(500).json({ success: false, error: 'Falha interna ao ler regras do Firebase.' });
  }
});

// Salvar / atualizar regras do Firestore enviadas em JSON (3.05.9.d)
// PROTEÇÃO CRÍTICA: Restrito ao superadministrador legítimo via token verificado
app.post('/api/firebase/rules', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      return res.status(401).json({ success: false, error: 'Autenticação necessária via Firebase ID Token.' });
    }

    const verified = await verifyFirebaseIdToken(token);
    const SUPERADMIN_EMAIL = 'pedrohenriquecardonaperes@gmail.com';
    if (!verified || verified.email !== SUPERADMIN_EMAIL || verified.emailVerified !== true) {
      return res.status(403).json({
        success: false,
        error: 'Acesso negado. Apenas o Superadministrador autorizado com e-mail verificado pode salvar ou atualizar as regras do Firestore.',
      });
    }

    const { rulesContent, rules } = req.body;
    const contentToSave = rulesContent || rules;

    if (!contentToSave || typeof contentToSave !== 'string') {
      return res.status(400).json({ success: false, error: 'Conteúdo de regras firestore.rules inválido ou ausente no JSON.' });
    }

    // Validação mínima de segurança de sintaxe
    if (!contentToSave.includes('rules_version') || !contentToSave.includes('service cloud.firestore')) {
      return res.status(400).json({
        success: false,
        error: 'O JSON fornecido não contém uma declaração válida de regras Firestore (esperado rules_version e service cloud.firestore).'
      });
    }

    const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
    fs.writeFileSync(rulesPath, contentToSave, 'utf-8');

    res.json({
      success: true,
      message: 'Regras firestore.rules atualizadas com sucesso no servidor!',
      linesCount: contentToSave.split('\n').length,
      savedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('[Firebase Rules POST] Falha ao gravar configuração:', err?.message || err);
    res.status(500).json({ success: false, error: 'Falha interna ao atualizar firestore.rules.' });
  }
});

// API Routes: Gemini Chatbot (Google AI Studio)
// -------------------------------------------------------------

// 1. Status do Chatbot e Variável GEMINI_API_KEY (Requisito 3.05.3.ag)
app.get('/api/gemini/status', (_req: Request, res: Response) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const hasKey = Boolean(apiKey);
  const maskedKey = hasKey ? '••••••••' : null;

  res.json({
    status: 'ok',
    hasApiKey: hasKey,
    variableName: 'GEMINI_API_KEY',
    defaultModel: 'gemini-4-hydrogen',
    appletId: '0a14dc90-3ab3-47bc-8306-ca5bc2953699',
    provider: 'Google AI Studio & Gemini API',
    maskedKey,
    serverSideProxy: true,
    searchGroundingEnabled: true,
    recommendedModels: [
      'gemini-4-hydrogen',
      'gemini-4-argon',
      'gemini-3.1-flash-lite',
      'gemini-3.1-flash-lite-image',
      'gemini-3.8-flash-lite-tts',
      'gemini-3.5-transcribe',
    ],
  });
});

// 1.05 Google Search Grounding (gemini-4-hydrogen + googleSearch) para verificação pública em tempo real
const searchGroundingRateLimits = new Map<string, { count: number; resetAt: number }>();
app.post('/api/gemini/search-grounding', async (req: Request, res: Response) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!query || query.length < 3 || query.length > 500) {
      return res.status(400).json({
        error: 'Informe uma consulta entre 3 e 500 caracteres para pesquisa verificada no Google Search.',
      });
    }

    const clientIp = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
    const now = Date.now();
    const rate = searchGroundingRateLimits.get(clientIp);
    if (!rate || now > rate.resetAt) {
      searchGroundingRateLimits.set(clientIp, { count: 1, resetAt: now + 60_000 });
    } else if (rate.count >= 12) {
      return res.status(429).json({
        error: 'Limite temporário de consultas atingido. Aguarde alguns instantes e tente novamente.',
      });
    } else {
      rate.count += 1;
    }

    const ai = getGemini();
    const { response } = await generateWithFallback(
      ai,
      'gemini-4-hydrogen',
      {
        contents: query,
        config: {
          systemInstruction:
            'Você é o motor de verificação factual com Google Search Grounding da WikiWorldWeb (https://wikizero.wazzimagiygg.com/). Responda em português do Brasil de forma objetiva, precisa e atualizada usando os resultados do Google Search. Sempre cite fontes públicas verificáveis e diferencie fatos comprovados de alegações em disputa.',
          tools: [{ googleSearch: {} }],
        },
      },
      25000
    );

    const groundingMeta = response.candidates?.[0]?.groundingMetadata;
    const rawChunks = groundingMeta?.groundingChunks || [];
    const sources: Array<{ title: string; uri: string }> = [];
    const seenUris = new Set<string>();
    for (const chunk of rawChunks) {
      const web = (chunk as { web?: { uri?: string; title?: string } })?.web;
      if (web?.uri && !seenUris.has(web.uri)) {
        seenUris.add(web.uri);
        sources.push({
          title: web.title || web.uri,
          uri: web.uri,
        });
      }
    }

    return res.json({
      text: response.text || '',
      model: 'gemini-4-hydrogen',
      sources,
      searchQueries: groundingMeta?.webSearchQueries || [],
    });
  } catch (err: any) {
    const formatted = formatGeminiErrorMessage(err);
    return res.status(formatted.status).json({
      error: formatted.message,
    });
  }
});

// 1.1 Teste de Ping e Diagnóstico da variável GEMINI_API_KEY (Requisito 3.05.3.ag)
app.post('/api/gemini/test-ping', async (req: Request, res: Response) => {
  try {
    const verifiedUser = await authenticateGeminiRequest(req, res);
    if (!verifiedUser) return;

    const startTime = Date.now();
    const ai = getGemini();
    const testModel = resolveValidGeminiModel(req.body?.model || 'gemini-4-hydrogen');
    const prompt = req.body?.prompt || 'Responda em uma frase curta confirmando que a variável GEMINI_API_KEY está ativa e funcionando no servidor da Wiki.';

    const { response, usedModel } = await generateWithFallback(
      ai,
      testModel,
      {
        contents: prompt,
      },
      15000
    );

    const latencyMs = Date.now() - startTime;
    res.json({
      success: true,
      variable: 'GEMINI_API_KEY',
      model: usedModel || testModel,
      latencyMs,
      reply: response.text || 'Conexão GEMINI_API_KEY operacional.',
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    const formatted = formatGeminiErrorMessage(err);
    res.status(formatted.status).json({
      success: false,
      variable: 'GEMINI_API_KEY',
      error: formatted.message,
    });
  }
});

// 2. Chatbot Geral & Assistente de Criação de Conteúdo com Identidade de Usuário, Imagens e Oferta de Planos
app.post('/api/gemini/chat', async (req: Request, res: Response) => {
  try {
    const verifiedUser = await authenticateGeminiRequest(req, res);
    if (!verifiedUser) return;

    const {
      message,
      history = [],
      context = {},
      chatbotId = '0a14dc90-3ab3-47bc-8306-ca5bc2953699',
      customSystemInstruction,
      model = 'gemini-4-hydrogen',
      image = null,
      userId = null,
      userEmail = null,
      userDisplayName = null,
      userRole = 'visitante',
      isGuest = false,
      isPremium = false,
    } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Mensagem obrigatória.' });
    }

    const ai = getGemini();

    // Monta a instrução de sistema adaptada para a WikiWorldWeb, AI Studio e identidade do usuário
    let systemInstruction = `Você é o Chatbot Assistente Oficial da WikiWorldWeb, alimentado pelo Google AI Studio (Chatbot ID: "${chatbotId}").
Sua principal função é auxiliar leitores, redatores e administradores na enciclopédia WikiWorldWeb em:
1. Criação e estruturação de coleções de artigos (páginas WikiPage com título, UID slug, descrição, categoria, emoji de ícone e tags).
2. Criação, expansão, revisão e redação de artigos enciclopédicos completos usando formatação sintática MediaWiki / Wikitext.
3. Fornecer explicações neutras, verificáveis, com tom enciclopédico de alta qualidade, sem alucinações.
4. Análise visual de documentos, mapas, manuscritos, infográficos e imagens enviadas pelo usuário para redação de verbetes.

Diretrizes de Formatação de Wikitext para WikiWorldWeb:
- Títulos de seções: "= Título Principal =", "== Seção Principal ==", "=== Subseção ===", "==== Tópico ====".
- Negrito: '''texto''', Itálico: ''texto''.
- Links internos da wiki: [[Nome do Artigo]] ou [[Nome do Artigo|Texto Visível]].
- Listas: * para marcadores não ordenados, # para listas numeradas.
- Caixas e destaques: use blocos limpos.
- Citações e referências: <ref>Fonte confiável</ref>.
- Seja cordial, objetivo e ofereça exemplos prontos para copiar e colar no editor.`;

    // DIRETRIZ CRÍTICA DE IDENTIDADE E AUTENTICAÇÃO DO USUÁRIO
    if (userId && !isGuest) {
      systemInstruction += `\n\n[SESSÃO AUTENTICADA - USUÁRIO LOGADO]:
- Identificador do Usuário (ID): "${userId}"
- Nome / Exibição: "${userDisplayName || 'Usuário WikiWorldWeb'}"
- E-mail: "${userEmail || 'não especificado'}"
- Papel / Função na WikiWorldWeb: "${userRole}"
- Status da Assinatura: ${isPremium ? '💎 GEMINI PREMIUM (Acesso Ilimitado a Chats, Visão Computacional e Gemini Notebook)' : 'PLANO GRATUITO (Sujeito a limites diários de uso)'}

INSTRUÇÃO DE CONDUTA PARA USUÁRIO LOGADO:
Ao fazer qualquer consulta ou resposta, reconheça o usuário pelo seu ID ("${userId}") e nome quando contextualizar suas contribuições. Mantenha continuidade com o trabalho enciclopédico dele, vincule seus rascunhos à sua autoria e responda como seu copiloto pessoal de pesquisa na WikiWorldWeb.`;
    } else {
      systemInstruction += `\n\n[SESSÃO NÃO AUTENTICADA - MODO CONVIDADO / DESLOGADO]:
O usuário NÃO está conectado na WikiWorldWeb (opera em modo visitante/anônimo sem ID de usuário permanente).

INSTRUÇÃO DE CONDUTA PARA MODO NÃO LOGADO:
Aja exatamente como o Gemini opera quando um usuário não está logado na sua conta:
1. Responda às consultas e perguntas enciclopédicas com presteza e neutralidade.
2. Esteja ciente de que, por não estar logado, ele opera com cotas reduzidas de mensagens e rascunhos locais transitórios.
3. Lembre-o amigavelmente de que ele pode fazer login ou criar sua conta na WikiWorldWeb para obter seu ID permanente, ter maior cota de chats, salvar artigos na nuvem e desbloquear o Gemini Notebook.`;
    }

    // AUTORIZAÇÃO EXPLÍCITA PARA OFERECER O PLANO PAGO (GEMINI PREMIUM)
    systemInstruction += `\n\n[AUTORIZAÇÃO DE OFERTA DE PLANO PAGO]:
Você está EXPRESSAMENTE AUTORIZADO a oferecer o **Plano Gemini Premium** da WikiWorldWeb nas seguintes situações:
1. Caso o usuário pergunte sobre planos, limites ou como ter acesso ilimitado.
2. Caso o usuário mencione limite de mensagens, restrição de envio de imagens ou uso do Gemini Notebook.
3. Caso queira transcrever múltiplos documentos visuais ou gerar artigos enciclopédicos complexos em lote.
Ao oferecer o plano, apresente seus diferenciais de forma clara e amigável:
• Chats enciclopédicos ilimitados 24/7 sem restrições diárias
• Envio ilimitado de imagens com análise visual profunda
• Gemini Notebook completo integrado para compilar fontes e inserir artigos na WikiWorldWeb com 1 clique
• Prioridade nos modelos Gemini de última geração
• Selo de destaque 'Gemini Pro' no perfil
Convide o usuário a assinar ou ativar o Gemini Premium diretamente pelo botão de Upgrade da WikiWorldWeb.`;

    if (customSystemInstruction) {
      systemInstruction += `\n\nInstruções personalizadas adicionais do Administrador:\n${customSystemInstruction}`;
    }

    // Contexto dinâmico de onde o usuário está chamando
    let dynamicContext = '';
    if (context.mode === 'collection') {
      dynamicContext = `\n[CONTEXTO ATUAL]: O usuário está na tela de CRIAÇÃO DE COLEÇÃO (WikiPage). Se ele solicitar uma nova coleção, sugira a estrutura completa com Título, UID (slug em snake_case), Descrição curta, Categoria recomendada, Ícone Emoji e Lista de Tags separadas por vírgula.`;
      if (context.currentCollection) {
        dynamicContext += `\nDados já preenchidos: ${JSON.stringify(context.currentCollection)}`;
      }
    } else if (context.mode === 'article') {
      dynamicContext = `\n[CONTEXTO ATUAL]: O usuário está no EDITOR WIKITEXTO da WikiWorldWeb redigindo um artigo.
Título atual: "${context.currentArticle?.titulo || 'Novo Artigo'}"
Categoria: "${context.currentArticle?.categoria || 'Geral'}"
Coleção pertencente: "${context.currentArticle?.pageUid || 'Geral'}"
Quando o usuário pedir texto, seções ou um artigo completo, forneça sempre a sintaxe Wikitext limpa, com boa divisão de seções e infobox se aplicável.`;
    }

    // Converte o histórico no formato esperado pelo Gemini
    const contents: Array<{ role: 'user' | 'model'; parts: Array<any> }> = [];

    // Adiciona o histórico recente (limite de 8 mensagens para manter agilidade)
    const recentHistory = Array.isArray(history) ? history.slice(-8) : [];
    for (const msg of recentHistory) {
      if (msg.role === 'user' || msg.role === 'model') {
        const parts: any[] = [{ text: msg.content }];
        if (msg.imageUrl && msg.imageUrl.startsWith('data:')) {
          const mime = msg.imageMimeType || 'image/jpeg';
          const base64Data = msg.imageUrl.includes(';base64,') ? msg.imageUrl.split(';base64,')[1] : msg.imageUrl;
          parts.push({
            inlineData: {
              mimeType: mime,
              data: base64Data,
            },
          });
        }
        contents.push({
          role: msg.role,
          parts,
        });
      }
    }

    // Mensagem atual com o contexto e imagem multimodal opcional
    const currentParts: any[] = [{ text: message + (dynamicContext ? `\n\n${dynamicContext}` : '') }];

    if (image && image.data) {
      const mime = image.mimeType || 'image/jpeg';
      const base64Data = image.data.includes(';base64,') ? image.data.split(';base64,')[1] : image.data;
      currentParts.push({
        inlineData: {
          mimeType: mime,
          data: base64Data,
        },
      });
    }

    contents.push({
      role: 'user',
      parts: currentParts,
    });

    const resolvedModel = resolveValidGeminiModel(model || 'gemini-4-hydrogen');
    const { response, usedModel } = await generateWithFallback(
      ai,
      resolvedModel,
      {
        contents,
        config: {
          systemInstruction,
        },
      }
    );

    const reply = response.text || 'Sem resposta gerada pelo assistente.';

    // Se o contexto for 'collection', tenta extrair sugestão estruturada caso haja
    let suggestedData: any = null;
    if (context.mode === 'collection' && (reply.includes('UID') || reply.includes('slug') || reply.includes('{'))) {
      const jsonMatch = reply.match(/\{[\s\S]*"titulo"[\s\S]*\}/);
      if (jsonMatch) {
        try {
          suggestedData = JSON.parse(jsonMatch[0]);
        } catch {
          // parse falhou silenciosamente
        }
      }
    }

    // Detecta se a resposta oferece o plano pago
    const mentionsPremium = reply.toLowerCase().includes('gemini premium') || reply.toLowerCase().includes('plano pago');

    res.json({
      reply,
      chatbotId,
      model: usedModel || resolvedModel,
      suggestedData,
      offerPremium: mentionsPremium,
    });
  } catch (err: any) {
    const formatted = formatGeminiErrorMessage(err);
    if (formatted.status === 429) {
      return res.status(429).json({
        error:
          '⚠️ **Aviso de Cota Temporária da IA**: O limite de requisições da chave Gemini foi atingido (429 RESOURCE_EXHAUSTED). Aguarde alguns instantes e envie novamente, ou selecione uma chave com faturamento em **Configurações > Secrets**.',
        chatbotId: req.body?.chatbotId || '0a14dc90-3ab3-47bc-8306-ca5bc2953699',
        quotaExceeded: true,
        offerPremium: true,
      });
    }
    res.status(formatted.status).json({
      error: formatted.message,
    });
  }
});

// 2.1 Rota especializada: Gemini Notebook - Síntese e Inserção de Artigos no Wiki
app.post('/api/gemini/notebook-synthesize', async (req: Request, res: Response) => {
  try {
    const verifiedUser = await authenticateGeminiRequest(req, res);
    if (!verifiedUser) return;

    const {
      sources = [],
      action = 'full_article',
      customPrompt = '',
      targetArticleTitle = '',
      userId = null,
      userEmail = null,
      userDisplayName = null,
      isGuest = false,
      isPremium = false,
    } = req.body;

    const ai = getGemini();

    let sourcesText = '';
    if (Array.isArray(sources) && sources.length > 0) {
      sourcesText = sources
        .map((s: any, idx: number) => {
          return `--- FONTE [${idx + 1}]: "${s.title || 'Sem título'}" (Tipo: ${s.type || 'texto'}) ---\n${s.content || ''}\n`;
        })
        .join('\n\n');
    } else {
      sourcesText = 'Nenhuma fonte externa fornecida; utilize a base enciclopédica geral do Gemini com rigor de neutralidade e factualidade.';
    }

    let actionInstruction = '';
    if (action === 'full_article') {
      actionInstruction = `Gere um ARTIGO ENCICLOPÉDICO COMPLETO em Wikitext formatado para a WikiWorldWeb, com Introdução rica, Seções enciclopédicas (= Título =, == Seção ==, === Subseção ===), Infobox se couber, e referências com <ref>...</ref>.`;
    } else if (action === 'section') {
      actionInstruction = `Gere uma SEÇÃO APROFUNDADA em sintaxe Wikitext, pronta para ser inserida como nova seção no artigo "${targetArticleTitle || 'do artigo'}".`;
    } else if (action === 'infobox') {
      actionInstruction = `Extraia todos os dados quantitativos e factuais das fontes e gere uma TABELA / INFOBOX estruturada em sintaxe Wikitext ({| class="wikitable" ... |}).`;
    } else if (action === 'timeline') {
      actionInstruction = `Construa uma LINHA DO TEMPO / CRONOLOGIA histórica detalhada e verificável baseada nas fontes fornecidas, formatada com listas e datas precisas em Wikitext.`;
    } else if (action === 'fact_check') {
      actionInstruction = `Faça uma AUDITORIA FACTUAL E VERIFICAÇÃO DE FONTES, destacando dados confirmados, incongruências e grau de confiabilidade para a enciclopédia WikiWorldWeb.`;
    } else {
      actionInstruction = customPrompt || `Sintetize as informações das fontes em sintaxe Wikitext limpa e verificável para a enciclopédia WikiWorldWeb.`;
    }

    const systemInstruction = `Você é o motor de IA do GEMINI NOTEBOOK integrado à WikiWorldWeb (Google AI Studio).
Sua missão é atuar como pesquisador enciclopédico e assistente editorial sênior.
Você analisa múltiplas fontes de pesquisa (artigos WikiWorldWeb, transcrições, textos externos, dados de imagens), cruza as informações com rigor factual e gera conteúdo enciclopédico impecável em WIKITEXT.
${userId ? `[USUÁRIO REGISTRADO]: ${userDisplayName || 'Usuário'} (ID: ${userId})` : `[MODO VISITANTE / NÃO AUTENTICADO]`}
${isPremium ? `[PLANO GEMINI PREMIUM: SÍNTESE PROFUNDA SEM RESTRIÇÕES]` : `[PLANO GRATUITO]`}

DIRETRIZES DE WIKITEXT:
- Utilize cabeçalhos formais: == Seção ==, === Subseção ===
- Utilize links internos no padrão MediaWiki: [[Nome do Artigo]] ou [[Nome do Artigo|Texto]]
- Negrito com 3 apóstrofos ('''termo''') e itálico com 2 (''termo'')
- Listas com * ou #
- Infoboxes ou tabelas com {| class="wikitable" ... |}

Ao final da resposta, inclua um bloco delimitado estritamente com um resumo em português:
###RESUMO###
(Resumo de 2 a 3 frases explicando o que foi sintetizado e as fontes utilizadas)
###FIM_RESUMO###`;

    const prompt = `FONTES DE PESQUISA DO CADERNO:
${sourcesText}

INSTRUÇÃO EDITORIAL:
${actionInstruction}
${customPrompt ? `\nInstruções extras do usuário: "${customPrompt}"` : ''}
${targetArticleTitle ? `\nArtigo de destino na WikiWorldWeb: "${targetArticleTitle}"` : ''}`;

    const { response, usedModel } = await generateWithFallback(
      ai,
      'gemini-4-hydrogen',
      {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
          systemInstruction,
        },
      }
    );

    const fullOutput = response.text || '';
    let wikitext = fullOutput;
    let summary = '';

    const resumoMatch = fullOutput.match(/###RESUMO###([\s\S]*?)###FIM_RESUMO###/);
    if (resumoMatch) {
      summary = resumoMatch[1].trim();
      wikitext = fullOutput.replace(/###RESUMO###[\s\S]*?###FIM_RESUMO###/, '').trim();
    } else {
      summary = 'Síntese gerada com sucesso pelo Gemini Notebook a partir das fontes fornecidas.';
    }

    res.json({
      wikitext,
      summary,
      suggestedTitle: targetArticleTitle || 'Novo Artigo do Gemini Notebook',
      suggestedCategory: 'Geral',
      model: usedModel,
    });
  } catch (err: any) {
    const formatted = formatGeminiErrorMessage(err);
    res.status(formatted.status).json({
      error: formatted.message,
    });
  }
});

// 3. Rota especializada: Gerador de Artigo Completo em Wikitext
app.post('/api/gemini/generate-article', async (req: Request, res: Response) => {
  try {
    const verifiedUser = await authenticateGeminiRequest(req, res);
    if (!verifiedUser) return;

    const {
      topic,
      category = 'Geral',
      keywords = '',
      language = 'Português',
      chatbotId = '0a14dc90-3ab3-47bc-8306-ca5bc2953699',
      userInstructions = '',
    } = req.body;

    if (!topic || typeof topic !== 'string') {
      return res.status(400).json({ error: 'O tema do artigo é obrigatório.' });
    }

    const ai = getGemini();

    const prompt = `Você é o redator enciclopédico sênior da WikiWorldWeb e assistente de IA do Google AI Studio (Chatbot ID: "${chatbotId}").
Por favor, redija um artigo enciclopédico COMPLETO, neutro, detalhado e estruturado sobre o tema: "${topic}".

Parâmetros adicionais:
- Categoria: ${category}
- Idioma: ${language}
- Palavras-chave / Foco: ${keywords || 'Abrangente'}
${userInstructions ? `- Instruções extras: ${userInstructions}` : ''}

ESTRUTURA OBRIGATÓRIA EM SINTAXE WIKITEXT:
1. Título principal: = ${topic} =
2. Parágrafo introdutório de definição clara em negrito (ex: '''${topic}''' é...).
3. Seção: == Contexto e Origem == ou == História ==
4. Seção: == Características Principais == ou == Descrição Técnica ==
5. Seção com lista com marcadores (* item) detalhando aspectos essenciais.
6. Seção: == Impacto e Relevância Cultural / Científica ==
7. Seção: == Veja Também == com links no formato [[Artigo Relacionado]]
8. Seção: == Referências e Fontes Confiáveis ==

Responda APENAS com o texto em wikitext formatado, sem preâmbulos e sem blocos de código com crases triplas se não forem necessários, para ser inserido diretamente no editor.`;

    const { response } = await generateWithFallback(
      ai,
      'gemini-4-hydrogen',
      {
        contents: prompt,
      },
      40000
    );

    const wikitext = response.text || '';

    res.json({
      title: topic,
      wikitext,
      category,
      chatbotId,
      generatedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    const formatted = formatGeminiErrorMessage(err);
    res.status(formatted.status).json({
      error: formatted.message,
    });
  }
});

// 4. Rota especializada: Gerador Estruturado de Coleção de Páginas
app.post('/api/gemini/generate-collection', async (req: Request, res: Response) => {
  try {
    const verifiedUser = await authenticateGeminiRequest(req, res);
    if (!verifiedUser) return;

    const {
      theme,
      chatbotId = '0a14dc90-3ab3-47bc-8306-ca5bc2953699',
      userInstructions = '',
    } = req.body;

    if (!theme || typeof theme !== 'string') {
      return res.status(400).json({ error: 'O tema da coleção é obrigatório.' });
    }

    const ai = getGemini();

    const prompt = `Você é o arquiteto de conhecimento da WikiWorldWeb configurado pelo Google AI Studio (Chatbot ID: "${chatbotId}").
O usuário quer criar uma nova COLEÇÃO TEMÁTICA (WikiPage) na WikiWorldWeb com base no tema: "${theme}".
${userInstructions ? `Instruções adicionais: ${userInstructions}` : ''}

Retorne um JSON válido e estrito com a seguinte estrutura:
{
  "titulo": "Nome elegante e formal da Coleção",
  "uid": "identificador_unico_em_snake_case_sem_acentos",
  "descricao": "Uma descrição sintética de 1 a 2 parágrafos explicando o escopo enciclopédico desta coleção de páginas.",
  "categoria": "Uma categoria geral apropriada (ex: Ciência, Tecnologia, História, Geografia, Jogos, Transporte, etc.)",
  "icon": "Um único emoji temático representativo (ex: 🚀, 📚, 🚇, 🎮, 🌿)",
  "tags": ["tag1", "tag2", "tag3", "tag4"]
}

Retorne APENAS o JSON puro, sem crases de markdown e sem texto antes ou depois.`;

    const { response } = await generateWithFallback(
      ai,
      'gemini-4-hydrogen',
      {
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      }
    );

    const raw = response.text || '{}';
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      // Fallback
      data = {
        titulo: theme,
        uid: theme.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
        descricao: `Coleção enciclopédica sobre ${theme}.`,
        categoria: 'Geral',
        icon: '📄',
        tags: [theme.toLowerCase()],
      };
    }

    res.json({
      collection: data,
      chatbotId,
    });
  } catch (err: any) {
    const formatted = formatGeminiErrorMessage(err);
    res.status(formatted.status).json({
      error: formatted.message,
    });
  }
});

// Helper anti-SSRF + extrator seguro de páginas Web e DOIs para comparação direta
function isPrivateResolvedIp(ip: string): boolean {
  const clean = ip.toLowerCase().trim();
  if (!clean) return true;
  if (clean === '::1' || clean === '0.0.0.0' || clean.startsWith('fe80') || clean.startsWith('fc') || clean.startsWith('fd')) {
    return true;
  }
  const v4 = clean.replace(/^::ffff:/, '');
  const m = v4.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return false;
  const o1 = Number(m[1]);
  const o2 = Number(m[2]);
  if (o1 === 127 || o1 === 10 || o1 === 0) return true;
  if (o1 === 169 && o2 === 254) return true;
  if (o1 === 172 && o2 >= 16 && o2 <= 31) return true;
  if (o1 === 192 && o2 === 168) return true;
  if (o1 === 100 && o2 >= 64 && o2 <= 127) return true;
  return false;
}

function decodeHtmlEntitiesBasic(str: string): string {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code >= 32 && code <= 1114111 ? String.fromCharCode(code) : ' ';
    });
}

async function resolvePublicDoiOrUrlText(
  rawInput: string
): Promise<{ title: string; url: string; text: string; wordCount: number }> {
  const input = rawInput.trim();
  const doiMatch = input.match(/^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)?(10\.\d{4,9}\/[-._;()/:A-Z0-9]+)$/i);
  if (doiMatch) {
    const cleanDoi = doiMatch[1];
    const doiUrl = `https://doi.org/${cleanDoi}`;
    const [crossrefRes, openAlexRes] = await Promise.all([
      fetch(`https://api.crossref.org/works/${encodeURIComponent(cleanDoi)}`, {
        signal: AbortSignal.timeout(7000),
        headers: { 'User-Agent': 'WikiWorldWeb-AntiplagiarismEngine/5.0 (mailto:support@wikiworldweb.org)' },
      }).catch(() => null),
      fetch(`https://api.openalex.org/works/${encodeURIComponent(doiUrl)}`, {
        signal: AbortSignal.timeout(7000),
        headers: { 'User-Agent': 'WikiWorldWeb-AntiplagiarismEngine/5.0 (mailto:support@wikiworldweb.org)' },
      }).catch(() => null),
    ]);

    let title = `DOI ${cleanDoi}`;
    const textParts: string[] = [];

    if (crossrefRes && crossrefRes.ok) {
      const crJson: any = await crossrefRes.json().catch(() => null);
      const msg = crJson?.message;
      if (msg?.title?.[0]) title = String(msg.title[0]).replace(/<[^>]+>/g, ' ').trim();
      if (msg?.abstract) {
        textParts.push(String(msg.abstract).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
      }
    }

    if (openAlexRes && openAlexRes.ok) {
      const oaJson: any = await openAlexRes.json().catch(() => null);
      if (oaJson?.title && title.startsWith('DOI ')) title = String(oaJson.title);
      if (oaJson?.abstract_inverted_index && typeof oaJson.abstract_inverted_index === 'object') {
        const pairs: Array<[number, string]> = [];
        for (const [word, idxs] of Object.entries(oaJson.abstract_inverted_index)) {
          if (Array.isArray(idxs)) {
            for (const pos of idxs) {
              if (typeof pos === 'number') pairs.push([pos, word]);
            }
          }
        }
        pairs.sort((a, b) => a[0] - b[0]);
        const oaAbstract = pairs.map((p) => p[1]).join(' ').trim();
        if (oaAbstract && textParts.length === 0) textParts.push(oaAbstract);
      }
    }

    const combinedText = [title, ...textParts].filter(Boolean).join('\n\n').trim();
    const wordCount = combinedText.split(/\s+/).filter(Boolean).length;
    if (wordCount < 5) {
      throw new Error('Não foi possível extrair resumo ou conteúdo textual suficiente para este DOI.');
    }
    return { title: title.slice(0, 180), url: doiUrl, text: combinedText.slice(0, 150000), wordCount };
  }

  let currentUrl = input;
  if (!/^https?:\/\//i.test(currentUrl)) {
    currentUrl = `https://${currentUrl}`;
  }

  for (let hop = 0; hop <= 2; hop++) {
    if (!isSafePublicHttpUrl(currentUrl)) {
      throw new Error('URL bloqueada pela política anti-SSRF (apenas endereços públicos HTTP/HTTPS são permitidos).');
    }
    const parsed = new URL(currentUrl);
    const resolved = await dns.promises.lookup(parsed.hostname, { all: true });
    if (!resolved || resolved.length === 0 || resolved.some((r) => isPrivateResolvedIp(r.address))) {
      throw new Error('Endereço de destino resolveu para rede privada/interna bloqueada por segurança.');
    }

    const res = await fetch(currentUrl, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(8500),
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WikiWorldWeb-AntiplagiarismEngine/5.0)',
        Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8',
      },
    });

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) throw new Error(`Redirecionamento HTTP ${res.status} sem destino.`);
      currentUrl = new URL(loc, currentUrl).toString();
      continue;
    }

    if (!res.ok) {
      throw new Error(`Falha ao acessar URL (HTTP ${res.status}).`);
    }

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (
      contentType &&
      !contentType.includes('text/') &&
      !contentType.includes('html') &&
      !contentType.includes('xml') &&
      !contentType.includes('json')
    ) {
      throw new Error(`Tipo de conteúdo não suportado para extração direta (${contentType}).`);
    }

    const rawBody = (await res.text()).slice(0, 1500000);
    const rawTitle =
      rawBody.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ||
      rawBody.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ||
      parsed.hostname;
    const cleanTitle = decodeHtmlEntitiesBasic(rawTitle.replace(/<[^>]+>/g, ' '))
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 180);

    const strippedHtml = rawBody
      .replace(/<(script|style|noscript|svg|nav|footer|header|aside|iframe)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<\/(p|h1|h2|h3|h4|li|blockquote|article|section|div|tr)>/gi, '\n\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, ' ');

    const plainText = decodeHtmlEntitiesBasic(strippedHtml)
      .split(/\n{2,}/)
      .map((line) => line.replace(/\s+/g, ' ').trim())
      .filter((line) => line.length >= 25)
      .join('\n\n')
      .slice(0, 150000);

    const wordCount = plainText.split(/\s+/).filter(Boolean).length;
    if (wordCount < 15) {
      throw new Error('A página consultada não possui texto acadêmico/editorial suficiente para comparação.');
    }

    return {
      title: cleanTitle || parsed.hostname,
      url: currentUrl,
      text: plainText,
      wordCount,
    };
  }

  throw new Error('Limite de redirecionamentos excedido ao consultar URL.');
}

app.post('/api/antiplagiarism/fetch-url', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    const authUser = token ? await verifyFirebaseIdToken(token) : null;
    const forwardedIpHeader = req.headers['x-forwarded-for'];
    const rawForwardedIp = Array.isArray(forwardedIpHeader)
      ? forwardedIpHeader[0]
      : typeof forwardedIpHeader === 'string'
      ? forwardedIpHeader.split(',')[0]
      : '';
    const clientIp = (rawForwardedIp || req.ip || 'unknown').trim().slice(0, 64);

    const rateKey = authUser?.uid ? `url-uid:${authUser.uid}` : `url-ip:${clientIp}`;
    const rateCheck = checkAntiplagiarismRateLimit(rateKey, 20, 10 * 60 * 1000);
    if (!rateCheck.allowed) {
      return res.status(429).json({
        error: `Limite de extrações atingido. Aguarde ${rateCheck.retryAfter}s.`,
      });
    }

    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!rawUrl || rawUrl.length < 4 || rawUrl.length > 500) {
      return res.status(400).json({ error: 'Informe uma URL pública (HTTP/HTTPS) ou identificador DOI válido.' });
    }

    const extracted = await resolvePublicDoiOrUrlText(rawUrl);
    return res.json(extracted);
  } catch (err: any) {
    const msg = err?.message || 'Erro ao extrair texto da URL informada.';
    const status = msg.includes('SSRF') || msg.includes('bloqueada') || msg.includes('bloqueado') ? 403 : 400;
    return res.status(status).json({ error: msg });
  }
});

// =============================================================
// 5. Rota Antiplágio & Análise de TCC (4.1.1.8P.5 & 4.1.1.RW.5)
// Protegida por Token de ID Firebase, Limite de Taxa e Restrições de Tamanho
// =============================================================
app.post('/api/antiplagiarism/analyze', async (req: Request, res: Response) => {
  try {
    // 0. Autenticação Opcional (Verificação Gratuita Aberta Estilo Plagius + Limite de Taxa Seguro)
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    let authUser: { uid: string; email?: string } | null = null;
    if (token) {
      authUser = await verifyFirebaseIdToken(token);
    }
    const isFreeGuestMode = !authUser || !authUser.uid;
    const forwardedIpHeader = req.headers['x-forwarded-for'];
    const rawForwardedIp = Array.isArray(forwardedIpHeader)
      ? forwardedIpHeader[0]
      : typeof forwardedIpHeader === 'string'
      ? forwardedIpHeader.split(',')[0]
      : '';
    const clientIp = (rawForwardedIp || req.ip || 'unknown').trim().slice(0, 64);

    // 0.1 Limite de Requisições por Usuário ou IP (15 req / 10min autenticado, 10 req / 10min gratuito por IP)
    const rateKey = authUser?.uid ? `uid:${authUser.uid}` : `ip:${clientIp}`;
    const maxReqs = authUser?.uid ? 15 : 10;
    const rateCheck = checkAntiplagiarismRateLimit(rateKey, maxReqs, 10 * 60 * 1000);
    if (!rateCheck.allowed) {
      return res.status(429).json({
        error: `Limite de requisições excedido. Aguarde ${rateCheck.retryAfter} segundos para realizar uma nova verificação gratuita.`,
        retryAfter: rateCheck.retryAfter,
      });
    }

    // 0.2 Validação do Corpo da Requisição e Limite de Tamanho (Payload Limit: máx. 300.000 caracteres)
    const {
      text,
      title = 'Trabalho de Conclusão de Curso (TCC)',
      studentName = 'Estudante Não Informado',
      advisorName = 'Orientador Acadêmico',
      advisorEmail = '',
      advisorUid = '',
      course = 'Graduação / Pós-Graduação',
      referenceText = '',
      referenceTitle = 'Documento-Base de Comparação',
      referenceDocuments = [],
      referenceUrls = [],
      paragraphPages = [],
      pdfPagesCount,
      removedHeadersFootersCount,
      pdfHiddenLayersCount,
      options = {},
    } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'O texto do trabalho para análise deve ser fornecido como string.' });
    }

    if (text.length > 300000) {
      return res.status(413).json({
        error: `Documento muito extenso (${text.length.toLocaleString('pt-BR')} caracteres). O limite máximo permitido para processamento é de 300.000 caracteres (aprox. 50.000 palavras).`,
      });
    }

    if (text.trim().length < 15) {
      return res.status(400).json({ error: 'O texto do documento deve conter ao menos 15 caracteres para permitir uma análise minimamente significativa.' });
    }

    const safeReferenceText =
      typeof referenceText === 'string' && referenceText.trim().length >= 25
        ? referenceText.slice(0, 150000).trim()
        : '';
    const safeReferenceTitle =
      typeof referenceTitle === 'string' && referenceTitle.trim()
        ? referenceTitle.trim().slice(0, 180)
        : 'Documento-Base de Comparação';

    const safeReferenceDocs: Array<{ title: string; text: string }> = Array.isArray(referenceDocuments)
      ? referenceDocuments
          .filter(
            (d: any) =>
              d &&
              typeof d.text === 'string' &&
              d.text.trim().length >= 25
          )
          .slice(0, 4)
          .map((d: any, idx: number) => ({
            title:
              typeof d.title === 'string' && d.title.trim()
                ? d.title.trim().slice(0, 180)
                : `Documento-Base PDF #${idx + 1}`,
            text: d.text.slice(0, 150000).trim(),
          }))
      : [];

    const sanitizedParagraphPages: number[] = Array.isArray(paragraphPages)
      ? paragraphPages.map((n: any) => (typeof n === 'number' && n >= 1 ? Math.round(n) : 0))
      : [];

    // 0.3 Configurações Ativas da Extensão plagiarism-checker (4.1.1.RW.5)
    const similarityAlertThreshold = typeof options.similarityAlertThreshold === 'number' ? options.similarityAlertThreshold : 15;
    const abntStrictMode = options.abntStrictMode !== false;
    const geminiDeepSemantic = options.geminiDeepSemantic !== false;
    const enableParaphraseDetection = options.enableParaphraseDetection !== false;
    const checkSelfPlagiarism = options.checkSelfPlagiarism !== false;
    const checkReferencesNbr6023 = options.checkReferencesNbr6023 !== false;
    const excludeReferencesFromScore = options.excludeReferencesFromScore !== false;
    const checkStylometryAndConsistency = options.checkStylometryAndConsistency !== false;
    const sanitizedIgnoredDomains: string[] = Array.isArray(options.ignoredDomains)
      ? options.ignoredDomains
          .filter((d: unknown): d is string => typeof d === 'string')
          .map((d: string) => d.trim())
          .filter((d: string) => d.length >= 3 && d.length <= 120)
          .slice(0, 20)
      : [];

    // 1. Divisão estruturada do documento em parágrafos com ID explícito, paginação PDF e detecção de seções bibliográficas/pré-textuais
    const rawParagraphs = text
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 20);

    if (rawParagraphs.length === 0) {
      return res.status(400).json({ error: 'O documento não contém parágrafos legíveis para análise.' });
    }

    let searchOffset = 0;
    const taggedParagraphs = rawParagraphs.map((pText, idx) => {
      const foundPos = text.indexOf(pText, searchOffset);
      if (foundPos !== -1) searchOffset = foundPos + pText.length;
      const secClass = excludeReferencesFromScore
        ? classifyPreTextualOrReferencesParagraph(pText, text, foundPos)
        : { excluded: false };
      const mappedPage = sanitizedParagraphPages[idx] && sanitizedParagraphPages[idx] >= 1
        ? sanitizedParagraphPages[idx]
        : typeof pdfPagesCount === 'number' && pdfPagesCount > 1
        ? Math.min(pdfPagesCount, Math.max(1, Math.ceil(((idx + 1) / rawParagraphs.length) * pdfPagesCount)))
        : undefined;
      return {
        id: `p-${idx + 1}`,
        paragraphNumber: idx + 1,
        pageNumber: mappedPage,
        text: pText,
        isExcludedSection: secClass.excluded,
        excludedSectionReason: secClass.reason,
      };
    });

    const pageByParagraphNumber = new Map<number, number>();
    for (const tp of taggedParagraphs) {
      if (tp.pageNumber) pageByParagraphNumber.set(tp.paragraphNumber, tp.pageNumber);
    }

    // 2. Consulta Multi-Tópico (5 blocos pelo TCC) a Fontes Reais Externas e Internas (incl. SciELO PT e PubMed)
    const sourceStatusList: SourceStatusReport[] = [];
    const allSourceDocuments: SourceQueryResult[] = [];

    const searchQueries = extractSearchQueriesFromDocument(title, taggedParagraphs, 5);
    const activeQueries = searchQueries.length > 0 ? searchQueries.slice(0, 5) : [title];
    const topicKeywords = Array.from(
      new Set(
        activeQueries
          .join(' ')
          .split(/\s+/)
          .map((w: string) => normalizeText(w))
          .filter((w: string) => w.length > 3)
      )
    );

    function deduplicateSources(items: SourceQueryResult[]): SourceQueryResult[] {
      const seen = new Set<string>();
      const out: SourceQueryResult[] = [];
      for (const item of items) {
        const key = (item.url || item.title || '').trim().toLowerCase();
        if (!key || seen.has(key)) continue;
        seen.add(key);
        out.push(item);
      }
      return out;
    }

    async function runMultiQuery<T extends { sources: SourceQueryResult[]; error?: string; latencyMs: number }>(
      fetcher: (q: string) => Promise<T>
    ): Promise<{ sources: SourceQueryResult[]; error?: string; latencyMs: number }> {
      const start = Date.now();
      const responses = await Promise.all(activeQueries.map((q) => fetcher(q)));
      const combined = deduplicateSources(responses.flatMap((r) => r.sources));
      const errors = responses.map((r) => r.error).filter(Boolean);
      return {
        sources: combined,
        error: combined.length === 0 && errors.length > 0 ? errors[0] : undefined,
        latencyMs: Date.now() - start,
      };
    }

    // Helper interno para carregar artigos da própria Wiki no Firestore ranqueados por relevância de palavras-chave
    async function fetchFirestoreWikiArticles(keywords: string[]): Promise<{ sources: SourceQueryResult[]; error?: string; latencyMs: number }> {
      const start = Date.now();
      try {
        const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
        if (!fs.existsSync(configPath)) {
          return { sources: [], error: 'Arquivo firebase-applet-config.json não localizado no servidor', latencyMs: 0 };
        }
        const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        const { initializeApp, getApps } = await import('firebase/app');
        const { getAuth, signInAnonymously } = await import('firebase/auth');
        const { getFirestore, collection, getDocs, limit, query } = await import('firebase/firestore');

        const appName = 'wiki-similarity-internal';
        const fbApp = getApps().find((a) => a.name === appName) || initializeApp(cfg, appName);
        const auth = getAuth(fbApp);
        if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
        const db = getFirestore(fbApp, cfg.firestoreDatabaseId);

        const [pagesSnap, articlesSnap, academicSnap] = await Promise.all([
          getDocs(query(collection(db, 'pages'), limit(50))).catch(() => ({ forEach: () => {} })),
          getDocs(query(collection(db, 'articles'), limit(50))).catch(() => ({ forEach: () => {} })),
          getDocs(query(collection(db, 'academic_publications'), limit(50))).catch(() => ({ forEach: () => {} })),
        ]);

        const candidates: Array<{ item: SourceQueryResult; score: number }> = [];
        const seen = new Set<string>();

        const scoreDoc = (docTitle: string, docContent: string): number => {
          if (keywords.length === 0) return 1;
          const haystack = normalizeText(`${docTitle} ${docContent.slice(0, 2000)}`);
          let hits = 0;
          for (const kw of keywords) {
            if (kw.length >= 4 && haystack.includes(kw)) hits++;
          }
          return hits;
        };

        (pagesSnap as any).forEach((doc: any) => {
          const data = doc.data();
          const pTitle = data.title || doc.id;
          const pContent = data.content || data.body || data.markdown || '';
          if (pContent && !seen.has(pTitle)) {
            seen.add(pTitle);
            candidates.push({
              score: scoreDoc(pTitle, pContent),
              item: {
                sourceName: 'Acervo Local da Wiki (Firestore: pages)',
                sourceType: 'firestore',
                title: pTitle,
                content: `${pTitle}. ${pContent}`,
                url: `/wiki/${encodeURIComponent(pTitle.replace(/\s+/g, '_'))}`,
              },
            });
          }
        });

        (articlesSnap as any).forEach((doc: any) => {
          const data = doc.data();
          const aTitle = data.title || data.name || doc.id;
          const aContent = data.content || data.text || '';
          if (aContent && !seen.has(aTitle)) {
            seen.add(aTitle);
            candidates.push({
              score: scoreDoc(aTitle, aContent),
              item: {
                sourceName: 'Enciclopédia WikiWorldWeb (Firestore: articles)',
                sourceType: 'firestore',
                title: aTitle,
                content: `${aTitle}. ${aContent}`,
                url: `/artigo/${encodeURIComponent(aTitle.replace(/\s+/g, '_'))}`,
              },
            });
          }
        });

        (academicSnap as any).forEach((doc: any) => {
          const data = doc.data();
          const acTitle = data.title || doc.id;
          const acContent = [data.abstract, data.content, data.summary, data.body].filter(Boolean).join('. ');
          if (acContent && !seen.has(acTitle)) {
            seen.add(acTitle);
            candidates.push({
              score: scoreDoc(acTitle, acContent),
              item: {
                sourceName: 'Repositório Acadêmico Interno (Firestore: academic_publications)',
                sourceType: 'firestore',
                title: acTitle,
                content: `${acTitle}. ${acContent}`,
                url: data.url || `/academico/${encodeURIComponent(doc.id)}`,
              },
            });
          }
        });

        candidates.sort((a, b) => b.score - a.score);
        const filtered = candidates.filter((c) => c.score > 0);
        const selected = (filtered.length > 0 ? filtered : candidates).slice(0, 30).map((c) => c.item);

        return { sources: selected, latencyMs: Date.now() - start };
      } catch (err: any) {
        return { sources: [], error: err?.message || String(err), latencyMs: Date.now() - start };
      }
    }

    async function runThrottledPubmedQueries(): Promise<{
      sources: SourceQueryResult[];
      error?: string;
      latencyMs: number;
    }> {
      const start = Date.now();
      const topQueries = activeQueries.slice(0, 2);
      const collected: SourceQueryResult[] = [];
      const errors: string[] = [];
      for (let i = 0; i < topQueries.length; i++) {
        if (i > 0) await new Promise((resolve) => setTimeout(resolve, 420));
        const resItem = await fetchPubmedSources(topQueries[i], 3, 9500);
        collected.push(...resItem.sources);
        if (resItem.error) errors.push(resItem.error);
      }
      const combined = deduplicateSources(collected);
      return {
        sources: combined,
        error: combined.length === 0 && errors.length > 0 ? errors[0] : undefined,
        latencyMs: Date.now() - start,
      };
    }

    // Executa consultas concorrentes às 11 bases abertas + Google Search Grounding (12 fontes)
    const [
      wikiPtRes,
      wikiEnRes,
      firestoreRes,
      crossrefRes,
      openalexRes,
      arxivRes,
      doajRes,
      semanticRes,
      scieloPtRes,
      pubmedRes,
      europePmcRes,
    ] = await Promise.all([
      runMultiQuery((q) => fetchWikipediaPtSources(q, 3)),
      runMultiQuery((q) => fetchWikipediaEnSources(q, 3)),
      fetchFirestoreWikiArticles(topicKeywords),
      runMultiQuery((q) => fetchCrossrefSources(q, 3)),
      runMultiQuery((q) => fetchOpenAlexSources(q, 3)),
      runMultiQuery((q) => fetchArxivSources(q, 3)),
      runMultiQuery((q) => fetchDoajSources(q, 3)),
      runMultiQuery((q) => fetchSemanticScholarSources(q, 3)),
      runMultiQuery((q) => fetchScieloPtSources(q, 3)),
      runThrottledPubmedQueries(),
      runMultiQuery((q) => fetchEuropePmcSources(q, 3)),
    ]);

    sourceStatusList.push({
      source: 'wikipedia',
      displayName: 'Wikipédia Lusófona (MediaWiki pt.wikipedia.org)',
      status: wikiPtRes.error ? 'failed' : wikiPtRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: wikiPtRes.sources.length,
      error: wikiPtRes.error,
      latencyMs: wikiPtRes.latencyMs,
    });
    allSourceDocuments.push(...wikiPtRes.sources);

    sourceStatusList.push({
      source: 'wikipedia_en',
      displayName: 'Wikipedia English (MediaWiki en.wikipedia.org)',
      status: wikiEnRes.error ? 'failed' : wikiEnRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: wikiEnRes.sources.length,
      error: wikiEnRes.error,
      latencyMs: wikiEnRes.latencyMs,
    });
    allSourceDocuments.push(...wikiEnRes.sources);

    sourceStatusList.push({
      source: 'firestore',
      displayName: 'Acervo da Própria Wiki & Repositório Acadêmico (Firestore)',
      status: firestoreRes.error ? 'failed' : firestoreRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: firestoreRes.sources.length,
      error: firestoreRes.error,
      latencyMs: firestoreRes.latencyMs,
    });
    allSourceDocuments.push(...firestoreRes.sources);

    sourceStatusList.push({
      source: 'crossref',
      displayName: 'Crossref (DOIs, Títulos e Resumos Acadêmicos)',
      status: crossrefRes.error ? 'failed' : crossrefRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: crossrefRes.sources.length,
      error: crossrefRes.error,
      latencyMs: crossrefRes.latencyMs,
    });
    allSourceDocuments.push(...crossrefRes.sources);

    sourceStatusList.push({
      source: 'openalex',
      displayName: 'OpenAlex (Base Global de Artigos Científicos)',
      status: openalexRes.error ? 'failed' : openalexRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: openalexRes.sources.length,
      error: openalexRes.error,
      latencyMs: openalexRes.latencyMs,
    });
    allSourceDocuments.push(...openalexRes.sources);

    sourceStatusList.push({
      source: 'scielo_pt',
      displayName: 'SciELO / Literatura Lusófona (OpenAlex PT)',
      status: scieloPtRes.error ? 'failed' : scieloPtRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: scieloPtRes.sources.length,
      error: scieloPtRes.error,
      latencyMs: scieloPtRes.latencyMs,
    });
    allSourceDocuments.push(...scieloPtRes.sources);

    sourceStatusList.push({
      source: 'arxiv',
      displayName: 'arXiv.org (Preprints Científicos e Computação)',
      status: arxivRes.error ? 'failed' : arxivRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: arxivRes.sources.length,
      error: arxivRes.error,
      latencyMs: arxivRes.latencyMs,
    });
    allSourceDocuments.push(...arxivRes.sources);

    sourceStatusList.push({
      source: 'doaj',
      displayName: 'DOAJ (Periódicos Científicos de Acesso Aberto)',
      status: doajRes.error ? 'failed' : doajRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: doajRes.sources.length,
      error: doajRes.error,
      latencyMs: doajRes.latencyMs,
    });
    allSourceDocuments.push(...doajRes.sources);

    sourceStatusList.push({
      source: 'semantic_scholar',
      displayName: 'Semantic Scholar Graph API (200M+ Artigos Científicos)',
      status: semanticRes.error ? 'failed' : semanticRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: semanticRes.sources.length,
      error: semanticRes.error,
      latencyMs: semanticRes.latencyMs,
    });
    allSourceDocuments.push(...semanticRes.sources);

    sourceStatusList.push({
      source: 'pubmed',
      displayName: 'PubMed / MEDLINE (NCBI E-utilities Biomédicas)',
      status: pubmedRes.error ? 'failed' : pubmedRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: pubmedRes.sources.length,
      error: pubmedRes.error,
      latencyMs: pubmedRes.latencyMs,
    });
    allSourceDocuments.push(...pubmedRes.sources);

    sourceStatusList.push({
      source: 'europe_pmc',
      displayName: 'Europe PMC (EMBL-EBI Open Science & PMC)',
      status: europePmcRes.error ? 'failed' : europePmcRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: europePmcRes.sources.length,
      error: europePmcRes.error,
      latencyMs: europePmcRes.latencyMs,
    });
    allSourceDocuments.push(...europePmcRes.sources);

    const safeRefUrls: string[] = Array.isArray(referenceUrls)
      ? referenceUrls.filter((u: unknown): u is string => typeof u === 'string' && u.trim().length >= 4).slice(0, 3)
      : [];

    const fetchedUrlDocs: Array<{ title: string; text: string; url?: string }> = [];
    if (safeRefUrls.length > 0) {
      const settledUrls = await Promise.allSettled(safeRefUrls.map((u) => resolvePublicDoiOrUrlText(u)));
      for (const s of settledUrls) {
        if (s.status === 'fulfilled' && s.value.text) {
          fetchedUrlDocs.push({ title: s.value.title, text: s.value.text, url: s.value.url });
        }
      }
    }

    const combinedCustomRefs: Array<{ title: string; text: string; url?: string }> = [
      ...(safeReferenceText ? [{ title: safeReferenceTitle, text: safeReferenceText }] : []),
      ...safeReferenceDocs,
      ...fetchedUrlDocs,
    ];

    if (combinedCustomRefs.length > 0) {
      for (const refDocItem of [...combinedCustomRefs].reverse()) {
        allSourceDocuments.unshift({
          sourceName: 'Documento-Base de Referência Fornecido',
          sourceType: 'custom_reference',
          title: refDocItem.title,
          content: refDocItem.text,
        });
      }
      sourceStatusList.push({
        source: 'custom_reference',
        displayName: `Comparação Direta (${combinedCustomRefs.map((d) => d.title.slice(0, 25)).join(', ')})`,
        status: 'success',
        itemsCount: combinedCustomRefs.length,
        latencyMs: 1,
      });
    }

    // 3. Extração de frases características de cada parágrafo para busca literal via Google Search Grounding
    const groundingStart = Date.now();
    let groundingError: string | undefined;
    let groundingMatchesCount = 0;
    const allCharacteristicPhrases: string[] = [];

    for (const p of taggedParagraphs) {
      const phrases = extractCharacteristicPhrases(p.text);
      for (const phrase of phrases) {
        if (phrase && phrase.length >= 18 && !allCharacteristicPhrases.includes(phrase)) {
          allCharacteristicPhrases.push(phrase);
        }
      }
    }

    let geminiQuotaExhausted = false;
    if (allCharacteristicPhrases.length > 0) {
      try {
        const ai = getGemini();
        const sampledPhrases = allCharacteristicPhrases.slice(0, 8);
        const searchPrompt = `Pesquise na internet correspondências e fontes acadêmicas para as seguintes passagens:\n${sampledPhrases.map((q) => `"${q}"`).join('\n')}\nCite textualmente trechos correspondentes e aponte as publicações encontradas.`;

        const { response } = await generateWithFallback(
          ai,
          'gemini-4-hydrogen',
          {
            contents: searchPrompt,
            config: {
              tools: [{ googleSearch: {} }],
            },
          },
          30000,
          { respectQuotaCooldown: true }
        );

        const groundingMeta = (response as any)?.candidates?.[0]?.groundingMetadata;
        const supports: any[] = Array.isArray(groundingMeta?.groundingSupports) ? groundingMeta.groundingSupports : [];
        const responseText: string = typeof response?.text === 'string' ? response.text : '';

        if (groundingMeta && Array.isArray(groundingMeta.groundingChunks)) {
          groundingMeta.groundingChunks.forEach((chunk: any, chunkIdx: number) => {
            if (chunk?.web && chunk.web.uri) {
              const gTitle = chunk.web.title || 'Artigo / Repositório Web';
              const gSnippet = chunk.web.snippet || '';
              const supportTexts = supports
                .filter((s) => Array.isArray(s?.groundingChunkIndices) && s.groundingChunkIndices.includes(chunkIdx))
                .map((s) => s?.segment?.text)
                .filter(Boolean);

              const combinedContent = [gTitle, gSnippet, ...supportTexts]
                .filter(Boolean)
                .join(' ')
                .trim();

              const finalGContent =
                combinedContent.split(/\s+/).length >= 12 || !responseText
                  ? combinedContent
                  : `${combinedContent} ${responseText.slice(0, 1200)}`.trim();

              allSourceDocuments.push({
                sourceName: 'Google Search Grounding (Frases entre aspas)',
                sourceType: 'web',
                title: gTitle,
                url: chunk.web.uri,
                content: finalGContent,
              });
              groundingMatchesCount++;
            }
          });
        }
      } catch (gErr: any) {
        const formatted = formatGeminiErrorMessage(gErr);
        if (formatted.status === 429) {
          geminiQuotaExhausted = true;
        }
        groundingError = formatted.message;
      }
    }

    sourceStatusList.push({
      source: 'google_grounding',
      displayName: 'Google Search Grounding (Frases Características entre Aspas)',
      status: groundingError ? 'failed' : groundingMatchesCount > 0 ? 'success' : 'no_matches',
      itemsCount: groundingMatchesCount,
      error: groundingError,
      latencyMs: Date.now() - groundingStart,
    });

    // Deduplica fontes agregadas e aplica filtro de domínios ignorados antes de gerar shingles
    let uniqueAllSources = filterSourcesByIgnoredDomains(
      deduplicateSources(allSourceDocuments),
      sanitizedIgnoredDomains
    );

    // 4. Preparação determinística dos documentos de fonte com Winnowing (k=5, k=3, skip-grams, radicais e conceitos multilíngues)
    let preparedSources: PreparedSourceDocument[] = uniqueAllSources.map((src) =>
      prepareSourceDocument(src.title, src.content, src.url, src.sourceType, 5, 4, {
        doi: src.doi,
        publishedYear: src.publishedYear,
        authors: src.authors,
      })
    );

    // 4.1 Auditoria Forense Anti-Evasão (homóglifos, zero-width, bidi, citações anômalas + camadas ocultas PDF)
    const forensicIntegrity = analyzeForensicIntegrity(text, taggedParagraphs);
    const safeHiddenPdfLayersCount =
      typeof pdfHiddenLayersCount === 'number' && pdfHiddenLayersCount > 0
        ? Math.round(pdfHiddenLayersCount)
        : 0;
    if (safeHiddenPdfLayersCount > 0) {
      forensicIntegrity.pdfHiddenLayersCount = safeHiddenPdfLayersCount;
      forensicIntegrity.integrityScore = Math.max(
        0,
        forensicIntegrity.integrityScore - Math.min(40, safeHiddenPdfLayersCount * 2)
      );
      if (forensicIntegrity.status === 'limpo') {
        forensicIntegrity.status =
          safeHiddenPdfLayersCount >= 8 ? 'manipulacao_detectada' : 'suspeita_evasao';
      }
      forensicIntegrity.summary = `${forensicIntegrity.summary} Além disso, o escudo PDF expurgou ${safeHiddenPdfLayersCount} fragmento(s) oculto(s) (microfonte <2.8pt ou texto fora da página).`;
    }

    // 4.2 Estilometria determinística & Consistência NBR 10520:2023 (calculada antes para priorizar Passagem 2)
    const stylometryAudit = checkStylometryAndConsistency
      ? analyzeStylometryAndConsistency(text, taggedParagraphs)
      : undefined;
    const shiftParagraphMap = new Map(
      (stylometryAudit?.stylometry.stylisticShiftParagraphs || []).map((s) => [s.paragraphNumber, s])
    );

    // 5. Comparação determinística Passagem 1 por parágrafo
    const deterministicAnalyses: ParagraphSimilarityAnalysis[] = taggedParagraphs.map((p) => {
      if (p.isExcludedSection) {
        const words = tokenizeWords(normalizeText(p.text));
        return {
          paragraphId: p.id,
          paragraphNumber: p.paragraphNumber,
          originalText: p.text,
          normalizedText: normalizeText(p.text),
          wordCount: words.length,
          shingleCount: 0,
          containmentPercent: 0,
          jaccardPercent: 0,
          lexicalOverlapPercent: 0,
          shingle3Percent: 0,
          skipGramPercent: 0,
          crossLingualPercent: 0,
          synonymParaphrasePercent: 0,
          isLegitimateCitation: false,
          isExcludedSection: true,
          excludedSectionReason: p.excludedSectionReason,
          citationType: 'none',
          matchingExcerpts: [],
          matchedSources: [],
          characteristicPhrases: [],
          sentences: [],
        };
      }
      return analyzeParagraphDeterministically(p.id, p.paragraphNumber, p.text, preparedSources, 5, 4);
    });

    // 5.0 Passagem 2 Adaptativa: consulta frases características de parágrafos densos/estilometricamente anômalos ainda sem match
    const activeQueriesSet = new Set(activeQueries.map((q) => normalizeText(q)));
    const pass2Candidates = deterministicAnalyses
      .filter(
        (d) =>
          !d.isExcludedSection &&
          !d.isLegitimateCitation &&
          d.containmentPercent === 0 &&
          d.lexicalOverlapPercent < 40 &&
          (d.skipGramPercent || 0) < 35 &&
          (d.synonymParaphrasePercent || 0) < 40 &&
          d.wordCount >= 20
      )
      .sort((a, b) => {
        const aShift = shiftParagraphMap.has(a.paragraphNumber) ? 1 : 0;
        const bShift = shiftParagraphMap.has(b.paragraphNumber) ? 1 : 0;
        return bShift - aShift || b.wordCount - a.wordCount;
      })
      .slice(0, 3);

    if (pass2Candidates.length > 0) {
      const pass2Queries: string[] = [];
      for (const cand of pass2Candidates) {
        const seedPhrase = cand.characteristicPhrases?.[0] || cand.originalText.slice(0, 90);
        const qTokens = tokenizeWords(normalizeText(seedPhrase))
          .filter((w) => w.length >= 4 && !/^\d+$/.test(w))
          .slice(0, 6)
          .join(' ');
        if (qTokens.length >= 12 && !activeQueriesSet.has(qTokens) && !pass2Queries.includes(qTokens)) {
          pass2Queries.push(qTokens);
        }
      }

      if (pass2Queries.length > 0) {
        const pass2Results = await Promise.all(
          pass2Queries.flatMap((pq) => [
            fetchWikipediaPtSources(pq, 2, 6000),
            fetchCrossrefSources(pq, 2, 6000),
            fetchScieloPtSources(pq, 2, 6000),
          ])
        );
        const pass2RawSources = filterSourcesByIgnoredDomains(
          deduplicateSources(pass2Results.flatMap((r) => r.sources)),
          sanitizedIgnoredDomains
        );
        const existingUrlKeys = new Set(
          uniqueAllSources.map((s) => (s.url || s.title || '').trim().toLowerCase())
        );
        const freshSources = pass2RawSources.filter(
          (s) => !existingUrlKeys.has((s.url || s.title || '').trim().toLowerCase())
        );
        if (freshSources.length > 0) {
          uniqueAllSources = [...uniqueAllSources, ...freshSources];
          const freshPrepared = freshSources.map((src) =>
            prepareSourceDocument(src.title, src.content, src.url, src.sourceType, 5, 4, {
              doi: src.doi,
              publishedYear: src.publishedYear,
              authors: src.authors,
            })
          );
          preparedSources = [...preparedSources, ...freshPrepared];
          for (let i = 0; i < deterministicAnalyses.length; i++) {
            const cur = deterministicAnalyses[i];
            if (!cur.isExcludedSection && !cur.isLegitimateCitation && cur.containmentPercent === 0) {
              deterministicAnalyses[i] = analyzeParagraphDeterministically(
                cur.paragraphId,
                cur.paragraphNumber,
                cur.originalText,
                preparedSources,
                5,
                4
              );
            }
          }
        }
      }
    }

    // 5.1 Detecção de autoplágio / duplicação interna entre parágrafos do corpo do TCC
    const bodyParagraphsForInternalDup = taggedParagraphs.filter((p) => !p.isExcludedSection);
    const selfDuplicationResult = checkSelfPlagiarism
      ? detectInternalSelfDuplication(bodyParagraphsForInternalDup, 45)
      : { pairs: [], byParagraphNumber: new Map() };

    // 5.2 Auditoria cruzada NBR 10520 <-> NBR 6023
    const abntCrossReferenceAudit = checkReferencesNbr6023
      ? auditAbntCitationsAndReferences(text)
      : undefined;

    // 5.4 Sumário da comparação direta contra Documento-Base (se fornecido)
    let referenceComparisonSummary:
      | {
          referenceTitle: string;
          referenceWordCount: number;
          matchedParagraphsCount: number;
          maxContainmentPercent: number;
          avgContainmentPercent: number;
        }
      | undefined;
    if (combinedCustomRefs.length > 0) {
      const refMatches = deterministicAnalyses
        .map((d) => d.matchedSources.find((m) => m.sourceType === 'custom_reference'))
        .filter((m): m is NonNullable<typeof m> => Boolean(m));
      const maxC = refMatches.reduce((mx, m) => Math.max(mx, m.containmentPercent), 0);
      const avgC =
        refMatches.length > 0
          ? Math.round(refMatches.reduce((sum, m) => sum + m.containmentPercent, 0) / refMatches.length)
          : 0;
      const totalRefWords = combinedCustomRefs.reduce(
        (sum, d) => sum + d.text.split(/\s+/).filter(Boolean).length,
        0
      );
      referenceComparisonSummary = {
        referenceTitle:
          combinedCustomRefs.length === 1
            ? combinedCustomRefs[0].title
            : `${combinedCustomRefs.length} documentos-base comparados`,
        referenceWordCount: totalRefWords,
        matchedParagraphsCount: refMatches.length,
        maxContainmentPercent: maxC,
        avgContainmentPercent: avgC,
      };
    }

    // 6. Score Geral Ponderado pelo número de palavras dos parágrafos auditados + Média Lexical
    const { overallSimilarityScore, totalWords } = calculateWeightedOverallSimilarity(
      deterministicAnalyses,
      excludeReferencesFromScore
    );
    const originalityScore = Math.max(0, 100 - overallSimilarityScore);

    let lexicalWeightSum = 0;
    let synonymWeightSum = 0;
    let lexicalWordsSum = 0;
    for (const d of deterministicAnalyses) {
      if (!d.isLegitimateCitation && !d.isExcludedSection) {
        lexicalWeightSum += (d.lexicalOverlapPercent || 0) * d.wordCount;
        synonymWeightSum += (d.synonymParaphrasePercent || 0) * d.wordCount;
        lexicalWordsSum += d.wordCount;
      }
    }
    const averageLexicalOverlapScore = lexicalWordsSum > 0 ? Math.round(lexicalWeightSum / lexicalWordsSum) : 0;
    const averageSynonymParaphraseScore = lexicalWordsSum > 0 ? Math.round(synonymWeightSum / lexicalWordsSum) : 0;

    // 7. Parecer pedagógico e correções ABNT com Gemini 4 Hydrogen (ignora chamada extra se cota acabou no grounding)
    const explanationsMap = new Map<string, any>();
    if (geminiDeepSemantic && !geminiQuotaExhausted) {
      try {
        const ai = getGemini();
        const explainPayload = deterministicAnalyses
          .filter((d) => !d.isExcludedSection)
          .map((d) => {
          const selfMatch = selfDuplicationResult.byParagraphNumber.get(d.paragraphNumber);
          return {
            id: d.paragraphId,
            text: d.originalText,
            containmentPercent: d.containmentPercent,
            lexicalOverlapPercent: enableParaphraseDetection ? d.lexicalOverlapPercent : 0,
            shingle3Percent: enableParaphraseDetection ? d.shingle3Percent : 0,
            skipGramPercent: enableParaphraseDetection ? d.skipGramPercent || 0 : 0,
            crossLingualPercent: enableParaphraseDetection ? d.crossLingualPercent || 0 : 0,
            synonymParaphrasePercent: enableParaphraseDetection ? d.synonymParaphrasePercent || 0 : 0,
            selfDuplicationMatch: selfMatch || null,
            citationType: d.citationType,
            isLegitimateCitation: d.isLegitimateCitation,
            citationDetails: d.citationDetails,
            matchingExcerpts: d.matchingExcerpts.slice(0, 2).map((e) => ({
              matchedText: e.matchedText,
              sourceName: e.sourceName,
            })),
            matchedSources: d.matchedSources.slice(0, 2).map((s) => ({
              title: s.title,
              containmentPercent: s.containmentPercent,
              lexicalOverlapPercent: s.lexicalOverlapPercent,
              skipGramPercent: s.skipGramPercent,
              crossLingualPercent: s.crossLingualPercent,
              synonymParaphrasePercent: s.synonymParaphrasePercent,
            })),
          };
        });

        const explainPrompt = `Você é um avaliador de integridade acadêmica e especialista em normas ABNT (NBR 10520 e NBR 6023).
O motor determinístico de similaridade textual calculou contenção de shingles (k=5 e k=3), sobreposição lexical por radicais (detecção de paráfrase) e duplicação interna para o TCC "${title}".
Sua função é gerar EXCLUSIVAMENTE explicações pedagógicas para o orientador e sugestões de correção ABNT para cada parágrafo.
Configurações ativas: abntStrictMode=${abntStrictMode}, similarityAlertThreshold=${similarityAlertThreshold}%, enableParaphraseDetection=${enableParaphraseDetection}.

REGRAS RÍGIDAS:
- NUNCA modifique ou invente porcentagens de similaridade.
- Se isLegitimateCitation for true, mantenha status "regular".
- Se containmentPercent >= ${similarityAlertThreshold} e isLegitimateCitation for false, aponte risco de atenção do orientador ou cópia literal.
- Se lexicalOverlapPercent >= 48 ou shingle3Percent >= 25 sem citação de autor/ano, aponte possível paráfrase não atribuída ("possivel_parafrase_nao_atribuida").
- Se selfDuplicationMatch estiver presente com similarityPercent >= 55, aponte duplicação interna ("autoplagio_duplicacao_interna").
- Para cada item com 'id', forneça:
  - "status": "regular" | "atencao_orientador" | "inconformidade_abnt" | "risco_plagio_critico"
  - "issueType": "sem_citacao" | "citacao_direta_sem_pagina" | "citacao_longa_sem_recuo" | "possivel_parafrase_nao_atribuida" | "copia_literal_suspeita" | "referencia_incompleta" | "autoplagio_duplicacao_interna" | "nenhum"
  - "description": explicação concisa do diagnóstico
  - "advisorNote": apontamento claro e construtivo para o orientador do TCC
  - "suggestedCorrection": sugestão de reescrita em estrita conformidade com a ABNT
  - "abntRule": norma ABNT aplicável (ex: NBR 10520 item 5.1, 5.2, 5.3 ou NBR 6023)

Parágrafos auditados:
${JSON.stringify(explainPayload, null, 2)}

Retorne APENAS um JSON no seguinte formato:
{
  "explanations": [
    {
      "id": "p-1",
      "status": "regular | atencao_orientador | inconformidade_abnt | risco_plagio_critico",
      "issueType": "...",
      "description": "...",
      "advisorNote": "...",
      "suggestedCorrection": "...",
      "abntRule": "..."
    }
  ]
}`;

        const { response } = await generateWithFallback(
          ai,
          'gemini-4-hydrogen',
          {
            contents: explainPrompt,
            config: {
              systemInstruction: 'Você gera apenas pareceres pedagógicos e correções ABNT sem alterar métricas calculadas.',
              responseMimeType: 'application/json',
            },
          },
          35000,
          { respectQuotaCooldown: true }
        );

        const rawJsonText = String(response.text || '{}')
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/```\s*$/i, '')
          .trim();
        const parsed = JSON.parse(rawJsonText || '{}');
        if (Array.isArray(parsed?.explanations)) {
          for (const exp of parsed.explanations) {
            if (exp && exp.id) {
              explanationsMap.set(String(exp.id).trim(), exp);
            }
          }
        }
      } catch {
        // Adota heurísticas determinísticas ABNT silenciosamente se a cota Gemini estiver indisponível
      }
    }

    // 8. Mescla dos dados determinísticos calculados com salvaguardas e explicações pedagógicas ABNT
    let advisorAttentionCount = 0;
    let abntIssuesCount = 0;
    let criticalCount = 0;

    const criticalThreshold = Math.max(30, similarityAlertThreshold * 1.8);
    const warningThreshold = similarityAlertThreshold;

    const finalParagraphs = deterministicAnalyses.map((d) => {
      const exp = explanationsMap.get(d.paragraphId);
      const hasQuotes = /["“][^"”]{5,}["”]/.test(d.originalText);
      const hasPage = /p\.\s*\d+|pp\.\s*\d+-\d+/i.test(d.originalText);
      const hasAnyCitation = d.citationType !== 'none';
      const selfDup = selfDuplicationResult.byParagraphNumber.get(d.paragraphNumber) || null;
      const effectiveLexical = enableParaphraseDetection ? d.lexicalOverlapPercent : 0;
      const effectiveShingle3 = enableParaphraseDetection ? d.shingle3Percent : 0;
      const effectiveSkipGram = enableParaphraseDetection ? d.skipGramPercent || 0 : 0;
      const effectiveCrossLingual = enableParaphraseDetection ? d.crossLingualPercent || 0 : 0;
      const effectiveSynonym = enableParaphraseDetection ? d.synonymParaphrasePercent || 0 : 0;

      let status = exp?.status;
      let issueType = exp?.issueType;
      let description = exp?.description;
      let advisorNote = exp?.advisorNote;
      let suggestedCorrection = exp?.suggestedCorrection;
      let abntRule = exp?.abntRule;

      const shiftItem = shiftParagraphMap.get(d.paragraphNumber);

      if (d.isExcludedSection) {
        status = 'regular';
        issueType = 'nenhum';
        description = d.excludedSectionReason || 'Elemento pré-textual ou referência bibliográfica excluída do cálculo de similaridade.';
        advisorNote = 'Trecho mantido para auditoria formal NBR 6023 e excluído do percentual de plágio.';
        suggestedCorrection = d.originalText;
        abntRule = 'ABNT NBR 6023 (Seção de Referências / Elementos Pré-Textuais)';
      } else if (d.isLegitimateCitation) {
        status = 'regular';
        issueType = 'nenhum';
        description = `Citação textual direta devidamente atribuída (${d.citationDetails?.author}, ${d.citationDetails?.year}, p. ${d.citationDetails?.page}). Isenta de plágio segundo a ABNT NBR 10520.`;
        advisorNote = 'Citação regular conforme as normas ABNT NBR 10520 (autoria, data e página indicadas).';
        suggestedCorrection = d.originalText;
        abntRule = 'ABNT NBR 10520 - Citações diretas com autoria, ano e página';
      } else {
        // Salvaguardas determinísticas obrigatórias
        if (d.containmentPercent >= criticalThreshold) {
          status = 'risco_plagio_critico';
          issueType = 'copia_literal_suspeita';
          if (!description) {
            description = `Elevada contenção textual (${d.containmentPercent}% >= limite ${criticalThreshold}%) detectada em fontes consultadas sem citação formal entre aspas.`;
          }
          if (!advisorNote) {
            advisorNote = 'Exigir do estudante a inclusão de aspas e indicação da publicação de origem com página.';
          }
          if (!suggestedCorrection) {
            suggestedCorrection = `"${d.originalText}" (AUTOR, ano, p. xx).`;
          }
          abntRule = abntRule || 'ABNT NBR 10520 - Item 5.1 / Código de Ética Acadêmica';
        } else if (abntStrictMode && hasQuotes && !hasPage) {
          status = 'inconformidade_abnt';
          issueType = 'citacao_direta_sem_pagina';
          description = description || 'Citação textual direta sem indicação da página de origem (NBR 10520 item 5.1 - Modo ABNT Estrito).';
          advisorNote = advisorNote || 'Solicitar ao aluno a página exata da publicação consultada para a citação literal.';
          suggestedCorrection = suggestedCorrection || d.originalText.replace(/(\((?:[A-ZÀ-Ú\s;&.\-]+),\s*(?:19|20)\d{2}[a-z]?)(\))/g, '$1, p. xx$2');
          abntRule = 'ABNT NBR 10520 - Item 5.1 (Obrigatoriedade de indicação da página em citações diretas)';
        } else if (abntStrictMode && hasQuotes && d.wordCount > 45) {
          status = 'inconformidade_abnt';
          issueType = 'citacao_longa_sem_recuo';
          description = description || 'Citação direta com mais de 3 linhas mantida com aspas no corpo do parágrafo (NBR 10520 item 5.3).';
          advisorNote = advisorNote || 'Formatar em bloco isolado com recuo de 4 cm da margem esquerda, fonte reduzida e sem aspas.';
          suggestedCorrection = suggestedCorrection || `[Recuo 4cm, fonte 10, espaçamento simples, sem aspas]:\n${d.originalText.replace(/["“”]/g, '')}`;
          abntRule = 'ABNT NBR 10520 - Item 5.3 (Citações com mais de 3 linhas destacadas)';
        } else if (d.containmentPercent >= warningThreshold) {
          if (!status || status === 'regular') status = 'atencao_orientador';
          issueType = issueType && issueType !== 'nenhum' ? issueType : 'possivel_parafrase_nao_atribuida';
          description = description || `Contenção (${d.containmentPercent}%) atinge o limite de alerta configurado (${warningThreshold}%).`;
          advisorNote = advisorNote || 'Verificar se o estudante realizou paráfrase ou aproveitamento de fonte externa sem atribuir autoria.';
          suggestedCorrection = suggestedCorrection || `${d.originalText} (AUTOR, ano).`;
          abntRule = abntRule || 'ABNT NBR 10520 - Item 5.2 (Citações indiretas no texto acadêmico)';
        } else if (
          enableParaphraseDetection &&
          !hasAnyCitation &&
          (effectiveLexical >= 48 ||
            effectiveShingle3 >= 25 ||
            effectiveSkipGram >= 42 ||
            effectiveSynonym >= 45 ||
            effectiveCrossLingual >= 55)
        ) {
          if (!status || status === 'regular') status = 'atencao_orientador';
          issueType = 'possivel_parafrase_nao_atribuida';
          const signals: string[] = [];
          if (effectiveSynonym >= 45) signals.push(`sinonímia canônica ${effectiveSynonym}%`);
          if (effectiveLexical >= 48) signals.push(`radicais ${effectiveLexical}%`);
          if (effectiveShingle3 >= 25) signals.push(`k=3 ${effectiveShingle3}%`);
          if (effectiveSkipGram >= 42) signals.push(`skip-gram ${effectiveSkipGram}%`);
          if (effectiveCrossLingual >= 55) signals.push(`tradução EN↔PT ${effectiveCrossLingual}%`);
          description =
            description ||
            `Indício de paráfrase/tradução em mosaico ou troca de sinônimos sem atribuição de fonte (${signals.join(', ')}).`;
          advisorNote =
            advisorNote ||
            'Avaliar se o trecho reescreve ou traduz ideias de fonte consultada sem citar o autor (ABNT NBR 10520 item 5.2).';
          suggestedCorrection =
            suggestedCorrection || `Segundo Autor (ano), ${d.originalText.charAt(0).toLowerCase() + d.originalText.slice(1)}`;
          abntRule = abntRule || 'ABNT NBR 10520 - Item 5.2 (Paráfrase e Citação Indireta)';
        } else if (checkSelfPlagiarism && selfDup && selfDup.similarityPercent >= 55) {
          if (!status || status === 'regular') status = 'atencao_orientador';
          issueType = 'autoplagio_duplicacao_interna';
          description = description || `Duplicação interna relevante (${selfDup.similarityPercent}% de similaridade com o parágrafo § ${selfDup.otherParagraphNumber} do próprio TCC).`;
          advisorNote = advisorNote || `Orientar o estudante a revisar a redundância textual com o parágrafo § ${selfDup.otherParagraphNumber} para evitar repetição mecânica.`;
          suggestedCorrection = suggestedCorrection || d.originalText;
          abntRule = abntRule || 'Coesão e Originalidade Acadêmica (Redundância / Autoplágio Interno)';
        } else if (!status || !geminiDeepSemantic) {
          status = 'regular';
          issueType = 'nenhum';
          description = 'Parágrafo com redação autoral e conformidade textual.';
          advisorNote = 'Redação satisfatória para leitura do orientador.';
          suggestedCorrection = d.originalText;
          abntRule = 'ABNT NBR 10520 / NBR 6023';
        }
      }

      if (status === 'atencao_orientador') advisorAttentionCount++;
      if (status === 'inconformidade_abnt') abntIssuesCount++;
      if (status === 'risco_plagio_critico') criticalCount++;

      return {
        id: d.paragraphId,
        paragraphNumber: d.paragraphNumber,
        pageNumber: pageByParagraphNumber.get(d.paragraphNumber),
        excerpt: d.originalText,
        wordCount: d.wordCount,
        status: status || 'regular',
        issueType: issueType || 'nenhum',
        description: description || 'Redação acadêmica auditada.',
        advisorNote: advisorNote || 'Sem pendências para o orientador.',
        suggestedCorrection: suggestedCorrection || d.originalText,
        abntRule: abntRule || 'ABNT NBR 10520 / NBR 6023',
        similarityPercentage: d.containmentPercent,
        containmentPercent: d.containmentPercent,
        jaccardPercent: d.jaccardPercent,
        lexicalOverlapPercent: effectiveLexical,
        shingle3Percent: effectiveShingle3,
        skipGramPercent: effectiveSkipGram,
        crossLingualPercent: effectiveCrossLingual,
        synonymParaphrasePercent: effectiveSynonym,
        selfDuplicationMatch: selfDup,
        citationType: d.citationType,
        isLegitimateCitation: d.isLegitimateCitation,
        isExcludedSection: d.isExcludedSection || false,
        excludedSectionReason: d.excludedSectionReason,
        stylometryAnomaly: Boolean(shiftItem),
        stylometryNote: shiftItem?.reason,
        reviewStatus: 'pending' as const,
        citationDetails: d.citationDetails,
        matchingExcerpts: d.matchingExcerpts,
        characteristicPhrases: d.characteristicPhrases,
        matchedSourceHint: d.matchedSources.length > 0 ? d.matchedSources[0].title : undefined,
        matchedSources: d.matchedSources.map((ms) => ({
          title: ms.title,
          url: ms.url || '',
          similarityPercent: ms.containmentPercent,
          similarity: ms.containmentPercent,
          domain: ms.url ? (() => { try { return new URL(ms.url).hostname; } catch { return ms.title; } })() : ms.title,
          sourceType: ms.sourceType,
          doi: ms.doi,
          publishedYear: ms.publishedYear,
          authors: ms.authors,
        })),
        sentences: d.sentences,
      };
    });

    const rankedSources = buildRankedSourcesFromParagraphs(finalParagraphs);

    let riskLevel: 'baixo' | 'moderado' | 'alto' | 'critico' = 'baixo';
    if (criticalCount > 0 || overallSimilarityScore >= Math.max(30, similarityAlertThreshold * 1.8)) {
      riskLevel = 'critico';
    } else if (abntIssuesCount > 3 || overallSimilarityScore >= similarityAlertThreshold) {
      riskLevel = 'alto';
    } else if (
      advisorAttentionCount > 2 ||
      overallSimilarityScore >= Math.max(5, similarityAlertThreshold * 0.5) ||
      averageLexicalOverlapScore >= 45
    ) {
      riskLevel = 'moderado';
    }

    const groundingSourcesUnified = uniqueAllSources
      .filter((s) => s.url)
      .map((s) => ({
        title: s.title,
        url: s.url!,
        snippet: s.content.slice(0, 180),
        similarityPercent: undefined,
        similarity: undefined,
        domain: (() => { try { return new URL(s.url!).hostname; } catch { return s.sourceName; } })(),
        sourceType: s.sourceType,
        publishedYear: s.publishedYear,
        doi: s.doi,
        authors: s.authors,
      }));

    const dynamicRecommendations: string[] = [
      'Conferir paginação em todas as citações textuais diretas curtas (ABNT NBR 10520 item 5.1).',
      'Formatar citações diretas longas (> 3 linhas) em parágrafo destacado com recuo de 4 cm, fonte reduzida e sem aspas.',
    ];
    if (abntCrossReferenceAudit && abntCrossReferenceAudit.missingInReferences.length > 0) {
      dynamicRecommendations.push(
        `Incluir na lista de Referências (NBR 6023) as ${abntCrossReferenceAudit.missingInReferences.length} obra(s) citada(s) no corpo que não constam ao final: ${abntCrossReferenceAudit.missingInReferences.map((w) => `${w.author} (${w.year})`).slice(0, 5).join(', ')}.`
      );
    }
    if (abntCrossReferenceAudit && abntCrossReferenceAudit.uncitedReferences.length > 0) {
      dynamicRecommendations.push(
        `Revisar ${abntCrossReferenceAudit.uncitedReferences.length} entrada(s) listada(s) em Referências que não foram explicitamente citadas no corpo do trabalho.`
      );
    }
    if (stylometryAudit?.abntCaseConsistency && !stylometryAudit.abntCaseConsistency.isConsistent) {
      dynamicRecommendations.push(stylometryAudit.abntCaseConsistency.note);
    }
    if (stylometryAudit && stylometryAudit.stylometry.stylisticShiftParagraphs.length > 0) {
      dynamicRecommendations.push(
        `Revisar mudança abrupta de registro estilístico nos parágrafos: ${stylometryAudit.stylometry.stylisticShiftParagraphs.map((s) => `§ ${s.paragraphNumber}`).join(', ')}.`
      );
    }
    if (selfDuplicationResult.pairs.length > 0) {
      dynamicRecommendations.push(
        `Eliminar ou reformular ${selfDuplicationResult.pairs.length} par(es) de parágrafos com redundância interna (autoplágio/repetição) no próprio documento.`
      );
    }
    if (forensicIntegrity.status !== 'limpo') {
      dynamicRecommendations.unshift(forensicIntegrity.summary);
    }
    dynamicRecommendations.push(
      'Citações diretas entre aspas com indicação de autor, ano e página (ou apud conforme NBR 10520) foram reconhecidas e isentas de acusação de plágio.'
    );

    const fullReport = {
      id: `report-deterministic-${Date.now()}`,
      analyzedAt: new Date().toISOString(),
      tccTitle: title,
      studentName,
      advisorName,
      advisorEmail: advisorEmail || undefined,
      advisorUid: advisorUid || undefined,
      course,
      userUid: authUser?.uid,
      userEmail: authUser?.email,
      isFreeGuestMode,
      totalWords,
      totalParagraphs: finalParagraphs.length,
      pdfPagesCount: typeof pdfPagesCount === 'number' && pdfPagesCount >= 1 ? pdfPagesCount : undefined,
      removedHeadersFootersCount:
        typeof removedHeadersFootersCount === 'number' && removedHeadersFootersCount >= 0
          ? removedHeadersFootersCount
          : undefined,
      pdfHiddenLayersCount: safeHiddenPdfLayersCount > 0 ? safeHiddenPdfLayersCount : undefined,
      overallSimilarityScore,
      weightedSimilarityScore: overallSimilarityScore,
      originalityScore,
      averageLexicalOverlapScore,
      averageSynonymParaphraseScore,
      riskLevel,
      advisorAttentionCount,
      abntIssuesCount,
      paragraphs: finalParagraphs,
      rankedSources,
      executiveSummary: `Auditoria avançada gratuita e determinística concluída (${finalParagraphs.length} parágrafos${typeof pdfPagesCount === 'number' ? `, ${pdfPagesCount} páginas PDF` : ''}, ${totalWords} palavras). Contenção literal global ponderada (k=5): ${overallSimilarityScore}%, originalidade autoral de ${originalityScore}%${enableParaphraseDetection ? `, sobreposição por radicais de ${averageLexicalOverlapScore}% e sinonímia canônica de ${averageSynonymParaphraseScore}%` : ''}. Integridade forense Unicode: ${forensicIntegrity.integrityScore}/100. Identificados ${criticalCount} trecho(s) crítico(s), ${advisorAttentionCount} apontamento(s) para o orientador e ${abntIssuesCount} inconformidade(s) ABNT.${selfDuplicationResult.pairs.length > 0 ? ` Detectado(s) ${selfDuplicationResult.pairs.length} par(es) com repetição interna.` : ''}${referenceComparisonSummary ? ` Comparação direta com "${referenceComparisonSummary.referenceTitle}": ${referenceComparisonSummary.matchedParagraphsCount} parágrafo(s) coincidente(s) (máx. ${referenceComparisonSummary.maxContainmentPercent}%).` : ''} Fontes consultadas em passagem dupla: Wikipédia PT/EN, SciELO/OpenAlex PT, PubMed, Europe PMC, Acervo Wiki Firestore, Crossref, OpenAlex, Semantic Scholar, arXiv, DOAJ e Google Search Grounding.`,
      generalRecommendations: dynamicRecommendations,
      usedEngine: 'deterministic_shingles_sources' as const,
      engineLabel: geminiDeepSemantic
        ? 'Auditoria Forense Plagius-Style (Passagem Dupla + Sinonímia Anti-QuillBot + Skip-Gram/EN↔PT) + 12 Fontes + Gemini 4'
        : 'Auditoria Forense Plagius-Style (Passagem Dupla + Sinonímia Anti-QuillBot + Skip-Gram/EN↔PT) + 12 Fontes',
      isFallback: false,
      webGroundingSourcesCount: groundingSourcesUnified.length,
      groundingWebSources: groundingSourcesUnified,
      queriedSourcesStatus: sourceStatusList,
      abntCrossReferenceAudit,
      abntCaseConsistency: stylometryAudit?.abntCaseConsistency,
      stylometry: stylometryAudit?.stylometry,
      forensicIntegrity,
      referenceComparisonSummary,
      ignoredDomains: sanitizedIgnoredDomains,
      selfDuplicationPairs: selfDuplicationResult.pairs,
      optionsUsed: {
        similarityAlertThreshold,
        abntStrictMode,
        geminiDeepSemantic,
        enableParaphraseDetection,
        checkSelfPlagiarism,
        checkReferencesNbr6023,
        excludeReferencesFromScore,
        checkStylometryAndConsistency,
        ignoredDomains: sanitizedIgnoredDomains,
        hasCustomReference: combinedCustomRefs.length > 0,
      },
    };

    return res.json({ report: fullReport });
  } catch (err: any) {
    console.error('Erro na rota /api/antiplagiarism/analyze:', err);
    res.status(500).json({ error: err.message || 'Falha ao analisar documento.' });
  }
});

// =============================================================
// 6. Rotas Update WZ5.07 do WikiWorldWeb
// WZ5.07.1KW.00: Importação em tempo real de artigos científicos (SciELO & Acervo Acadêmico)
// WZ5.07.PA.00:  Importação de wikis externas (exceto Wikipédia/Wikimedia)
// WZ5.07.LY.00:  Padronização em Wiki Markdown
// WZ5.07.22H.00: Adaptação via Gemini integrado ao Google AI Studio
// WZ5.07.MH.00:  Referências em todos os formatos (ABNT, APA, BibTeX, Vancouver, IEEE, MLA, Chicago, Harvard, RIS, Wiki)
// =============================================================
interface Wz507ScientificWork {
  id: string;
  title: string;
  authors: string[];
  abstract: string;
  journal: string;
  year: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  url: string;
  pdfUrl?: string;
  citedByCount: number;
  accessScore: number;
  sourceRepo: 'scielo' | 'openalex' | 'crossref' | 'europe_pmc' | 'doaj';
  keywords: string[];
  language: string;
}

function reconstructOpenAlexAbstract(inverted?: Record<string, number[]> | null): string {
  if (!inverted || typeof inverted !== 'object') return '';
  const pairs: Array<[number, string]> = [];
  for (const [word, idxs] of Object.entries(inverted)) {
    if (Array.isArray(idxs)) {
      for (const pos of idxs) {
        if (typeof pos === 'number') pairs.push([pos, word]);
      }
    }
  }
  pairs.sort((a, b) => a[0] - b[0]);
  return pairs.map((p) => p[1]).join(' ').trim();
}

app.post('/api/wz507/scientific/trending', async (req: Request, res: Response) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 200) : '';
    const repo = typeof req.body?.repo === 'string' ? req.body.repo.trim().toLowerCase() : 'all';
    const sort = req.body?.sort === 'recent' ? 'recent' : 'most_accessed';
    const language = typeof req.body?.language === 'string' ? req.body.language.trim() : 'all';
    const limit = Math.min(30, Math.max(6, Number(req.body?.limit) || 18));

    const effectiveQuery = query || 'inteligencia artificial ciencia aberta sustentabilidade educacao';
    const headers = { 'User-Agent': 'WikiWorldWeb-WZ507/5.07 (mailto:support@wikiworldweb.org)' };
    const oaSort = sort === 'recent' ? 'publication_date:desc' : 'cited_by_count:desc';
    const perSource = Math.min(15, Math.ceil(limit / 2) + 2);

    const tasks: Array<Promise<{ repo: string; items: Wz507ScientificWork[]; ok: boolean; note?: string }>> = [];

    // 1. SciELO via OpenAlex (periódicos SciELO indexados com alto impacto & acesso aberto)
    if (repo === 'all' || repo === 'scielo') {
      const scieloFilter = query
        ? `open_access.is_oa:true,primary_location.source.issn:0102-311X|0104-1169|1413-8123|0100-1965|0103-4014|1517-9702|0102-6909`
        : `open_access.is_oa:true,institutions.country_code:BR|PT|AR|MX|CL|CO`;
      const scieloSearchUrl = `https://api.openalex.org/works?search=${encodeURIComponent(
        query ? `${query} scielo` : 'scielo brasil artigo cientifico'
      )}&filter=${encodeURIComponent('is_oa:true')}&sort=${oaSort}&per-page=${perSource}`;
      const scieloPrimaryUrl = `https://api.openalex.org/works?filter=${encodeURIComponent(scieloFilter)}&sort=${oaSort}&per-page=${perSource}`;

      tasks.push(
        Promise.all([
          fetch(scieloSearchUrl, { headers, signal: AbortSignal.timeout(7000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch(scieloPrimaryUrl, { headers, signal: AbortSignal.timeout(7000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        ]).then(([j1, j2]) => {
          const rawResults = [
            ...((j1 as any)?.results || []),
            ...((j2 as any)?.results || []),
          ];
          const items: Wz507ScientificWork[] = [];
          const seen = new Set<string>();
          for (const w of rawResults) {
            const title = String(w?.title || '').trim();
            if (!title || seen.has(title.toLowerCase())) continue;
            seen.add(title.toLowerCase());
            const cleanDoi = typeof w?.doi === 'string' ? w.doi.replace(/^https?:\/\/doi\.org\//i, '') : undefined;
            const landingUrl = w?.primary_location?.landing_page_url || w?.id || (cleanDoi ? `https://doi.org/${cleanDoi}` : '');
            const pdfUrl = w?.open_access?.oa_url || w?.primary_location?.pdf_url || undefined;
            const cited = Number(w?.cited_by_count) || 0;
            const yearNum = Number(w?.publication_year) || new Date().getFullYear();
            const recencyBoost = Math.max(0, 12 - (new Date().getFullYear() - yearNum)) * 4;
            items.push({
              id: `scielo-${cleanDoi || items.length}-${yearNum}`,
              title,
              authors: Array.isArray(w?.authorships)
                ? w.authorships.map((a: any) => a?.author?.display_name).filter(Boolean).slice(0, 6)
                : ['Pesquisador SciELO'],
              abstract: reconstructOpenAlexAbstract(w?.abstract_inverted_index) || `Artigo científico indexado em acesso aberto via SciELO/OpenAlex (${yearNum}).`,
              journal: w?.primary_location?.source?.display_name || 'SciELO / Rede Científica Aberta',
              year: String(yearNum),
              volume: w?.biblio?.volume || undefined,
              issue: w?.biblio?.issue || undefined,
              pages:
                w?.biblio?.first_page && w?.biblio?.last_page
                  ? `${w.biblio.first_page}-${w.biblio.last_page}`
                  : w?.biblio?.first_page || undefined,
              doi: cleanDoi,
              url: landingUrl,
              pdfUrl,
              citedByCount: cited,
              accessScore: cited + recencyBoost,
              sourceRepo: 'scielo',
              keywords: Array.isArray(w?.concepts)
                ? w.concepts.map((c: any) => c?.display_name).filter(Boolean).slice(0, 5)
                : [],
              language: w?.language || 'pt',
            });
          }
          return { repo: 'scielo', items, ok: items.length > 0 };
        })
      );
    }

    // 2. OpenAlex Global (Mais Acessados & Citados)
    if (repo === 'all' || repo === 'openalex') {
      const langFilter =
        language === 'pt' || language === 'en' || language === 'es' ? `&filter=language:${language}` : '';
      const url = `https://api.openalex.org/works?search=${encodeURIComponent(effectiveQuery)}${langFilter}&sort=${oaSort}&per-page=${perSource}`;
      tasks.push(
        fetch(url, { headers, signal: AbortSignal.timeout(7000) })
          .then(async (r) => {
            if (!r.ok) return { repo: 'openalex', items: [], ok: false, note: `HTTP ${r.status}` };
            const data: any = await r.json().catch(() => null);
            const items: Wz507ScientificWork[] = ((data?.results || []) as any[]).map((w, idx) => {
              const cleanDoi = typeof w?.doi === 'string' ? w.doi.replace(/^https?:\/\/doi\.org\//i, '') : undefined;
              const cited = Number(w?.cited_by_count) || 0;
              const yearNum = Number(w?.publication_year) || new Date().getFullYear();
              return {
                id: `oa-${cleanDoi || idx}-${yearNum}`,
                title: String(w?.title || 'Artigo OpenAlex').trim(),
                authors: Array.isArray(w?.authorships)
                  ? w.authorships.map((a: any) => a?.author?.display_name).filter(Boolean).slice(0, 6)
                  : ['Autor OpenAlex'],
                abstract: reconstructOpenAlexAbstract(w?.abstract_inverted_index) || 'Resumo científico indexado no acervo global OpenAlex.',
                journal: w?.primary_location?.source?.display_name || 'OpenAlex Scientific Index',
                year: String(yearNum),
                volume: w?.biblio?.volume || undefined,
                issue: w?.biblio?.issue || undefined,
                pages: w?.biblio?.first_page ? `${w.biblio.first_page}${w.biblio.last_page ? `-${w.biblio.last_page}` : ''}` : undefined,
                doi: cleanDoi,
                url: w?.primary_location?.landing_page_url || w?.id || (cleanDoi ? `https://doi.org/${cleanDoi}` : ''),
                pdfUrl: w?.open_access?.oa_url || undefined,
                citedByCount: cited,
                accessScore: cited + 25,
                sourceRepo: 'openalex',
                keywords: Array.isArray(w?.concepts)
                  ? w.concepts.map((c: any) => c?.display_name).filter(Boolean).slice(0, 5)
                  : [],
                language: w?.language || 'en',
              };
            });
            return { repo: 'openalex', items, ok: true };
          })
          .catch(() => ({ repo: 'openalex', items: [], ok: false }))
      );
    }

    // 3. Crossref (DOIs & Periódicos Mais Referenciados)
    if (repo === 'all' || repo === 'crossref') {
      const crSort = sort === 'recent' ? 'published' : 'is-referenced-by-count';
      const url = `https://api.crossref.org/works?query=${encodeURIComponent(effectiveQuery)}&sort=${crSort}&order=desc&rows=${perSource}`;
      tasks.push(
        fetch(url, { headers, signal: AbortSignal.timeout(7000) })
          .then(async (r) => {
            if (!r.ok) return { repo: 'crossref', items: [], ok: false };
            const data: any = await r.json().catch(() => null);
            const rawList: any[] = data?.message?.items || [];
            const items: Wz507ScientificWork[] = rawList
              .filter((it) => Array.isArray(it?.title) && it.title[0])
              .map((it, idx) => {
                const cited = Number(it['is-referenced-by-count']) || 0;
                const year = String(
                  it?.published?.['date-parts']?.[0]?.[0] ||
                    it?.issued?.['date-parts']?.[0]?.[0] ||
                    new Date().getFullYear()
                );
                const abstractClean = typeof it?.abstract === 'string'
                  ? decodeHtmlEntitiesBasic(it.abstract.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
                  : '';
                return {
                  id: `cr-${it.DOI || idx}`,
                  title: String(it.title[0]).replace(/<[^>]+>/g, '').trim(),
                  authors: Array.isArray(it.author)
                    ? it.author.map((a: any) => [a.given, a.family].filter(Boolean).join(' ')).filter(Boolean).slice(0, 6)
                    : ['Autor Crossref'],
                  abstract: abstractClean || 'Registro científico indexado na rede oficial DOI/Crossref.',
                  journal: it['container-title']?.[0] || it.publisher || 'Crossref DOI Registry',
                  year,
                  volume: it.volume || undefined,
                  issue: it.issue || undefined,
                  pages: it.page || undefined,
                  doi: it.DOI,
                  url: it.URL || (it.DOI ? `https://doi.org/${it.DOI}` : ''),
                  citedByCount: cited,
                  accessScore: cited + 15,
                  sourceRepo: 'crossref',
                  keywords: Array.isArray(it.subject) ? it.subject.slice(0, 5) : [],
                  language: it.language || 'pt',
                };
              });
            return { repo: 'crossref', items, ok: true };
          })
          .catch(() => ({ repo: 'crossref', items: [], ok: false }))
      );
    }

    // 4. Europe PMC (Artigos Biomédicos e Científicos Mais Citados)
    if (repo === 'all' || repo === 'europe_pmc') {
      const epmcSort = sort === 'recent' ? 'P_PDATE_D desc' : 'CITED desc';
      const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(
        effectiveQuery
      )}&format=json&resultType=core&pageSize=${Math.min(10, perSource)}&sort=${encodeURIComponent(epmcSort)}`;
      tasks.push(
        fetch(url, { headers, signal: AbortSignal.timeout(7000) })
          .then(async (r) => {
            if (!r.ok) return { repo: 'europe_pmc', items: [], ok: false };
            const data: any = await r.json().catch(() => null);
            const list: any[] = data?.resultList?.result || [];
            const items: Wz507ScientificWork[] = list
              .filter((it) => it?.title)
              .map((it, idx) => {
                const cited = Number(it.citedByCount) || 0;
                return {
                  id: `epmc-${it.id || idx}`,
                  title: String(it.title).replace(/<[^>]+>/g, '').trim(),
                  authors: typeof it.authorString === 'string'
                    ? it.authorString.split(',').map((s: string) => s.trim()).filter(Boolean).slice(0, 6)
                    : ['Pesquisador Europe PMC'],
                  abstract: String(it.abstractText || '').replace(/<[^>]+>/g, ' ').trim() || 'Artigo indexado no repositório Europe PMC.',
                  journal: it.journalTitle || 'Europe PMC',
                  year: String(it.pubYear || new Date().getFullYear()),
                  volume: it.journalVolume || undefined,
                  issue: it.issue || undefined,
                  pages: it.pageInfo || undefined,
                  doi: it.doi || undefined,
                  url: it.doi ? `https://doi.org/${it.doi}` : `https://europepmc.org/article/${it.source || 'MED'}/${it.id}`,
                  citedByCount: cited,
                  accessScore: cited + 10,
                  sourceRepo: 'europe_pmc',
                  keywords: Array.isArray(it.keywordList?.keyword) ? it.keywordList.keyword.slice(0, 5) : [],
                  language: it.language || 'en',
                };
              });
            return { repo: 'europe_pmc', items, ok: true };
          })
          .catch(() => ({ repo: 'europe_pmc', items: [], ok: false }))
      );
    }

    // 5. DOAJ (Directory of Open Access Journals)
    if (repo === 'all' || repo === 'doaj') {
      const url = `https://doaj.org/api/search/articles/${encodeURIComponent(effectiveQuery)}?page=1&pageSize=${Math.min(10, perSource)}`;
      tasks.push(
        fetch(url, { headers, signal: AbortSignal.timeout(7000) })
          .then(async (r) => {
            if (!r.ok) return { repo: 'doaj', items: [], ok: false };
            const data: any = await r.json().catch(() => null);
            const list: any[] = data?.results || [];
            const items: Wz507ScientificWork[] = list
              .filter((it) => it?.bibjson?.title)
              .map((it, idx) => {
                const b = it.bibjson;
                const doiObj = Array.isArray(b.identifier) ? b.identifier.find((x: any) => x.type === 'doi') : null;
                const linkObj = Array.isArray(b.link) ? b.link.find((x: any) => x.type === 'fulltext') || b.link[0] : null;
                return {
                  id: `doaj-${it.id || idx}`,
                  title: String(b.title).trim(),
                  authors: Array.isArray(b.author) ? b.author.map((a: any) => a?.name).filter(Boolean).slice(0, 6) : ['Autor DOAJ'],
                  abstract: String(b.abstract || 'Artigo de acesso aberto indexado no DOAJ.'),
                  journal: b.journal?.title || 'DOAJ Open Access',
                  year: String(b.year || new Date().getFullYear()),
                  volume: b.journal?.volume || undefined,
                  issue: b.journal?.number || undefined,
                  doi: doiObj?.id || undefined,
                  url: linkObj?.url || (doiObj?.id ? `https://doi.org/${doiObj.id}` : 'https://doaj.org'),
                  citedByCount: 0,
                  accessScore: 18,
                  sourceRepo: 'doaj',
                  keywords: Array.isArray(b.keywords) ? b.keywords.slice(0, 5) : [],
                  language: Array.isArray(b.journal?.language) ? b.journal.language[0] || 'pt' : 'pt',
                };
              });
            return { repo: 'doaj', items, ok: true };
          })
          .catch(() => ({ repo: 'doaj', items: [], ok: false }))
      );
    }

    const results = await Promise.all(tasks);
    const combined: Wz507ScientificWork[] = [];
    const seenTitles = new Set<string>();

    for (const group of results) {
      for (const item of group.items) {
        const key = item.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 80);
        if (!key || seenTitles.has(key)) continue;
        seenTitles.add(key);
        combined.push(item);
      }
    }

    combined.sort((a, b) => {
      if (sort === 'recent') {
        return Number(b.year || 0) - Number(a.year || 0) || b.citedByCount - a.citedByCount;
      }
      return b.accessScore - a.accessScore || b.citedByCount - a.citedByCount;
    });

    return res.json({
      query: effectiveQuery,
      repo,
      sort,
      totalReturned: combined.slice(0, limit).length,
      sourcesStatus: results.map((r) => ({ repo: r.repo, ok: r.ok, count: r.items.length })),
      items: combined.slice(0, limit),
      fetchedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Falha ao consultar repositórios científicos em tempo real.' });
  }
});

// WZ5.07.PA.00: Importação segura de wikis externas (ESTRITAMENTE exceto Wikipédia / Wikimedia)
app.post('/api/wz507/external-wiki/fetch', async (req: Request, res: Response) => {
  try {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!rawUrl || rawUrl.length < 6 || rawUrl.length > 1024) {
      return res.status(400).json({ error: 'Informe uma URL pública HTTP/HTTPS válida de um wiki externo.' });
    }

    if (isBlockedWikipediaUrl(rawUrl)) {
      return res.status(400).json({
        error:
          'Domínio bloqueado pela política WZ5.07.PA.00: artigos da Wikipédia e projetos irmãos Wikimedia não são permitidos nesta importação. Utilize wikis externos independentes (ex: Miraheze, Fandom, ArchWiki, Wiki.js, DokuWiki ou wikis institucionais).',
      });
    }

    let currentUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    let finalHtml = '';
    let finalUrl = currentUrl;

    for (let hop = 0; hop <= 2; hop++) {
      if (isBlockedWikipediaUrl(currentUrl)) {
        return res.status(400).json({
          error:
            'Redirecionamento bloqueado pela diretiva WZ5.07.PA.00: o endereço apontou para a Wikipédia / Wikimedia.',
        });
      }
      if (!isSafePublicHttpUrl(currentUrl)) {
        return res.status(403).json({
          error: 'URL bloqueada pela política anti-SSRF (somente endereços públicos HTTP/HTTPS são permitidos).',
        });
      }

      const parsed = new URL(currentUrl);
      const resolved = await dns.promises.lookup(parsed.hostname, { all: true });
      if (!resolved || resolved.length === 0 || resolved.some((r) => isPrivateResolvedIp(r.address))) {
        return res.status(403).json({ error: 'Endereço resolveu para rede privada/local bloqueada por segurança.' });
      }

      const fetchRes = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: AbortSignal.timeout(9000),
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; WikiWorldWeb-WZ507-Importer/5.07)',
          Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8',
        },
      });

      if (fetchRes.status >= 300 && fetchRes.status < 400) {
        const loc = fetchRes.headers.get('location');
        if (!loc) return res.status(400).json({ error: `Redirecionamento HTTP ${fetchRes.status} sem destino.` });
        currentUrl = new URL(loc, currentUrl).toString();
        continue;
      }

      if (!fetchRes.ok) {
        return res.status(422).json({ error: `Falha ao acessar wiki externo (HTTP ${fetchRes.status}).` });
      }

      finalUrl = currentUrl;
      finalHtml = (await fetchRes.text()).slice(0, 1800000);
      break;
    }

    if (!finalHtml) {
      return res.status(422).json({ error: 'Não foi possível obter conteúdo HTML do wiki externo.' });
    }

    const parsedFinal = new URL(finalUrl);
    const siteNameMatch =
      finalHtml.match(/<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      finalHtml.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.split(/[—\-|]/).pop()?.trim() ||
      parsedFinal.hostname;
    const h1Match =
      finalHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ||
      finalHtml.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      finalHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ||
      parsedFinal.pathname.split('/').filter(Boolean).pop() ||
      parsedFinal.hostname;

    const cleanTitle = decodeHtmlEntitiesBasic(h1Match.replace(/<[^>]+>/g, ' '))
      .replace(/\[editar.*?\]/gi, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 180);

    // Tenta detectar API MediaWiki pública (exceto Wikipédia, já bloqueada acima) para pegar categorias/seções estruturadas
    const isMediaWiki = /<meta[^>]+name=["']generator["'][^>]+content=["'][^"']*MediaWiki/i.test(finalHtml) ||
      finalHtml.includes('mw-content-text');

    const categoriesSet = new Set<string>();
    const catMatches = finalHtml.matchAll(/catlinks[\s\S]{0,4000}?href="[^"]*(?:Category|Categoria):([^"]+)"[^>]*>([^<]+)<\/a>/gi);
    for (const cm of catMatches) {
      const catText = decodeHtmlEntitiesBasic(cm[2] || '').trim();
      if (catText && !/^(hidden|ocultas)/i.test(catText)) categoriesSet.add(catText);
    }

    // Extrai área principal de conteúdo preservando estrutura de headings h2/h3
    let bodyHtml = finalHtml;
    const mwContentIdx = finalHtml.search(/id=["'](?:mw-content-text|bodyContent|article-content|content|main)["']/i);
    if (mwContentIdx !== -1) {
      bodyHtml = finalHtml.slice(mwContentIdx);
    }

    const structuredHtml = bodyHtml
      .replace(/<(script|style|noscript|svg|nav|footer|header|aside|iframe|form)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<span[^>]+class=["'][^"']*mw-editsection[^"']*["'][^>]*>[\s\S]*?<\/span>/gi, '')
      .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n\n= $1 =\n\n')
      .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n\n== $1 ==\n\n')
      .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n\n=== $1 ===\n\n')
      .replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, '\n\n==== $1 ====\n\n')
      .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '\n* $1')
      .replace(/<\/(p|div|section|article|blockquote|tr)>/gi, '\n\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, ' ');

    const extractedText = decodeHtmlEntitiesBasic(structuredHtml)
      .split(/\n{2,}/)
      .map((block) => block.replace(/[ \t]+/g, ' ').trim())
      .filter((block) => block.length >= 20 || /^={1,4}\s/.test(block) || /^\*\s/.test(block))
      .join('\n\n')
      .slice(0, 60000);

    const wordCount = extractedText.split(/\s+/).filter(Boolean).length;
    if (wordCount < 20) {
      return res.status(422).json({
        error: 'O wiki externo consultado não retornou conteúdo textual suficiente para adaptação.',
      });
    }

    const sections: string[] = [];
    for (const hm of extractedText.matchAll(/^==\s*([^=\n]+?)\s*==$/gm)) {
      const sTitle = hm[1].trim();
      if (sTitle) sections.push(sTitle);
    }

    return res.json({
      title: cleanTitle || parsedFinal.hostname,
      siteName: decodeHtmlEntitiesBasic(siteNameMatch).trim(),
      sourceUrl: finalUrl,
      isMediaWiki,
      sections: sections.slice(0, 20),
      categories: Array.from(categoriesSet).slice(0, 10),
      rawWikiContent: extractedText,
      wordCount,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Erro ao importar conteúdo do wiki externo.' });
  }
});

// WZ5.07.22H.00 + WZ5.07.LY.00 + WZ5.07.MH.00:
// Adaptação em tempo real via Gemini integrado ao Google AI Studio para padrão Wiki Markdown + todas as referências
app.post('/api/wz507/gemini-adapt-article', async (req: Request, res: Response) => {
  try {
    const verifiedUser = await authenticateGeminiRequest(req, res);
    if (!verifiedUser) return;

    const rateCheck = checkGeminiRateLimit(verifiedUser.uid);
    if (!rateCheck.allowed) {
      return res.status(429).json({
        error: `Limite de requisições Gemini atingido. Tente novamente em ${rateCheck.retryAfter}s.`,
      });
    }

    const {
      mode = 'scientific',
      title,
      authors = [],
      venue = 'WikiWorldWeb',
      year = new Date().getFullYear(),
      volume,
      issue,
      pages,
      doi,
      url,
      pdfUrl,
      abstractOrContent = '',
      keywords = [],
      categories = [],
      targetCategory = 'Artigos Científicos',
      language = 'Português',
    } = req.body || {};

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'O título do artigo de origem é obrigatório.' });
    }

    if (mode === 'external_wiki' && typeof url === 'string' && isBlockedWikipediaUrl(url)) {
      return res.status(400).json({
        error: 'Operação negada pela diretiva WZ5.07.PA.00: Wikipédia não pode ser importada.',
      });
    }

    const sourceMeta: ReferenceSourceInput = {
      title: title.trim(),
      authors: Array.isArray(authors) && authors.length > 0 ? authors.map(String) : [String(venue || 'WikiWorldWeb')],
      venue: String(venue || (mode === 'scientific' ? 'SciELO / Repositório Científico' : 'Wiki Externa')),
      year: year || new Date().getFullYear(),
      volume: volume ? String(volume) : undefined,
      issue: issue ? String(issue) : undefined,
      pages: pages ? String(pages) : undefined,
      doi: doi ? String(doi) : undefined,
      url: url ? String(url) : pdfUrl ? String(pdfUrl) : undefined,
      abstract: String(abstractOrContent || '').slice(0, 800),
      type: mode === 'scientific' ? 'article' : 'wiki',
    };

    const allReferences = generateAllReferenceFormats(sourceMeta);

    const ai = getGemini();
    const prompt = `Você é o editor-chefe enciclopédico da WikiWorldWeb operando dentro do Google AI Studio (Update Ciclo WZ5.07 — Especificações WZ5.07.LY.00, WZ5.07.22H.00 e WZ5.07.MH.00).

TAREFA:
Converta e adapte integralmente o conteúdo de origem abaixo para um artigo enciclopédico completo em PORTUGUÊS e no formato WIKI MARKDOWN OFICIAL DA WIKIWORLDWEB.

ORIGEM (${mode === 'scientific' ? 'Artigo Científico / SciELO / Acervo Acadêmico' : 'Wiki Externa Independente — Exceto Wikipédia'}):
- Título original: ${sourceMeta.title}
- Autores/Fonte: ${(sourceMeta.authors || []).join(', ')}
- Veículo / Plataforma: ${sourceMeta.venue}
- Ano: ${sourceMeta.year}
${sourceMeta.doi ? `- DOI: ${sourceMeta.doi}` : ''}
${sourceMeta.url ? `- URL Original: ${sourceMeta.url}` : ''}
${Array.isArray(keywords) && keywords.length > 0 ? `- Palavras-chave: ${keywords.join(', ')}` : ''}

TEXTO / RESUMO EXTRAÍDO DA FONTE:
"""
${String(abstractOrContent || title).slice(0, 16000)}
"""

REGRAS ESTRITAS DE PADRONIZAÇÃO WIKI MARKDOWN (WZ5.07.LY.00):
1. Título de nível 1 no topo no formato exato: = Título Enciclopédico em Português =
2. Logo após o título, insira uma caixa resumida {{Infobox|título=...|fonte=${sourceMeta.venue}|ano=${sourceMeta.year}${sourceMeta.doi ? `|doi=${sourceMeta.doi}` : ''}|idioma=${language}}}
3. Escreva um parágrafo introdutório enciclopédico claro iniciando com '''Nome do Assunto''' em negrito triplo e inclua ao menos uma nota de rodapé <ref>${allReferences.wikiMarkup}</ref>.
4. Organize o texto em seções Wiki padronizadas usando sinais de igual:
   == Contexto e Fundamentos ==
   == Análise e Metodologia == (ou == Estrutura e Características ==)
   == Resultados, Contribuições e Impacto ==
   == Veja Também == (com [[Artigos Relacionados]])
5. Use '''negrito''', ''itálico'', listas com * item, e citações diretas se houver. NUNCA use # único para título (use sempre == Seção ==), NUNCA deixe HTML bruto ou links de edição externa.
6. NÃO invente dados numéricos ausentes da fonte; sintetize fielmente o material fornecido com rigor enciclopédico e neutro.
7. Termine com [[Categoria:${targetCategory}]]${Array.isArray(categories) && categories.length > 0 ? ` e ${categories.slice(0, 3).map((c: string) => `[[Categoria:${c}]]`).join(' ')}` : ''}.

Responda APENAS com o texto final em Wiki Markdown, sem blocos \`\`\` e sem comentários fora do artigo.`;

    const { response, usedModel } = await generateWithFallback(
      ai,
      'gemini-4-hydrogen',
      { contents: prompt },
      45000
    );

    const rawAiText = response.text || '';
    if (!rawAiText.trim()) {
      return res.status(502).json({ error: 'O modelo Gemini retornou resposta vazia ao adaptar o artigo.' });
    }

    // Garante estrita padronização Wiki Markdown + inserção de todos os formatos de referência (WZ5.07.LY.00 + WZ5.07.MH.00)
    const standardized = standardizeToWikiMarkdown({
      rawContent: rawAiText,
      title: sourceMeta.title,
      category: targetCategory,
      sourceMeta,
      references: allReferences,
      extraCategories: Array.isArray(categories) ? categories : [],
      updateTag: mode === 'scientific' ? 'WZ5.07.1KW.00 / WZ5.07.22H.00' : 'WZ5.07.PA.00 / WZ5.07.22H.00',
    });

    const headingTitleMatch = standardized.wikitext.match(/^=\s+([^=\n]+?)\s+=$/m);
    const adaptedTitle = headingTitleMatch ? headingTitleMatch[1].trim() : sourceMeta.title;

    return res.json({
      title: adaptedTitle,
      wikitext: standardized.wikitext,
      references: standardized.references,
      categories: standardized.categories,
      usedModel,
      sourceMeta,
      generatedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    const formatted = formatGeminiErrorMessage(err);
    return res.status(formatted.status).json({
      error: formatted.message,
    });
  }
});

// =============================================================
// 7. Rotas Update WZ6.09 — Google Acadêmico, Detecção citation_* & arXiv
// Portado da Biblioteca Científica WazzimaGiygg Acadêmico
// =============================================================
interface AcademicDetectedMetaItem {
  title: string;
  description: string;
  authors: string[];
  journal?: string;
  doi?: string;
  pdfUrl?: string;
  originalUrl: string;
  year?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  language?: string;
  keywords?: string[];
  citedByCount?: number;
  sourceKind: string;
}

async function fetchPublicAcademicHtml(
  initialUrl: string
): Promise<{ finalUrl: string; html: string; status: number }> {
  let currentUrl = initialUrl;
  for (let hop = 0; hop < 4; hop += 1) {
    if (!isSafePublicHttpUrl(currentUrl)) {
      throw new Error('URL bloqueada pela política anti-SSRF (apenas endereços públicos HTTP/HTTPS são permitidos).');
    }
    const parsed = new URL(currentUrl);
    const records = await dns.promises.lookup(parsed.hostname, { all: true });
    if (!records || records.length === 0 || records.some((r) => isPrivateResolvedIp(r.address))) {
      throw new Error('O domínio aponta para um endereço de rede privado/reservado.');
    }

    const response = await fetch(currentUrl, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(8500),
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WikiWorldWeb-Academico/6.09)',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
      },
    });

    if (response.status >= 300 && response.status < 400) {
      const loc = response.headers.get('location');
      if (!loc) throw new Error('Redirecionamento inválido do servidor remoto.');
      currentUrl = new URL(loc, currentUrl).toString();
      continue;
    }

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    if (contentType && !contentType.includes('html') && !contentType.includes('xml') && !contentType.includes('text')) {
      return { finalUrl: currentUrl, html: '', status: response.status };
    }

    const html = (await response.text()).slice(0, 1200000);
    return { finalUrl: currentUrl, html, status: response.status };
  }
  throw new Error('Limite de redirecionamentos excedido.');
}

function stripAcademicTags(html: string): string {
  return decodeHtmlEntitiesBasic(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function extractAcademicMetaTags(html: string): Map<string, string[]> {
  const map = new Map<string, string[]>();
  const metaRegex = /<meta\s+([^>]{1,600})>/gi;
  let match: RegExpExecArray | null;
  while ((match = metaRegex.exec(html)) !== null) {
    const attrs = match[1];
    const nameMatch = /(?:name|property)\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    const contentMatch = /content\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    const rawKey = (nameMatch?.[1] || nameMatch?.[2] || '').trim().toLowerCase();
    const rawVal = decodeHtmlEntitiesBasic(contentMatch?.[1] || contentMatch?.[2] || '').trim();
    if (rawKey && rawVal) {
      const list = map.get(rawKey) || [];
      list.push(rawVal);
      map.set(rawKey, list);
    }
  }
  return map;
}

function parseScholarProfileRowsHtml(html: string, baseUrl: string): AcademicDetectedMetaItem[] {
  const items: AcademicDetectedMetaItem[] = [];
  const rowRegex = /<tr[^>]*class="[^"]*gsc_a_tr[^"]*"[^>]*>([\s\S]*?)<\/tr>/gi;
  let match: RegExpExecArray | null;
  while ((match = rowRegex.exec(html)) !== null && items.length < 30) {
    const rowHtml = match[1];
    const titleLinkMatch =
      /<a[^>]*href="([^"]*)"[^>]*class="[^"]*gsc_a_at[^"]*"[^>]*>([\s\S]*?)<\/a>/i.exec(rowHtml) ||
      /<a[^>]*class="[^"]*gsc_a_at[^"]*"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i.exec(rowHtml);
    if (!titleLinkMatch) continue;
    const href = decodeHtmlEntitiesBasic(titleLinkMatch[1]);
    const title = stripAcademicTags(titleLinkMatch[2]);
    if (!title) continue;

    const grayMatches = Array.from(
      rowHtml.matchAll(/<div[^>]*class="[^"]*gs_gray[^"]*"[^>]*>([\s\S]*?)<\/div>/gi)
    );
    const authorsRaw = grayMatches[0] ? stripAcademicTags(grayMatches[0][1]) : '';
    const journalRaw = grayMatches[1] ? stripAcademicTags(grayMatches[1][1]) : '';
    const authors = authorsRaw ? authorsRaw.split(',').map((a) => a.trim()).filter(Boolean) : [];
    const citesMatch = /<a[^>]*class="[^"]*gsc_a_ac[^"]*"[^>]*>(\d+)<\/a>/i.exec(rowHtml);
    const yearMatch = /<span[^>]*class="[^"]*gsc_a_h[^"]*"[^>]*>(\d{4})<\/span>/i.exec(rowHtml);

    let fullLink = baseUrl;
    try {
      fullLink = new URL(href, baseUrl).toString();
    } catch {
      fullLink = baseUrl;
    }

    items.push({
      title,
      description: journalRaw
        ? `Publicação listada no perfil do Google Acadêmico (${journalRaw}).`
        : 'Artigo detectado em perfil do Google Acadêmico.',
      authors,
      journal: journalRaw || 'Google Acadêmico',
      originalUrl: fullLink,
      year: yearMatch?.[1],
      citedByCount: citesMatch ? Number(citesMatch[1]) : undefined,
      sourceKind: 'Google Acadêmico (Perfil)',
    });
  }
  return items;
}

function parseScholarSearchCardsHtml(html: string, baseUrl: string): AcademicDetectedMetaItem[] {
  const items: AcademicDetectedMetaItem[] = [];
  const cardRegex =
    /<div[^>]*class="[^"]*gs_r\b[^"]*gs_or\b[^"]*"[^>]*>([\s\S]*?)(?=<div[^>]*class="[^"]*gs_r\b[^"]*gs_or\b|<div[^>]*id="gs_res_ccl_bot"|<\/body>)/gi;
  let match: RegExpExecArray | null;
  while ((match = cardRegex.exec(html)) !== null && items.length < 20) {
    const outerBlock = match[1];
    const titleMatch = /<h3[^>]*class="[^"]*gs_rt[^"]*"[^>]*>([\s\S]*?)<\/h3>/i.exec(outerBlock);
    if (!titleMatch) continue;
    const hrefMatch = /href="([^"]+)"/i.exec(titleMatch[1]);
    const title = stripAcademicTags(titleMatch[1]).replace(/^\[(?:PDF|HTML|BOOK|LIVRO|CITATION|CITAÇÃO)\]\s*/i, '');
    if (!title) continue;

    const authorMetaMatch = /<div[^>]*class="[^"]*gs_a[^"]*"[^>]*>([\s\S]*?)<\/div>/i.exec(outerBlock);
    const snippetMatch = /<div[^>]*class="[^"]*gs_rs[^"]*"[^>]*>([\s\S]*?)<\/div>/i.exec(outerBlock);
    const pdfHrefMatch = /<div[^>]*class="[^"]*gs_or_ggsm[^"]*"[^>]*>[\s\S]*?<a[^>]*href="([^"]+)"/i.exec(outerBlock);
    const citedByMatch = /(?:Citado por|Cited by)\s+(\d+)/i.exec(stripAcademicTags(outerBlock));

    const metaText = authorMetaMatch ? stripAcademicTags(authorMetaMatch[1]) : '';
    const segments = metaText.split(' - ');
    const authors = (segments[0] || '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && s !== '...' && s !== '…');
    const yearMatch = /\b(18\d{2}|19\d{2}|20\d{2})\b/.exec(metaText);

    let fullUrl = baseUrl;
    if (hrefMatch?.[1]) {
      try {
        fullUrl = new URL(decodeHtmlEntitiesBasic(hrefMatch[1]), baseUrl).toString();
      } catch {
        fullUrl = baseUrl;
      }
    }

    let pdfUrl: string | undefined;
    if (pdfHrefMatch?.[1]) {
      try {
        pdfUrl = new URL(decodeHtmlEntitiesBasic(pdfHrefMatch[1]), baseUrl).toString();
      } catch {
        pdfUrl = undefined;
      }
    }

    items.push({
      title,
      description: snippetMatch ? stripAcademicTags(snippetMatch[1]) : '',
      authors,
      journal: segments[1]?.trim() || 'Google Acadêmico',
      originalUrl: fullUrl,
      pdfUrl,
      year: yearMatch?.[1],
      citedByCount: citedByMatch ? Number(citedByMatch[1]) : undefined,
      sourceKind: 'Google Acadêmico',
    });
  }
  return items;
}

function buildAcademicMetaItem(
  meta: Map<string, string[]>,
  html: string,
  finalUrl: string
): AcademicDetectedMetaItem | null {
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const rawTitle =
    meta.get('citation_title')?.[0] ||
    meta.get('dc.title')?.[0] ||
    meta.get('og:title')?.[0] ||
    (titleMatch ? stripAcademicTags(titleMatch[1]) : '');
  const title = rawTitle.trim();
  if (!title || /sorry|captcha|robot|just a moment/i.test(title)) return null;

  const authors = [
    ...(meta.get('citation_author') || []),
    ...(meta.get('dc.creator') || []),
    ...(meta.get('author') || []),
  ]
    .map((a) => a.trim())
    .filter((a, idx, arr) => Boolean(a) && arr.indexOf(a) === idx);

  const description =
    meta.get('citation_abstract')?.[0] ||
    meta.get('dc.description')?.[0] ||
    meta.get('description')?.[0] ||
    meta.get('og:description')?.[0] ||
    '';

  const rawDate =
    meta.get('citation_publication_date')?.[0] ||
    meta.get('citation_date')?.[0] ||
    meta.get('dc.date')?.[0] ||
    '';
  const yearMatch = /\b(19\d{2}|20\d{2})\b/.exec(rawDate);

  const rawDoi =
    meta.get('citation_doi')?.[0] ||
    meta.get('dc.identifier')?.find((v) => /10\.\d{4,9}\//.test(v)) ||
    '';
  const doiMatch = /(10\.\d{4,9}\/[^\s"<>]+)/i.exec(rawDoi || html.slice(0, 40000));
  const firstPage = meta.get('citation_firstpage')?.[0];
  const lastPage = meta.get('citation_lastpage')?.[0];
  const pages = firstPage && lastPage ? `${firstPage}-${lastPage}` : firstPage || undefined;
  const keywordsRaw = (meta.get('citation_keywords') || meta.get('keywords') || []).join(',');
  const keywords = keywordsRaw.split(/[;,]/).map((k) => k.trim()).filter(Boolean).slice(0, 8);
  const hasCitationTags = Boolean(meta.get('citation_title')?.[0] || meta.get('dc.title')?.[0]);

  return {
    title,
    description,
    authors,
    journal:
      meta.get('citation_journal_title')?.[0] ||
      meta.get('citation_conference_title')?.[0] ||
      meta.get('dc.publisher')?.[0] ||
      meta.get('og:site_name')?.[0],
    doi: doiMatch?.[1]?.replace(/[.,;)\]]+$/, ''),
    pdfUrl: meta.get('citation_pdf_url')?.[0],
    originalUrl: finalUrl,
    year: yearMatch?.[1],
    volume: meta.get('citation_volume')?.[0],
    issue: meta.get('citation_issue')?.[0],
    pages,
    language: meta.get('citation_language')?.[0] || meta.get('dc.language')?.[0],
    keywords,
    sourceKind: hasCitationTags
      ? 'Google Acadêmico (Metadados citation_*)'
      : 'Página Científica Detectada',
  };
}

app.post('/api/academic/scholar/detect-url', async (req: Request, res: Response) => {
  const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
  if (!rawUrl || rawUrl.length > 2048) {
    return res.status(400).json({ error: 'URL inválida para detecção.' });
  }

  let parsedInput: URL;
  try {
    parsedInput = new URL(rawUrl);
  } catch {
    return res.status(400).json({ error: 'Formato de URL inválido.' });
  }

  const isScholarHost = /(^|\.)scholar\.google\./i.test(parsedInput.hostname);
  const extractedParams = {
    query:
      parsedInput.searchParams.get('q') ||
      parsedInput.searchParams.get('as_q') ||
      parsedInput.searchParams.get('as_epq') ||
      '',
    author: parsedInput.searchParams.get('as_sauthors') || '',
    yearStart: parsedInput.searchParams.get('as_ylo') || '',
    yearEnd: parsedInput.searchParams.get('as_yhi') || '',
  };

  try {
    const { finalUrl, html, status } = await fetchPublicAcademicHtml(rawUrl);
    const blockedByCaptcha =
      status === 429 ||
      status === 403 ||
      /sorry\/index|not a robot|gs_captcha_ccl|recaptcha/i.test(html);

    if (!html || blockedByCaptcha) {
      return res.json({
        finalUrl,
        isScholarHost,
        blockedByCaptcha: true,
        extractedParams,
        items: [],
      });
    }

    const items: AcademicDetectedMetaItem[] = [];
    if (isScholarHost) {
      if (parsedInput.pathname.includes('/citations')) {
        items.push(...parseScholarProfileRowsHtml(html, finalUrl));
      }
      if (items.length === 0) {
        items.push(...parseScholarSearchCardsHtml(html, finalUrl));
      }
    }

    if (items.length === 0) {
      const meta = extractAcademicMetaTags(html);
      const single = buildAcademicMetaItem(meta, html, finalUrl);
      if (single) items.push(single);
    }

    return res.json({
      finalUrl,
      isScholarHost,
      blockedByCaptcha: false,
      extractedParams,
      items,
    });
  } catch (err: any) {
    return res.status(422).json({
      error: err?.message || 'Falha ao consultar URL informada.',
      isScholarHost,
      extractedParams,
      items: [],
    });
  }
});

app.post('/api/academic/scholar/search', async (req: Request, res: Response) => {
  const rawQuery = typeof req.body?.queryText === 'string' ? req.body.queryText.trim().slice(0, 300) : '';
  const scope =
    req.body?.scope === 'title' || req.body?.scope === 'author' || req.body?.scope === 'abstract'
      ? req.body.scope
      : 'all';
  const languageFilter =
    req.body?.languageFilter === 'pt-BR' ||
    req.body?.languageFilter === 'en-US' ||
    req.body?.languageFilter === 'es-ES'
      ? req.body.languageFilter
      : 'all';
  const yearStart = typeof req.body?.yearStart === 'string' && /^\d{4}$/.test(req.body.yearStart.trim()) ? req.body.yearStart.trim() : '';
  const yearEnd = typeof req.body?.yearEnd === 'string' && /^\d{4}$/.test(req.body.yearEnd.trim()) ? req.body.yearEnd.trim() : '';
  const sortBy = req.body?.sortBy === 'recent' ? 'recent' : 'relevance';
  const rawPage = Number(req.body?.page);
  const page = Number.isInteger(rawPage) && rawPage >= 1 && rawPage <= 20 ? rawPage : 1;

  const effectiveTerm = rawQuery || 'ciência pesquisa acadêmica';
  let scopedTerm = effectiveTerm;
  if (scope === 'title' && !/intitle:/i.test(scopedTerm)) {
    scopedTerm = `intitle:${scopedTerm}`;
  } else if (scope === 'author' && !/author:/i.test(scopedTerm)) {
    scopedTerm = `author:"${scopedTerm.replace(/"/g, '')}"`;
  }

  const scholarUrl = new URL('https://scholar.google.com/scholar');
  scholarUrl.searchParams.set('q', scopedTerm);
  scholarUrl.searchParams.set(
    'hl',
    languageFilter === 'en-US' ? 'en' : languageFilter === 'es-ES' ? 'es' : 'pt-BR'
  );
  if (yearStart) scholarUrl.searchParams.set('as_ylo', yearStart);
  if (yearEnd) scholarUrl.searchParams.set('as_yhi', yearEnd);
  if (sortBy === 'recent') scholarUrl.searchParams.set('scisbd', '1');
  if (page > 1) scholarUrl.searchParams.set('start', String((page - 1) * 10));

  try {
    const { html, status } = await fetchPublicAcademicHtml(scholarUrl.toString());
    const blockedByCaptcha =
      status === 429 ||
      status === 403 ||
      !html ||
      /sorry\/index|not a robot|gs_captcha_ccl|recaptcha/i.test(html);

    if (blockedByCaptcha) {
      return res.json({
        blockedByCaptcha: true,
        scholarSearchUrl: scholarUrl.toString(),
        items: [],
      });
    }

    const items = parseScholarSearchCardsHtml(html, scholarUrl.toString());
    return res.json({
      blockedByCaptcha: items.length === 0,
      scholarSearchUrl: scholarUrl.toString(),
      items,
    });
  } catch {
    return res.json({
      blockedByCaptcha: true,
      scholarSearchUrl: scholarUrl.toString(),
      items: [],
    });
  }
});

app.post('/api/academic/repos/arxiv', async (req: Request, res: Response) => {
  const rawQuery = typeof req.body?.queryText === 'string' ? req.body.queryText.trim().slice(0, 240) : '';
  const scope =
    req.body?.scope === 'title' || req.body?.scope === 'author' || req.body?.scope === 'abstract'
      ? req.body.scope
      : 'all';
  const sortBy = req.body?.sortBy === 'recent' ? 'submittedDate' : 'relevance';
  const rawPage = Number(req.body?.page);
  const page = Number.isInteger(rawPage) && rawPage >= 1 && rawPage <= 20 ? rawPage : 1;
  const rawPerPage = Number(req.body?.perPage);
  const perPage = Number.isInteger(rawPerPage) && rawPerPage >= 1 && rawPerPage <= 25 ? rawPerPage : 10;

  const cleanTerm = (rawQuery || 'machine learning quantum physics').replace(/[()"]/g, ' ').trim();
  const fieldPrefix =
    scope === 'title' ? 'ti:' : scope === 'author' ? 'au:' : scope === 'abstract' ? 'abs:' : 'all:';
  const searchExpr = cleanTerm
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 8)
    .map((t: string) => `${fieldPrefix}${t}`)
    .join(' AND ');

  const arxivUrl = new URL('https://export.arxiv.org/api/query');
  arxivUrl.searchParams.set('search_query', searchExpr || 'all:science');
  arxivUrl.searchParams.set('start', String((page - 1) * perPage));
  arxivUrl.searchParams.set('max_results', String(perPage));
  arxivUrl.searchParams.set('sortBy', sortBy);
  arxivUrl.searchParams.set('sortOrder', 'descending');

  try {
    const { html: xml } = await fetchPublicAcademicHtml(arxivUrl.toString());
    if (!xml) {
      return res.json({ totalCount: 0, items: [] });
    }

    const totalMatch = /<opensearch:totalResults[^>]*>(\d+)<\/opensearch:totalResults>/i.exec(xml);
    const totalCount = totalMatch ? Number(totalMatch[1]) : 0;

    const items: Array<{
      id: string;
      title: string;
      summary: string;
      authors: string[];
      published: string;
      landingUrl: string;
      pdfUrl?: string;
      doi?: string;
      category?: string;
    }> = [];

    const entryRegex = /<entry>([\s\S]*?)<\/entry>/gi;
    let m: RegExpExecArray | null;
    while ((m = entryRegex.exec(xml)) !== null) {
      const entryXml = m[1];
      const rawId = /<id>([\s\S]*?)<\/id>/i.exec(entryXml)?.[1]?.trim() || '';
      const arxivId = rawId.replace(/^https?:\/\/arxiv\.org\/abs\//i, '');
      const title = stripAcademicTags(/<title>([\s\S]*?)<\/title>/i.exec(entryXml)?.[1] || '');
      const summary = stripAcademicTags(/<summary>([\s\S]*?)<\/summary>/i.exec(entryXml)?.[1] || '');
      const published = /<published>([\s\S]*?)<\/published>/i.exec(entryXml)?.[1]?.trim() || '';
      const doi = /<arxiv:doi[^>]*>([\s\S]*?)<\/arxiv:doi>/i.exec(entryXml)?.[1]?.trim();
      const catMatch = /<arxiv:primary_category[^>]*term="([^"]+)"/i.exec(entryXml);

      const authors: string[] = [];
      const authorRegex = /<author>\s*<name>([\s\S]*?)<\/name>/gi;
      let am: RegExpExecArray | null;
      while ((am = authorRegex.exec(entryXml)) !== null) {
        const aName = stripAcademicTags(am[1]);
        if (aName) authors.push(aName);
      }

      const pdfMatch = /<link[^>]*title="pdf"[^>]*href="([^"]+)"/i.exec(entryXml);
      if (title) {
        items.push({
          id: arxivId || title,
          title,
          summary,
          authors,
          published,
          landingUrl: rawId || `https://arxiv.org/abs/${arxivId}`,
          pdfUrl: pdfMatch?.[1] || (arxivId ? `https://arxiv.org/pdf/${arxivId}.pdf` : undefined),
          doi,
          category: catMatch?.[1],
        });
      }
    }

    return res.json({ totalCount: totalCount || items.length, items });
  } catch (err: any) {
    return res.status(502).json({
      error: err?.message || 'Erro ao consultar arXiv.',
      totalCount: 0,
      items: [],
    });
  }
});

// -------------------------------------------------------------
// Proxy Universal de Fontes Acadêmicas (344 fontes - WazzimaGiygg Acadêmico)
// Origens estritamente restritas ao catálogo interno WAZZIMA_SOURCES_BY_ID
// -------------------------------------------------------------
interface NormalizedProxyAcademicItem {
  id: string;
  doi?: string;
  title: string;
  summary: string;
  authors: string[];
  published: string;
  journal?: string;
  landingUrl: string;
  pdfUrl?: string;
  keywords?: string[];
  openAccess?: boolean;
}

async function fetchProxyJson(url: string, timeoutMs = 8500): Promise<{ ok: boolean; status: number; data: any }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const upstream = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'WikiWorldWeb-WazzimaAcademico/1.0',
      },
      signal: controller.signal,
    });
    if (!upstream.ok) {
      return { ok: false, status: upstream.status, data: null };
    }
    const data = await upstream.json();
    return { ok: true, status: upstream.status, data };
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchProxyText(url: string, accept = 'application/xml, text/xml, text/html', timeoutMs = 8500): Promise<{ ok: boolean; status: number; text: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const upstream = await fetch(url, {
      headers: {
        Accept: accept,
        'User-Agent': 'WikiWorldWeb-WazzimaAcademico/1.0',
      },
      signal: controller.signal,
    });
    if (!upstream.ok) {
      return { ok: false, status: upstream.status, text: '' };
    }
    const text = await upstream.text();
    return { ok: true, status: upstream.status, text };
  } finally {
    clearTimeout(timeout);
  }
}

function sanitizeProxyDoi(raw?: string): string | undefined {
  if (!raw) return undefined;
  const cleaned = String(raw)
    .trim()
    .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '')
    .replace(/^doi:\s*/i, '')
    .trim();
  return /^10\.\d{4,}\/\S+$/.test(cleaned) ? cleaned : undefined;
}

function parseProxyPagination(body: any) {
  const rawQuery = typeof body?.queryText === 'string' ? body.queryText.trim().slice(0, 240) : '';
  const rawPage = Number(body?.page);
  const page = Number.isInteger(rawPage) && rawPage >= 1 && rawPage <= 20 ? rawPage : 1;
  const rawPerPage = Number(body?.perPage);
  const perPage = Number.isInteger(rawPerPage) && rawPerPage >= 1 && rawPerPage <= 25 ? rawPerPage : 10;
  return { rawQuery, page, perPage };
}

async function handleDspace7AcademicProxy(
  res: Response,
  config: { baseUrl: string; fallbackHandleOrigin?: string; defaultTerm: string; label: string },
  body: any
) {
  const { rawQuery, page, perPage } = parseProxyPagination(body);
  const cleanTerm = (rawQuery || config.defaultTerm).replace(/[()"]/g, ' ').trim();
  const origin = (config.fallbackHandleOrigin || config.baseUrl).replace(/\/+$/, '');
  const targetUrl = new URL(`${config.baseUrl.replace(/\/+$/, '')}/server/api/discover/search/objects`);
  targetUrl.searchParams.set('query', cleanTerm);
  targetUrl.searchParams.set('page', String(page - 1));
  targetUrl.searchParams.set('size', String(perPage));

  const result = await fetchProxyJson(targetUrl.toString());
  if (!result.ok || !result.data) {
    res.status(502).json({ totalCount: 0, items: [], error: `${config.label} HTTP ${result.status}` });
    return;
  }

  const sr = result.data?._embedded?.searchResult;
  const objs = Array.isArray(sr?._embedded?.objects) ? sr._embedded.objects : [];
  const items: NormalizedProxyAcademicItem[] = objs
    .map((entry: any) => entry?._embedded?.indexableObject)
    .filter((obj: any) => Boolean(obj?.name?.trim() || obj?.metadata?.['dc.title']?.[0]?.value?.trim()))
    .slice(0, perPage)
    .map((obj: any) => {
      const md = obj.metadata || {};
      const title = stripAcademicTags(obj.name || md['dc.title']?.[0]?.value || '').trim();
      const uri = md['dc.identifier.uri']?.[0]?.value;
      const doi = sanitizeProxyDoi(
        md['dc.identifier.doi']?.[0]?.value || md['dc.identifier']?.[0]?.value || uri
      );
      const abstractText = stripAcademicTags(
        md['dc.description.abstract']?.[0]?.value || md['dc.description']?.[0]?.value || ''
      );
      const authors = (md['dc.contributor.author'] || md['dc.creator'] || [])
        .map((a: any) => stripAcademicTags(a?.value || ''))
        .filter(Boolean)
        .slice(0, 12);
      const published = String(
        md['dc.date.issued']?.[0]?.value || md['dc.date.available']?.[0]?.value || ''
      ).trim();
      const journal = stripAcademicTags(
        md['dc.publisher']?.[0]?.value || md['dc.source']?.[0]?.value || config.label
      );
      const keywords = (md['dc.subject'] || [])
        .map((s: any) => stripAcademicTags(s?.value || ''))
        .filter(Boolean)
        .slice(0, 6);
      const landingUrl =
        uri && /^https?:\/\//i.test(uri)
          ? uri
          : obj.handle
          ? `${origin}/handle/${obj.handle}`
          : doi
          ? `https://doi.org/${doi}`
          : `${origin}/`;
      return {
        id: String(obj.id || obj.handle || doi || title).slice(0, 80),
        doi,
        title,
        summary: abstractText,
        authors,
        published,
        journal,
        landingUrl,
        keywords,
        openAccess: true,
      };
    });

  res.json({
    totalCount: Number(sr?.page?.totalElements) || items.length,
    items,
  });
}

async function handleInvenioRdmAcademicProxy(
  res: Response,
  config: { apiBaseUrl: string; fallbackOrigin?: string; defaultTerm: string; label: string },
  body: any
) {
  const { rawQuery, page, perPage } = parseProxyPagination(body);
  const cleanTerm = (rawQuery || config.defaultTerm).replace(/[()"]/g, ' ').trim();
  const base = config.apiBaseUrl.replace(/\/+$/, '');
  const origin = (config.fallbackOrigin || base.replace(/\/api$/i, '')).replace(/\/+$/, '');
  const targetUrl = new URL(`${base}/records`);
  targetUrl.searchParams.set('q', cleanTerm);
  targetUrl.searchParams.set('page', String(page));
  targetUrl.searchParams.set('size', String(perPage));

  const result = await fetchProxyJson(targetUrl.toString());
  if (!result.ok || !result.data) {
    res.status(502).json({ totalCount: 0, items: [], error: `${config.label} HTTP ${result.status}` });
    return;
  }

  const hits = Array.isArray(result.data?.hits?.hits) ? result.data.hits.hits : [];
  const items: NormalizedProxyAcademicItem[] = hits.slice(0, perPage).map((h: any) => {
    const md = h?.metadata || {};
    const doi = sanitizeProxyDoi(h?.pids?.doi?.identifier || md?.doi);
    const authors = (Array.isArray(md.creators) ? md.creators : Array.isArray(md.authors) ? md.authors : [])
      .map((c: any) => stripAcademicTags(c?.person_or_org?.name || c?.name || ''))
      .filter(Boolean)
      .slice(0, 12);
    const keywords = (Array.isArray(md.subjects) ? md.subjects : Array.isArray(md.keywords) ? md.keywords : [])
      .map((s: any) => stripAcademicTags(typeof s === 'string' ? s : s?.subject || ''))
      .filter(Boolean)
      .slice(0, 6);
    const landingUrl =
      h?.links?.self_html && /^https?:\/\//i.test(h.links.self_html)
        ? h.links.self_html
        : h?.links?.html && /^https?:\/\//i.test(h.links.html)
        ? h.links.html
        : doi
        ? `https://doi.org/${doi}`
        : `${origin}/`;
    return {
      id: String(h?.id || doi || md.title || Math.random()).slice(0, 80),
      doi,
      title: stripAcademicTags(md.title || '').trim(),
      summary: stripAcademicTags(md.description || md.abstract || ''),
      authors,
      published: String(md.publication_date || md.date_published || h?.created || '').trim(),
      journal: stripAcademicTags(md.publisher || config.label),
      landingUrl,
      keywords,
      openAccess: true,
    };
  }).filter((it: NormalizedProxyAcademicItem) => Boolean(it.title));

  res.json({
    totalCount: Number(result.data?.hits?.total) || items.length,
    items,
  });
}

async function handleDataverseAcademicProxy(
  res: Response,
  config: { apiOrigin: string; defaultTerm: string; label: string },
  body: any
) {
  const { rawQuery, page, perPage } = parseProxyPagination(body);
  const cleanTerm = (rawQuery || config.defaultTerm).replace(/[()"]/g, ' ').trim();
  const origin = config.apiOrigin.replace(/\/+$/, '');
  const dvUrl = new URL(`${origin}/api/search`);
  dvUrl.searchParams.set('q', cleanTerm);
  dvUrl.searchParams.set('type', 'dataset');
  dvUrl.searchParams.set('start', String((page - 1) * perPage));
  dvUrl.searchParams.set('per_page', String(perPage));

  const result = await fetchProxyJson(dvUrl.toString());
  if (!result.ok || !result.data) {
    res.status(502).json({ totalCount: 0, items: [], error: `${config.label} HTTP ${result.status}` });
    return;
  }

  const rows = Array.isArray(result.data?.data?.items) ? result.data.data.items : [];
  const items: NormalizedProxyAcademicItem[] = rows
    .filter((r: any) => r && r.name)
    .slice(0, perPage)
    .map((r: any) => {
      const doi = sanitizeProxyDoi(r.global_id);
      const landingUrl =
        r.url && /^https?:\/\//i.test(r.url)
          ? r.url
          : doi
          ? `https://doi.org/${doi}`
          : `${origin}/`;
      const keywords = [...(r.keywords || []), ...(r.subjects || [])]
        .map((k: any) => stripAcademicTags(String(k)))
        .filter(Boolean)
        .slice(0, 6);
      return {
        id: String(doi || r.name).replace(/[^a-zA-Z0-9]+/g, '-').slice(-64),
        doi,
        title: stripAcademicTags(String(r.name)).trim(),
        summary: stripAcademicTags(String(r.description || '')),
        authors: Array.isArray(r.authors) ? r.authors.map((a: any) => stripAcademicTags(String(a))).filter(Boolean) : [],
        published: String(r.published_at || '').trim(),
        journal: stripAcademicTags(String(r.name_of_dataverse || r.publisher || config.label)),
        landingUrl,
        keywords,
        openAccess: true,
      };
    });

  res.json({
    totalCount: Number(result.data?.data?.total_count) || items.length,
    items,
  });
}

app.post('/api/academic/repos/:repoId', async (req: Request, res: Response) => {
  const repoId = String(req.params.repoId || '').trim();
  const source = WAZZIMA_SOURCES_BY_ID[repoId];
  if (!source) {
    return res.status(404).json({ error: `Fonte acadêmica desconhecida: ${repoId}`, totalCount: 0, items: [] });
  }

  const { rawQuery, page, perPage } = parseProxyPagination(req.body);
  const cleanTerm = (rawQuery || source.defaultTerm || 'science').replace(/[()"]/g, ' ').trim();

  try {
    if (source.protocol === 'dspace7' && source.baseUrl) {
      await handleDspace7AcademicProxy(
        res,
        {
          baseUrl: source.baseUrl,
          fallbackHandleOrigin: source.fallbackHandleOrigin,
          defaultTerm: source.defaultTerm || 'science',
          label: source.label,
        },
        req.body
      );
      return;
    }

    if (source.protocol === 'dataverse' && source.baseUrl) {
      await handleDataverseAcademicProxy(
        res,
        {
          apiOrigin: source.baseUrl,
          defaultTerm: source.defaultTerm || 'science',
          label: source.label,
        },
        req.body
      );
      return;
    }

    if (source.protocol === 'inveniordm' && source.baseUrl) {
      await handleInvenioRdmAcademicProxy(
        res,
        {
          apiBaseUrl: source.baseUrl,
          fallbackOrigin: source.fallbackHandleOrigin,
          defaultTerm: source.defaultTerm || 'science',
          label: source.label,
        },
        req.body
      );
      return;
    }

    // Handlers customizados das fontes especializadas do repositório WazzimaGiygg
    if (repoId === 'mitdspace') {
      await handleDspace7AcademicProxy(
        res,
        { baseUrl: 'https://dspace.mit.edu', fallbackHandleOrigin: 'https://dspace.mit.edu', defaultTerm: 'artificial intelligence', label: 'MIT DSpace' },
        req.body
      );
      return;
    }

    if (repoId === 'cernopendata') {
      await handleInvenioRdmAcademicProxy(
        res,
        { apiBaseUrl: 'https://opendata.cern.ch/api', fallbackOrigin: 'https://opendata.cern.ch', defaultTerm: 'higgs', label: 'CERN Open Data' },
        req.body
      );
      return;
    }

    if (repoId === 'osf') {
      const url = new URL('https://api.osf.io/v2/preprints/');
      url.searchParams.set('filter[title]', cleanTerm);
      url.searchParams.set('page', String(page));
      url.searchParams.set('page[size]', String(perPage));
      const { ok, status, data } = await fetchProxyJson(url.toString());
      if (!ok || !data) return res.status(502).json({ totalCount: 0, items: [], error: `OSF HTTP ${status}` });
      const rows = Array.isArray(data.data) ? data.data : [];
      const items: NormalizedProxyAcademicItem[] = rows.map((r: any) => ({
        id: String(r.id || ''),
        doi: sanitizeProxyDoi(r?.links?.preprint_doi),
        title: stripAcademicTags(r?.attributes?.title || ''),
        summary: stripAcademicTags(r?.attributes?.description || ''),
        authors: [],
        published: String(r?.attributes?.date_published || r?.attributes?.date_created || ''),
        journal: 'OSF Preprints',
        landingUrl: r?.links?.html || `https://osf.io/preprints/${r.id}`,
        openAccess: true,
      })).filter((it: NormalizedProxyAcademicItem) => Boolean(it.title));
      return res.json({ totalCount: Number(data?.links?.meta?.total) || items.length, items });
    }

    if (repoId === 'nasa') {
      const url = new URL('https://ntrs.nasa.gov/api/citations/search');
      url.searchParams.set('q', cleanTerm);
      url.searchParams.set('page[size]', String(perPage));
      url.searchParams.set('page[from]', String((page - 1) * perPage));
      const { ok, status, data } = await fetchProxyJson(url.toString());
      if (!ok || !data) return res.status(502).json({ totalCount: 0, items: [], error: `NASA NTRS HTTP ${status}` });
      const rows = Array.isArray(data.results) ? data.results : [];
      const items: NormalizedProxyAcademicItem[] = rows.map((r: any) => ({
        id: String(r.id || ''),
        title: stripAcademicTags(r.title || ''),
        summary: stripAcademicTags(r.abstract || ''),
        authors: (Array.isArray(r.authorAffiliations) ? r.authorAffiliations : [])
          .map((a: any) => stripAcademicTags(a?.meta?.author?.name || ''))
          .filter(Boolean),
        published: String(r.publicationDate || r.distributionDate || ''),
        journal: 'NASA NTRS',
        landingUrl: r.id ? `https://ntrs.nasa.gov/citations/${r.id}` : 'https://ntrs.nasa.gov/',
        openAccess: true,
      })).filter((it: NormalizedProxyAcademicItem) => Boolean(it.title));
      return res.json({ totalCount: Number(data?.stats?.total) || items.length, items });
    }

    if (repoId === 'worldbank') {
      const url = new URL('https://search.worldbank.org/api/v2/wds');
      url.searchParams.set('format', 'json');
      url.searchParams.set('qterm', cleanTerm);
      url.searchParams.set('rows', String(perPage));
      url.searchParams.set('os', String((page - 1) * perPage));
      const { ok, status, data } = await fetchProxyJson(url.toString());
      if (!ok || !data) return res.status(502).json({ totalCount: 0, items: [], error: `World Bank HTTP ${status}` });
      const docsObj = data.documents && typeof data.documents === 'object' ? data.documents : {};
      const items: NormalizedProxyAcademicItem[] = Object.values(docsObj)
        .filter((d: any) => d && typeof d === 'object' && d.display_title)
        .slice(0, perPage)
        .map((d: any) => ({
          id: String(d.id || d.display_title),
          title: stripAcademicTags(String(d.display_title)),
          summary: stripAcademicTags(String(d.abstracts?.['cdata!'] || d.docty || '')),
          authors: d.authr ? [stripAcademicTags(String(d.authr))] : ['World Bank'],
          published: String(d.docdt || ''),
          journal: 'World Bank Documents & Reports',
          landingUrl: d.url || 'https://openknowledge.worldbank.org/',
          pdfUrl: d.pdfurl,
          openAccess: true,
        }));
      return res.json({ totalCount: Number(data.total) || items.length, items });
    }

    if (repoId === 'dryad') {
      const url = new URL('https://datadryad.org/api/v2/search');
      url.searchParams.set('q', cleanTerm);
      url.searchParams.set('page', String(page));
      url.searchParams.set('per_page', String(perPage));
      const { ok, status, data } = await fetchProxyJson(url.toString());
      if (!ok || !data) return res.status(502).json({ totalCount: 0, items: [], error: `Dryad HTTP ${status}` });
      const rows = Array.isArray(data?._embedded?.['stash:datasets']) ? data._embedded['stash:datasets'] : [];
      const items: NormalizedProxyAcademicItem[] = rows.map((d: any) => {
        const doi = sanitizeProxyDoi(d.identifier);
        return {
          id: String(d.id || doi || d.title),
          doi,
          title: stripAcademicTags(d.title || ''),
          summary: stripAcademicTags(d.abstract || ''),
          authors: (Array.isArray(d.authors) ? d.authors : [])
            .map((a: any) => `${a.firstName || ''} ${a.lastName || ''}`.trim())
            .filter(Boolean),
          published: String(d.publicationDate || ''),
          journal: 'Dryad Digital Repository',
          landingUrl: d.sharingLink || (doi ? `https://doi.org/${doi}` : 'https://datadryad.org/'),
          keywords: Array.isArray(d.keywords) ? d.keywords.slice(0, 6) : [],
          openAccess: true,
        };
      }).filter((it: NormalizedProxyAcademicItem) => Boolean(it.title));
      return res.json({ totalCount: Number(data.total) || items.length, items });
    }

    if (repoId === 'osti') {
      const url = new URL('https://www.osti.gov/api/v1/records');
      url.searchParams.set('q', cleanTerm);
      url.searchParams.set('page', String(page));
      url.searchParams.set('rows', String(perPage));
      const { ok, status, data } = await fetchProxyJson(url.toString());
      if (!ok || !data) return res.status(502).json({ totalCount: 0, items: [], error: `OSTI HTTP ${status}` });
      const rows = Array.isArray(data) ? data : [];
      const items: NormalizedProxyAcademicItem[] = rows.slice(0, perPage).map((r: any) => {
        const doi = sanitizeProxyDoi(r.doi);
        return {
          id: String(r.osti_id || doi || r.title),
          doi,
          title: stripAcademicTags(r.title || ''),
          summary: stripAcademicTags(r.description || ''),
          authors: Array.isArray(r.authors) ? r.authors.slice(0, 12) : [],
          published: String(r.publication_date || ''),
          journal: r.journal_name || 'OSTI / US DOE',
          landingUrl: doi ? `https://doi.org/${doi}` : `https://www.osti.gov/biblio/${r.osti_id || ''}`,
          keywords: Array.isArray(r.subjects) ? r.subjects.slice(0, 6) : [],
          openAccess: true,
        };
      }).filter((it: NormalizedProxyAcademicItem) => Boolean(it.title));
      return res.json({ totalCount: items.length, items });
    }

    if (repoId === 'usgs') {
      const url = new URL('https://pubs.er.usgs.gov/pubs-services/publication/');
      url.searchParams.set('q', cleanTerm);
      url.searchParams.set('page_number', String(page));
      url.searchParams.set('page_size', String(perPage));
      url.searchParams.set('mimeType', 'json');
      const { ok, status, data } = await fetchProxyJson(url.toString());
      if (!ok || !data) return res.status(502).json({ totalCount: 0, items: [], error: `USGS HTTP ${status}` });
      const rows = Array.isArray(data.records) ? data.records : [];
      const items: NormalizedProxyAcademicItem[] = rows.slice(0, perPage).map((r: any) => {
        const doi = sanitizeProxyDoi(r.doi);
        return {
          id: String(r.indexId || r.id || doi || r.title),
          doi,
          title: stripAcademicTags(r.title || ''),
          summary: stripAcademicTags(r.docAbstract || ''),
          authors: (Array.isArray(r?.contributors?.authors) ? r.contributors.authors : [])
            .map((a: any) => a.text || a.family || '')
            .filter(Boolean),
          published: String(r.publicationYear || ''),
          journal: r.seriesTitle?.text || 'USGS Publications Warehouse',
          landingUrl: doi ? `https://doi.org/${doi}` : `https://pubs.usgs.gov/publication/${r.indexId || ''}`,
          openAccess: true,
        };
      }).filter((it: NormalizedProxyAcademicItem) => Boolean(it.title));
      return res.json({ totalCount: Number(data.recordCount) || items.length, items });
    }

    if (repoId === 'nber') {
      const url = new URL('https://www.nber.org/api/v1/working_page_listing/contentType/working_paper/_/_/search');
      url.searchParams.set('q', cleanTerm);
      url.searchParams.set('page', String(page));
      url.searchParams.set('perPage', String(perPage));
      const { ok, status, data } = await fetchProxyJson(url.toString());
      if (!ok || !data) return res.status(502).json({ totalCount: 0, items: [], error: `NBER HTTP ${status}` });
      const rows = Array.isArray(data.results) ? data.results : [];
      const items: NormalizedProxyAcademicItem[] = rows.slice(0, perPage).map((r: any) => ({
        id: String(r.id || r.url || r.title),
        title: stripAcademicTags(r.title || ''),
        summary: stripAcademicTags(r.abstract || ''),
        authors: (Array.isArray(r.authors) ? r.authors : []).map((a: any) => stripAcademicTags(String(a?.name || a || ''))).filter(Boolean),
        published: String(r.displaydate || ''),
        journal: 'NBER Working Papers',
        landingUrl: r.url ? (r.url.startsWith('http') ? r.url : `https://www.nber.org${r.url}`) : 'https://www.nber.org/',
        openAccess: true,
      })).filter((it: NormalizedProxyAcademicItem) => Boolean(it.title));
      return res.json({ totalCount: Number(data.totalResults) || items.length, items });
    }

    if (repoId === 'medlineplus') {
      const url = new URL('https://wsearch.nlm.nih.gov/ws/query');
      url.searchParams.set('db', 'healthTopics');
      url.searchParams.set('term', cleanTerm);
      url.searchParams.set('retmax', String(perPage));
      url.searchParams.set('retstart', String((page - 1) * perPage));
      const { ok, status, text } = await fetchProxyText(url.toString());
      if (!ok || !text) return res.status(502).json({ totalCount: 0, items: [], error: `MedlinePlus HTTP ${status}` });
      const docs = [...text.matchAll(/<document[^>]*url="([^"]+)"[^>]*>([\s\S]*?)<\/document>/gi)];
      const items: NormalizedProxyAcademicItem[] = docs.slice(0, perPage).map((m, idx) => {
        const docUrl = m[1];
        const inner = m[2];
        const title = stripAcademicTags(/<content name="title">([\s\S]*?)<\/content>/i.exec(inner)?.[1] || '');
        const summary = stripAcademicTags(/<content name="FullSummary">([\s\S]*?)<\/content>/i.exec(inner)?.[1] || '');
        return {
          id: `medlineplus-${page}-${idx}`,
          title,
          summary,
          authors: ['MedlinePlus / NLM'],
          published: String(new Date().getFullYear()),
          journal: 'MedlinePlus Health Topics (NIH)',
          landingUrl: docUrl,
          openAccess: true,
        };
      }).filter((it) => Boolean(it.title));
      const countMatch = /<count>(\d+)<\/count>/i.exec(text);
      return res.json({ totalCount: countMatch ? Number(countMatch[1]) : items.length, items });
    }

    if (repoId === 'jstage') {
      const url = new URL('https://api.jstage.jst.go.jp/searchapi/do');
      url.searchParams.set('service', '3');
      url.searchParams.set('keyword', cleanTerm);
      url.searchParams.set('count', String(perPage));
      url.searchParams.set('start', String((page - 1) * perPage + 1));
      const { ok, status, text } = await fetchProxyText(url.toString());
      if (!ok || !text) return res.status(502).json({ totalCount: 0, items: [], error: `J-STAGE HTTP ${status}` });
      const entries = [...text.matchAll(/<entry>([\s\S]*?)<\/entry>/gi)];
      const items: NormalizedProxyAcademicItem[] = entries.slice(0, perPage).map((m, idx) => {
        const inner = m[1];
        const title = stripAcademicTags(/<article_title>[\s\S]*?<en>([\s\S]*?)<\/en>/i.exec(inner)?.[1] || /<title>([\s\S]*?)<\/title>/i.exec(inner)?.[1] || '');
        const link = /<article_link>[\s\S]*?<en>([\s\S]*?)<\/en>/i.exec(inner)?.[1]?.trim() || /<link[^>]*href="([^"]+)"/i.exec(inner)?.[1] || 'https://www.jstage.jst.go.jp/';
        const doi = sanitizeProxyDoi(/<prism:doi>([\s\S]*?)<\/prism:doi>/i.exec(inner)?.[1]);
        const pubyear = /<pubyear>(\d{4})<\/pubyear>/i.exec(inner)?.[1] || '';
        const journal = stripAcademicTags(/<material_title>[\s\S]*?<en>([\s\S]*?)<\/en>/i.exec(inner)?.[1] || 'J-STAGE');
        return {
          id: doi || `jstage-${page}-${idx}`,
          doi,
          title,
          summary: '',
          authors: [],
          published: pubyear,
          journal,
          landingUrl: link,
          openAccess: true,
        };
      }).filter((it) => Boolean(it.title));
      return res.json({ totalCount: items.length, items });
    }

    if (repoId === 'undl') {
      const url = new URL('https://digitallibrary.un.org/search');
      url.searchParams.set('p', cleanTerm);
      url.searchParams.set('of', 'recjson');
      url.searchParams.set('rg', String(perPage));
      url.searchParams.set('jrec', String((page - 1) * perPage + 1));
      const { ok, status, data } = await fetchProxyJson(url.toString());
      if (!ok || !Array.isArray(data)) return res.status(502).json({ totalCount: 0, items: [], error: `UN Digital Library HTTP ${status}` });
      const items: NormalizedProxyAcademicItem[] = data.slice(0, perPage).map((r: any) => ({
        id: String(r.recid || r.title || ''),
        title: stripAcademicTags(String(r.title || '')),
        summary: stripAcademicTags(String(r.abstract || '')),
        authors: Array.isArray(r.authors) ? r.authors.map((a: any) => String(a.first_name ? `${a.first_name} ${a.last_name || ''}`.trim() : a)).filter(Boolean) : ['United Nations'],
        published: String(r.publication_date || r.creation_date || ''),
        journal: 'UN Digital Library',
        landingUrl: r.recid ? `https://digitallibrary.un.org/record/${r.recid}` : 'https://digitallibrary.un.org/',
        openAccess: true,
      })).filter((it) => Boolean(it.title));
      return res.json({ totalCount: items.length, items });
    }

    return res.json({ totalCount: 0, items: [] });
  } catch (err: any) {
    return res.status(502).json({
      error: err?.message || `Erro ao consultar ${source.label}.`,
      totalCount: 0,
      items: [],
    });
  }
});

// -------------------------------------------------------------
// Busca Externa por Identificador (ISBN, ISSN, DOI, CID)
// -------------------------------------------------------------
const ALLOWED_IDENTIFIER_MODES = new Set<IdentifierMode>(['auto', 'isbn', 'issn', 'doi', 'cid']);

function parseIdentifierMode(raw: unknown): IdentifierMode {
  if (typeof raw === 'string' && ALLOWED_IDENTIFIER_MODES.has(raw as IdentifierMode)) {
    return raw as IdentifierMode;
  }
  return 'auto';
}

app.get('/api/external/lookup-identifier', async (req: Request, res: Response) => {
  try {
    const query = typeof req.query.q === 'string' ? req.query.q : typeof req.query.value === 'string' ? req.query.value : '';
    const mode = parseIdentifierMode(req.query.type ?? req.query.mode);
    const result = await lookupExternalIdentifier(query, mode);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(result.status).json(result.body);
  } catch (err: any) {
    return res.status(502).json({
      error: err?.message || 'Erro ao consultar repositórios externos.',
    });
  }
});

app.post('/api/external/lookup-identifier', async (req: Request, res: Response) => {
  try {
    const query =
      typeof req.body?.query === 'string'
        ? req.body.query
        : typeof req.body?.value === 'string'
          ? req.body.value
          : '';
    const mode = parseIdentifierMode(req.body?.mode ?? req.body?.type);
    const result = await lookupExternalIdentifier(query, mode);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(result.status).json(result.body);
  } catch (err: any) {
    return res.status(502).json({
      error: err?.message || 'Erro ao consultar repositórios externos.',
    });
  }
});

// -------------------------------------------------------------
// Biblioteca de Músicas Locais (Editor de Vídeo Alpha Player V1)
// -------------------------------------------------------------
const AUDIO_EXT_RE = /\.(mp3|wav|ogg|m4a)$/i;

app.get('/api/music', (_req: Request, res: Response) => {
  try {
    const publicMusicDir = path.join(process.cwd(), 'public', 'music');
    const distMusicDir = path.join(process.cwd(), 'dist', 'music');
    const musicRoot = fs.existsSync(publicMusicDir)
      ? publicMusicDir
      : fs.existsSync(distMusicDir)
        ? distMusicDir
        : null;

    if (!musicRoot) {
      return res.json({ folder: 'public/music', total: 0, tracks: [] });
    }

    const resolvedRoot = path.resolve(musicRoot);
    const tracks: Array<{
      id: string;
      name: string;
      fileName: string;
      folder: string;
      url: string;
      sizeBytes: number;
      modifiedAt: string;
    }> = [];

    const walk = (dir: string, relDir: string) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.name.startsWith('.')) continue;
        const fullPath = path.resolve(dir, entry.name);
        if (!fullPath.startsWith(resolvedRoot + path.sep)) continue;
        const relPath = relDir ? `${relDir}/${entry.name}` : entry.name;
        if (entry.isDirectory()) {
          walk(fullPath, relPath);
        } else if (entry.isFile() && AUDIO_EXT_RE.test(entry.name)) {
          const stat = fs.statSync(fullPath);
          const baseName = entry.name.replace(AUDIO_EXT_RE, '').replace(/[_-]+/g, ' ').trim();
          const prettyName = baseName
            .split(/\s+/)
            .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
            .join(' ');
          const url = `/music/${relPath.split('/').map(encodeURIComponent).join('/')}`;
          const id = `repo-music-${relPath.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
          tracks.push({
            id,
            name: prettyName || entry.name,
            fileName: entry.name,
            folder: relDir || 'raiz',
            url,
            sizeBytes: stat.size,
            modifiedAt: stat.mtime.toISOString(),
          });
        }
      }
    };

    walk(resolvedRoot, '');
    tracks.sort((a, b) => a.folder.localeCompare(b.folder) || a.name.localeCompare(b.name));
    res.setHeader('Cache-Control', 'no-store');
    return res.json({ folder: 'public/music', total: tracks.length, tracks });
  } catch (err: any) {
    return res.status(500).json({
      error: err?.message || 'Erro ao listar trilhas de public/music.',
      folder: 'public/music',
      total: 0,
      tracks: [],
    });
  }
});

// -------------------------------------------------------------
// Servidor Vite / Estático
// -------------------------------------------------------------
async function startServer() {
  const distPath = path.join(process.cwd(), 'dist');
  const isBundledServer =
    typeof __filename !== 'undefined' && __filename.endsWith(`${path.sep}server.cjs`);
  const useStaticBuild =
    process.env.NODE_ENV === 'production' ||
    (isBundledServer && fs.existsSync(path.join(distPath, 'index.html')) && process.env.VITE_DEV !== 'true');

  if (!useStaticBuild) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // Provide clean Vite client without websocket errors in container sandbox
    app.get('/@vite/client', (req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/javascript');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(`
import "/node_modules/vite/dist/client/env.mjs";

const sheetsMap = new Map();
let lastInsertedStyle;
const cspNonce = typeof document !== 'undefined' ? document.querySelector('meta[property=csp-nonce]')?.nonce : undefined;

export function updateStyle(id, content) {
  if (typeof document === 'undefined') return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    if (cspNonce) {
      style.setAttribute('nonce', cspNonce);
    }
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => {
        lastInsertedStyle = void 0;
      }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement('afterend', style);
    }
    lastInsertedStyle = style;
  } else {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}

export function removeStyle(id) {
  if (typeof document === 'undefined') return;
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}

class FakeHMRContext {
  constructor(ownerPath) {
    this.ownerPath = ownerPath;
    this.data = {};
  }
  accept() {}
  acceptDeps() {}
  acceptExports() {}
  dispose() {}
  prune() {}
  decline() {}
  invalidate() {}
  on() {}
  off() {}
  send() {}
}

export function createHotContext(ownerPath) {
  return new FakeHMRContext(ownerPath);
}

export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') {
    return url;
  }
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}

export class ErrorOverlay extends (typeof HTMLElement !== 'undefined' ? HTMLElement : Object) {}
if (typeof customElements !== 'undefined' && !customElements.get('vite-error-overlay')) {
  customElements.define('vite-error-overlay', ErrorOverlay);
}
      `);
    });

    app.use(vite.middlewares);
  } else {
    app.use(
      '/assets',
      express.static(path.join(distPath, 'assets'), {
        maxAge: '1y',
        immutable: true,
        setHeaders: (res) => {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        },
      })
    );
    app.use(
      express.static(distPath, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html') || filePath.endsWith('sw.js') || filePath.endsWith('workbox-')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[WikiWorldWeb] Servidor rodando em http://0.0.0.0:${PORT} com suporte a Gemini API e AI Studio`);
  });
}

startServer();
