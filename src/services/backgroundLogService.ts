/**
 * Serviço de Log de Fundo da WikiWorldWeb
 * IDs Update:
 * - WAL.1E.C.1304.7EA: Log de fundo que registra durante o tempo de uso ações, registros e informações possíveis.
 * - WAL.1E.C.130416.7EA: Download do log de fundo em arquivo .txt.
 */

export const BACKGROUND_LOG_UPDATE_ID = 'WAL.1E.C.1304.7EA';
export const BACKGROUND_LOG_TXT_UPDATE_ID = 'WAL.1E.C.130416.7EA';

export type BackgroundLogCategory =
  | 'sistema'
  | 'navegacao'
  | 'acao'
  | 'rede'
  | 'console'
  | 'erro'
  | 'usuario';

export type BackgroundLogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface BackgroundLogEntry {
  seq: number;
  id: string;
  timestamp: string;
  timestampLocal: string;
  category: BackgroundLogCategory;
  level: BackgroundLogLevel;
  message: string;
  route?: string;
  updateId?: string;
  details?: Record<string, unknown>;
}

export interface BackgroundLogSnapshot {
  sessionId: string;
  startedAt: string;
  enabled: boolean;
  totalEntries: number;
  entries: BackgroundLogEntry[];
}

const STORAGE_KEY = 'wikizero_background_log_v1';
const ENABLED_KEY = 'wikizero_background_log_enabled_v1';
const MAX_ENTRIES = 1200;
const MAX_PERSISTED_ENTRIES = 500;
const MAX_MESSAGE_LEN = 600;
const MAX_DETAIL_STR_LEN = 400;

const SECRET_KEY_RE = /(password|passwd|secret|token|authorization|api[-_]?key|totp|otp|cookie|credential|private[-_]?key)/i;
const SECRET_VALUE_RE = /\b(AIza[0-9A-Za-z_-]{20,}|sk-[0-9A-Za-z_-]{16,}|ghp_[0-9A-Za-z]{20,}|Bearer\s+[0-9A-Za-z._-]{12,})\b/g;

function maskString(input: string, maxLen = MAX_DETAIL_STR_LEN): string {
  const masked = input
    .replace(SECRET_VALUE_RE, '[REDACTADO]')
    .replace(/([?&](?:key|api_key|apikey|token|access_token|secret|code|password)=)[^&#\s]+/gi, '$1[REDACTADO]');
  return masked.length > maxLen ? `${masked.slice(0, maxLen)}…` : masked;
}

export function sanitizeLogValue(value: unknown, depth = 0): unknown {
  if (depth > 3) return '[Profundidade máxima]';
  if (value === null || value === undefined) return value;
  if (typeof value === 'boolean' || typeof value === 'number') {
    return Number.isFinite(value as number) || typeof value === 'boolean' ? value : String(value);
  }
  if (typeof value === 'string') return maskString(value);
  if (value instanceof Error) {
    return {
      name: value.name,
      message: maskString(value.message, MAX_MESSAGE_LEN),
      stack: value.stack ? maskString(value.stack, 700) : undefined,
    };
  }
  if (Array.isArray(value)) {
    return value.slice(0, 15).map((item) => sanitizeLogValue(item, depth + 1));
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    const entries = Object.entries(value as Record<string, unknown>).slice(0, 25);
    for (const [k, v] of entries) {
      if (SECRET_KEY_RE.test(k)) {
        out[k] = '[REDACTADO]';
      } else {
        out[k] = sanitizeLogValue(v, depth + 1);
      }
    }
    return out;
  }
  return maskString(String(value));
}

function safeFormatLocal(date: Date): string {
  try {
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return date.toISOString();
  }
}

function sanitizeUrlForLog(rawUrl: string): string {
  try {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://localhost';
    const parsed = new URL(rawUrl, base);
    const sanitizedSearch = parsed.search
      ? parsed.search.replace(/([?&](?:key|api_key|apikey|token|access_token|secret|code|password)=)[^&#\s]+/gi, '$1[REDACTADO]')
      : '';
    return parsed.origin === base
      ? `${parsed.pathname}${sanitizedSearch}`
      : `${parsed.origin}${parsed.pathname}${sanitizedSearch}`;
  } catch {
    return maskString(rawUrl, 240);
  }
}

function getCurrentRoute(): string {
  if (typeof window === 'undefined') return '/';
  return `${window.location.pathname}${window.location.search}${window.location.hash}`;
}

function describeElement(target: EventTarget | null): Record<string, unknown> | null {
  if (!(target instanceof Element)) return null;
  const interactive = target.closest('button, a, [role="button"], input, select, textarea, summary');
  const el = interactive || target;
  const tag = el.tagName.toLowerCase();
  const isPasswordOrSensitive =
    el instanceof HTMLInputElement &&
    (el.type === 'password' || SECRET_KEY_RE.test(`${el.name} ${el.id} ${el.autocomplete}`));

  const rawLabel =
    el.getAttribute('aria-label') ||
    el.getAttribute('title') ||
    (el instanceof HTMLElement ? el.innerText : el.textContent) ||
    '';
  const cleanLabel = maskString(rawLabel.replace(/\s+/g, ' ').trim(), 80);

  return {
    tag,
    id: el.id || undefined,
    label: isPasswordOrSensitive ? '[campo sensível]' : cleanLabel || undefined,
    href:
      el instanceof HTMLAnchorElement && el.getAttribute('href')
        ? sanitizeUrlForLog(el.getAttribute('href')!)
        : undefined,
    inputType: el instanceof HTMLInputElement ? el.type : undefined,
    role: el.getAttribute('role') || undefined,
  };
}

function buildSessionId(): string {
  return `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

class BackgroundLogServiceImpl {
  private entries: BackgroundLogEntry[] = [];
  private seq = 0;
  private enabled = true;
  private installed = false;
  private inConsoleHook = false;
  private sessionId = buildSessionId();
  private startedAt = new Date().toISOString();
  private listeners = new Set<() => void>();
  private persistTimer: ReturnType<typeof setTimeout> | null = null;
  private lastResizeLogAt = 0;
  private origConsole: Partial<Record<'debug' | 'info' | 'log' | 'warn' | 'error', (...args: unknown[]) => void>> = {};
  private cleanupFns: Array<() => void> = [];

  constructor() {
    this.hydrate();
  }

  private hydrate(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const enabledRaw = localStorage.getItem(ENABLED_KEY);
      if (enabledRaw === 'false') this.enabled = false;
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        this.entries = parsed.slice(-MAX_ENTRIES).filter((e) => e && typeof e.message === 'string');
        this.seq = this.entries.reduce((acc, item) => Math.max(acc, Number(item.seq) || 0), 0);
      }
    } catch {
      // ignore corrupted storage
    }
  }

  private schedulePersist(): void {
    if (typeof localStorage === 'undefined') return;
    if (this.persistTimer) return;
    this.persistTimer = setTimeout(() => {
      this.persistTimer = null;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.entries.slice(-MAX_PERSISTED_ENTRIES)));
      } catch {
        // storage quota fallback: trim more aggressively
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(this.entries.slice(-150)));
        } catch {
          // ignore
        }
      }
    }, 350);
  }

  private emit(): void {
    this.listeners.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore subscriber errors
      }
    });
  }

  public getSessionId(): string {
    return this.sessionId;
  }

  public getStartedAt(): string {
    return this.startedAt;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(ENABLED_KEY, String(next));
      } catch {
        // ignore
      }
    }
    if (next) {
      this.record('sistema', 'info', 'Registro de log de fundo retomado.', undefined, BACKGROUND_LOG_UPDATE_ID);
    }
    this.emit();
  }

  public getEntries(): BackgroundLogEntry[] {
    return this.entries;
  }

  public getSnapshot(): BackgroundLogSnapshot {
    return {
      sessionId: this.sessionId,
      startedAt: this.startedAt,
      enabled: this.enabled,
      totalEntries: this.entries.length,
      entries: [...this.entries],
    };
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public record(
    category: BackgroundLogCategory,
    level: BackgroundLogLevel,
    message: string,
    details?: Record<string, unknown>,
    updateId?: string
  ): BackgroundLogEntry | null {
    if (!this.enabled) return null;
    const now = new Date();
    const seq = ++this.seq;
    const entry: BackgroundLogEntry = {
      seq,
      id: `log-${now.getTime().toString(36)}-${seq}`,
      timestamp: now.toISOString(),
      timestampLocal: safeFormatLocal(now),
      category,
      level,
      message: maskString(String(message || ''), MAX_MESSAGE_LEN),
      route: getCurrentRoute(),
      updateId,
      details: details ? (sanitizeLogValue(details) as Record<string, unknown>) : undefined,
    };
    this.entries.push(entry);
    if (this.entries.length > MAX_ENTRIES) {
      this.entries.splice(0, this.entries.length - MAX_ENTRIES);
    }
    this.schedulePersist();
    this.emit();
    return entry;
  }

  public clear(): void {
    this.entries = [];
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
    this.record('sistema', 'info', 'Histórico do log de fundo limpo pelo usuário.', undefined, BACKGROUND_LOG_UPDATE_ID);
    this.emit();
  }

  public install(): void {
    if (this.installed || typeof window === 'undefined') return;
    this.installed = true;

    // 1. Initial environment snapshot
    this.record(
      'sistema',
      'info',
      'Sessão iniciada — log de fundo ativo.',
      {
        sessionId: this.sessionId,
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
        language: typeof navigator !== 'undefined' ? navigator.language : undefined,
        online: typeof navigator !== 'undefined' ? navigator.onLine : undefined,
        viewport: `${window.innerWidth}x${window.innerHeight}`,
        screen: typeof screen !== 'undefined' ? `${screen.width}x${screen.height}` : undefined,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        referrer: document.referrer ? sanitizeUrlForLog(document.referrer) : undefined,
      },
      BACKGROUND_LOG_UPDATE_ID
    );

    // 2. Click / interaction tracking (metadata only, never secret values)
    const onClick = (ev: MouseEvent) => {
      const info = describeElement(ev.target);
      if (!info) return;
      const tag = String(info.tag || '');
      if (!['button', 'a', 'input', 'select', 'summary'].includes(tag) && !info.role && !info.id) {
        return;
      }
      const desc = info.label ? `"${info.label}"` : info.id ? `#${info.id}` : tag;
      this.record('acao', 'info', `Clique em <${tag}> ${desc}`, info);
    };
    window.addEventListener('click', onClick, { capture: true, passive: true });
    this.cleanupFns.push(() => window.removeEventListener('click', onClick, { capture: true }));

    // 3. Form submit tracking (never captures field values)
    const onSubmit = (ev: Event) => {
      const form = ev.target instanceof HTMLFormElement ? ev.target : null;
      this.record('acao', 'info', `Formulário enviado${form?.id ? ` (#${form.id})` : ''}`, {
        formId: form?.id || undefined,
        action: form?.action ? sanitizeUrlForLog(form.action) : undefined,
        method: form?.method || undefined,
      });
    };
    window.addEventListener('submit', onSubmit, { capture: true, passive: true });
    this.cleanupFns.push(() => window.removeEventListener('submit', onSubmit, { capture: true }));

    // 4. Modifier shortcut tracking only (never logs plain typed characters)
    const onKeyDown = (ev: KeyboardEvent) => {
      if (!(ev.ctrlKey || ev.metaKey || ev.altKey) && !['Escape', 'F1', 'F2', 'F5'].includes(ev.key)) {
        return;
      }
      if (['Control', 'Shift', 'Alt', 'Meta'].includes(ev.key)) return;
      const combo = [
        ev.ctrlKey ? 'Ctrl' : null,
        ev.metaKey ? 'Meta' : null,
        ev.altKey ? 'Alt' : null,
        ev.shiftKey ? 'Shift' : null,
        ev.key,
      ]
        .filter(Boolean)
        .join('+');
      this.record('acao', 'debug', `Atalho de teclado: ${combo}`);
    };
    window.addEventListener('keydown', onKeyDown, { capture: true, passive: true });
    this.cleanupFns.push(() => window.removeEventListener('keydown', onKeyDown, { capture: true }));

    // 5. Navigation events
    const onPopState = () => {
      this.record('navegacao', 'info', `Histórico alterado para ${getCurrentRoute()}`);
    };
    const onHashChange = () => {
      this.record('navegacao', 'info', `Hash alterado para ${getCurrentRoute()}`);
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onHashChange);
    this.cleanupFns.push(() => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onHashChange);
    });

    // 6. Lifecycle & connectivity
    const onOnline = () => this.record('sistema', 'info', 'Conexão restaurada (online).');
    const onOffline = () => this.record('sistema', 'warn', 'Conexão perdida (offline).');
    const onVisibility = () => {
      this.record('sistema', 'debug', `Visibilidade da aba: ${document.visibilityState}`);
    };
    const onResize = () => {
      const now = Date.now();
      if (now - this.lastResizeLogAt < 1500) return;
      this.lastResizeLogAt = now;
      this.record('sistema', 'debug', `Viewport redimensionada: ${window.innerWidth}x${window.innerHeight}`);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize, { passive: true });
    this.cleanupFns.push(() => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    });

    // 7. Runtime errors
    const onError = (ev: ErrorEvent) => {
      this.record('erro', 'error', ev.message || 'Erro de execução em tempo real.', {
        filename: ev.filename ? sanitizeUrlForLog(ev.filename) : undefined,
        lineno: ev.lineno || undefined,
        colno: ev.colno || undefined,
        error: ev.error ? sanitizeLogValue(ev.error) : undefined,
      });
    };
    const onRejection = (ev: PromiseRejectionEvent) => {
      this.record('erro', 'error', 'Promessa rejeitada não tratada.', {
        reason: sanitizeLogValue(ev.reason),
      });
    };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    this.cleanupFns.push(() => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    });

    // 8. Fetch wrapper (URL + method + status + latency only)
    if (typeof window.fetch === 'function') {
      try {
        const ownDesc = Object.getOwnPropertyDescriptor(window, 'fetch');
        const canRedefine = !ownDesc || ownDesc.configurable === true || ownDesc.writable === true;

        if (canRedefine) {
          const origFetch = window.fetch.bind(window);
          const wrappedFetch: typeof window.fetch = async (input, init) => {
            const rawUrl =
              typeof input === 'string'
                ? input
                : input instanceof URL
                  ? input.toString()
                  : input.url;
            const method = (init?.method || (typeof input === 'object' && 'method' in input ? input.method : 'GET') || 'GET').toUpperCase();
            const safeUrl = sanitizeUrlForLog(rawUrl);
            const started = performance.now();
            try {
              const response = await origFetch(input, init);
              const durationMs = Math.round(performance.now() - started);
              const isQuietPing = /\/api\/(?:ping|health)\b/i.test(safeUrl) && response.ok;
              if (!isQuietPing) {
                this.record(
                  'rede',
                  response.ok ? 'info' : 'warn',
                  `${method} ${safeUrl} → HTTP ${response.status} (${durationMs} ms)`,
                  { method, url: safeUrl, status: response.status, durationMs }
                );
              }
              return response;
            } catch (err) {
              const durationMs = Math.round(performance.now() - started);
              this.record(
                'rede',
                'error',
                `${method} ${safeUrl} falhou (${durationMs} ms)`,
                { method, url: safeUrl, durationMs, error: sanitizeLogValue(err) }
              );
              throw err;
            }
          };

          if (ownDesc && !ownDesc.configurable && ownDesc.writable) {
            window.fetch = wrappedFetch;
          } else {
            Object.defineProperty(window, 'fetch', {
              value: wrappedFetch,
              writable: true,
              configurable: true,
              enumerable: ownDesc?.enumerable ?? true,
            });
          }

          this.cleanupFns.push(() => {
            try {
              if (ownDesc) {
                if (!ownDesc.configurable && ownDesc.writable) {
                  window.fetch = origFetch;
                } else {
                  Object.defineProperty(window, 'fetch', ownDesc);
                }
              } else {
                Reflect.deleteProperty(window, 'fetch');
              }
            } catch {
              // ignore restore failures in restricted environments
            }
          });
        } else {
          this.record(
            'sistema',
            'debug',
            'Interceptação automática de fetch ignorada (propriedade somente leitura neste ambiente).'
          );
        }
      } catch {
        this.record(
          'sistema',
          'debug',
          'Interceptação automática de fetch indisponível neste ambiente.'
        );
      }
    }

    // 9. Console tee (prevents recursion and masks secrets)
    (['debug', 'info', 'log', 'warn', 'error'] as const).forEach((method) => {
      if (typeof console[method] !== 'function') return;
      try {
        const origDesc = Object.getOwnPropertyDescriptor(console, method);
        if (origDesc && !origDesc.configurable && !origDesc.writable) return;

        const orig = console[method].bind(console);
        this.origConsole[method] = orig;
        const mappedLevel: BackgroundLogLevel =
          method === 'error' ? 'error' : method === 'warn' ? 'warn' : method === 'debug' ? 'debug' : 'info';

        const wrapped = (...args: unknown[]) => {
          orig(...args);
          if (this.inConsoleHook || !this.enabled) return;
          this.inConsoleHook = true;
          try {
            const firstStr = args
              .map((a) => {
                if (typeof a === 'string') return a;
                if (a instanceof Error) return `${a.name}: ${a.message}`;
                try {
                  return JSON.stringify(sanitizeLogValue(a));
                } catch {
                  return String(a);
                }
              })
              .join(' ');
            this.record(
              method === 'error' ? 'erro' : 'console',
              mappedLevel,
              firstStr,
              args.length > 1 ? { consoleMethod: method, argsCount: args.length } : { consoleMethod: method }
            );
          } catch {
            // ignore console hook errors
          } finally {
            this.inConsoleHook = false;
          }
        };

        if (origDesc && !origDesc.configurable && origDesc.writable) {
          console[method] = wrapped;
        } else {
          Object.defineProperty(console, method, {
            value: wrapped,
            writable: true,
            configurable: true,
            enumerable: origDesc?.enumerable ?? true,
          });
        }

        this.cleanupFns.push(() => {
          try {
            if (origDesc) {
              if (!origDesc.configurable && origDesc.writable) {
                console[method] = orig;
              } else {
                Object.defineProperty(console, method, origDesc);
              }
            } else {
              Reflect.deleteProperty(console, method);
            }
          } catch {
            // ignore restore failures
          }
        });
      } catch {
        // ignore console patch failures in restricted environments
      }
    });
  }

  public uninstall(): void {
    this.cleanupFns.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore cleanup errors
      }
    });
    this.cleanupFns = [];
    this.installed = false;
  }

  public formatAsText(entriesToExport?: BackgroundLogEntry[], filterLabel?: string): string {
    const list = entriesToExport ?? this.entries;
    const now = new Date();
    const uptimeSec = Math.max(0, Math.floor((now.getTime() - new Date(this.startedAt).getTime()) / 1000));
    const lines: string[] = [
      '========================================================================',
      'WIKIWORLDWEB — LOG DE FUNDO (REGISTRO DE USO)',
      `IDs Update: ${BACKGROUND_LOG_UPDATE_ID} (Log) | ${BACKGROUND_LOG_TXT_UPDATE_ID} (Download .txt)`,
      '========================================================================',
      `Exportado em: ${safeFormatLocal(now)} (${now.toISOString()})`,
      `Sessão: ${this.sessionId}`,
      `Início da sessão: ${this.startedAt} (tempo ativo: ${uptimeSec}s)`,
      `Status da captura: ${this.enabled ? 'ATIVO' : 'PAUSADO'}`,
      `Total de registros no arquivo: ${list.length}`,
    ];
    if (filterLabel) {
      lines.push(`Filtro aplicado: ${filterLabel}`);
    }
    if (typeof window !== 'undefined' && typeof navigator !== 'undefined') {
      lines.push(`URL atual: ${getCurrentRoute()}`);
      lines.push(`Navegador: ${navigator.userAgent}`);
      lines.push(`Viewport: ${window.innerWidth}x${window.innerHeight} | Online: ${navigator.onLine ? 'Sim' : 'Não'}`);
    }
    lines.push('------------------------------------------------------------------------');
    lines.push('');

    if (list.length === 0) {
      lines.push('(Nenhum registro encontrado para o escopo selecionado.)');
    } else {
      for (const e of list) {
        const meta = [
          `#${String(e.seq).padStart(4, '0')}`,
          `[${e.timestampLocal}]`,
          `[${e.level.toUpperCase()}]`,
          `[${e.category.toUpperCase()}]`,
          e.updateId ? `[${e.updateId}]` : null,
          e.route ? `(${e.route})` : null,
        ]
          .filter(Boolean)
          .join(' ');
        lines.push(`${meta} ${e.message}`);
        if (e.details && Object.keys(e.details).length > 0) {
          lines.push(`    Detalhes: ${JSON.stringify(e.details)}`);
        }
      }
    }

    lines.push('');
    lines.push('========================================================================');
    lines.push('Fim do relatório — WikiWorldWeb');
    return lines.join('\n');
  }

  public downloadAsTxt(entriesToExport?: BackgroundLogEntry[], filterLabel?: string): string {
    const content = this.formatAsText(entriesToExport, filterLabel);
    const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
    const filename = `wikiworldweb-log-fundo-${stamp}.txt`;

    if (typeof document !== 'undefined' && typeof Blob !== 'undefined') {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    this.record(
      'sistema',
      'info',
      `Download do log de fundo em TXT concluído (${filename}).`,
      { filename, entriesCount: (entriesToExport ?? this.entries).length, filterLabel },
      BACKGROUND_LOG_TXT_UPDATE_ID
    );

    return filename;
  }
}

export const backgroundLogService = new BackgroundLogServiceImpl();

export function openBackgroundLogModal(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('wikizero:open-background-log'));
  }
}
