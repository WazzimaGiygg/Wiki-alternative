import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Database,
  Search,
  RefreshCw,
  Download,
  ExternalLink,
  Sparkles,
  UploadCloud,
  SlidersHorizontal,
  Globe,
  BookOpen,
  AlertCircle,
  CheckCircle2,
  FileCode2,
  Layers,
} from 'lucide-react';
import { AcademicPublication } from '../types/academic';
import {
  CORE_SCHOLAR_PACKS,
  WAZZIMA_ACADEMIC_SOURCES,
  WAZZIMA_CATEGORY_LABELS,
  WAZZIMA_CORE_SOURCE_IDS,
  WAZZIMA_SOURCES_BY_ID,
  WAZZIMA_SOURCE_REPO_URL,
  type WazzimaSourceCategory,
  fetchCorePackWorks,
  searchAcademicSourceById,
  searchAllActiveReposStreaming,
  RepoSearchParams,
} from '../services/academicRepoService';
import {
  classifyScholarInput,
  detectGoogleScholarInput,
  enrichDetectedPublication,
  buildDuplicatePublicationIndex,
  findDuplicatePublication,
} from '../services/googleScholarImportService';
import { AcademicService } from '../services/academicService';
import { getAuthSafe } from '../services/firebase';
import {
  buildGoogleScholarExternalSearchUrl,
  buildQueryFromAdvanced,
  buildScieloExternalSearchUrl,
  ScholarSortOrder,
} from '../utils/scholarQuery';

interface AcademicDatabaseImporterModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: any;
  existingPublications: AcademicPublication[];
  initialTab?: 'repos' | 'scholar' | 'advanced';
  onAddToSessionCatalog: (items: AcademicPublication[]) => void;
  onFirestoreImported: (count: number) => void;
}

type RepoSelectorOption = 'streaming' | string;

const DEFAULT_CORE_STREAM_IDS: string[] = [...WAZZIMA_CORE_SOURCE_IDS];

const CATEGORY_ORDER: Array<'all' | WazzimaSourceCategory> = [
  'all',
  'globais',
  'brasil_latam',
  'saude_bio',
  'preprints_abertos',
  'fisica_espaco',
  'politicas_economia',
  'dataverse',
  'universidades',
];

function resolveSourcePortalHref(sourceId: string, query: string): string | null {
  const src = WAZZIMA_SOURCES_BY_ID[sourceId === 'openalex' ? 'global' : sourceId];
  if (!src) return null;
  const q = encodeURIComponent(query.trim() || src.defaultTerm || 'science');
  if (src.portalUrl) {
    return src.portalUrl.endsWith('=') || src.portalUrl.endsWith('/')
      ? `${src.portalUrl}${q}`
      : src.portalUrl;
  }
  if (src.fallbackHandleOrigin) return src.fallbackHandleOrigin;
  if (src.baseUrl) return src.baseUrl.replace(/\/api\/?$/i, '');
  return null;
}

export const AcademicDatabaseImporterModal: React.FC<AcademicDatabaseImporterModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  existingPublications,
  initialTab = 'repos',
  onAddToSessionCatalog,
  onFirestoreImported,
}) => {
  const [activeTab, setActiveTab] = useState<'repos' | 'scholar' | 'advanced'>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Estado Tab 1: Bases Científicas (344 fontes WazzimaGiygg Acadêmico)
  const [selectedRepo, setSelectedRepo] = useState<RepoSelectorOption>('scielo');
  const [streamRepos, setStreamRepos] = useState<string[]>(DEFAULT_CORE_STREAM_IDS);
  const [sourceSearch, setSourceSearch] = useState('');
  const [sourceCategory, setSourceCategory] = useState<'all' | WazzimaSourceCategory>('all');
  const [repoQuery, setRepoQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState<'all' | 'pt-BR' | 'en-US' | 'es-ES'>('pt-BR');
  const [sortBy, setSortBy] = useState<ScholarSortOrder>('relevance');
  const [openAccessOnly, setOpenAccessOnly] = useState(true);
  const [isSearchingRepos, setIsSearchingRepos] = useState(false);
  const [streamProgress, setStreamProgress] = useState<{ done: number; total: number } | null>(null);
  const [activePackId, setActivePackId] = useState<string | null>(null);
  const [loadingAllPacks, setLoadingAllPacks] = useState(false);
  const [externalPortalHint, setExternalPortalHint] = useState<string | null>(null);

  // Estado Tab 2: Google Acadêmico (BibTeX / RIS / CSV / URL / DOI)
  const [scholarInput, setScholarInput] = useState('');
  const [isDetectingScholar, setIsDetectingScholar] = useState(false);
  const [isEnrichingAll, setIsEnrichingAll] = useState(false);
  const scholarFileRef = useRef<HTMLInputElement>(null);

  // Estado Tab 3: Busca Avançada Google Acadêmico
  const [advAllWords, setAdvAllWords] = useState('');
  const [advExactPhrase, setAdvExactPhrase] = useState('');
  const [advAnyWords, setAdvAnyWords] = useState('');
  const [advWithoutWords, setAdvWithoutWords] = useState('');
  const [advOccurrence, setAdvOccurrence] = useState<'anywhere' | 'title'>('anywhere');
  const [advAuthor, setAdvAuthor] = useState('');
  const [advPublication, setAdvPublication] = useState('');
  const [advYearStart, setAdvYearStart] = useState('');
  const [advYearEnd, setAdvYearEnd] = useState('');

  // Candidatos compartilhados + Feedback + Firestore
  const [candidates, setCandidates] = useState<AcademicPublication[]>([]);
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);
  const [isSavingFirestore, setIsSavingFirestore] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{ done: number; total: number } | null>(null);

  const dupIndex = useMemo(
    () => buildDuplicatePublicationIndex(existingPublications),
    [existingPublications]
  );

  const detectedKind = useMemo(() => classifyScholarInput(scholarInput), [scholarInput]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: WAZZIMA_ACADEMIC_SOURCES.length };
    for (const src of WAZZIMA_ACADEMIC_SOURCES) {
      counts[src.category] = (counts[src.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredSources = useMemo(() => {
    const term = sourceSearch.trim().toLowerCase();
    return WAZZIMA_ACADEMIC_SOURCES.filter((src) => {
      if (sourceCategory !== 'all' && src.category !== sourceCategory) return false;
      if (!term) return true;
      return (
        src.label.toLowerCase().includes(term) ||
        src.id.toLowerCase().includes(term) ||
        (src.defaultJournal || '').toLowerCase().includes(term)
      );
    });
  }, [sourceCategory, sourceSearch]);

  if (!isOpen) return null;

  const isAuthenticatedUser = Boolean(
    currentUser && !currentUser.isGuest && getAuthSafe()?.currentUser?.uid
  );

  const applyNewCandidates = (items: AcademicPublication[], bannerMsg?: string) => {
    setCandidates(items);
    const nextSel: Record<string, boolean> = {};
    for (const item of items) {
      const dup = findDuplicatePublication(item, dupIndex);
      if (!dup.isDuplicate) nextSel[item.id] = true;
    }
    setSelectedIds(nextSel);
    setStatusError(null);
    if (bannerMsg) setStatusSuccess(bannerMsg);
  };

  const toggleStreamRepo = (repoId: string) => {
    setStreamRepos((prev) =>
      prev.includes(repoId) ? prev.filter((r) => r !== repoId) : [...prev, repoId]
    );
  };

  const applyPresetSelection = (preset: 'core' | 'brasil_latam' | 'saude_bio' | 'dataverse' | 'filtered' | 'clear') => {
    if (preset === 'core') setStreamRepos([...DEFAULT_CORE_STREAM_IDS]);
    else if (preset === 'clear') setStreamRepos([]);
    else if (preset === 'filtered') setStreamRepos(filteredSources.map((s) => s.id));
    else setStreamRepos(WAZZIMA_ACADEMIC_SOURCES.filter((s) => s.category === preset).map((s) => s.id));
    setSelectedRepo('streaming');
  };

  const executeRepoSearch = async (params: RepoSearchParams, repoMode: RepoSelectorOption) => {
    setIsSearchingRepos(true);
    setStatusError(null);
    setStatusSuccess(null);
    setStreamProgress(null);
    setExternalPortalHint(null);

    try {
      if (repoMode === 'streaming') {
        const activeList = streamRepos.length > 0 ? streamRepos : DEFAULT_CORE_STREAM_IDS;
        const result = await searchAllActiveReposStreaming(params, activeList, (partial) => {
          setStreamProgress({ done: partial.completedRepos, total: partial.totalRepos });
          setCandidates(partial.items);
        });
        applyNewCandidates(
          result.items,
          `Streaming concluído em ${activeList.length} fonte(s): ${result.items.length} artigos distintos encontrados.`
        );
        return;
      }

      const res = await searchAcademicSourceById(repoMode, params);
      if (res.externalPortalUrl) setExternalPortalHint(res.externalPortalUrl);
      const srcLabel = WAZZIMA_SOURCES_BY_ID[repoMode === 'openalex' ? 'global' : repoMode]?.label || repoMode;
      const fallbackNote = res.usedFederatedFallback
        ? ` (${srcLabel} complementado via federação OpenAlex)`
        : '';
      applyNewCandidates(
        res.items || [],
        `${(res.items || []).length} publicação(ões) retornada(s) de ${srcLabel}${fallbackNote}.`
      );
    } catch (err: any) {
      setStatusError(err?.message || 'Erro ao consultar repositório científico.');
    } finally {
      setIsSearchingRepos(false);
    }
  };

  const handleSearchReposSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoQuery.trim()) {
      setStatusError('Informe termos, autor, DOI ou assunto para consultar o repositório.');
      return;
    }
    executeRepoSearch(
      {
        queryText: repoQuery.trim(),
        scope: 'all',
        languageFilter,
        openAccessOnly,
        sortBy,
        page: 1,
        perPage: 20,
      },
      selectedRepo
    );
  };

  const handleLoadCorePack = async (packId: string) => {
    const pack = CORE_SCHOLAR_PACKS.find((p) => p.id === packId);
    if (!pack) return;
    setActivePackId(packId);
    setStatusError(null);
    setStatusSuccess(null);
    try {
      const items = await fetchCorePackWorks(pack, 15);
      applyNewCandidates(items, `Coleção "${pack.label}" carregada com ${items.length} artigos reais.`);
    } catch (err: any) {
      setStatusError(err?.message || 'Falha ao carregar coleção científica.');
    } finally {
      setActivePackId(null);
    }
  };

  const handleLoadAllPacks = async () => {
    setLoadingAllPacks(true);
    setStatusError(null);
    setStatusSuccess(null);
    try {
      const results = await Promise.allSettled(
        CORE_SCHOLAR_PACKS.map((pack) => fetchCorePackWorks(pack, 8))
      );
      const merged: AcademicPublication[] = [];
      const seenKeys = new Set<string>();
      for (const r of results) {
        if (r.status === 'fulfilled') {
          for (const item of r.value) {
            const key = (item.doi || item.titulo).toLowerCase().trim();
            if (!seenKeys.has(key)) {
              seenKeys.add(key);
              merged.push(item);
            }
          }
        }
      }
      applyNewCandidates(merged, `Todas as coleções carregadas: ${merged.length} artigos científicos.`);
    } catch (err: any) {
      setStatusError(err?.message || 'Erro ao carregar todas as coleções.');
    } finally {
      setLoadingAllPacks(false);
    }
  };

  const handleScholarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setScholarInput(text);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleDetectScholar = async () => {
    if (!scholarInput.trim()) {
      setStatusError('Cole uma URL do Google Acadêmico, DOI, BibTeX, RIS ou CSV para detectar.');
      return;
    }
    setIsDetectingScholar(true);
    setStatusError(null);
    setStatusSuccess(null);
    try {
      const result = await detectGoogleScholarInput(scholarInput);
      applyNewCandidates(
        result.items,
        `${result.items.length} publicação(ões) detectada(s) [${result.kind.toUpperCase()}]. ${result.summary}`
      );
    } catch (err: any) {
      setStatusError(err?.message || 'Falha ao detectar entrada do Google Acadêmico.');
    } finally {
      setIsDetectingScholar(false);
    }
  };

  const handleEnrichCandidates = async () => {
    if (candidates.length === 0) return;
    setIsEnrichingAll(true);
    setStatusError(null);
    try {
      const enriched: AcademicPublication[] = [];
      for (const item of candidates) {
        enriched.push(await enrichDetectedPublication(item));
      }
      setCandidates(enriched);
      setStatusSuccess('Metadados, DOIs, resumos e links PDF enriquecidos via Crossref/OpenAlex.');
    } catch (err: any) {
      setStatusError(err?.message || 'Erro ao enriquecer metadados.');
    } finally {
      setIsEnrichingAll(false);
    }
  };

  const handleRunAdvancedSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const built = buildQueryFromAdvanced({
      allWords: advAllWords,
      exactPhrase: advExactPhrase,
      anyWords: advAnyWords,
      withoutWords: advWithoutWords,
      occurrence: advOccurrence,
      author: advAuthor,
      publication: advPublication,
    });
    if (!built.queryString.trim()) {
      setStatusError('Preencha ao menos um critério da busca avançada.');
      return;
    }
    setRepoQuery(built.queryString);
    executeRepoSearch(
      {
        queryText: built.queryString,
        scope: built.searchField,
        languageFilter,
        yearStart: advYearStart,
        yearEnd: advYearEnd,
        openAccessOnly,
        sortBy,
        page: 1,
        perPage: 20,
      },
      selectedRepo
    );
  };

  const selectedItems = useMemo(
    () => candidates.filter((c) => selectedIds[c.id]),
    [candidates, selectedIds]
  );

  const toggleAllSelection = (checked: boolean) => {
    const next: Record<string, boolean> = {};
    for (const c of candidates) {
      next[c.id] = checked;
    }
    setSelectedIds(next);
  };

  const handleSessionImport = () => {
    if (selectedItems.length === 0) {
      setStatusError('Selecione ao menos um artigo para exibir no catálogo.');
      return;
    }
    onAddToSessionCatalog(selectedItems);
    setStatusSuccess(
      `${selectedItems.length} publicação(ões) adicionada(s) ao catálogo da sessão atual.`
    );
  };

  const handleFirestoreImport = async () => {
    if (!isAuthenticatedUser) {
      setStatusError(
        'Para gravar permanentemente no Cloud Firestore, faça login com uma conta registrada (ou use "Exibir no Catálogo (Sessão)").'
      );
      return;
    }
    if (selectedItems.length === 0) {
      setStatusError('Selecione ao menos um artigo para gravar no Firestore.');
      return;
    }
    setIsSavingFirestore(true);
    setStatusError(null);
    setBatchProgress({ done: 0, total: selectedItems.length });
    try {
      const res = await AcademicService.importPublicationsBatch(selectedItems, {
        submittedByName: currentUser?.displayName || currentUser?.email || 'Pesquisador WikiWorldWeb',
        onProgress: (done, total) => setBatchProgress({ done, total }),
      });
      if (res.imported.length > 0) {
        onFirestoreImported(res.imported.length);
        setStatusSuccess(
          `Importação concluída: ${res.imported.length} gravado(s) no Cloud Firestore${
            res.skippedDuplicates > 0 ? `, ${res.skippedDuplicates} duplicado(s) ignorado(s)` : ''
          }.`
        );
      } else if (res.firstError) {
        setStatusError(`Não foi possível gravar no Firestore: ${res.firstError}`);
      } else {
        setStatusSuccess('Todos os itens selecionados já constavam no acervo do Firestore.');
      }
    } catch (err: any) {
      setStatusError(err?.message || 'Erro durante a importação em lote.');
    } finally {
      setIsSavingFirestore(false);
    }
  };

  const scieloExternalHref = buildScieloExternalSearchUrl(repoQuery || advAllWords || 'ciência', languageFilter);
  const scholarExternalHref = buildGoogleScholarExternalSearchUrl(
    repoQuery || advAllWords || 'pesquisa científica',
    'all',
    advYearStart,
    advYearEnd,
    languageFilter
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 bg-slate-50 dark:bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-700 text-white">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-bold text-slate-900 dark:text-slate-50">
                Importar Fontes Acadêmicas ({WAZZIMA_ACADEMIC_SOURCES.length} Bases & Repositórios)
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Catálogo completo da Biblioteca Científica WazzimaGiygg Acadêmico: SciELO, Google Acadêmico, OpenAlex, BDTD, PubMed, arXiv, Dataverse, DSpace universitários e importação BibTeX / RIS / CSV.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800"
            aria-label="Fechar importador"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Abas */}
        <div className="px-6 border-b border-slate-200 dark:border-slate-800 flex items-center gap-4 overflow-x-auto text-xs font-semibold bg-white dark:bg-slate-900 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('repos')}
            className={`py-3 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              activeTab === 'repos'
                ? 'border-blue-600 text-blue-700 dark:text-blue-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>{WAZZIMA_ACADEMIC_SOURCES.length} Fontes & SciELO</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('scholar')}
            className={`py-3 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              activeTab === 'scholar'
                ? 'border-blue-600 text-blue-700 dark:text-blue-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <FileCode2 className="w-4 h-4" />
            <span>Google Acadêmico (BibTeX / RIS / CSV / URL / DOI)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('advanced')}
            className={`py-3 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              activeTab === 'advanced'
                ? 'border-blue-600 text-blue-700 dark:text-blue-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Busca Avançada Google Acadêmico</span>
          </button>
        </div>

        {/* Corpo rolável */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* TAB 1: BASES & SCIELO */}
          {activeTab === 'repos' && (
            <div className="space-y-5">
              {/* Coleções em Destaque (Packs) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-blue-600" />
                    Coleções Científicas Prontas (1 Clique)
                  </div>
                  <button
                    type="button"
                    onClick={handleLoadAllPacks}
                    disabled={loadingAllPacks}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingAllPacks ? 'animate-spin' : ''}`} />
                    <span>{loadingAllPacks ? 'Carregando coleções...' : 'Carregar Todas as Coleções'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {CORE_SCHOLAR_PACKS.map((pack) => (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => handleLoadCorePack(pack.id)}
                      disabled={activePackId === pack.id}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-blue-400 dark:hover:border-blue-600 text-left transition-colors flex flex-col justify-between gap-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {pack.label}
                        </span>
                        {activePackId === pack.id && (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600 shrink-0" />
                        )}
                      </div>
                      <span className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">
                        {pack.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Formulário de Consulta */}
              <form
                onSubmit={handleSearchReposSubmit}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 space-y-3"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-5">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Fonte / Repositório ({WAZZIMA_ACADEMIC_SOURCES.length} disponíveis)
                    </label>
                    <select
                      value={selectedRepo}
                      onChange={(e) => setSelectedRepo(e.target.value as RepoSelectorOption)}
                      className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    >
                      <option value="streaming">
                        Streaming Multi-Bases ({streamRepos.length} selecionada{streamRepos.length === 1 ? '' : 's'})
                      </option>
                      {CATEGORY_ORDER.filter((c): c is WazzimaSourceCategory => c !== 'all').map((cat) => (
                        <optgroup key={cat} label={`${WAZZIMA_CATEGORY_LABELS[cat]} (${categoryCounts[cat] || 0})`}>
                          {WAZZIMA_ACADEMIC_SOURCES.filter((s) => s.category === cat).map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.label}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Idioma Preferencial
                    </label>
                    <select
                      value={languageFilter}
                      onChange={(e) => setLanguageFilter(e.target.value as any)}
                      className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    >
                      <option value="pt-BR">Português (Brasil / SciELO)</option>
                      <option value="en-US">Inglês Internacional</option>
                      <option value="es-ES">Espanhol (LatAm)</option>
                      <option value="all">Todos os Idiomas</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Ordenação
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as ScholarSortOrder)}
                      className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    >
                      <option value="relevance">Relevância</option>
                      <option value="citations">Mais Citados</option>
                      <option value="recent">Mais Recentes</option>
                    </select>
                  </div>

                  <div className="md:col-span-2 flex items-end">
                    <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer pb-2">
                      <input
                        type="checkbox"
                        checked={openAccessOnly}
                        onChange={(e) => setOpenAccessOnly(e.target.checked)}
                        className="rounded text-blue-600"
                      />
                      <span>Acesso Aberto</span>
                    </label>
                  </div>
                </div>

                {/* Diretório pesquisável das 344 fontes científicas */}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                      Diretório de Fontes ({filteredSources.length}/{WAZZIMA_ACADEMIC_SOURCES.length}) · {streamRepos.length} ativa(s) no streaming
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => applyPresetSelection('core')}
                        className="px-2 py-1 rounded border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-semibold hover:bg-blue-100"
                      >
                        Principais ({DEFAULT_CORE_STREAM_IDS.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => applyPresetSelection('brasil_latam')}
                        className="px-2 py-1 rounded border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-semibold hover:bg-emerald-100"
                      >
                        Brasil & LatAm ({categoryCounts.brasil_latam || 0})
                      </button>
                      <button
                        type="button"
                        onClick={() => applyPresetSelection('saude_bio')}
                        className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-100"
                      >
                        Saúde & Bio ({categoryCounts.saude_bio || 0})
                      </button>
                      <button
                        type="button"
                        onClick={() => applyPresetSelection('dataverse')}
                        className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-100"
                      >
                        Dataverse ({categoryCounts.dataverse || 0})
                      </button>
                      <button
                        type="button"
                        onClick={() => applyPresetSelection('filtered')}
                        className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                      >
                        Marcar filtradas
                      </button>
                      <button
                        type="button"
                        onClick={() => applyPresetSelection('clear')}
                        className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 hover:bg-slate-100"
                      >
                        Limpar
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <div className="sm:col-span-7 relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={sourceSearch}
                        onChange={(e) => setSourceSearch(e.target.value)}
                        placeholder="Filtrar 344 fontes por nome ou sigla (ex: USP, MIT, SciELO, PubMed, CERN)..."
                        className="w-full pl-8 pr-3 py-1.5 text-[11px] rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <select
                        value={sourceCategory}
                        onChange={(e) => setSourceCategory(e.target.value as 'all' | WazzimaSourceCategory)}
                        className="w-full px-2.5 py-1.5 text-[11px] rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                      >
                        {CATEGORY_ORDER.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat === 'all' ? 'Todas as Categorias' : WAZZIMA_CATEGORY_LABELS[cat]} ({categoryCounts[cat] || 0})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="max-h-40 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredSources.length === 0 ? (
                      <div className="p-3 text-center text-[11px] text-slate-500">
                        Nenhuma fonte encontrada para "{sourceSearch}".
                      </div>
                    ) : (
                      filteredSources.map((src) => {
                        const checked = streamRepos.includes(src.id);
                        const isSelectedSingle = selectedRepo === src.id;
                        const portalHref = resolveSourcePortalHref(src.id, repoQuery);
                        return (
                          <div
                            key={src.id}
                            className={`px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px] ${
                              isSelectedSingle ? 'bg-blue-50/70 dark:bg-blue-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                            }`}
                          >
                            <label className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleStreamRepo(src.id)}
                                className="rounded text-blue-600 shrink-0"
                              />
                              <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                                {src.label}
                              </span>
                              <span className="hidden sm:inline text-[10px] font-mono text-slate-400 shrink-0">
                                {src.id}
                              </span>
                            </label>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="hidden md:inline text-[10px] text-slate-500 dark:text-slate-400">
                                {WAZZIMA_CATEGORY_LABELS[src.category]}
                              </span>
                              <button
                                type="button"
                                onClick={() => setSelectedRepo(src.id)}
                                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                                  isSelectedSingle
                                    ? 'bg-blue-700 text-white border-blue-700'
                                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                                }`}
                              >
                                Usar
                              </button>
                              {portalHref && (
                                <a
                                  href={portalHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-slate-400 hover:text-blue-600"
                                  title={`Abrir ${src.label}`}
                                >
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={repoQuery}
                      onChange={(e) => setRepoQuery(e.target.value)}
                      placeholder='Ex: "saúde pública", "educação digital", author:"Silva", ou DOI...'
                      className="w-full pl-9 pr-3 py-2.5 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSearchingRepos}
                    className="px-5 py-2.5 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-50 flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    {isSearchingRepos ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>
                          {streamProgress
                            ? `Consultando (${streamProgress.done}/${streamProgress.total})...`
                            : 'Buscando...'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Search className="w-3.5 h-3.5" />
                        <span>Buscar nas Bases</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Portais Externos SciELO & Google Acadêmico */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>Consultar diretamente nos portais oficiais:</span>
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={scieloExternalHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      <span>SciELO.org</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={externalPortalHint || scholarExternalHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                    >
                      <span>Google Acadêmico</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={WAZZIMA_SOURCE_REPO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300 hover:underline"
                    >
                      <span>Repositório Origem (344 fontes)</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: GOOGLE ACADÊMICO SMART DETECTOR */}
          {activeTab === 'scholar' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                      Detector Universal Google Acadêmico, SciELO & Referências
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Cole uma URL (perfil ou busca do Google Acadêmico, página de artigo SciELO/Periódico), DOI, BibTeX (<code>@article</code>), RIS ou CSV exportado do Google Scholar.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      ref={scholarFileRef}
                      type="file"
                      accept=".bib,.ris,.csv,.txt"
                      onChange={handleScholarFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => scholarFileRef.current?.click()}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>Carregar .bib / .ris / .csv</span>
                    </button>
                  </div>
                </div>

                <textarea
                  rows={6}
                  value={scholarInput}
                  onChange={(e) => setScholarInput(e.target.value)}
                  placeholder={`Exemplos suportados:\n• https://scholar.google.com/citations?user=...\n• https://scielo.br/j/... ou https://doi.org/10.1590/...\n• @article{silva2024, title={...}, author={...}, year={2024}}\n• TY  - JOUR ...`}
                  className="w-full p-3 text-xs font-mono rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                    Formato identificado: <strong>{detectedKind.toUpperCase()}</strong>
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {candidates.length > 0 && (
                      <button
                        type="button"
                        onClick={handleEnrichCandidates}
                        disabled={isEnrichingAll}
                        className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 hover:bg-blue-100 disabled:opacity-50 flex items-center gap-1.5"
                      >
                        <Sparkles className={`w-3.5 h-3.5 ${isEnrichingAll ? 'animate-spin' : ''}`} />
                        <span>{isEnrichingAll ? 'Enriquecendo DOIs...' : 'Enriquecer DOI / Resumo / PDF'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleDetectScholar}
                      disabled={isDetectingScholar || !scholarInput.trim()}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-50 flex items-center gap-1.5"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isDetectingScholar ? 'animate-spin' : ''}`} />
                      <span>{isDetectingScholar ? 'Analisando...' : 'Detectar Artigos'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: BUSCA AVANÇADA GOOGLE ACADÊMICO */}
          {activeTab === 'advanced' && (
            <form
              onSubmit={handleRunAdvancedSearch}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Com todas as palavras
                  </label>
                  <input
                    type="text"
                    value={advAllWords}
                    onChange={(e) => setAdvAllWords(e.target.value)}
                    placeholder="Ex: inteligência artificial educação"
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Com a frase exata
                  </label>
                  <input
                    type="text"
                    value={advExactPhrase}
                    onChange={(e) => setAdvExactPhrase(e.target.value)}
                    placeholder='Ex: "revisão sistemática"'
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Com pelo menos uma das palavras (OR)
                  </label>
                  <input
                    type="text"
                    value={advAnyWords}
                    onChange={(e) => setAdvAnyWords(e.target.value)}
                    placeholder="Ex: Brasil Portugal Lusofonia"
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Sem as palavras (-)
                  </label>
                  <input
                    type="text"
                    value={advWithoutWords}
                    onChange={(e) => setAdvWithoutWords(e.target.value)}
                    placeholder="Ex: revisão narrativa"
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Onde minhas palavras ocorrem
                  </label>
                  <select
                    value={advOccurrence}
                    onChange={(e) => setAdvOccurrence(e.target.value as 'anywhere' | 'title')}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                  >
                    <option value="anywhere">Em qualquer lugar do artigo</option>
                    <option value="title">No título do artigo (intitle:)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Autor (author:)
                  </label>
                  <input
                    type="text"
                    value={advAuthor}
                    onChange={(e) => setAdvAuthor(e.target.value)}
                    placeholder="Ex: Paulo Freire"
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Publicado em (Periódico / Revista)
                  </label>
                  <input
                    type="text"
                    value={advPublication}
                    onChange={(e) => setAdvPublication(e.target.value)}
                    placeholder="Ex: Ciência & Saúde Coletiva"
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Ano inicial
                    </label>
                    <input
                      type="number"
                      value={advYearStart}
                      onChange={(e) => setAdvYearStart(e.target.value)}
                      placeholder="2020"
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Ano final
                    </label>
                    <input
                      type="number"
                      value={advYearEnd}
                      onChange={(e) => setAdvYearEnd(e.target.value)}
                      placeholder="2026"
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
                {(() => {
                  const advBuilt = buildQueryFromAdvanced({
                    allWords: advAllWords,
                    exactPhrase: advExactPhrase,
                    anyWords: advAnyWords,
                    withoutWords: advWithoutWords,
                    occurrence: advOccurrence,
                    author: advAuthor,
                    publication: advPublication,
                  });
                  return (
                    <a
                      href={buildGoogleScholarExternalSearchUrl(
                        advBuilt.queryString,
                        advBuilt.searchField,
                        advYearStart,
                        advYearEnd,
                        languageFilter
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 font-semibold hover:underline"
                    >
                      <span>Abrir Consulta no Google Acadêmico</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  );
                })()}
                <button
                  type="submit"
                  disabled={isSearchingRepos}
                  className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Executar Busca Estruturada nas Bases</span>
                </button>
              </div>
            </form>
          )}

          {/* Alertas de Estado */}
          {statusError && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{statusError}</span>
            </div>
          )}

          {statusSuccess && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusSuccess}</span>
            </div>
          )}

          {/* Lista de Candidatos Encontrados */}
          {candidates.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800 text-xs">
                <div className="font-bold text-slate-800 dark:text-slate-100">
                  Artigos Encontrados ({candidates.length}) · Selecionados ({selectedItems.length})
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleAllSelection(true)}
                    className="text-blue-700 dark:text-blue-400 font-semibold hover:underline"
                  >
                    Marcar Todos
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleAllSelection(false)}
                    className="text-slate-500 hover:underline"
                  >
                    Desmarcar
                  </button>
                </div>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                {candidates.map((item) => {
                  const dup = findDuplicatePublication(item, dupIndex);
                  const checked = Boolean(selectedIds[item.id]);
                  return (
                    <label
                      key={item.id}
                      className={`p-3.5 flex items-start gap-3 cursor-pointer transition-colors ${
                        checked
                          ? 'bg-blue-50/40 dark:bg-blue-950/20'
                          : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setSelectedIds((prev) => ({
                            ...prev,
                            [item.id]: e.target.checked,
                          }))
                        }
                        className="mt-1 rounded text-blue-600 shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-serif font-bold text-slate-900 dark:text-slate-100 leading-snug">
                            {item.titulo}
                          </span>
                          {dup.isDuplicate && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                              Já no acervo ({dup.reason})
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">
                          {item.autores.map((a) => a.nome).slice(0, 4).join(', ')} ·{' '}
                          <span className="italic">
                            {item.periodicoOuEvento || item.universidadeOuInstituicao || 'Publicação'}
                          </span>{' '}
                          · {item.anoPublicacao}
                          {item.fonteRepositorio ? ` · Fonte: ${item.fonteRepositorio}` : ''}
                          {item.totalCitacoes > 0 ? ` · ${item.totalCitacoes} citações` : ''}
                        </div>
                        {item.resumo && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                            {item.resumo}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-500">
                          {item.doi && <span>DOI: {item.doi}</span>}
                          {item.pdfUrl && (
                            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                              PDF disponível
                            </span>
                          )}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Rodapé de Ações */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-600 dark:text-slate-400">
            {batchProgress && isSavingFirestore ? (
              <span className="font-mono font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                Gravando no Cloud Firestore: {batchProgress.done}/{batchProgress.total}...
              </span>
            ) : !isAuthenticatedUser ? (
              <span>
                Visitante: adicione à sessão ou entre com sua conta para persistir no Cloud Firestore.
              </span>
            ) : (
              <span>Pronto para sincronizar seleções no Cloud Firestore.</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSessionImport}
              disabled={selectedItems.length === 0 || isSavingFirestore}
              className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 disabled:opacity-50 flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Exibir no Catálogo (Sessão)</span>
            </button>

            <button
              type="button"
              onClick={handleFirestoreImport}
              disabled={selectedItems.length === 0 || isSavingFirestore}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-50 flex items-center gap-1.5 shadow-xs"
            >
              {isSavingFirestore ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>
                Gravar no Cloud Firestore ({selectedItems.length})
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
