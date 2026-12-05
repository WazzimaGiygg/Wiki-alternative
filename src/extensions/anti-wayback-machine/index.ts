/**
 * @file src/extensions/anti-wayback-machine/index.ts
 * @description Extensão nativa de segurança que impede o Wayback Machine (Internet Archive)
 * e serviços de arquivamento equivalentes de salvar, indexar, armazenar em cache ou
 * reproduzir qualquer informação da WikiWorldWeb.
 */

import { HookRegistry, WikiExtension } from '../../core/Extension';
import { ExtensionCategory, ExtensionSettingField } from '../../types';
import { getAuthSafe } from '../../services/firebase';

export interface AntiWaybackConfig {
  enabled: boolean;
  injectNoArchiveMeta: boolean;
  blockWaybackContext: boolean;
  blockSavePageNowLinks: boolean;
  blockOtherArchivers: boolean;
  enforceServerBlocking: boolean;
}

const ARCHIVE_ORG_HOSTS = new Set([
  'web.archive.org',
  'archive.org',
  'wayback.archive-it.org',
  'archive-it.org',
  'pragma.archivelab.org',
  'web.archivep75mbjun.onion',
]);

const OTHER_ARCHIVER_HOSTS = new Set([
  'archive.today',
  'archive.is',
  'archive.ph',
  'archive.md',
  'archive.vn',
  'archive.fo',
  'archive.li',
]);

const META_DIRECTIVES: Array<{ name: string; content: string; onlyWhenOtherArchivers?: boolean }> = [
  { name: 'ia_archiver', content: 'noindex, nofollow, noarchive, nosnippet, nocache, noimageindex' },
  { name: 'ia_archiver-web.archive.org', content: 'noindex, nofollow, noarchive, nosnippet, nocache, noimageindex' },
  { name: 'archive.org_bot', content: 'noindex, nofollow, noarchive, nosnippet, nocache, noimageindex' },
  { name: 'archive.org', content: 'noindex, nofollow, noarchive, nocache' },
  { name: 'Wayback Machine Live Record', content: 'noindex, nofollow, noarchive, nocache' },
  { name: 'SavePageNow', content: 'noindex, nofollow, noarchive, nocache' },
  { name: 'archive.today', content: 'noindex, nofollow, noarchive, nocache', onlyWhenOtherArchivers: true },
];

function isHostMatch(hostname: string, set: Set<string>): boolean {
  const host = (hostname || '').trim().toLowerCase();
  if (!host) return false;
  for (const target of set) {
    if (host === target || host.endsWith('.' + target)) {
      return true;
    }
  }
  return false;
}

function isArchivalSubmissionUrl(rawUrl: string, includeOtherArchivers: boolean): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('javascript:')) return false;

  try {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://wikizero.wazzimagiygg.com';
    const parsed = new URL(trimmed, base);
    const host = parsed.hostname.toLowerCase();
    const pathLower = parsed.pathname.toLowerCase();

    if (isHostMatch(host, ARCHIVE_ORG_HOSTS)) {
      if (
        pathLower.startsWith('/save') ||
        pathLower.includes('/save/') ||
        host === 'pragma.archivelab.org' ||
        parsed.searchParams.has('url')
      ) {
        return true;
      }
    }

    if (includeOtherArchivers && isHostMatch(host, OTHER_ARCHIVER_HOSTS)) {
      if (
        pathLower.startsWith('/submit') ||
        pathLower === '/' ||
        parsed.searchParams.has('url')
      ) {
        return true;
      }
    }
  } catch {
    return false;
  }

  return false;
}

export default class AntiWaybackMachineExtension implements WikiExtension {
  private blockedAttemptsCount = 0;
  private clickListener: ((e: Event) => void) | null = null;
  private submitListener: ((e: Event) => void) | null = null;
  private boundNativeFetch: typeof window.fetch | null = null;
  private savedFetchPatch: { hadOwn: boolean; descriptor?: PropertyDescriptor } | null = null;
  private savedBeaconPatch: { hadOwn: boolean; descriptor?: PropertyDescriptor } | null = null;
  private lastSyncedPayloadKey = '';

  getName(): string {
    return 'AntiWaybackMachineExtension';
  }

  getVersion(): string {
    return '1.0.0';
  }

  getDescription(): string {
    return 'Previne que o Wayback Machine (Internet Archive) e serviços espelho salvem, indexem ou armazenem qualquer informação da WikiWorldWeb, combinando meta tags ia_archiver/noarchive, bloqueio de Save Page Now, proteção contra espelhamento, cabeçalhos HTTP X-Robots-Tag e diretivas em robots.txt.';
  }

  getAuthor(): string {
    return 'Equipe de Privacidade, Segurança & LGPD da WikiWorldWeb';
  }

  getCategory(): ExtensionCategory {
    return 'security';
  }

  isCore(): boolean {
    return true;
  }

  getWebsite(): string {
    return 'https://wikizero.wazzimagiygg.com/';
  }

  getPermissions(): string[] {
    return ['dom_head_meta', 'network_guard', 'server_crawler_policy', 'render_hook'];
  }

  getSettingsSchema(): ExtensionSettingField[] {
    return [
      {
        key: 'enabled',
        label: 'Ativar Proteção Total Anti-Wayback Machine',
        type: 'boolean',
        defaultValue: true,
        description:
          'Impede que o Internet Archive (Wayback Machine) rastreie, arquive ou exiba cópias históricas de qualquer página desta Wiki.',
      },
      {
        key: 'injectNoArchiveMeta',
        label: 'Injetar Meta Tags Anti-Arquivamento no <head>',
        type: 'boolean',
        defaultValue: true,
        description:
          'Adiciona diretivas ia_archiver, archive.org_bot e noarchive/nocache no cabeçalho HTML da página.',
      },
      {
        key: 'blockWaybackContext',
        label: 'Bloquear Renderização Dentro de Espelhos do Wayback Machine',
        type: 'boolean',
        defaultValue: true,
        description:
          'Detecta se o site está sendo reproduzido ou capturado via web.archive.org (ou objetos wombat/__wm) e bloqueia a exibição do conteúdo.',
      },
      {
        key: 'blockSavePageNowLinks',
        label: 'Interceptar Gatilhos Save Page Now (web.archive.org/save)',
        type: 'boolean',
        defaultValue: true,
        description:
          'Bloqueia cliques, formulários, links em artigos e requisições client-side que tentem acionar arquivamento sob demanda.',
      },
      {
        key: 'blockOtherArchivers',
        label: 'Bloquear Outros Serviços de Snapshot (archive.today / .ph / .is)',
        type: 'boolean',
        defaultValue: true,
        description:
          'Estende o bloqueio de captura e de bots para espelhos similares ao Wayback Machine como archive.today, archive.ph e archive.is.',
      },
      {
        key: 'enforceServerBlocking',
        label: 'Bloqueio no Servidor (User-Agent, X-Robots-Tag e robots.txt)',
        type: 'boolean',
        defaultValue: true,
        description:
          'Sincroniza com o servidor Express para retornar HTTP 403 a robôs do Internet Archive e emitir cabeçalhos X-Robots-Tag: noarchive.',
      },
    ];
  }

  private normalizeConfig(settings?: Record<string, any>): AntiWaybackConfig {
    const s = settings || {};
    const enabled = s.enabled !== false;
    return {
      enabled,
      injectNoArchiveMeta: enabled && s.injectNoArchiveMeta !== false,
      blockWaybackContext: enabled && s.blockWaybackContext !== false,
      blockSavePageNowLinks: enabled && s.blockSavePageNowLinks !== false,
      blockOtherArchivers: enabled && s.blockOtherArchivers !== false,
      enforceServerBlocking: enabled && s.enforceServerBlocking !== false,
    };
  }

  private applyHeadDirectives(config: AntiWaybackConfig): void {
    if (typeof document === 'undefined' || !document.head) return;

    // Remove quaisquer tags antigas da extensão antes de reaplicar
    this.removeHeadDirectives();

    if (!config.enabled || !config.injectNoArchiveMeta) {
      return;
    }

    for (const directive of META_DIRECTIVES) {
      if (directive.onlyWhenOtherArchivers && !config.blockOtherArchivers) continue;
      let meta = document.head.querySelector(`meta[name="${directive.name}"]`) as HTMLMetaElement | null;
      if (meta) {
        if (!meta.hasAttribute('data-original-content')) {
          meta.setAttribute('data-original-content', meta.getAttribute('content') || '');
        }
        meta.setAttribute('content', directive.content);
        meta.setAttribute('data-wiki-ext', 'anti-wayback');
      } else {
        meta = document.createElement('meta');
        meta.setAttribute('name', directive.name);
        meta.setAttribute('content', directive.content);
        meta.setAttribute('data-wiki-ext', 'anti-wayback');
        meta.setAttribute('data-created-by-anti-wayback', 'true');
        document.head.appendChild(meta);
      }
    }

    // Adiciona noarchive, nocache ao meta[name="robots"] preservando index, follow
    const robotsMeta = document.head.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (robotsMeta) {
      const currentContent = robotsMeta.getAttribute('content') || 'index, follow';
      if (!robotsMeta.hasAttribute('data-original-robots-content')) {
        robotsMeta.setAttribute('data-original-robots-content', currentContent);
      }
      const tokens = currentContent
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      if (!tokens.some((t) => t.toLowerCase() === 'noarchive')) {
        tokens.push('noarchive');
      }
      if (!tokens.some((t) => t.toLowerCase() === 'nocache')) {
        tokens.push('nocache');
      }
      robotsMeta.setAttribute('content', tokens.join(', '));
    }
  }

  private removeHeadDirectives(): void {
    if (typeof document === 'undefined' || !document.head) return;

    const managedMetas = document.head.querySelectorAll('meta[data-wiki-ext="anti-wayback"]');
    managedMetas.forEach((el) => {
      if (el.getAttribute('data-created-by-anti-wayback') === 'true') {
        el.parentNode?.removeChild(el);
      } else {
        const orig = el.getAttribute('data-original-content');
        if (orig !== null) {
          el.setAttribute('content', orig);
        }
        el.removeAttribute('data-wiki-ext');
        el.removeAttribute('data-original-content');
      }
    });

    const robotsMeta = document.head.querySelector('meta[name="robots"]');
    if (robotsMeta && robotsMeta.hasAttribute('data-original-robots-content')) {
      const orig = robotsMeta.getAttribute('data-original-robots-content') || '';
      robotsMeta.setAttribute('content', orig);
      robotsMeta.removeAttribute('data-original-robots-content');
    }
  }

  private checkAndGuardPlaybackEnvironment(config: AntiWaybackConfig): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (!config.enabled || !config.blockWaybackContext) return;

    const hostname = (window.location.hostname || '').toLowerCase();
    const pathname = window.location.pathname || '';
    const winAny = window as Record<string, any>;

    let isWayback =
      isHostMatch(hostname, ARCHIVE_ORG_HOSTS) ||
      (config.blockOtherArchivers && isHostMatch(hostname, OTHER_ARCHIVER_HOSTS)) ||
      /^\/web\/\d{4,14}(?:[a-z_]*)\//i.test(pathname) ||
      Boolean(winAny.__wm || winAny.wbinfo || winAny.WB_wombat_location || winAny._wb_wombat) ||
      Boolean(document.getElementById('wm-ipp-base') || document.getElementById('wm-ipp'));

    if (!isWayback && document.referrer) {
      try {
        const refUrl = new URL(document.referrer);
        const refHost = refUrl.hostname.toLowerCase();
        if (
          isHostMatch(refHost, ARCHIVE_ORG_HOSTS) ||
          (config.blockOtherArchivers && isHostMatch(refHost, OTHER_ARCHIVER_HOSTS))
        ) {
          isWayback = true;
        }
      } catch {
        // Ignora referrer inválido
      }
    }

    if (!isWayback) return;

    winAny.__WIKI_WAYBACK_BLOCKED__ = true;
    this.blockedAttemptsCount++;
    const renderNotice = () => {
      const targetContainer = document.getElementById('root') || document.body;
      if (!targetContainer) return;

      document.title = 'Arquivamento Bloqueado — WikiWorldWeb';
      while (targetContainer.firstChild) {
        targetContainer.removeChild(targetContainer.firstChild);
      }

      const wrapper = document.createElement('div');
      wrapper.className =
        'min-h-screen flex items-center justify-center p-6 bg-slate-950 text-slate-100 font-sans';

      const card = document.createElement('div');
      card.className =
        'max-w-lg w-full bg-slate-900 border border-rose-500/40 rounded-2xl p-8 text-center shadow-2xl';

      const badge = document.createElement('div');
      badge.className =
        'inline-flex items-center px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold uppercase tracking-wider mb-4';
      badge.textContent = 'Proteção Anti-Wayback Machine Ativa';

      const heading = document.createElement('h1');
      heading.className = 'text-xl font-bold text-white mb-3';
      heading.textContent = 'Arquivamento e Espelhamento Bloqueados';

      const paragraph = document.createElement('p');
      paragraph.className = 'text-sm text-slate-300 leading-relaxed mb-6';
      paragraph.textContent =
        'Por determinação de segurança e privacidade da WikiWorldWeb, nenhuma informação desta enciclopédia pode ser salva, indexada ou reproduzida através do Wayback Machine (Internet Archive) ou serviços espelho.';

      const link = document.createElement('a');
      link.href = 'https://wikizero.wazzimagiygg.com/';
      link.rel = 'noopener noreferrer';
      link.className =
        'inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition';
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

  private attachArchivalGuards(config: AntiWaybackConfig): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    this.detachArchivalGuards();

    if (!config.enabled || !config.blockSavePageNowLinks) {
      return;
    }

    const recordBlockedAttempt = (url: string, channel: string) => {
      this.blockedAttemptsCount++;
      console.warn(`[AntiWaybackMachineExtension] Tentativa de arquivamento bloqueada (${channel}):`, url);
      try {
        window.dispatchEvent(
          new CustomEvent('wikizero:wayback-blocked', {
            detail: { url, channel, timestamp: new Date().toISOString() },
          })
        );
      } catch {
        // Ignora ambientes sem CustomEvent
      }
    };

    this.clickListener = (e: Event) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.('a') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (isArchivalSubmissionUrl(href, config.blockOtherArchivers)) {
        e.preventDefault();
        e.stopPropagation();
        recordBlockedAttempt(href, 'click');
      }
    };
    document.addEventListener('click', this.clickListener, true);

    this.submitListener = (e: Event) => {
      const form = e.target as HTMLFormElement | null;
      if (!form) return;
      const action = form.getAttribute('action') || '';
      if (isArchivalSubmissionUrl(action, config.blockOtherArchivers)) {
        e.preventDefault();
        e.stopPropagation();
        recordBlockedAttempt(action, 'form_submit');
      }
    };
    document.addEventListener('submit', this.submitListener, true);

    const preGuard = (window as Record<string, any>).__WIKI_PRE_WAYBACK_GUARD__;

    // Intercepta fetch para Save Page Now / arquivadores (respeitando ambientes com getter-only e pré-guarda ativa)
    if (typeof window.fetch === 'function' && !this.savedFetchPatch && !preGuard?.patchedFetch) {
      const nativeFetch = window.fetch.bind(window);
      this.boundNativeFetch = nativeFetch;
      const includeOthers = config.blockOtherArchivers;
      const wrappedFetch = ((input: RequestInfo | URL, init?: RequestInit) => {
        const urlStr =
          typeof input === 'string'
            ? input
            : input instanceof URL
            ? input.toString()
            : input && typeof (input as Request).url === 'string'
            ? (input as Request).url
            : '';
        if (isArchivalSubmissionUrl(urlStr, includeOthers)) {
          recordBlockedAttempt(urlStr, 'fetch');
          return Promise.reject(
            new Error('Requisição bloqueada pela extensão AntiWaybackMachineExtension.')
          );
        }
        return nativeFetch(input, init);
      }) as typeof window.fetch;

      const ownDesc = Object.getOwnPropertyDescriptor(window, 'fetch');
      const canRedefine = !ownDesc || ownDesc.configurable;
      if (canRedefine) {
        try {
          Object.defineProperty(window, 'fetch', {
            value: wrappedFetch,
            configurable: true,
            writable: true,
            enumerable: ownDesc ? ownDesc.enumerable : true,
          });
          this.savedFetchPatch = { hadOwn: Boolean(ownDesc), descriptor: ownDesc };
        } catch {
          // Ambiente bloqueia sobrescrita de window.fetch (getter-only) — mantém proteção via listeners e hooks
        }
      }
    }

    // Intercepta navigator.sendBeacon para endpoints de arquivamento
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.sendBeacon === 'function' &&
      !this.savedBeaconPatch &&
      !preGuard?.patchedBeacon
    ) {
      const nativeBeacon = navigator.sendBeacon.bind(navigator);
      const includeOthers = config.blockOtherArchivers;
      const wrappedBeacon = ((url: string | URL, data?: BodyInit | null) => {
        const urlStr = typeof url === 'string' ? url : url?.toString?.() || '';
        if (isArchivalSubmissionUrl(urlStr, includeOthers)) {
          recordBlockedAttempt(urlStr, 'sendBeacon');
          return false;
        }
        return nativeBeacon(url, data);
      }) as typeof navigator.sendBeacon;

      const ownDesc = Object.getOwnPropertyDescriptor(navigator, 'sendBeacon');
      const canRedefine = !ownDesc || ownDesc.configurable;
      if (canRedefine) {
        try {
          Object.defineProperty(navigator, 'sendBeacon', {
            value: wrappedBeacon,
            configurable: true,
            writable: true,
            enumerable: ownDesc ? ownDesc.enumerable : true,
          });
          this.savedBeaconPatch = { hadOwn: Boolean(ownDesc), descriptor: ownDesc };
        } catch {
          // Ambiente bloqueia sobrescrita de navigator.sendBeacon
        }
      }
    }
  }

  private detachArchivalGuards(): void {
    if (typeof document !== 'undefined') {
      if (this.clickListener) {
        document.removeEventListener('click', this.clickListener, true);
        this.clickListener = null;
      }
      if (this.submitListener) {
        document.removeEventListener('submit', this.submitListener, true);
        this.submitListener = null;
      }
    }
    if (typeof window !== 'undefined' && this.savedFetchPatch) {
      try {
        if (this.savedFetchPatch.hadOwn && this.savedFetchPatch.descriptor) {
          Object.defineProperty(window, 'fetch', this.savedFetchPatch.descriptor);
        } else {
          delete (window as Record<string, any>).fetch;
        }
      } catch {
        // Ignora se não removível
      }
      this.savedFetchPatch = null;
      this.boundNativeFetch = null;
    }
    if (typeof navigator !== 'undefined' && this.savedBeaconPatch) {
      try {
        if (this.savedBeaconPatch.hadOwn && this.savedBeaconPatch.descriptor) {
          Object.defineProperty(navigator, 'sendBeacon', this.savedBeaconPatch.descriptor);
        } else {
          delete (navigator as Record<string, any>).sendBeacon;
        }
      } catch {
        // Ignora se não removível
      }
      this.savedBeaconPatch = null;
    }
  }

  private async syncPolicyWithServer(config: AntiWaybackConfig): Promise<void> {
    if (typeof window === 'undefined' || typeof fetch !== 'function') return;
    const payloadKey = JSON.stringify(config);
    if (this.lastSyncedPayloadKey === payloadKey) return;

    try {
      const auth = getAuthSafe();
      const user = auth?.currentUser;
      if (!user) return; // Apenas sessões autenticadas sincronizam política no servidor

      const idToken = await user.getIdToken();
      if (!idToken) return;

      const nativeOrActiveFetch = this.boundNativeFetch || window.fetch.bind(window);
      const res = await nativeOrActiveFetch('/api/security/wayback-policy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: payloadKey,
      });
      if (res.ok) {
        this.lastSyncedPayloadKey = payloadKey;
      }
    } catch {
      // Silencioso se offline ou sem permissão de administrador
    }
  }

  onRegister(hooks: HookRegistry, context?: { settings?: Record<string, any> }): void {
    const config = this.normalizeConfig(context?.settings);

    // 1. Aplica diretivas DOM e proteções no navegador
    this.applyHeadDirectives(config);
    this.checkAndGuardPlaybackEnvironment(config);
    this.attachArchivalGuards(config);
    void this.syncPolicyWithServer(config);

    // 2. Registra hooks no sistema de extensões
    hooks.addFilter<boolean>(
      'security:anti_wayback_enabled',
      () => config.enabled,
      10,
      this.getName()
    );

    hooks.addFilter<AntiWaybackConfig>(
      'security:anti_wayback_config',
      () => config,
      10,
      this.getName()
    );

    hooks.addFilter<Record<string, any>>(
      'security:layers_active',
      (layers = {}) => ({
        ...layers,
        antiWaybackMachine: {
          name: this.getName(),
          version: this.getVersion(),
          active: config.enabled,
          type: 'ANTI_WAYBACK_SHIELD',
          blockedAttempts: this.blockedAttemptsCount,
          enforceServerBlocking: config.enforceServerBlocking,
          blockOtherArchivers: config.blockOtherArchivers,
        },
      }),
      10,
      this.getName()
    );

    // 3. Sanitiza links Save Page Now renderizados em artigos sem afetar citações históricas normais
    if (config.enabled && config.blockSavePageNowLinks) {
      hooks.addFilter<string>(
        'render:html',
        (html: string) => {
          if (!html || typeof html !== 'string') return html;
          return html.replace(
            /<a\b([^>]*?)\bhref=(["'])([^"']+)\2([^>]*)>/gi,
            (fullMatch, before, quote, href, after) => {
              if (!isArchivalSubmissionUrl(href, config.blockOtherArchivers)) {
                return fullMatch;
              }
              this.blockedAttemptsCount++;
              return `<a${before}href=${quote}#anti-wayback-blocked${quote}${after} data-wayback-blocked="true" title="Link de arquivamento bloqueado pela extensão AntiWaybackMachineExtension">`;
            }
          );
        },
        15,
        this.getName()
      );
    }
  }

  onUnregister(hooks: HookRegistry): void {
    this.removeHeadDirectives();
    this.detachArchivalGuards();
    if (typeof window !== 'undefined') {
      const preGuard = (window as Record<string, any>).__WIKI_PRE_WAYBACK_GUARD__;
      if (preGuard && typeof preGuard.cleanup === 'function') {
        preGuard.cleanup();
      }
    }
    hooks.removeAllHooksForExtension(this.getName());
    void this.syncPolicyWithServer({
      enabled: false,
      injectNoArchiveMeta: false,
      blockWaybackContext: false,
      blockSavePageNowLinks: false,
      blockOtherArchivers: false,
      enforceServerBlocking: false,
    });
  }
}
