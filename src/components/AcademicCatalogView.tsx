import React, { useState, useEffect, useMemo } from 'react';
import {
  GraduationCap,
  Search,
  Plus,
  ExternalLink,
  Copy,
  Check,
  Download,
  RefreshCw,
  Database,
  Building,
  Sparkles,
  X,
  Award,
  Users,
  Globe,
  CheckCircle2,
  ArrowRight,
  Bell,
  Eye,
  TrendingUp,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import {
  AcademicPublication,
  AcademicPublicationType,
  AcademicAccessStatus,
  AcademicAuthor,
  AcademicPeerReview,
  ResearchEthicsCommitteeInfo,
} from '../types/academic';
import { AcademicService } from '../services/academicService';
import {
  fetchTopScholarVenues,
  ScholarVenueMetric,
} from '../services/academicRepoService';
import { getAuthSafe } from '../services/firebase';
import {
  buildGoogleScholarExternalSearchUrl,
  buildScieloExternalSearchUrl,
  parseScholarQuery,
  sanitizeExternalAcademicUrl,
  scorePublicationWithScholarQuery,
} from '../utils/scholarQuery';
import { ResearchEthicsBadge } from './ResearchEthicsBadge';
import { ResearchEthicsFormSection } from './ResearchEthicsFormSection';
import { AcademicDatabaseImporterModal } from './AcademicDatabaseImporterModal';
import {
  AcademicArticleReader,
  AcademicQuickViewModal,
} from './AcademicArticleReader';
import { AcademicAuthorProfileModal } from './AcademicAuthorProfileModal';
import { AcademicResearchAlertsModal } from './AcademicResearchAlertsModal';
import {
  generateAllReferenceFormats,
  REFERENCE_FORMAT_LABELS,
  ReferenceFormatKey,
} from '../utils/citationFormatter';

interface AcademicCatalogViewProps {
  currentUser?: any;
  onNavigateToArticle?: (title: string) => void;
  onNavigateBack?: () => void;
  onNavigateToAntiplagio?: () => void;
  onNavigateToWz507Importer?: () => void;
}

const PUBLICATION_TYPE_LABELS: Record<AcademicPublicationType, { label: string; icon: string; badgeColor: string }> = {
  artigo_periodico: { label: 'Artigo em Periódico', icon: '📄', badgeColor: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800' },
  livro_academico: { label: 'Livro Acadêmico / Científico', icon: '📚', badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800' },
  preprint: { label: 'Preprint / Pré-publicação', icon: '⚡', badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800' },
  conferencia: { label: 'Anais de Congresso', icon: '🏛️', badgeColor: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border-purple-200 dark:border-purple-800' },
  tese_doutorado: { label: 'Tese de Doutorado', icon: '🎓', badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' },
  dissertacao_mestrado: { label: 'Dissertação de Mestrado', icon: '📜', badgeColor: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 border-teal-200 dark:border-teal-800' },
  tcc_monografia: { label: 'Monografia / TCC', icon: '📑', badgeColor: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700' },
  capitulo_livro: { label: 'Capítulo de Livro', icon: '📖', badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800' },
  relatorio_tecnico: { label: 'Relatório Técnico', icon: '📊', badgeColor: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 border-sky-200 dark:border-sky-800' },
  dataset_pesquisa: { label: 'Dataset Científico', icon: '💾', badgeColor: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300 border-violet-200 dark:border-violet-800' },
  patente: { label: 'Patente Tecnológica', icon: '💡', badgeColor: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-200 dark:border-rose-800' },
};

const CNPQ_AREAS = [
  'Todas as Áreas',
  'Ciências Exatas e da Terra',
  'Ciências Biológicas',
  'Engenharias',
  'Ciências da Saúde',
  'Ciências Agrárias',
  'Ciências Sociais Aplicadas',
  'Ciências Humanas',
  'Linguística, Letras e Artes',
  'Multidisciplinar',
];

export const AcademicCatalogView: React.FC<AcademicCatalogViewProps> = ({
  currentUser,
  onNavigateToArticle,
  onNavigateBack,
  onNavigateToAntiplagio,
  onNavigateToWz507Importer,
}) => {
  // Estado Principal
  const [publications, setPublications] = useState<AcademicPublication[]>([]);
  const [sessionImportedPubs, setSessionImportedPubs] = useState<AcademicPublication[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'repositorio' | 'pesquisadores' | 'metricas' | 'submissao'>('repositorio');
  const [selectedPub, setSelectedPub] = useState<AcademicPublication | null>(null);

  // Modais WZ6.09 (SciELO, Google Acadêmico, Leitor Rápido, Autor, Alertas)
  const [importerModalState, setImporterModalState] = useState<{
    open: boolean;
    initialTab: 'repos' | 'scholar' | 'advanced';
  }>({ open: false, initialTab: 'repos' });
  const [quickViewPub, setQuickViewPub] = useState<AcademicPublication | null>(null);
  const [authorModalName, setAuthorModalName] = useState<string | null>(null);
  const [alertsModalOpen, setAlertsModalOpen] = useState(false);

  // Métricas & Ranking de Periódicos (SciELO/Brasil & Global)
  const [venues, setVenues] = useState<ScholarVenueMetric[]>([]);
  const [venueCountry, setVenueCountry] = useState<'BR' | 'all'>('BR');
  const [venueQuery, setVenueQuery] = useState('');
  const [loadingVenues, setLoadingVenues] = useState(false);
  const [venuesError, setVenuesError] = useState<string | null>(null);

  // Filtros de Pesquisa (Estilo Google Acadêmico)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('todos');
  const [selectedArea, setSelectedArea] = useState<string>('Todas as Áreas');
  const [selectedYearFilter, setSelectedYearFilter] = useState<string>('todos');
  const [onlyOpenAccess, setOnlyOpenAccess] = useState(false);
  const [selectedEthicsFilter, setSelectedEthicsFilter] = useState<string>('todos');
  const [sortBy, setSortBy] = useState<'relevancia' | 'citacoes' | 'ano'>('relevancia');

  // Sincronização Firebase
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modal de Citação
  const [citationModalPub, setCitationModalPub] = useState<AcademicPublication | null>(null);
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);

  // Modal de Adicionar Citação
  const [citeActionPub, setCiteActionPub] = useState<AcademicPublication | null>(null);
  const [newCiteTitle, setNewCiteTitle] = useState('');
  const [newCiteVenue, setNewCiteVenue] = useState('');
  const [newCiteYear, setNewCiteYear] = useState<number>(new Date().getFullYear());
  const [newCiteAuthors, setNewCiteAuthors] = useState('');

  // Pareceres / Peer Review
  const [peerReviews, setPeerReviews] = useState<AcademicPeerReview[]>([]);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewDecision, setNewReviewDecision] = useState<'aceito_sem_restricoes' | 'aceito_com_revisoes_menores' | 'necessita_revisao_maior' | 'rejeitado' | 'recomendado'>('recomendado');
  const [reviewRating, setReviewRating] = useState(5);

  // Formulário de Submissão de Produção Acadêmica
  const [isEditing, setIsEditing] = useState(false);
  const [formId, setFormId] = useState<string | null>(null);
  const [formTipo, setFormTipo] = useState<AcademicPublicationType>('artigo_periodico');
  const [formTitulo, setFormTitulo] = useState('');
  const [formSubtitulo, setFormSubtitulo] = useState('');
  const [formTituloIngles, setFormTituloIngles] = useState('');
  const [formAutoresStr, setFormAutoresStr] = useState('');
  const [formUniversidade, setFormUniversidade] = useState('');
  const [formPrograma, setFormPrograma] = useState('');
  const [formPeriodico, setFormPeriodico] = useState('');
  const [formVolume, setFormVolume] = useState('');
  const [formFasciculo, setFormFasciculo] = useState('');
  const [formPaginas, setFormPaginas] = useState('');
  const [formAno, setFormAno] = useState<number>(new Date().getFullYear());
  const [formDoi, setFormDoi] = useState('');
  const [formArxiv, setFormArxiv] = useState('');
  const [formResumo, setFormResumo] = useState('');
  const [formResumoIngles, setFormResumoIngles] = useState('');
  const [formPalavrasChaveStr, setFormPalavrasChaveStr] = useState('');
  const [formAreaCnpq, setFormAreaCnpq] = useState('Ciências Exatas e da Terra');
  const [formFomento, setFormFomento] = useState('');
  const [formProcessoFomento, setFormProcessoFomento] = useState('');
  const [formAcesso, setFormAcesso] = useState<AcademicAccessStatus>('open_access');
  const [formPdfUrl, setFormPdfUrl] = useState('');
  const [formRepositorioUrl, setFormRepositorioUrl] = useState('');
  const [formCodigoUrl, setFormCodigoUrl] = useState('');
  const [formArtigoWiki, setFormArtigoWiki] = useState('');
  const [formCitacoesIniciais, setFormCitacoesIniciais] = useState<number>(0);
  const [formComiteEtica, setFormComiteEtica] = useState<ResearchEthicsCommitteeInfo | undefined>(undefined);

  // Subscrição em Tempo Real ao Firebase
  useEffect(() => {
    setLoading(true);
    const unsubscribe = AcademicService.subscribeToPublications((data) => {
      setPublications(data);
      setLoading(false);
      setLastSyncTime(new Date().toLocaleTimeString());
    });
    return () => unsubscribe();
  }, []);

  // Carregar pareceres quando uma publicação for selecionada
  useEffect(() => {
    if (selectedPub) {
      AcademicService.getPeerReviews(selectedPub.id).then(setPeerReviews);
    } else {
      setPeerReviews([]);
      setShowReviewForm(false);
    }
  }, [selectedPub]);

  // Sincronizar com Firebase sob demanda
  const handleSyncFirebase = async () => {
    setIsSyncing(true);
    try {
      const res = await AcademicService.importFromFirebase();
      setPublications(res.publications);
      setLastSyncTime(new Date().toLocaleTimeString());
      setNotificationMsg(`Sincronização com Cloud Firestore concluída! ${res.count} publicações acadêmicas ativas.`);
      setTimeout(() => setNotificationMsg(null), 4000);
    } catch (err: any) {
      setNotificationMsg(`Falha na sincronização: ${err?.message || 'Erro de conexão'}`);
      setTimeout(() => setNotificationMsg(null), 4500);
    } finally {
      setIsSyncing(false);
    }
  };

  // Carregar ranking de periódicos ao abrir aba de Métricas
  const handleLoadVenues = async (country: 'BR' | 'all' = venueCountry, queryText = venueQuery) => {
    setLoadingVenues(true);
    setVenuesError(null);
    try {
      const list = await fetchTopScholarVenues(queryText, country);
      setVenues(list);
    } catch (err: any) {
      setVenuesError(err?.message || 'Erro ao carregar ranking de periódicos científicos.');
    } finally {
      setLoadingVenues(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'metricas' && venues.length === 0 && !loadingVenues) {
      handleLoadVenues(venueCountry, venueQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // Base unificada (Cloud Firestore + Artigos importados na sessão)
  const allCatalogPublications = useMemo(() => {
    const merged: AcademicPublication[] = [...publications];
    const seenIds = new Set(merged.map((p) => p.id));
    const seenDois = new Set(merged.map((p) => p.doi?.toLowerCase().trim()).filter(Boolean));
    for (const item of sessionImportedPubs) {
      const doiKey = item.doi?.toLowerCase().trim();
      if (seenIds.has(item.id) || (doiKey && seenDois.has(doiKey))) continue;
      merged.push(item);
      seenIds.add(item.id);
      if (doiKey) seenDois.add(doiKey);
    }
    return merged;
  }, [publications, sessionImportedPubs]);

  // Filtragem e Busca Acadêmica (com suporte a operadores estilo Google Acadêmico)
  const filteredPublications = useMemo(() => {
    const trimmedQuery = searchQuery.trim();
    const hasScholarOps = /["\-]|(\bOR\b)|author:|intitle:|source:/i.test(trimmedQuery);
    const parsedQuery = trimmedQuery ? parseScholarQuery(trimmedQuery) : null;

    const scored = allCatalogPublications
      .map((p) => {
        if (parsedQuery) {
          if (hasScholarOps) {
            const qScore = scorePublicationWithScholarQuery(p, parsedQuery, 'all');
            if (qScore <= 0) return null;
            return { pub: p, qScore };
          } else {
            const q = trimmedQuery.toLowerCase();
            const inTitle = p.titulo.toLowerCase().includes(q) || (p.subtitulo && p.subtitulo.toLowerCase().includes(q));
            const inResumo = p.resumo.toLowerCase().includes(q) || (p.resumoIngles && p.resumoIngles.toLowerCase().includes(q));
            const inAuthors = p.autores.some((a) => a.nome.toLowerCase().includes(q) || (a.filiacao && a.filiacao.toLowerCase().includes(q)));
            const inVenue = p.periodicoOuEvento && p.periodicoOuEvento.toLowerCase().includes(q);
            const inUniv = p.universidadeOuInstituicao && p.universidadeOuInstituicao.toLowerCase().includes(q);
            const inDoi = p.doi && p.doi.toLowerCase().includes(q);
            const inKeywords = p.palavrasChave.some((k) => k.toLowerCase().includes(q));
            if (!inTitle && !inResumo && !inAuthors && !inVenue && !inUniv && !inDoi && !inKeywords) {
              return null;
            }
            const qScore = (inTitle ? 10 : 0) + (inKeywords ? 6 : 0) + (inAuthors ? 5 : 0) + 1;
            return { pub: p, qScore };
          }
        }
        return { pub: p, qScore: 0 };
      })
      .filter((entry): entry is { pub: AcademicPublication; qScore: number } => {
        if (!entry) return false;
        const p = entry.pub;
        if (selectedType !== 'todos' && p.tipo !== selectedType) return false;
        if (selectedArea !== 'Todas as Áreas' && p.areaConhecimentoCnpq !== selectedArea) return false;
        if (onlyOpenAccess && p.statusAcesso !== 'open_access' && p.statusAcesso !== 'green_open_access') return false;
        if (selectedEthicsFilter === 'aprovado' && p.comiteEtica?.statusEtica !== 'aprovado') return false;
        if (selectedEthicsFilter === 'dispensado' && p.comiteEtica?.statusEtica !== 'dispensado') return false;
        if (selectedEthicsFilter === 'com_humanos' && !p.comiteEtica?.envolveSeresHumanos) return false;
        if (selectedYearFilter === 'desde_2026' && p.anoPublicacao < 2026) return false;
        if (selectedYearFilter === 'desde_2025' && p.anoPublicacao < 2025) return false;
        if (selectedYearFilter === 'desde_2022' && p.anoPublicacao < 2022) return false;
        if (selectedYearFilter === 'desde_2020' && p.anoPublicacao < 2020) return false;
        return true;
      });

    scored.sort((a, b) => {
      if (sortBy === 'citacoes') return (b.pub.totalCitacoes || 0) - (a.pub.totalCitacoes || 0);
      if (sortBy === 'ano') return b.pub.anoPublicacao - a.pub.anoPublicacao;
      const scoreA = a.qScore * 10 + (a.pub.totalCitacoes || 0) * 2 + (a.pub.anoPublicacao >= 2024 ? 5 : 0);
      const scoreB = b.qScore * 10 + (b.pub.totalCitacoes || 0) * 2 + (b.pub.anoPublicacao >= 2024 ? 5 : 0);
      return scoreB - scoreA;
    });

    return scored.map((entry) => entry.pub);
  }, [allCatalogPublications, searchQuery, selectedType, selectedArea, onlyOpenAccess, selectedEthicsFilter, selectedYearFilter, sortBy]);

  // Perfis de Pesquisadores (Google Acadêmico)
  const researcherProfiles = useMemo(() => {
    return AcademicService.computeResearcherProfiles(allCatalogPublications);
  }, [allCatalogPublications]);

  // Handlers de importação global (via Perfil do Autor / Sessão / Firestore)
  const handleAddToSessionCatalog = (items: AcademicPublication[]) => {
    setSessionImportedPubs((prev) => {
      const next = [...prev];
      for (const item of items) {
        if (!next.some((existing) => existing.id === item.id)) {
          next.unshift(item);
        }
      }
      return next;
    });
    setNotificationMsg(`${items.length} artigo(s) exibido(s) no catálogo do Wiki Universitário.`);
    setTimeout(() => setNotificationMsg(null), 4000);
  };

  const handleImportSingleGlobalWork = async (work: AcademicPublication) => {
    const authUid = getAuthSafe()?.currentUser?.uid;
    if (currentUser && !currentUser.isGuest && authUid) {
      const res = await AcademicService.importPublicationsBatch([work], {
        submittedByName: currentUser.displayName || currentUser.email,
      });
      if (res.imported.length > 0) {
        setNotificationMsg(`"${work.titulo}" salvo no Cloud Firestore.`);
        setTimeout(() => setNotificationMsg(null), 3500);
        return;
      }
    }
    handleAddToSessionCatalog([work]);
  };

  // Handlers do Formulário de Submissão
  const handleOpenNewSubmission = () => {
    setIsEditing(false);
    setFormId(null);
    setFormTipo('artigo_periodico');
    setFormTitulo('');
    setFormSubtitulo('');
    setFormTituloIngles('');
    setFormAutoresStr(currentUser?.displayName || currentUser?.email ? `${currentUser.displayName || currentUser.email} (Autor)` : '');
    setFormUniversidade('Universidade de São Paulo (USP)');
    setFormPrograma('');
    setFormPeriodico('');
    setFormVolume('');
    setFormFasciculo('');
    setFormPaginas('');
    setFormAno(new Date().getFullYear());
    setFormDoi('');
    setFormArxiv('');
    setFormResumo('');
    setFormResumoIngles('');
    setFormPalavrasChaveStr('');
    setFormAreaCnpq('Ciências Exatas e da Terra');
    setFormFomento('');
    setFormProcessoFomento('');
    setFormAcesso('open_access');
    setFormPdfUrl('');
    setFormRepositorioUrl('');
    setFormCodigoUrl('');
    setFormArtigoWiki('');
    setFormCitacoesIniciais(0);
    setFormComiteEtica(undefined);
    setActiveTab('submissao');
  };

  const handleEditSubmission = (pub: AcademicPublication) => {
    setIsEditing(true);
    setFormId(pub.id);
    setFormTipo(pub.tipo);
    setFormTitulo(pub.titulo);
    setFormSubtitulo(pub.subtitulo || '');
    setFormTituloIngles(pub.tituloIngles || '');
    setFormAutoresStr(pub.autores.map((a) => `${a.nome}${a.filiacao ? ` (${a.filiacao})` : ''}`).join('; '));
    setFormUniversidade(pub.universidadeOuInstituicao || '');
    setFormPrograma(pub.programaPosGraduacao || '');
    setFormPeriodico(pub.periodicoOuEvento || '');
    setFormVolume(pub.volume || '');
    setFormFasciculo(pub.fasciculo || '');
    setFormPaginas(pub.paginas || '');
    setFormAno(pub.anoPublicacao);
    setFormDoi(pub.doi || '');
    setFormArxiv(pub.arxivId || '');
    setFormResumo(pub.resumo);
    setFormResumoIngles(pub.resumoIngles || '');
    setFormPalavrasChaveStr(pub.palavrasChave.join(', '));
    setFormAreaCnpq(pub.areaConhecimentoCnpq || 'Ciências Exatas e da Terra');
    setFormFomento(pub.agenciaFomento || '');
    setFormProcessoFomento(pub.processoFomento || '');
    setFormAcesso(pub.statusAcesso);
    setFormPdfUrl(pub.pdfUrl || '');
    setFormRepositorioUrl(pub.repositorioUrl || '');
    setFormCodigoUrl(pub.codigoOuDadosUrl || '');
    setFormArtigoWiki(pub.artigoWikiVinculadoTitulo || '');
    setFormCitacoesIniciais(pub.totalCitacoes || 0);
    setFormComiteEtica(pub.comiteEtica);
    setActiveTab('submissao');
  };

  const handleSaveSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!formTitulo.trim() || !formResumo.trim()) {
      setErrorMsg('Por favor, informe ao menos o Título e o Resumo (Abstract) da publicação.');
      return;
    }

    // Processa autores
    const parsedAuthors: AcademicAuthor[] = formAutoresStr
      .split(';')
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => {
        const match = item.match(/^(.*?)(?:\s*\((.*?)\))?$/);
        const name = match ? match[1].trim() : item;
        const filiacao = match && match[2] ? match[2].trim() : formUniversidade || undefined;
        return { nome: name, filiacao };
      });

    if (parsedAuthors.length === 0) {
      parsedAuthors.push({
        nome: currentUser?.displayName || currentUser?.email || 'Autor Independente',
        filiacao: formUniversidade || 'Instituição Acadêmica',
      });
    }

    const parsedKeywords = formPalavrasChaveStr
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    try {
      const saved = await AcademicService.savePublication({
        id: formId || undefined,
        tipo: formTipo,
        titulo: formTitulo,
        subtitulo: formSubtitulo || undefined,
        tituloIngles: formTituloIngles || undefined,
        autores: parsedAuthors,
        universidadeOuInstituicao: formUniversidade || undefined,
        programaPosGraduacao: formPrograma || undefined,
        periodicoOuEvento: formPeriodico || undefined,
        volume: formVolume || undefined,
        fasciculo: formFasciculo || undefined,
        paginas: formPaginas || undefined,
        anoPublicacao: Number(formAno) || new Date().getFullYear(),
        doi: formDoi || undefined,
        arxivId: formArxiv || undefined,
        resumo: formResumo,
        resumoIngles: formResumoIngles || undefined,
        palavrasChave: parsedKeywords,
        areaConhecimentoCnpq: formAreaCnpq,
        agenciaFomento: formFomento || undefined,
        processoFomento: formProcessoFomento || undefined,
        statusAcesso: formAcesso,
        pdfUrl: formPdfUrl || undefined,
        repositorioUrl: formRepositorioUrl || undefined,
        codigoOuDadosUrl: formCodigoUrl || undefined,
        artigoWikiVinculadoTitulo: formArtigoWiki || undefined,
        totalCitacoes: formCitacoesIniciais,
        statusRevisao: formTipo === 'preprint' ? 'preprint_open' : 'peer_reviewed',
        comiteEtica: formComiteEtica,
        submittedByUid: currentUser?.uid,
        submittedByName: currentUser?.displayName || currentUser?.email,
      });

      setSelectedPub(saved);
      setActiveTab('repositorio');
      setNotificationMsg(
        isEditing
          ? 'Publicação acadêmica atualizada com sucesso no Cloud Firestore!'
          : 'Nova produção científica submetida e indexada no Cloud Firestore!'
      );
      setTimeout(() => setNotificationMsg(null), 4000);
    } catch (err: any) {
      console.error('Erro ao salvar produção acadêmica:', err);
      setErrorMsg(err?.message || 'Erro ao gravar publicação no Firebase.');
    }
  };

  const handleDeletePublication = async (id: string) => {
    setErrorMsg(null);
    const isSessionOnly = sessionImportedPubs.some((p) => p.id === id) && !publications.some((p) => p.id === id);
    if (isSessionOnly) {
      setSessionImportedPubs((prev) => prev.filter((p) => p.id !== id));
      if (selectedPub?.id === id) setSelectedPub(null);
      setNotificationMsg('Artigo removido da sessão atual.');
      setTimeout(() => setNotificationMsg(null), 3500);
      return;
    }
    try {
      await AcademicService.deletePublication(id);
      if (selectedPub?.id === id) setSelectedPub(null);
      setNotificationMsg('Publicação excluída com sucesso do Cloud Firestore.');
      setTimeout(() => setNotificationMsg(null), 3500);
    } catch (err: any) {
      console.error('Erro ao excluir:', err);
      setErrorMsg(err?.message || 'Sem permissão ou falha ao excluir publicação do Firebase.');
    }
  };

  // Cópia de Formatos de Citação (WZ5.07.MH.00 — Todos os Formatos)
  const handleCopyCitation = (format: ReferenceFormatKey) => {
    if (!citationModalPub) return;
    const allFormats = generateAllReferenceFormats(citationModalPub);
    const text = allFormats[format] || '';
    navigator.clipboard.writeText(text);
    setCopiedFormat(format);
    setTimeout(() => setCopiedFormat(null), 2500);
  };

  const handleDownloadCitationAsset = (pub: AcademicPublication, kind: 'bibtex' | 'ris') => {
    const allFormats = generateAllReferenceFormats(pub);
    const content = kind === 'bibtex' ? allFormats.bibtex : allFormats.ris;
    const ext = kind === 'bibtex' ? 'bib' : 'ris';
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pub.id || 'referencia'}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadBibtex = (pub: AcademicPublication) => handleDownloadCitationAsset(pub, 'bibtex');

  // Adicionar Citação Recebida
  const handleSaveNewCitation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!citeActionPub || !newCiteTitle.trim()) return;

    await AcademicService.addCitation(citeActionPub.id, {
      titulo: newCiteTitle.trim(),
      ano: newCiteYear,
      veiculo: newCiteVenue.trim() || 'Periódico Científico',
      autores: newCiteAuthors.trim() || undefined,
    });

    setCiteActionPub(null);
    setNewCiteTitle('');
    setNewCiteVenue('');
    setNewCiteAuthors('');
    setNotificationMsg('Citação registrada com sucesso! Métrica atualizada no Google Acadêmico.');
    setTimeout(() => setNotificationMsg(null), 3500);
  };

  // Enviar Parecer de Revisão por Pares Aberta
  const handleSavePeerReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPub || !newReviewText.trim()) return;

    try {
      const review = await AcademicService.addPeerReview({
        publicationId: selectedPub.id,
        reviewerUid: currentUser?.uid || 'anon',
        reviewerName: currentUser?.displayName || currentUser?.email || 'Pesquisador(a) Convidado(a)',
        reviewerFiliacao: 'Comunidade Acadêmica WikiWorldWeb',
        tituloParecer: newReviewTitle.trim() || 'Avaliação por Pares Aberta',
        parecerTexto: newReviewText.trim(),
        parecerDecisao: newReviewDecision,
        notaRigorMetodologico: reviewRating,
        notaOriginalidade: reviewRating,
        notaClareza: reviewRating,
        notaRelevancia: reviewRating,
      });

      setPeerReviews((prev) => [review, ...prev]);
      setShowReviewForm(false);
      setNewReviewTitle('');
      setNewReviewText('');
      setNotificationMsg('Parecer acadêmico publicado e arquivado no Cloud Firestore!');
      setTimeout(() => setNotificationMsg(null), 3500);
    } catch (err) {
      console.error('Erro ao enviar parecer:', err);
    }
  };

  return (
    <div id="wiki-academic-repository" className="max-w-7xl mx-auto px-4 sm:px-6 py-8 text-slate-800 dark:text-slate-100 font-sans">
      {/* Topo / Banner Institucional Acadêmico */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-700 to-indigo-800 text-white shadow-md">
              <GraduationCap className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                  Wiki Universitário
                </h1>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-mono">
                  Google Acadêmico & Repositórios
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Repositório Institucional Aberto de Produção Científica: Artigos, Teses, Dissertações, Preprints, Anais e Métricas de Citação.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onNavigateBack && (
            <button
              onClick={onNavigateBack}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
            >
              Voltar ao Hub
            </button>
          )}

          <button
            type="button"
            onClick={() => setImporterModalState({ open: true, initialTab: 'repos' })}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition-colors"
            title="Buscar e importar artigos reais de 344 fontes científicas (SciELO, Google Acadêmico, OpenAlex, BDTD, PubMed, arXiv, Dataverse e universidades)"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Importar 344 Fontes</span>
          </button>

          <button
            type="button"
            onClick={() => setImporterModalState({ open: true, initialTab: 'scholar' })}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
            title="Importar via URL do Google Acadêmico, BibTeX (.bib), RIS, CSV ou DOI"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Google Acadêmico</span>
          </button>

          <button
            type="button"
            onClick={() => setAlertsModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors"
            title="Configurar alertas de pesquisa científica"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Alertas</span>
          </button>

          <button
            onClick={handleSyncFirebase}
            disabled={isSyncing}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-xs disabled:opacity-50"
            title="Importar e sincronizar publicações diretamente do Cloud Firestore"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-blue-600' : ''}`} />
            <span>{isSyncing ? 'Sincronizando...' : 'Sincronizar Firebase'}</span>
          </button>

          {onNavigateToAntiplagio && (
            <button
              onClick={onNavigateToAntiplagio}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-purple-300 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/40 text-purple-800 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors shadow-xs"
              title="Abrir Ferramenta Antiplágio & Análise de TCC (Normas ABNT)"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              <span>Antiplágio & TCC</span>
            </button>
          )}

          {onNavigateToWz507Importer && (
            <button
              onClick={onNavigateToWz507Importer}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              title="Adaptar artigos científicos e wikis externas para Wiki Markdown (WZ5.07)"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
              <span>Adaptar para Wiki</span>
            </button>
          )}

          <button
            onClick={handleOpenNewSubmission}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Submeter Produção</span>
          </button>
        </div>
      </div>

      {/* Painel de Status de Sincronia Estrita com o Firebase */}
      <div className="mt-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 font-mono font-medium text-[11px]">
            <Database className="w-3.5 h-3.5 text-blue-600" />
            <span>Cloud Firestore + SciELO & Google Acadêmico</span>
          </div>
          <span className="text-slate-600 dark:text-slate-400">
            Repositório integrado com leitor científico, busca booleana (<code>author:</code>, <code>intitle:</code>, <code>&quot;...&quot;</code>) e sincronização Firestore.
          </span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
          {lastSyncTime && (
            <span>Última sincronização: <strong>{lastSyncTime}</strong></span>
          )}
          <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
            {allCatalogPublications.length} produções no catálogo
          </span>
        </div>
      </div>

      {/* Alerta de Feedback */}
      {notificationMsg && (
        <div className="mt-4 p-3.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-300 dark:border-blue-800 text-blue-800 dark:text-blue-200 text-xs font-medium flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
          <span>{notificationMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="mt-4 p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs font-medium flex items-center justify-between gap-2 animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button type="button" onClick={() => setErrorMsg(null)} className="text-rose-600 hover:text-rose-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Abas Principais */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 mt-6 gap-2 sm:gap-6 overflow-x-auto text-xs font-medium">
        <button
          onClick={() => { setActiveTab('repositorio'); setSelectedPub(null); }}
          className={`pb-3 pt-1 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === 'repositorio'
              ? 'border-blue-600 text-blue-700 dark:text-blue-400 font-bold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>Repositório de Artigos & Teses ({filteredPublications.length})</span>
        </button>

        <button
          onClick={() => { setActiveTab('pesquisadores'); setSelectedPub(null); }}
          className={`pb-3 pt-1 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === 'pesquisadores'
              ? 'border-blue-600 text-blue-700 dark:text-blue-400 font-bold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Perfis de Pesquisadores & Índice-h ({researcherProfiles.length})</span>
        </button>

        <button
          onClick={() => { setActiveTab('metricas'); setSelectedPub(null); }}
          className={`pb-3 pt-1 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === 'metricas'
              ? 'border-blue-600 text-blue-700 dark:text-blue-400 font-bold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Métricas & Periódicos (SciELO / Global)</span>
        </button>

        <button
          onClick={handleOpenNewSubmission}
          className={`pb-3 pt-1 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === 'submissao'
              ? 'border-blue-600 text-blue-700 dark:text-blue-400 font-bold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Submeter Trabalho Científico</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* ABA: REPOSITÓRIO DE ARTIGOS & TESES */}
      {/* ========================================================================= */}
      {activeTab === 'repositorio' && (
        <div className="mt-6">
          {/* Caixa de Busca Estilo Google Acadêmico */}
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder='Pesquisar ("frase exata", author:nome, intitle:termo, -excluir, OR, DOI)...'
                className="w-full pl-11 pr-24 py-3 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  Limpar
                </button>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>
                Operadores Google Acadêmico ativos: <code>&quot;frase&quot;</code>, <code>-excluir</code>, <code>OR</code>, <code>author:</code>, <code>intitle:</code>
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setImporterModalState({ open: true, initialTab: 'advanced' })}
                  className="text-blue-700 dark:text-blue-400 font-semibold hover:underline"
                >
                  Busca Avançada & SciELO Integrado
                </button>
                <a
                  href={buildScieloExternalSearchUrl(searchQuery || 'ciência')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <span>Consultar no SciELO.org</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={buildGoogleScholarExternalSearchUrl(searchQuery || 'pesquisa')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 dark:text-blue-400 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <span>Consultar no Google Acadêmico</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Filtros Avançados */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 mt-4 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Tipo de Produção
                </label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                >
                  <option value="todos">Todos os Tipos de Obra</option>
                  <option value="artigo_periodico">Artigos em Periódicos</option>
                  <option value="livro_academico">Livros Acadêmicos / Científicos</option>
                  <option value="preprint">Preprints / Pré-publicações</option>
                  <option value="tese_doutorado">Teses de Doutorado</option>
                  <option value="dissertacao_mestrado">Dissertações de Mestrado</option>
                  <option value="conferencia">Anais de Congresso</option>
                  <option value="tcc_monografia">TCCs e Monografias</option>
                  <option value="dataset_pesquisa">Datasets Científicos</option>
                  <option value="relatorio_tecnico">Relatórios Técnicos</option>
                  <option value="patente">Patentes</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Grande Área CNPq
                </label>
                <select
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                >
                  {CNPQ_AREAS.map((area) => (
                    <option key={area} value={area}>{area}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Comitê de Ética (CEP/CONEP)
                </label>
                <select
                  value={selectedEthicsFilter}
                  onChange={(e) => setSelectedEthicsFilter(e.target.value)}
                  className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                >
                  <option value="todos">Todos os Status Éticos</option>
                  <option value="aprovado">Aprovado pelo CEP/CONEP</option>
                  <option value="dispensado">Dispensado / Isento (Res. 510/16)</option>
                  <option value="com_humanos">Pesquisas com Seres Humanos</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Intervalo Temporal
                </label>
                <select
                  value={selectedYearFilter}
                  onChange={(e) => setSelectedYearFilter(e.target.value)}
                  className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                >
                  <option value="todos">Qualquer Ano</option>
                  <option value="desde_2026">Desde 2026</option>
                  <option value="desde_2025">Desde 2025</option>
                  <option value="desde_2022">Desde 2022</option>
                  <option value="desde_2020">Desde 2020</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Ordenar por
                </label>
                <select
                  value={sortBy}
                  onChange={(e: any) => setSortBy(e.target.value)}
                  className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                >
                  <option value="relevancia">Relevância Acadêmica</option>
                  <option value="citacoes">Mais Citados (Citations)</option>
                  <option value="ano">Data (Mais Recentes)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/60 text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={onlyOpenAccess}
                  onChange={(e) => setOnlyOpenAccess(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-emerald-600" />
                  Apenas Trabalhos em Acesso Aberto (Open Access / Green OA)
                </span>
              </label>
            </div>
          </div>

          {/* Listagem de Resultados ou Leitor Científico Completo */}
          {selectedPub ? (
            <AcademicArticleReader
              publication={selectedPub}
              allPublications={allCatalogPublications}
              currentUser={currentUser}
              peerReviews={peerReviews}
              showReviewForm={showReviewForm}
              setShowReviewForm={setShowReviewForm}
              newReviewTitle={newReviewTitle}
              setNewReviewTitle={setNewReviewTitle}
              newReviewText={newReviewText}
              setNewReviewText={setNewReviewText}
              newReviewDecision={newReviewDecision}
              setNewReviewDecision={setNewReviewDecision}
              reviewRating={reviewRating}
              setReviewRating={setReviewRating}
              onSavePeerReview={handleSavePeerReview}
              onBack={() => setSelectedPub(null)}
              onOpenPublication={(pub) => setSelectedPub(pub)}
              onOpenCitationsModal={(pub) => setCitationModalPub(pub)}
              onOpenRegisterCitationModal={(pub) => setCiteActionPub(pub)}
              onEditPublication={handleEditSubmission}
              onDeletePublication={handleDeletePublication}
              onSelectAuthor={(authorName) => setAuthorModalName(authorName)}
              onFilterByKeyword={(kw) => {
                setSearchQuery(kw);
                setSelectedPub(null);
              }}
              onNavigateToArticle={onNavigateToArticle}
            />
          ) : (
            /* LISTAGEM GERAL DE PUBLICAÇÕES (Estilo Google Acadêmico / SciELO) */
            <div className="mt-6 space-y-4">
              {loading ? (
                <div className="text-center py-16 text-slate-500">
                  <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-3" />
                  <p className="text-xs">Consultando repositório acadêmico no Cloud Firestore...</p>
                </div>
              ) : allCatalogPublications.length === 0 ? (
                <div className="text-center py-16 rounded-xl border border-dashed border-blue-300 dark:border-blue-800/60 bg-blue-50/20 dark:bg-blue-950/10 p-8">
                  <GraduationCap className="w-12 h-12 text-blue-600/70 mx-auto mb-3" />
                  <h3 className="text-base font-serif font-bold text-slate-900 dark:text-slate-100">
                    Nenhuma produção científica no repositório ainda
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 max-w-lg mx-auto leading-relaxed">
                    Importe artigos reais diretamente do <strong>SciELO</strong> e <strong>Google Acadêmico</strong> ou submeta uma produção científica para o Cloud Firestore.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setImporterModalState({ open: true, initialTab: 'repos' })}
                      className="px-4 py-2.5 text-xs font-semibold rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 shadow-xs flex items-center gap-2"
                    >
                      <Globe className="w-4 h-4" />
                      <span>Importar do SciELO & Bases Científicas</span>
                    </button>
                    <button
                      onClick={handleOpenNewSubmission}
                      className="px-4 py-2.5 text-xs font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 shadow-xs flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Submeter Trabalho Acadêmico</span>
                    </button>
                    <button
                      onClick={handleSyncFirebase}
                      disabled={isSyncing}
                      className="px-4 py-2.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-2"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                      <span>Sincronizar com Firebase</span>
                    </button>
                  </div>
                </div>
              ) : filteredPublications.length === 0 ? (
                <div className="text-center py-12 rounded-xl border border-dashed border-slate-300 dark:border-slate-800 p-8">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Nenhuma publicação encontrada para os filtros selecionados.
                  </p>
                  <button
                    onClick={() => { setSearchQuery(''); setSelectedType('todos'); setSelectedArea('Todas as Áreas'); setSelectedYearFilter('todos'); setOnlyOpenAccess(false); }}
                    className="mt-3 text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                  >
                    Redefinir todos os filtros
                  </button>
                </div>
              ) : (
                filteredPublications.map((pub) => {
                  const typeInfo = PUBLICATION_TYPE_LABELS[pub.tipo];
                  const pdfHref = sanitizeExternalAcademicUrl(pub.pdfUrl);
                  return (
                    <div
                      key={pub.id}
                      className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 transition-shadow shadow-xs hover:shadow-sm"
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-2">
                        <div className="flex-1">
                          {/* Metadados em linha limpa */}
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mb-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {typeInfo.label}
                            </span>
                            <span>·</span>
                            <span className="font-mono tabular-nums">{pub.anoPublicacao}</span>
                            {pub.fonteRepositorio && (
                              <>
                                <span>·</span>
                                <span className="font-mono text-blue-700 dark:text-blue-400 font-medium">
                                  {pub.fonteRepositorio}
                                </span>
                              </>
                            )}
                            {pub.statusAcesso === 'open_access' && (
                              <>
                                <span>·</span>
                                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                                  <Globe className="w-3 h-3" /> Acesso Aberto
                                </span>
                              </>
                            )}
                            <ResearchEthicsBadge info={pub.comiteEtica} variant="badge" />
                          </div>

                          {/* Título Principal (Estilo Google Acadêmico) */}
                          <h3
                            onClick={() => setSelectedPub(pub)}
                            className="text-base sm:text-lg font-serif font-bold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer leading-snug"
                          >
                            {pub.titulo}
                            {pub.subtitulo && <span className="text-slate-600 dark:text-slate-300 font-normal">: {pub.subtitulo}</span>}
                          </h3>

                          {/* Autores clicáveis & Veículo */}
                          <div className="text-xs text-emerald-800 dark:text-emerald-400 mt-1 font-medium leading-relaxed flex flex-wrap items-center gap-x-1">
                            {pub.autores.map((a, idx) => (
                              <React.Fragment key={idx}>
                                <button
                                  type="button"
                                  onClick={() => setAuthorModalName(a.nome)}
                                  className="hover:underline text-left font-medium"
                                  title={`Abrir perfil bibliométrico de ${a.nome}`}
                                >
                                  {a.nome}
                                </button>
                                {idx < pub.autores.length - 1 && <span>,</span>}
                              </React.Fragment>
                            ))}
                            <span className="text-slate-500 dark:text-slate-400 mx-1">—</span>
                            <span className="text-slate-600 dark:text-slate-400 italic">
                              {pub.periodicoOuEvento || pub.universidadeOuInstituicao || 'Repositório Acadêmico'}
                            </span>
                            <span className="text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                              ({pub.anoPublicacao})
                            </span>
                          </div>

                          {/* Resumo truncado */}
                          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed font-serif">
                            {pub.resumo}
                          </p>

                          {/* Rodapé de Ações Acadêmicas */}
                          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                            <button
                              onClick={() => setSelectedPub(pub)}
                              className="font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-600 flex items-center gap-1 tabular-nums"
                            >
                              <Award className="w-3.5 h-3.5 text-amber-500" />
                              <span>Citado por {pub.totalCitacoes}</span>
                            </button>

                            <button
                              onClick={() => setCitationModalPub(pub)}
                              className="text-blue-600 dark:text-blue-400 hover:underline font-semibold flex items-center gap-1"
                            >
                              <QuoteIcon className="w-3.5 h-3.5" />
                              <span>Citar</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setQuickViewPub(pub)}
                              className="text-slate-700 dark:text-slate-300 hover:text-blue-600 font-semibold flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Visão Rápida</span>
                            </button>

                            {pdfHref && (
                              <a
                                href={pdfHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-1"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>[PDF]</span>
                              </a>
                            )}

                            {pub.doi && (
                              <a
                                href={`https://doi.org/${encodeURIComponent(pub.doi)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-slate-500 dark:text-slate-400 hover:text-blue-600 font-mono text-[11px]"
                              >
                                doi:{pub.doi}
                              </a>
                            )}

                            <button
                              onClick={() => setSelectedPub(pub)}
                              className="ml-auto text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline flex items-center gap-1"
                            >
                              <span>Ler Artigo Completo</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA: PERFIS DE PESQUISADORES & ÍNDICE H (Estilo Google Acadêmico) */}
      {/* ========================================================================= */}
      {activeTab === 'pesquisadores' && (
        <div className="mt-6">
          <div className="p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50 mb-6">
            <h2 className="text-base font-serif font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              Perfis de Pesquisadores & Índices Bibliométricos
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Cálculo automático de <strong>Total de Citações</strong>, <strong>Índice h (h-index)</strong> e <strong>Índice i10 (i10-index)</strong> para cada autor cadastrado nas publicações do Wiki Universitário.
            </p>
          </div>

          {researcherProfiles.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-slate-300 dark:border-slate-800 rounded-xl p-6">
              <p className="text-xs text-slate-500">Nenhum perfil de pesquisador identificado ainda.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {researcherProfiles.map((prof, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-serif font-bold text-slate-900 dark:text-slate-100">
                          {prof.nome}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                          <Building className="w-3.5 h-3.5 text-slate-400" />
                          {prof.filiacao}
                        </p>
                        {prof.orcid && (
                          <p className="text-[11px] font-mono text-emerald-600 mt-0.5">
                            ORCID: {prof.orcid}
                          </p>
                        )}
                      </div>
                      <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center text-sm shrink-0 border border-blue-200 dark:border-blue-800">
                        {prof.nome.charAt(0)}
                      </div>
                    </div>

                    {/* Tabela de Índices Estilo Google Acadêmico */}
                    <div className="mt-4 grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-center">
                      <div>
                        <div className="text-[10px] uppercase font-semibold text-slate-500">Citações</div>
                        <div className="text-base font-bold text-blue-600 dark:text-blue-400">{prof.totalCitacoes}</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase font-semibold text-slate-500">Índice h</div>
                        <div className="text-base font-bold text-amber-600 dark:text-amber-400">{prof.indiceH}</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase font-semibold text-slate-500">Índice i10</div>
                        <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">{prof.indiceI10}</div>
                      </div>
                    </div>

                    {/* Áreas de Interesse */}
                    {prof.areasInteresse.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {prof.areasInteresse.map((ar, i) => (
                          <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                            {ar}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs gap-2 flex-wrap">
                    <span className="text-slate-500 tabular-nums">{prof.totalPublicacoes} publicações no catálogo</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setAuthorModalName(prof.nome)}
                        className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
                      >
                        Perfil Completo &amp; OpenAlex
                      </button>
                      <button
                        onClick={() => {
                          setSearchQuery(prof.nome);
                          setActiveTab('repositorio');
                        }}
                        className="text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center gap-1"
                      >
                        <span>Filtrar Obras</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA: MÉTRICAS & RANKING DE PERIÓDICOS (SciELO BRASIL / GLOBAL)            */}
      {/* ========================================================================= */}
      {activeTab === 'metricas' && (
        <div className="mt-6 space-y-6">
          {/* Resumo Bibliométrico do Acervo Local */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Produções no Catálogo
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1 tabular-nums">
                {allCatalogPublications.length}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Citações Somadas
              </div>
              <div className="text-2xl font-bold text-blue-700 dark:text-blue-400 mt-1 tabular-nums">
                {allCatalogPublications
                  .reduce((sum, p) => sum + (p.totalCitacoes || 0), 0)
                  .toLocaleString('pt-BR')}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Acesso Aberto
              </div>
              <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                {
                  allCatalogPublications.filter(
                    (p) => p.statusAcesso === 'open_access' || p.statusAcesso === 'green_open_access'
                  ).length
                }
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Pesquisadores Indexados
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1 tabular-nums">
                {researcherProfiles.length}
              </div>
            </div>
          </div>

          {/* Ranking de Periódicos Científicos (OpenAlex / SciELO) */}
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-serif font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  Ranking de Periódicos Científicos (Índice h &amp; Impacto)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Consulte revistas científicas do Brasil / SciELO ou internacionais por Índice h, média de citações em 2 anos e volume indexado.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setVenueCountry('BR');
                      handleLoadVenues('BR', venueQuery);
                    }}
                    className={`px-3 py-1.5 font-semibold transition-colors ${
                      venueCountry === 'BR'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    Brasil / SciELO
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVenueCountry('all');
                      handleLoadVenues('all', venueQuery);
                    }}
                    className={`px-3 py-1.5 font-semibold border-l border-slate-300 dark:border-slate-700 transition-colors ${
                      venueCountry === 'all'
                        ? 'bg-blue-700 text-white'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    Global
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={venueQuery}
                    onChange={(e) => setVenueQuery(e.target.value)}
                    placeholder="Filtrar revista ou tema..."
                    className="px-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => handleLoadVenues(venueCountry, venueQuery)}
                    disabled={loadingVenues}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-50"
                  >
                    {loadingVenues ? 'Buscando...' : 'Atualizar'}
                  </button>
                </div>
              </div>
            </div>

            {venuesError && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs">
                {venuesError}
              </div>
            )}

            {loadingVenues ? (
              <div className="py-10 text-center text-xs text-slate-500">
                <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
                <span>Consultando métricas de periódicos...</span>
              </div>
            ) : venues.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                Nenhum periódico encontrado para este filtro.
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 uppercase text-[11px]">
                    <tr>
                      <th className="py-2.5 px-3 font-semibold">#</th>
                      <th className="py-2.5 px-3 font-semibold">Periódico Científico</th>
                      <th className="py-2.5 px-3 font-semibold">Editora / País</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Índice h</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Fator 2 anos</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Artigos</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Citações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {venues.map((v, idx) => {
                      const homeHref = sanitizeExternalAcademicUrl(v.homepageUrl);
                      return (
                        <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="py-2.5 px-3 font-mono text-slate-500 tabular-nums">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-serif font-semibold text-slate-900 dark:text-slate-100">
                              {homeHref ? (
                                <a
                                  href={homeHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                                >
                                  <span>{v.displayName}</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              ) : (
                                v.displayName
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500">
                              {v.issn ? `ISSN ${v.issn}` : 'ISSN n/d'}
                              {v.isOa ? ' · Acesso Aberto' : ''}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                            {v.publisher}
                            {v.countryCode ? ` (${v.countryCode})` : ''}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                            {v.hIndex}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                            {v.impactFactor2yr.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                            {v.worksCount.toLocaleString('pt-BR')}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums">
                            {v.citedByCount.toLocaleString('pt-BR')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA: FORMULÁRIO DE SUBMISSÃO CIENTÍFICA (Google Scholar / Dublin Core) */}
      {/* ========================================================================= */}
      {activeTab === 'submissao' && (
        <div className="mt-6 p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs max-w-4xl mx-auto">
          <div className="mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-xl font-serif font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600" />
              {isEditing ? 'Editar Produção Científica' : 'Submeter Produção Científica ao Repositório'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Todos os campos seguem os padrões de indexação do <strong>Google Acadêmico</strong>, <strong>Dublin Core</strong> e <strong>OAI-PMH</strong>. Gravação direta no Cloud Firestore.
            </p>
          </div>

          <form onSubmit={handleSaveSubmission} className="space-y-4 text-xs">
            {/* Tipo de Obra */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Tipo de Publicação Acadêmica *
                </label>
                <select
                  value={formTipo}
                  onChange={(e: any) => setFormTipo(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-medium"
                >
                  <option value="artigo_periodico">Artigo em Periódico Científico (Journal Paper)</option>
                  <option value="livro_academico">Livro Acadêmico / Livro Científico / Obra Autoral</option>
                  <option value="preprint">Preprint / Pré-publicação Aberta (arXiv / SciELO)</option>
                  <option value="conferencia">Artigo em Anais de Congresso / Conferência</option>
                  <option value="tese_doutorado">Tese de Doutorado (Ph.D. Dissertation)</option>
                  <option value="dissertacao_mestrado">Dissertação de Mestrado (Master's Thesis)</option>
                  <option value="tcc_monografia">Trabalho de Conclusão de Curso (TCC) / Monografia</option>
                  <option value="capitulo_livro">Capítulo de Livro Acadêmico</option>
                  <option value="relatorio_tecnico">Relatório Técnico / Whitepaper</option>
                  <option value="dataset_pesquisa">Dataset / Conjunto de Dados Científico</option>
                  <option value="patente">Patente Tecnológica</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Regime de Acesso & Licenciamento
                </label>
                <select
                  value={formAcesso}
                  onChange={(e: any) => setFormAcesso(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                >
                  <option value="open_access">Acesso Aberto (Open Access - Gold/Diamond)</option>
                  <option value="green_open_access">Acesso Aberto Institucional (Green OA / Autoarquivamento)</option>
                  <option value="restricted">Acesso Restrito / Assinatura</option>
                  <option value="embargoed">Sob Embargo Temporário</option>
                </select>
              </div>
            </div>

            {/* Título e Subtítulo */}
            <div>
              <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                Título do Trabalho Científico *
              </label>
              <input
                type="text"
                required
                value={formTitulo}
                onChange={(e) => setFormTitulo(e.target.value)}
                placeholder="Ex: Arquiteturas Descentralizadas para Repositórios de Conhecimento Científico Aberto"
                className="w-full p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm font-serif"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Subtítulo (Opcional)
                </label>
                <input
                  type="text"
                  value={formSubtitulo}
                  onChange={(e) => setFormSubtitulo(e.target.value)}
                  placeholder="Ex: Uma investigação empírica de escalabilidade e resiliência"
                  className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Título em Inglês (Para indexação internacional)
                </label>
                <input
                  type="text"
                  value={formTituloIngles}
                  onChange={(e) => setFormTituloIngles(e.target.value)}
                  placeholder="Ex: Decentralized Architectures for Open Scientific Knowledge Repositories"
                  className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                />
              </div>
            </div>

            {/* Autores */}
            <div>
              <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                Autores e Coautores (Separados por ponto-e-vírgula ";", filiação entre parênteses) *
              </label>
              <input
                type="text"
                required
                value={formAutoresStr}
                onChange={(e) => setFormAutoresStr(e.target.value)}
                placeholder="Ex: Pedro Henrique Cardona Peres (USP); Maria Silva (Unicamp); John Doe (MIT)"
                className="w-full p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono text-xs"
              />
            </div>

            {/* Instituição, Periódico e Ano */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Universidade / Instituição de Vínculo
                </label>
                <input
                  type="text"
                  value={formUniversidade}
                  onChange={(e) => setFormUniversidade(e.target.value)}
                  placeholder="Ex: Universidade de São Paulo (USP)"
                  className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Periódico, Revista ou Conferência
                </label>
                <input
                  type="text"
                  value={formPeriodico}
                  onChange={(e) => setFormPeriodico(e.target.value)}
                  placeholder="Ex: Nature, Anais do SBBD, IEEE TKDE"
                  className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Ano de Publicação *
                </label>
                <input
                  type="number"
                  required
                  value={formAno}
                  onChange={(e) => setFormAno(Number(e.target.value))}
                  className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                />
              </div>
            </div>

            {/* Volume, Fascículo, Páginas */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Volume</label>
                <input
                  type="text"
                  value={formVolume}
                  onChange={(e) => setFormVolume(e.target.value)}
                  placeholder="Ex: 14"
                  className="w-full p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Fascículo / Número</label>
                <input
                  type="text"
                  value={formFasciculo}
                  onChange={(e) => setFormFasciculo(e.target.value)}
                  placeholder="Ex: 2"
                  className="w-full p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Páginas</label>
                <input
                  type="text"
                  value={formPaginas}
                  onChange={(e) => setFormPaginas(e.target.value)}
                  placeholder="Ex: 110-135"
                  className="w-full p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                />
              </div>
            </div>

            {/* DOI e arXiv ID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  DOI (Identificador de Objeto Digital)
                </label>
                <input
                  type="text"
                  value={formDoi}
                  onChange={(e) => setFormDoi(e.target.value)}
                  placeholder="Ex: 10.1145/3411764.3445523"
                  className="w-full p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  arXiv ID (Se preprint)
                </label>
                <input
                  type="text"
                  value={formArxiv}
                  onChange={(e) => setFormArxiv(e.target.value)}
                  placeholder="Ex: 2403.12345"
                  className="w-full p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono text-xs"
                />
              </div>
            </div>

            {/* Resumo (Abstract) */}
            <div>
              <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                Resumo / Abstract estruturado em Português *
              </label>
              <textarea
                rows={5}
                required
                value={formResumo}
                onChange={(e) => setFormResumo(e.target.value)}
                placeholder="Insira o resumo científico do trabalho: contextualização, objetivos, metodologia proposta, principais resultados obtidos e conclusões..."
                className="w-full p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-serif leading-relaxed"
              />
            </div>

            {/* Abstract em Inglês */}
            <div>
              <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                Abstract (em Inglês - Recomendado)
              </label>
              <textarea
                rows={4}
                value={formResumoIngles}
                onChange={(e) => setFormResumoIngles(e.target.value)}
                placeholder="Abstract in English for international academic citation..."
                className="w-full p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-serif leading-relaxed text-xs"
              />
            </div>

            {/* Palavras-chave e Área CNPq */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Palavras-chave (Separadas por vírgula)
                </label>
                <input
                  type="text"
                  value={formPalavrasChaveStr}
                  onChange={(e) => setFormPalavrasChaveStr(e.target.value)}
                  placeholder="Ex: Sistemas Distribuídos, Indexação Acadêmica, Wikis, Open Access"
                  className="w-full p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Grande Área do Conhecimento (CNPq)
                </label>
                <select
                  value={formAreaCnpq}
                  onChange={(e) => setFormAreaCnpq(e.target.value)}
                  className="w-full p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                >
                  {CNPQ_AREAS.filter((a) => a !== 'Todas as Áreas').map((ar) => (
                    <option key={ar} value={ar}>{ar}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Links de Acesso Aberto e PDF */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  URL Direta do PDF do Manuscrito / Preprint
                </label>
                <input
                  type="url"
                  value={formPdfUrl}
                  onChange={(e) => setFormPdfUrl(e.target.value)}
                  placeholder="https://exemplo.org/manuscrito.pdf"
                  className="w-full p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  URL do Repositório Institucional Oficial (DSpace / Zenodo)
                </label>
                <input
                  type="url"
                  value={formRepositorioUrl}
                  onChange={(e) => setFormRepositorioUrl(e.target.value)}
                  placeholder="https://repositorio.usp.br/item/12345"
                  className="w-full p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono text-xs"
                />
              </div>
            </div>

            {/* Vínculo com verbete da enciclopédia & Citações Iniciais */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Vincular a Verbete da Enciclopédia WikiWorldWeb
                </label>
                <input
                  type="text"
                  value={formArtigoWiki}
                  onChange={(e) => setFormArtigoWiki(e.target.value)}
                  placeholder="Ex: Computação Quântica, Inteligência Artificial"
                  className="w-full p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Citações Iniciais Registradas (Google Acadêmico)
                </label>
                <input
                  type="number"
                  min={0}
                  value={formCitacoesIniciais}
                  onChange={(e) => setFormCitacoesIniciais(Number(e.target.value))}
                  className="w-full p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                />
              </div>
            </div>

            {/* Comitê de Ética em Pesquisa com Seres Humanos (CEP / CONEP) */}
            <div className="pt-2">
              <ResearchEthicsFormSection
                value={formComiteEtica}
                onChange={setFormComiteEtica}
                contextTitle={formTipo === 'livro_academico' ? 'Livro Acadêmico' : 'Trabalho Acadêmico'}
              />
            </div>

            {/* Botões de Ação do Formulário */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('repositorio')}
                className="px-4 py-2.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white shadow-xs"
              >
                {isEditing ? 'Salvar Modificações no Firebase' : 'Gravar Produção no Cloud Firestore'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL DE CITAÇÃO CIENTÍFICA — TODOS OS FORMATOS (WZ5.07.MH.00)            */}
      {/* ========================================================================= */}
      {citationModalPub && (() => {
        const allFormats = generateAllReferenceFormats(citationModalPub);
        const formatKeys: ReferenceFormatKey[] = [
          'abnt',
          'apa',
          'vancouver',
          'ieee',
          'mla',
          'chicago',
          'harvard',
          'bibtex',
          'ris',
          'wikiMarkup',
        ];
        return (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col p-6 shadow-2xl animate-in zoom-in-95">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                    <QuoteIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-serif font-bold text-slate-900 dark:text-slate-100">
                      Citar Trabalho Científico (Todos os Formatos)
                    </h3>
                    <p className="text-xs text-slate-500">
                      ABNT, APA, Vancouver, IEEE, MLA, Chicago, Harvard, BibTeX, RIS e Wiki Markup.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDownloadBibtex(citationModalPub)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>.bib</span>
                  </button>
                  <button
                    onClick={() => handleDownloadCitationAsset(citationModalPub, 'ris')}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-semibold text-blue-700 dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>.ris</span>
                  </button>
                  <button
                    onClick={() => setCitationModalPub(null)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3 text-xs overflow-y-auto pr-1">
                {formatKeys.map((fmtKey) => {
                  const meta = REFERENCE_FORMAT_LABELS[fmtKey];
                  const val = allFormats[fmtKey];
                  const isMono = fmtKey === 'bibtex' || fmtKey === 'ris' || fmtKey === 'wikiMarkup';
                  return (
                    <div
                      key={fmtKey}
                      className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60"
                    >
                      <div className="flex items-center justify-between mb-1.5 gap-2">
                        <span className="font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wide">
                          {meta.label}{' '}
                          <span className="font-normal lowercase text-[10px] text-slate-500">({meta.hint})</span>
                        </span>
                        <button
                          onClick={() => handleCopyCitation(fmtKey)}
                          className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 shrink-0"
                        >
                          {copiedFormat === fmtKey ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedFormat === fmtKey ? 'Copiado!' : `Copiar ${meta.label}`}</span>
                        </button>
                      </div>
                      {isMono ? (
                        <pre className="font-mono text-[11px] text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 p-2.5 rounded border border-slate-200 dark:border-slate-800 overflow-x-auto whitespace-pre-wrap select-all">
                          {val}
                        </pre>
                      ) : (
                        <div className="font-serif text-slate-800 dark:text-slate-200 leading-relaxed select-all">
                          {val}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end shrink-0">
                <button
                  onClick={() => setCitationModalPub(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ========================================================================= */}
      {/* MODAL PARA REGISTRAR CITAÇÃO RECEBIDA (Google Acadêmico) */}
      {/* ========================================================================= */}
      {citeActionPub && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-serif font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" />
                Registrar Citação Recebida
              </h3>
              <button onClick={() => setCiteActionPub(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 mt-2">
              Informe a publicação científica que citou a obra "<strong>{citeActionPub.titulo}</strong>":
            </p>

            <form onSubmit={handleSaveNewCitation} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Título do Artigo ou Tese que Citou *</label>
                <input
                  type="text"
                  required
                  value={newCiteTitle}
                  onChange={(e) => setNewCiteTitle(e.target.value)}
                  placeholder="Ex: Análise comparativa de modelos distribuídos de enciclopédias..."
                  className="w-full p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Autores do Trabalho Citador</label>
                <input
                  type="text"
                  value={newCiteAuthors}
                  onChange={(e) => setNewCiteAuthors(e.target.value)}
                  placeholder="Ex: Costa, R. & Souza, F."
                  className="w-full p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Periódico ou Evento</label>
                  <input
                    type="text"
                    value={newCiteVenue}
                    onChange={(e) => setNewCiteVenue(e.target.value)}
                    placeholder="Ex: Revista Brasileira de Computação"
                    className="w-full p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Ano da Citação</label>
                  <input
                    type="number"
                    value={newCiteYear}
                    onChange={(e) => setNewCiteYear(Number(e.target.value))}
                    className="w-full p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCiteActionPub(null)}
                  className="px-3.5 py-2 rounded border border-slate-300 dark:border-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-amber-600 hover:bg-amber-700 text-white font-semibold"
                >
                  Gravar Citação no Firebase
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAIS INTEGRADOS WZ6.09 (SciELO, Google Acadêmico, Visão Rápida, Autor)  */}
      {/* ========================================================================= */}
      <AcademicDatabaseImporterModal
        isOpen={importerModalState.open}
        initialTab={importerModalState.initialTab}
        onClose={() => setImporterModalState((prev) => ({ ...prev, open: false }))}
        currentUser={currentUser}
        existingPublications={allCatalogPublications}
        onAddToSessionCatalog={handleAddToSessionCatalog}
        onFirestoreImported={(count) => {
          setNotificationMsg(`${count} publicação(ões) científica(s) gravada(s) no Cloud Firestore!`);
          setTimeout(() => setNotificationMsg(null), 4000);
        }}
      />

      <AcademicQuickViewModal
        publication={quickViewPub}
        onClose={() => setQuickViewPub(null)}
        onOpenFullReader={(pub) => {
          setSelectedPub(pub);
          setActiveTab('repositorio');
        }}
        onOpenCitationsModal={(pub) => setCitationModalPub(pub)}
        onSelectAuthor={(name) => setAuthorModalName(name)}
      />

      <AcademicAuthorProfileModal
        authorName={authorModalName}
        localPublications={allCatalogPublications}
        onClose={() => setAuthorModalName(null)}
        onSelectAuthor={(name) => setAuthorModalName(name)}
        onOpenPublication={(pub) => {
          setSelectedPub(pub);
          setActiveTab('repositorio');
        }}
        onImportGlobalWork={handleImportSingleGlobalWork}
      />

      <AcademicResearchAlertsModal
        isOpen={alertsModalOpen}
        onClose={() => setAlertsModalOpen(false)}
        localPublications={allCatalogPublications}
        onRunQuery={(queryText) => {
          setSearchQuery(queryText);
          setActiveTab('repositorio');
          setSelectedPub(null);
        }}
      />
    </div>
  );
};

// Ícone auxiliar de Citação
function QuoteIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
      <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
    </svg>
  );
}
