/**
 * @file src/utils/preExtensionWaybackGuard.ts
 * @description Camada de proteção síncrona pré-extensão contra o Wayback Machine (Internet Archive)
 * e serviços de arquivamento espelho. Deve ser importada antes do ExtensionManager e da árvore React
 * para impedir qualquer captura, reprodução ou envio Save Page Now antes do carregamento das extensões.
 */

export interface PreExtensionWaybackGuardState {
  active: boolean;
  blocked: boolean;
  blockedReason: string | null;
  patchedFetch: boolean;
  patchedBeacon: boolean;
  cleanup: () => void;
}

const ARCHIVE_ORG_HOSTS = [
  'web.archive.org',
  'archive.org',
  'wayback.archive-it.org',
  'archive-it.org',
  'pragma.archivelab.org',
  'web.archivep75mbjun.onion',
];

const OTHER_ARCHIVER_HOSTS = [
  'archive.today',
  'archive.is',
  'archive.ph',
  'archive.md',
  'archive.vn',
  'archive.fo',
  'archive.li',
];

const WAYBACK_UA_PATTERN =
  /\b(ia_archiver|archive\.org_bot|heritrix|wayback|savepagenow|archive\.today)\b/i;

const EXT_STATES_STORAGE_KEY = 'wikizero_extensions_states_v1';

function isHostInList(hostname: string, list: string[]): boolean {
  const host = (hostname || '').trim().toLowerCase();
  if (!host) return false;
  for (const target of list) {
    if (host === target || host.endsWith('.' + target)) {
      return true;
    }
  }
  return false;
}

export function isExplicitlyDisabledByAdmin(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage?.getItem(EXT_STATES_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return parsed?.AntiWaybackMachineExtension === false;
  } catch {
    return false;
  }
}

export function isArchivalRequestUrl(rawUrl: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('javascript:')) return false;

  try {
    const base =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://wikizero.wazzimagiygg.com';
    const parsed = new URL(trimmed, base);
    const host = parsed.hostname.toLowerCase();
    const pathLower = parsed.pathname.toLowerCase();

    if (isHostInList(host, ARCHIVE_ORG_HOSTS)) {
      if (
        pathLower.startsWith('/save') ||
        pathLower.includes('/save/') ||
        host === 'pragma.archivelab.org' ||
        parsed.searchParams.has('url')
      ) {
        return true;
      }
    }

    if (isHostInList(host, OTHER_ARCHIVER_HOSTS)) {
      if (pathLower.startsWith('/submit') || pathLower === '/' || parsed.searchParams.has('url')) {
        return true;
      }
    }
  } catch {
    return false;
  }

  return false;
}

export function detectWaybackEnvironment(): { blocked: boolean; reason: string | null } {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { blocked: false, reason: null };
  }

  const winAny = window as unknown as Record<string, unknown>;
  if (winAny.__WIKI_WAYBACK_BLOCKED__ === true) {
    return { blocked: true, reason: 'pre_boot_blocked' };
  }

  const hostname = (window.location?.hostname || '').toLowerCase();
  const pathname = window.location?.pathname || '';

  if (isHostInList(hostname, ARCHIVE_ORG_HOSTS) || isHostInList(hostname, OTHER_ARCHIVER_HOSTS)) {
    return { blocked: true, reason: `archive_host:${hostname}` };
  }

  if (/^\/web\/\d{4,14}(?:[a-z_]*)\//i.test(pathname)) {
    return { blocked: true, reason: 'wayback_replay_path' };
  }

  if (
    Boolean(winAny.__wm || winAny.wbinfo || winAny.WB_wombat_location || winAny._wb_wombat) ||
    Boolean(document.getElementById('wm-ipp-base') || document.getElementById('wm-ipp'))
  ) {
    return { blocked: true, reason: 'wayback_wombat_runtime' };
  }

  const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  if (WAYBACK_UA_PATTERN.test(userAgent)) {
    return { blocked: true, reason: 'wayback_user_agent' };
  }

  if (document.referrer) {
    try {
      const refUrl = new URL(document.referrer);
      const refHost = refUrl.hostname.toLowerCase();
      if (isHostInList(refHost, ARCHIVE_ORG_HOSTS) || isHostInList(refHost, OTHER_ARCHIVER_HOSTS)) {
        return { blocked: true, reason: `archive_referrer:${refHost}` };
      }
    } catch {
      // Ignora referrer inválido
    }
  }

  return { blocked: false, reason: null };
}

function renderPreExtensionBlockScreen(): void {
  if (typeof document === 'undefined') return;

  const renderNotice = () => {
    const targetContainer = document.getElementById('root') || document.body;
    if (!targetContainer) return;

    document.title = 'Arquivamento Bloqueado — WikiWorldWeb';
    while (targetContainer.firstChild) {
      targetContainer.removeChild(targetContainer.firstChild);
    }

    const wrapper = document.createElement('div');
    wrapper.style.cssText =
      'min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#020617;color:#f1f5f9;font-family:system-ui,-apple-system,sans-serif;';

    const card = document.createElement('div');
    card.style.cssText =
      'max-width:520px;width:100%;background:#0f172a;border:1px solid rgba(244,63,94,0.45);border-radius:16px;padding:32px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.45);';

    const badge = document.createElement('div');
    badge.style.cssText =
      'display:inline-block;padding:4px 12px;border-radius:9999px;background:rgba(244,63,94,0.16);border:1px solid rgba(244,63,94,0.35);color:#fda4af;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:14px;';
    badge.textContent = 'Proteção Pré-Extensão Anti-Wayback Machine Ativa';

    const heading = document.createElement('h1');
    heading.style.cssText = 'margin:0 0 12px 0;font-size:21px;font-weight:700;color:#ffffff;';
    heading.textContent = 'Arquivamento e Espelhamento Bloqueados';

    const paragraph = document.createElement('p');
    paragraph.style.cssText = 'margin:0 0 22px 0;font-size:14px;line-height:1.65;color:#cbd5e1;';
    paragraph.textContent =
      'Por determinação de segurança da WikiWorldWeb, o acesso via Wayback Machine (Internet Archive) ou serviços espelho foi bloqueado antes mesmo do carregamento das extensões.';

    const link = document.createElement('a');
    link.href = 'https://wikizero.wazzimagiygg.com/';
    link.rel = 'noopener noreferrer';
    link.style.cssText =
      'display:inline-block;padding:10px 20px;border-radius:10px;background:#2563eb;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;';
    link.textContent = 'Acessar WikiWorldWeb Oficial';

    card.appendChild(badge);
    card.appendChild(heading);
    card.appendChild(paragraph);
    card.appendChild(link);
    wrapper.appendChild(card);
    targetContainer.appendChild(wrapper);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderNotice, { once: true });
  } else {
    renderNotice();
  }
}

function reinforceBaselineMetaTags(): void {
  if (typeof document === 'undefined' || !document.head) return;

  const directives = [
    { name: 'ia_archiver', content: 'noindex, nofollow, noarchive, nosnippet, nocache, noimageindex' },
    {
      name: 'ia_archiver-web.archive.org',
      content: 'noindex, nofollow, noarchive, nosnippet, nocache, noimageindex',
    },
    { name: 'archive.org_bot', content: 'noindex, nofollow, noarchive, nosnippet, nocache, noimageindex' },
    { name: 'archive.org', content: 'noindex, nofollow, noarchive, nocache' },
    { name: 'Wayback Machine Live Record', content: 'noindex, nofollow, noarchive, nocache' },
    { name: 'SavePageNow', content: 'noindex, nofollow, noarchive, nocache' },
    { name: 'archive.today', content: 'noindex, nofollow, noarchive, nocache' },
  ];

  for (const item of directives) {
    let meta = document.head.querySelector(`meta[name="${item.name}"]`) as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', item.name);
      meta.setAttribute('content', item.content);
      meta.setAttribute('data-wiki-pre-wayback', 'true');
      document.head.appendChild(meta);
    } else if (!meta.getAttribute('content')) {
      meta.setAttribute('content', item.content);
    }
  }

  const robotsMeta = document.head.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
  if (robotsMeta) {
    const tokens = (robotsMeta.getAttribute('content') || 'index, follow')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (!tokens.some((t) => t.toLowerCase() === 'noarchive')) tokens.push('noarchive');
    if (!tokens.some((t) => t.toLowerCase() === 'nocache')) tokens.push('nocache');
    robotsMeta.setAttribute('content', tokens.join(', '));
  }
}

export function runPreExtensionWaybackGuard(): PreExtensionWaybackGuardState {
  const noopState: PreExtensionWaybackGuardState = {
    active: false,
    blocked: false,
    blockedReason: null,
    patchedFetch: false,
    patchedBeacon: false,
    cleanup: () => {},
  };

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return noopState;
  }

  const winAny = window as unknown as Record<string, unknown>;
  const existingGuard = winAny.__WIKI_PRE_WAYBACK_GUARD__ as
    | PreExtensionWaybackGuardState
    | undefined;

  if (existingGuard && existingGuard.active) {
    return existingGuard;
  }

  if (isExplicitlyDisabledByAdmin()) {
    return noopState;
  }

  const detection = detectWaybackEnvironment();
  if (detection.blocked) {
    winAny.__WIKI_WAYBACK_BLOCKED__ = true;
    try {
      if (typeof window.stop === 'function') {
        window.stop();
      }
    } catch {
      // Ignora ambientes onde window.stop não é permitido
    }
    renderPreExtensionBlockScreen();

    const blockedState: PreExtensionWaybackGuardState = {
      active: true,
      blocked: true,
      blockedReason: detection.reason,
      patchedFetch: false,
      patchedBeacon: false,
      cleanup: () => {},
    };
    winAny.__WIKI_PRE_WAYBACK_GUARD__ = blockedState;
    return blockedState;
  }

  reinforceBaselineMetaTags();

  const onClick = (e: Event) => {
    const target = e.target as HTMLElement | null;
    const anchor = target?.closest?.('a') as HTMLAnchorElement | null;
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    if (isArchivalRequestUrl(href)) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const onSubmit = (e: Event) => {
    const form = e.target as HTMLFormElement | null;
    if (!form) return;
    const action = form.getAttribute('action') || '';
    if (isArchivalRequestUrl(action)) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  document.addEventListener('click', onClick, true);
  document.addEventListener('submit', onSubmit, true);

  let patchedFetch = false;
  let savedFetchPatch: { hadOwn: boolean; descriptor?: PropertyDescriptor } | null = null;

  if (typeof window.fetch === 'function') {
    const ownDesc = Object.getOwnPropertyDescriptor(window, 'fetch');
    const canRedefine = !ownDesc || ownDesc.configurable;
    if (canRedefine) {
      try {
        const nativeFetch = window.fetch.bind(window);
        const wrappedFetch = ((input: RequestInfo | URL, init?: RequestInit) => {
          const urlStr =
            typeof input === 'string'
              ? input
              : input instanceof URL
              ? input.toString()
              : input && typeof (input as Request).url === 'string'
              ? (input as Request).url
              : '';
          if (isArchivalRequestUrl(urlStr)) {
            return Promise.reject(
              new Error('Requisição bloqueada pela proteção pré-extensão Anti-Wayback Machine.')
            );
          }
          return nativeFetch(input, init);
        }) as typeof window.fetch;

        Object.defineProperty(window, 'fetch', {
          value: wrappedFetch,
          configurable: true,
          writable: true,
          enumerable: ownDesc ? ownDesc.enumerable : true,
        });
        savedFetchPatch = { hadOwn: Boolean(ownDesc), descriptor: ownDesc };
        patchedFetch = true;
      } catch {
        // Ignora silenciosamente se window.fetch for getter-only não configurável
      }
    }
  }

  let patchedBeacon = false;
  let savedBeaconPatch: { hadOwn: boolean; descriptor?: PropertyDescriptor } | null = null;

  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    const ownDesc = Object.getOwnPropertyDescriptor(navigator, 'sendBeacon');
    const canRedefine = !ownDesc || ownDesc.configurable;
    if (canRedefine) {
      try {
        const nativeBeacon = navigator.sendBeacon.bind(navigator);
        const wrappedBeacon = ((url: string | URL, data?: BodyInit | null) => {
          const urlStr = typeof url === 'string' ? url : url?.toString?.() || '';
          if (isArchivalRequestUrl(urlStr)) {
            return false;
          }
          return nativeBeacon(url, data);
        }) as typeof navigator.sendBeacon;

        Object.defineProperty(navigator, 'sendBeacon', {
          value: wrappedBeacon,
          configurable: true,
          writable: true,
          enumerable: ownDesc ? ownDesc.enumerable : true,
        });
        savedBeaconPatch = { hadOwn: Boolean(ownDesc), descriptor: ownDesc };
        patchedBeacon = true;
      } catch {
        // Ignora silenciosamente se navigator.sendBeacon não for configurável
      }
    }
  }

  const cleanup = () => {
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('submit', onSubmit, true);

    if (savedFetchPatch) {
      try {
        if (savedFetchPatch.hadOwn && savedFetchPatch.descriptor) {
          Object.defineProperty(window, 'fetch', savedFetchPatch.descriptor);
        } else {
          delete (window as unknown as Record<string, unknown>).fetch;
        }
      } catch {
        // Ignora
      }
      savedFetchPatch = null;
    }

    if (savedBeaconPatch && typeof navigator !== 'undefined') {
      try {
        if (savedBeaconPatch.hadOwn && savedBeaconPatch.descriptor) {
          Object.defineProperty(navigator, 'sendBeacon', savedBeaconPatch.descriptor);
        } else {
          delete (navigator as unknown as Record<string, unknown>).sendBeacon;
        }
      } catch {
        // Ignora
      }
      savedBeaconPatch = null;
    }

    if (winAny.__WIKI_PRE_WAYBACK_GUARD__) {
      (winAny.__WIKI_PRE_WAYBACK_GUARD__ as PreExtensionWaybackGuardState).active = false;
    }
  };

  const state: PreExtensionWaybackGuardState = {
    active: true,
    blocked: false,
    blockedReason: null,
    patchedFetch,
    patchedBeacon,
    cleanup,
  };
  winAny.__WIKI_PRE_WAYBACK_GUARD__ = state;
  return state;
}

export function isWaybackEnvironmentBlocked(): boolean {
  if (typeof window === 'undefined') return false;
  const winAny = window as unknown as Record<string, unknown>;
  if (winAny.__WIKI_WAYBACK_BLOCKED__ === true) return true;
  const state = winAny.__WIKI_PRE_WAYBACK_GUARD__ as PreExtensionWaybackGuardState | undefined;
  return Boolean(state?.blocked);
}

// Execução síncrona imediata na importação (antes do carregamento de extensões)
runPreExtensionWaybackGuard();
