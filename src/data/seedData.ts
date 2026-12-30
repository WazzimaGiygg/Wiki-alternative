import {
  WikiArticle,
  WikiPage,
  NotificationItem,
  UserProfile,
  UserTalkMessage,
  UserAuditLog,
  SystemUpdateEntry,
  SockpuppetCase,
  CheckUserLogEntry,
  CheckUserAccountDetails,
  UnblockRequest,
  PromotionRequest,
  AdminContactTicket,
  ArbitrationCase,
  ArbitrationCommitteeMember,
} from '../types';
import {
  UPDATE_2026_12_30_PDF_LABEL,
  UPDATE_2026_12_30_PDF_URL,
} from './implementedUpdateSpecs';

/**
 * ============================================================================
 * WIKIWORLDWEB - DADOS BASE LIMPOS (SEM DADOS MOCK / APENAS BANCO DE DADOS FIREBASE)
 * ============================================================================
 * Todas as informações pré-definidas de exemplo criadas pelo AI Studio foram
 * removidas para garantir que 100% dos dados exibidos e consultados venham
 * exclusivamente do banco de dados Firebase Firestore em tempo real.
 */

export const INITIAL_COMMUNITY_USERS: UserProfile[] = [];
export const INITIAL_USER_TALK_MESSAGES: UserTalkMessage[] = [];
export const INITIAL_USER_AUDIT_LOGS: UserAuditLog[] = [];
export const INITIAL_CHECKUSER_LOGS: CheckUserLogEntry[] = [];
export const INITIAL_SOCKPUPPET_CASES: SockpuppetCase[] = [];
export const MOCK_CHECKUSER_ACCOUNTS: Record<string, CheckUserAccountDetails> = {};
export const INITIAL_PAGES: WikiPage[] = [];
export const INITIAL_ARTICLES: WikiArticle[] = [];
export const INITIAL_SYSTEM_UPDATES: SystemUpdateEntry[] = [
  {
    id: 'upd-wal-1e-c-2026-12-30',
    version: 'WAL.1E.C',
    title: 'Relatório de Atualizações 30/12/2026 — PDF do Update, IDs Update e Log de Fundo (.txt)',
    date: '2026-12-30',
    category: 'feature',
    author: 'Conselho de Burocratas & Engenharia WikiWorldWeb',
    authorRole: 'Central de Updates · Dia 30/12/2026',
    summary:
      'Implementa os 4 registros oficiais do relatório PDF de 30/12/2026: exibição do PDF de origem no link dos updates relacionados, exibição explícita dos recursos com seu ID Update, log de fundo completo em tempo real e download do log em arquivo .txt.',
    highlights: [
      'WAL.1E.C.1311.7EA: Exibição e visualização inline do PDF que deu origem ao UPDATE diretamente nos cards e especificações relacionados.',
      'WAL.1E.C.130426.7EA: Exibição explícita dos recursos junto ao seu respectivo ID Update na Central de Updates, no modal de Log de Fundo e no catálogo.',
      'WAL.1E.C.130416.7EA: Download do log de fundo (completo ou filtrado) em arquivo .txt estruturado.',
      'WAL.1E.C.1304.7EA: Log de fundo em tempo real registrando ações, navegação, rede, console e erros durante o uso, com visualizador completo e mascaramento de dados sensíveis.',
    ],
    badge: 'Relatório 30/12/2026',
    updateIds: [
      'WAL.1E.C.1311.7EA',
      'WAL.1E.C.130426.7EA',
      'WAL.1E.C.130416.7EA',
      'WAL.1E.C.1304.7EA',
    ],
    sourcePdfUrl: UPDATE_2026_12_30_PDF_URL,
    sourcePdfLabel: UPDATE_2026_12_30_PDF_LABEL,
    affectedComponents: [
      'backgroundLogService',
      'BackgroundLogModal',
      'SiteUpdatesView',
      'implementedUpdateSpecs',
      'ImageEditorView',
      'Footer',
      'App',
      'main',
    ],
    commitHash: 'wal1ec3012',
    isLatest: true,
  },
  {
    id: 'upd-wz6-09',
    version: 'WZ6.09',
    title: 'Ciclo de Updates WZ6.09 — Integração SciELO, Google Acadêmico e Leitor Científico',
    date: '2026-12-11',
    category: 'feature',
    author: 'Conselho de Burocratas & Engenharia WikiWorldWeb',
    authorRole: 'Ciclo WZ6.09 (Biblioteca Científica WazzimaGiygg Acadêmico)',
    summary:
      'Ciclo WZ6.09 traz para o Wiki Universitário a suíte completa da Biblioteca Científica WazzimaGiygg Acadêmico: importação em tempo real via SciELO e 9 repositórios científicos, detector universal do Google Acadêmico (BibTeX, RIS, CSV, URLs e DOIs), leitor acadêmico completo com referências Crossref, perfis de pesquisadores com Índice-h, alertas de pesquisa e ranking de periódicos.',
    highlights: [
      'WZ6.09.1G8.01: Importação de funcionalidades completas de importar artigos e visualizar artigos acadêmicos no padrão da Biblioteca Científica WazzimaGiygg Acadêmico (Visão Rápida, Leitor Científico com sumário automático, leitura focada, escala tipográfica, impressão PDF e bibliografia Crossref interativa).',
      'WZ6.09.IK.01: Integração direta de SciELO (FapUNIFESP / América Latina e Lusofonia) e Google Acadêmico no Wiki Universitário: busca booleana com operadores ("", -, OR, author:, intitle:, source:), busca avançada estruturada, detector automático de BibTeX/RIS/CSV/URLs, perfis bibliométricos (h-index, i10-index, coautores), "Citado por" e ranking de periódicos Brasil/SciELO vs Global.',
      'WZ6.09.7D.01: Consolidação e registro oficial do ciclo de updates versão WZ6.09 com persistência sincronizada ao Cloud Firestore (academic_publications).'
    ],
    badge: 'Ciclo WZ6.09',
    affectedComponents: [
      'AcademicCatalogView',
      'AcademicDatabaseImporterModal',
      'AcademicArticleReader',
      'AcademicAuthorProfileModal',
      'AcademicResearchAlertsModal',
      'academicRepoService',
      'googleScholarImportService',
      'scholarQuery',
      'academicService',
      'server.ts'
    ],
    commitHash: 'wz609rel',
    isLatest: false,
  },
  {
    id: 'upd-wz5-07-wikiworldweb',
    version: 'WZ5.07',
    title: 'Update WZ5.07 do WikiWorldWeb',
    date: '2026-12-10',
    category: 'feature',
    author: 'Conselho de Burocratas & Engenharia WikiWorldWeb',
    authorRole: 'Ciclo WZ5.07 do WikiZero (WazzimaGiygg Acadêmico)',
    summary:
      'Ciclo de atualizações WZ5.07 do WikiZero: importação científica em tempo real (SciELO, OpenAlex, Crossref, Europe PMC e DOAJ) espelhando a Biblioteca Científica WazzimaGiygg Acadêmico, importação de wikis externas com exclusão estrita da Wikipédia, adaptação automática via Gemini AI Studio, padronização integral em Wiki Markdown e referências em todos os formatos.',
    highlights: [
      'WZ5.07.1KW.00: Importação em tempo real de artigos mais acessados e citados em repositórios científicos (SciELO, OpenAlex, Crossref, Europe PMC e DOAJ) no padrão visual da Biblioteca Científica WazzimaGiygg Acadêmico.',
      'WZ5.07.LY.00: Padronização automática e obrigatória de todos os artigos importados e adaptados para a gramática Wiki Markdown / Wikitext nativa do WikiWorldWeb (= Seções =, Infoboxes, Reflist e Categorias).',
      'WZ5.07.PA.00: Importador de artigos de wikis externas independentes (ArchWiki, DokuWiki, Fandom, wikis universitárias) com bloqueio estrito anti-Wikipédia e anti-Wikimedia na interface e no servidor.',
      'WZ5.07.22H.00: Adaptação editorial inteligente usando Gemini dentro do Google AI Studio (@google/genai), espelhando aos olhos do burocrata o fluxo completo da Biblioteca Científica WazzimaGiygg Acadêmico.',
      'WZ5.07.MH.00: Geração padronizada de referências bibliográficas em 10 formatos (ABNT NBR 6023, APA 7ª ed., Vancouver, IEEE, MLA 9ª ed., Chicago, Harvard, BibTeX, RIS e Wiki Markup) com download direto .bib/.ris.',
      'WZ5.07.B4.00 & WZ5.07.TH.00: Consolidação do ciclo WZ5.07 do WikiZero sob o rótulo final "Update WZ5.07 do WikiWorldWeb" e aprimoramentos forenses do Antiplágio TCC (camadas ocultas PDF, colusão em lote N×N, extração por URL/DOI e análise de sinônimos).'
    ],
    badge: 'Update WZ5.07',
    affectedComponents: [
      'Wz507ArticleImporterView',
      'wz507ImporterService',
      'wikiMarkdownStandardizer',
      'citationFormatter',
      'UnifiedAdminDashboard',
      'AcademicCatalogView',
      'AntiplagiarismTccView',
      'server.ts'
    ],
    commitHash: 'wz507rel',
    isLatest: false,
  },
  {
    id: 'upd-4-1-1-d6-6',
    version: '4.1.1.D6.6',
    title: 'Verificação se Computador está Online, em Tempo Real',
    date: new Date().toISOString().split('T')[0],
    category: 'feature',
    author: 'Equipe de Infraestrutura WikiWorldWeb',
    authorRole: 'Engenheiro de Rede & Conectividade',
    summary: 'Monitoramento ativo em tempo real da conectividade do computador do usuário, combinando navigator.onLine do SO, probes contínuos via /api/ping com telemetria RTT precisa em milissegundos e diagnóstico detalhado do sinal.',
    highlights: [
      'Probing ativo e bidirecional na rota /api/ping com cabeçalhos anti-cache rígidos.',
      'Detecção em tempo real de queda de conexão, reconexão automática e telemetria de latência RTT em milissegundos.',
      'Classificação visual imediata da qualidade da conexão: Excelente (<120ms), Boa (120-280ms), Regular (280-500ms), Ruim (>500ms) ou Offline.',
      'Pílula de conectividade no cabeçalho com indicador dinâmico e modal de diagnóstico detalhado com métricas do adaptador (NetworkInformation API).',
      'Banner e avisos de reconexão automática com preservação contínua de rascunhos e cache offline da Wiki.',
      'Extensão OnlineStatusVerifierExtension registrada no ExtensionManager com configurações de intervalo de heartbeat e limites de alerta.'
    ],
    badge: 'Conectividade',
    affectedComponents: ['networkStatusService', 'useNetworkStatus', 'Header', 'server.ts', 'ExtensionManager', 'OfflineIndicator'],
    commitHash: 'd660e18',
    isLatest: false,
  },
  {
    id: 'upd-4-1-0',
    version: 'V4.1',
    title: 'WikiWorldWeb V4.1 - Módulo Antiplágio TCC e Segurança Acadêmica',
    date: '2026-11-05',
    category: 'feature',
    author: 'WazzimaGiygg',
    authorRole: 'Burocrata & Fundador',
    summary: 'Atualização maior V4.1 introduzindo o novo Verificador de Plágio determinístico para TCCs com shingling de 5 palavras, containment, busca em fontes reais (Crossref, OpenAlex, Wikipedia) e conformidade com normas ABNT.',
    highlights: [
      'Motor determinístico de similaridade com containment e shingling real (sem porcentagens aleatórias).',
      'Consultas a bases científicas reais: Crossref, OpenAlex e artigos da Wikipédia.',
      'Suporte a extração de PDFs via PDF.js, DOCX via Mammoth.js e OCR cliente via Tesseract.js.',
      'Proteção por regras de acesso e histórico de relatórios salvos no Firestore.'
    ],
    badge: 'Major Release',
    affectedComponents: ['similarityEngine', 'AntiplagiarismTccView', 'server.ts', 'ExtensionManager'],
    commitHash: 'v410rel',
    isLatest: false,
  }
];
export const INITIAL_UNBLOCK_REQUESTS: UnblockRequest[] = [];
export const INITIAL_PROMOTION_REQUESTS: PromotionRequest[] = [];
export const INITIAL_ADMIN_TICKETS: AdminContactTicket[] = [];
export const INITIAL_ARBITRATION_MEMBERS: ArbitrationCommitteeMember[] = [];
export const INITIAL_ARBITRATION_CASES: ArbitrationCase[] = [];
