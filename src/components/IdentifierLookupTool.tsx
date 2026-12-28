import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FilePlus2,
  FileText,
  FlaskConical,
  Globe,
  Hash,
  History,
  Loader2,
  Newspaper,
  Search,
  Sparkles,
  Stethoscope,
  Trash2,
  X,
} from 'lucide-react';
import { AppTheme } from '../types';
import {
  generateAllReferenceFormats,
  REFERENCE_FORMAT_LABELS,
  ReferenceFormatKey,
} from '../utils/citationFormatter';
import {
  IDENTIFIER_EXAMPLES,
  IDENTIFIER_KIND_LABELS,
  IdentifierLookupResponse,
  IdentifierLookupResult,
  IdentifierMode,
  isSafeHttpUrl,
  parseIdentifier,
} from '../utils/identifierLookup';

export interface IdentifierLookupToolProps {
  theme?: AppTheme;
  initialQuery?: string;
  initialMode?: IdentifierMode;
  onOpenEditor?: (title?: string) => void;
  onNotify?: (message: string, type: 'success' | 'warning' | 'info') => void;
}

interface LookupHistoryItem {
  id: string;
  query: string;
  kindLabel: string;
  title?: string;
  mode: IdentifierMode;
  timestamp: string;
}

const HISTORY_STORAGE_KEY = 'wikizero_identifier_lookup_history';
const MAX_HISTORY = 12;

const MODE_OPTIONS: Array<{
  id: IdentifierMode;
  label: string;
  placeholder: string;
  hint: string;
}> = [
  {
    id: 'auto',
    label: 'Auto',
    placeholder: 'Cole um ISBN, ISSN, DOI ou CID (ex: 978-85-359-0277-8, 0028-0836, 10.1038/nature12373, E11)…',
    hint: 'Detecta automaticamente ISBN-10/13, ISSN, DOI, CID PubChem, CID-10 (ICD-10) ou CID IPFS.',
  },
  {
    id: 'isbn',
    label: 'ISBN',
    placeholder: 'Ex: 978-0-13-468599-1 ou 978-85-359-0277-8',
    hint: 'Livros — consulta BrasilAPI (CBL), Open Library e Google Books.',
  },
  {
    id: 'issn',
    label: 'ISSN',
    placeholder: 'Ex: 0028-0836 ou 1413-8123',
    hint: 'Periódicos e revistas — consulta OpenAlex Sources, Crossref Journals e DOAJ.',
  },
  {
    id: 'doi',
    label: 'DOI',
    placeholder: 'Ex: 10.1038/nature12373 ou https://doi.org/10.1038/nature12373',
    hint: 'Artigos e datasets — consulta Crossref, OpenAlex, DataCite e Europe PMC.',
  },
  {
    id: 'cid',
    label: 'CID',
    placeholder: 'Ex: 2244 (PubChem), E11 (CID-10/ICD-10) ou Qm... (IPFS)',
    hint: 'Suporta CID numérico (PubChem), código CID-10/ICD-10 (NLM/OMS) e CID IPFS.',
  },
];

const CITATION_TABS: ReferenceFormatKey[] = [
  'abnt',
  'apa',
  'bibtex',
  'vancouver',
  'ieee',
  'ris',
  'wikiMarkup',
];

function getKindIcon(kind: IdentifierLookupResult['kind']) {
  switch (kind) {
    case 'isbn':
      return <BookOpen className="w-5 h-5 text-amber-600 dark:text-amber-400" />;
    case 'issn':
      return <Newspaper className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />;
    case 'doi':
      return <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
    case 'cid-pubchem':
      return <FlaskConical className="w-5 h-5 text-violet-600 dark:text-violet-400" />;
    case 'cid-icd10':
      return <Stethoscope className="w-5 h-5 text-rose-600 dark:text-rose-400" />;
    case 'cid-ipfs':
      return <Hash className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />;
  }
}

export const IdentifierLookupTool: React.FC<IdentifierLookupToolProps> = ({
  initialQuery = '',
  initialMode = 'auto',
  onOpenEditor,
  onNotify,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [mode, setMode] = useState<IdentifierMode>(initialMode);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<IdentifierLookupResponse | null>(null);
  const [selectedCiteFormat, setSelectedCiteFormat] = useState<ReferenceFormatKey>('abnt');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const lastAutoRunRef = useRef<string>('');

  const [history, setHistory] = useState<LookupHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORY) : [];
    } catch {
      return [];
    }
  });

  const persistHistory = useCallback((items: LookupHistoryItem[]) => {
    setHistory(items);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const liveParsed = useMemo(() => {
    if (!query.trim()) return null;
    return parseIdentifier(query, mode);
  }, [query, mode]);

  const activeModeConfig = useMemo(
    () => MODE_OPTIONS.find((m) => m.id === mode) || MODE_OPTIONS[0],
    [mode]
  );

  const runLookup = useCallback(
    async (rawQuery: string, rawMode: IdentifierMode) => {
      const trimmed = rawQuery.trim();
      if (!trimmed) {
        setError('Informe um ISBN, ISSN, DOI ou CID para pesquisar nos repositórios externos.');
        return;
      }

      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/external/lookup-identifier', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: trimmed, mode: rawMode }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setResponse(null);
          setError(data?.error || `Falha na consulta (HTTP ${res.status}).`);
          return;
        }
        const typed = data as IdentifierLookupResponse;
        setResponse(typed);

        const entry: LookupHistoryItem = {
          id: `${typed.kind}:${typed.normalized}`,
          query: typed.normalized,
          kindLabel: typed.label,
          title: typed.primaryResult?.title,
          mode: rawMode,
          timestamp: new Date().toISOString(),
        };
        const nextHistory = [
          entry,
          ...history.filter((h) => h.id !== entry.id),
        ].slice(0, MAX_HISTORY);
        persistHistory(nextHistory);

        if (typed.found) {
          onNotify?.(`Registro encontrado via ${typed.label}.`, 'success');
        }
      } catch {
        setResponse(null);
        setError('Não foi possível conectar aos repositórios externos no momento.');
      } finally {
        setIsLoading(false);
      }
    },
    [history, onNotify, persistHistory]
  );

  // Run automatically if opened with an initialQuery from Search page
  useEffect(() => {
    const trimmed = initialQuery.trim();
    if (!trimmed) return;
    if (lastAutoRunRef.current === `${initialMode}:${trimmed}`) return;
    lastAutoRunRef.current = `${initialMode}:${trimmed}`;
    setQuery(trimmed);
    setMode(initialMode);
    if (parseIdentifier(trimmed, initialMode)) {
      void runLookup(trimmed, initialMode);
    }
  }, [initialMode, initialQuery, runLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runLookup(query, mode);
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onNotify?.('Copiado para a área de transferência.', 'success');
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      onNotify?.('Não foi possível copiar automaticamente.', 'warning');
    }
  };

  const citationFormats = useMemo(() => {
    const r = response?.primaryResult;
    if (!r || (r.kind !== 'isbn' && r.kind !== 'issn' && r.kind !== 'doi')) {
      return null;
    }
    return generateAllReferenceFormats({
      title: r.title,
      subtitle: r.subtitle,
      authors: r.authors && r.authors.length > 0 ? r.authors : undefined,
      publisher: r.publisher,
      venue: r.venue || r.publisher,
      year: r.year,
      volume: r.volume,
      issue: r.issue,
      pages: r.pages,
      doi: r.doi,
      url: r.landingUrl || (r.doi ? `https://doi.org/${r.doi}` : undefined),
      type: r.kind === 'isbn' ? 'book' : 'article',
    });
  }, [response]);

  const primary = response?.primaryResult ?? null;

  return (
    <div id="identifier-lookup-tool" className="space-y-5">
      {/* Cabeçalho e formulário de busca */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 mb-1">
              <Globe size={14} />
              <span>Repositórios Externos · Consulta Direta</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Busca por ISBN, ISSN, DOI e CID
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Consulte catálogos externos em tempo real (Crossref, OpenAlex, DataCite, Europe PMC, BrasilAPI, Open Library, Google Books, DOAJ, PubChem e NLM ICD-10).
            </p>
          </div>
        </div>

        {/* Seletor de modo */}
        <div className="flex flex-wrap items-center gap-1.5">
          {MODE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              id={`btn-identifier-mode-${opt.id}`}
              onClick={() => setMode(opt.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
                mode === opt.id
                  ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              id="input-identifier-query"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={activeModeConfig.placeholder}
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500 font-mono"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setError(null);
                }}
                aria-label="Limpar busca"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button
            id="btn-identifier-search"
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-bold transition shadow-xs cursor-pointer shrink-0"
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Buscando…</span>
              </>
            ) : (
              <>
                <Search size={16} />
                <span>Consultar</span>
              </>
            )}
          </button>
        </form>

        {/* Dica / validação ao vivo */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          {liveParsed ? (
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-medium ${
                liveParsed.isChecksumValid === false
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                  : 'bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300'
              }`}
            >
              {liveParsed.isChecksumValid === false ? (
                <AlertCircle size={13} />
              ) : (
                <CheckCircle2 size={13} />
              )}
              <span className="font-bold">{liveParsed.label}</span>
              <span className="opacity-80">· {liveParsed.hint}</span>
            </div>
          ) : (
            <span className="text-slate-500 dark:text-slate-400">{activeModeConfig.hint}</span>
          )}
        </div>

        {/* Exemplos rápidos */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-[11px] font-medium text-slate-400 inline-flex items-center gap-1 mr-1">
            <Sparkles size={12} className="text-amber-500" />
            Exemplos:
          </span>
          {IDENTIFIER_EXAMPLES.map((ex) => (
            <button
              key={`${ex.badge}-${ex.value}`}
              type="button"
              onClick={() => {
                setMode(ex.mode);
                setQuery(ex.value);
                void runLookup(ex.value, ex.mode);
              }}
              title={ex.description}
              className="px-2 py-1 rounded-lg text-[11px] bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/50 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-teal-400 transition cursor-pointer font-mono"
            >
              <span className="font-sans font-bold text-teal-700 dark:text-teal-400 mr-1">
                {ex.badge}:
              </span>
              {ex.value}
            </button>
          ))}
        </div>
      </div>

      {/* Erro */}
      {error && (
        <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-sm">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Resultados */}
      {response && (
        <div className="space-y-4">
          {/* Status das fontes consultadas */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                <span>Fontes consultadas</span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {IDENTIFIER_KIND_LABELS[response.kind]}: {response.normalized}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                {response.sources.filter((s) => s.status === 'found').length}/{response.sources.length} com resultado
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {response.sources.map((src) => {
                const safeSrcUrl = isSafeHttpUrl(src.url) ? src.url : undefined;
                const badgeClass =
                  src.status === 'found'
                    ? 'border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                    : src.status === 'error'
                    ? 'border-amber-200 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-slate-500 dark:text-slate-400';
                return (
                  <div
                    key={src.id}
                    className={`rounded-xl border px-3 py-2 text-xs flex items-center justify-between gap-2 ${badgeClass}`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold truncate">{src.label}</div>
                      <div className="text-[10px] opacity-80">
                        {src.status === 'found'
                          ? `Encontrado · ${src.latencyMs} ms`
                          : src.status === 'error'
                          ? `${src.error || 'Indisponível'} · ${src.latencyMs} ms`
                          : `Não encontrado · ${src.latencyMs} ms`}
                      </div>
                    </div>
                    {safeSrcUrl && (
                      <a
                        href={safeSrcUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Abrir em ${src.label}`}
                        className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Card principal do resultado */}
          {primary ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row gap-5">
                {primary.coverUrl && isSafeHttpUrl(primary.coverUrl) && (
                  <div className="shrink-0 mx-auto sm:mx-0">
                    <img
                      src={primary.coverUrl}
                      alt={primary.title}
                      loading="lazy"
                      className="w-32 sm:w-36 h-auto max-h-52 object-contain rounded-xl border border-slate-200 dark:border-slate-700 bg-white p-1"
                    />
                  </div>
                )}

                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                      {getKindIcon(primary.kind)}
                      <span>{IDENTIFIER_KIND_LABELS[primary.kind]}</span>
                    </span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                      {primary.identifier}
                    </span>
                    {primary.isOpenAccess && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                        Acesso Aberto
                      </span>
                    )}
                    {response.isbn10 && response.isbn13 && (
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        ISBN-10: {response.isbn10}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-snug">
                      {primary.title}
                    </h3>
                    {primary.subtitle && (
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                        {primary.subtitle}
                      </p>
                    )}
                  </div>

                  {/* Metadados principais */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {primary.authors && primary.authors.length > 0 && (
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Autores: </span>
                        {primary.authors.slice(0, 8).join(', ')}
                        {primary.authors.length > 8 ? ` (+${primary.authors.length - 8})` : ''}
                      </div>
                    )}
                    {primary.venue && (
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Periódico: </span>
                        {primary.venue}
                      </div>
                    )}
                    {primary.publisher && (
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Editora / Fonte: </span>
                        {primary.publisher}
                      </div>
                    )}
                    {primary.year && (
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Ano: </span>
                        {primary.year}
                      </div>
                    )}
                    {(primary.volume || primary.issue || primary.pages) && (
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Detalhes: </span>
                        {[
                          primary.volume ? `v. ${primary.volume}` : null,
                          primary.issue ? `n. ${primary.issue}` : null,
                          primary.pages ? `p. ${primary.pages}` : null,
                        ]
                          .filter(Boolean)
                          .join(', ')}
                      </div>
                    )}
                    {primary.country && (
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">País: </span>
                        {primary.country}
                      </div>
                    )}
                    {primary.language && (
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Idioma: </span>
                        {primary.language}
                      </div>
                    )}
                    {typeof primary.worksCount === 'number' && (
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Trabalhos indexados: </span>
                        {primary.worksCount.toLocaleString('pt-BR')}
                      </div>
                    )}
                    {typeof primary.citedByCount === 'number' && (
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Citações: </span>
                        {primary.citedByCount.toLocaleString('pt-BR')}
                      </div>
                    )}
                    {primary.issn && primary.issn.length > 0 && (
                      <div className="font-mono">
                        <span className="font-sans font-bold text-slate-800 dark:text-slate-200">ISSN: </span>
                        {primary.issn.join(', ')}
                      </div>
                    )}
                    {primary.ipfsVersion && (
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Formato: </span>
                        {primary.ipfsVersion}
                      </div>
                    )}
                  </div>

                  {/* Dados químicos (PubChem CID) */}
                  {primary.kind === 'cid-pubchem' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-xl bg-violet-50/70 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800/70 text-xs">
                      {primary.molecularFormula && (
                        <div>
                          <span className="font-bold text-violet-900 dark:text-violet-200">Fórmula: </span>
                          <span className="font-mono">{primary.molecularFormula}</span>
                        </div>
                      )}
                      {primary.molecularWeight && (
                        <div>
                          <span className="font-bold text-violet-900 dark:text-violet-200">Massa molar: </span>
                          <span className="font-mono">{primary.molecularWeight}</span>
                        </div>
                      )}
                      {primary.iupacName && (
                        <div className="sm:col-span-2 break-words">
                          <span className="font-bold text-violet-900 dark:text-violet-200">IUPAC: </span>
                          {primary.iupacName}
                        </div>
                      )}
                      {primary.inChIKey && (
                        <div className="sm:col-span-2 font-mono break-all">
                          <span className="font-sans font-bold text-violet-900 dark:text-violet-200">InChIKey: </span>
                          {primary.inChIKey}
                        </div>
                      )}
                      {primary.canonicalSmiles && (
                        <div className="sm:col-span-2 font-mono break-all">
                          <span className="font-sans font-bold text-violet-900 dark:text-violet-200">SMILES: </span>
                          {primary.canonicalSmiles}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Resumo / sinopse */}
                  {primary.abstract && (
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3">
                      {primary.abstract}
                    </p>
                  )}

                  {/* Correspondências CID-10 / ICD-10 */}
                  {primary.icdMatches && primary.icdMatches.length > 0 && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                      <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        Códigos correspondentes (ICD-10-CM / CID-10)
                      </div>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-56 overflow-y-auto">
                        {primary.icdMatches.map((m) => (
                          <div
                            key={m.code}
                            className="px-3 py-2 text-xs flex items-start gap-3"
                          >
                            <span className="font-mono font-bold text-rose-700 dark:text-rose-400 shrink-0 w-16">
                              {m.code}
                            </span>
                            <span className="text-slate-700 dark:text-slate-300">{m.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Assuntos */}
                  {primary.subjects && primary.subjects.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {primary.subjects.slice(0, 10).map((subj) => (
                        <span
                          key={subj}
                          className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        >
                          {subj}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Ações */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {primary.landingUrl && isSafeHttpUrl(primary.landingUrl) && (
                      <a
                        href={primary.landingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition"
                      >
                        <ExternalLink size={14} />
                        <span>Abrir no repositório</span>
                      </a>
                    )}
                    {primary.pdfUrl && isSafeHttpUrl(primary.pdfUrl) && (
                      <a
                        href={primary.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                      >
                        <FileText size={14} />
                        <span>PDF / Acesso Aberto</span>
                      </a>
                    )}
                    {onOpenEditor && (
                      <button
                        type="button"
                        onClick={() => onOpenEditor(primary.title)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold transition cursor-pointer"
                      >
                        <FilePlus2 size={14} />
                        <span>Criar artigo na Wiki</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Gerador de citações para ISBN / ISSN / DOI */}
              {citationFormats && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Citação pronta para copiar
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {CITATION_TABS.map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setSelectedCiteFormat(fmt)}
                          className={`px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                            selectedCiteFormat === fmt
                              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          {REFERENCE_FORMAT_LABELS[fmt].label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="relative rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 pr-24">
                    <pre className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words font-mono leading-relaxed">
                      {citationFormats[selectedCiteFormat]}
                    </pre>
                    <button
                      type="button"
                      onClick={() => void handleCopy(citationFormats[selectedCiteFormat], `cite-${selectedCiteFormat}`)}
                      className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-teal-400 text-[11px] font-bold text-slate-700 dark:text-slate-200 transition cursor-pointer"
                    >
                      {copiedKey === `cite-${selectedCiteFormat}` ? (
                        <>
                          <Check size={12} className="text-emerald-500" />
                          <span>Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center space-y-2">
              <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Nenhum registro encontrado automaticamente para {response.normalized}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Você ainda pode verificar diretamente nos links externos abaixo.
              </p>
            </div>
          )}

          {/* Links externos diretos */}
          {response.externalLinks.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2.5">
                Abrir diretamente em outros repositórios
              </div>
              <div className="flex flex-wrap gap-2">
                {response.externalLinks
                  .filter((l) => isSafeHttpUrl(l.url))
                  .map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={link.description}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-50 dark:bg-slate-800/80 hover:bg-teal-50 dark:hover:bg-teal-950/40 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-teal-400 transition"
                    >
                      <span>{link.label}</span>
                      <ExternalLink size={12} className="opacity-70" />
                    </a>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Histórico recente */}
      {history.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5">
              <History size={14} className="text-slate-400" />
              Consultas recentes
            </span>
            <button
              type="button"
              onClick={() => persistHistory([])}
              className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-rose-600 transition cursor-pointer"
            >
              <Trash2 size={12} />
              <span>Limpar</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMode(item.mode);
                  setQuery(item.query);
                  void runLookup(item.query, item.mode);
                }}
                className="text-left px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-teal-400 transition cursor-pointer max-w-xs"
              >
                <div className="text-[11px] font-mono font-bold text-teal-700 dark:text-teal-400 truncate">
                  {item.query}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  {item.title || item.kindLabel}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default IdentifierLookupTool;
