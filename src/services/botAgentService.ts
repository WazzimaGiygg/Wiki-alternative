/**
 * @file src/services/botAgentService.ts
 * @description Serviço Front-End central de gerenciamento de Bots da WikiWorldWeb.
 * Implementa os 7 robôs especializados, motor de varredura com condições de busca,
 * registro de bots users, auditoria e mitigação de vandalismo/LGPD.
 */

import {
  WikiBotId,
  WikiBotUser,
  BotFinding,
  BotScanCondition,
  BotScanSummary,
  BotAgentConfig,
  UserAbuseRecord,
  BotSeverity,
  BotActionTaken,
  IrregularityPredefinitionRule,
  ManualIrregularityFinding,
  ManualArticleAuditResult,
  ApplyIrregularityNoticesResult,
} from '../types/bots';
import { WikiArticle, WikiPage, UserProfile } from '../types';
import { StorageService } from './storageService';
import { getDbSafe } from './firebase';
import { collection, doc, getDocs, setDoc, query, limit } from 'firebase/firestore';

const BOT_CONFIG_KEY = 'wikizero_bot_agent_config';
const BOT_FINDINGS_KEY = 'wikizero_bot_findings';
const BOT_USER_ABUSE_KEY = 'wikizero_bot_user_abuse_records';

/**
 * Contas oficiais de Bot Users pré-configuradas no sistema WikiWorldWeb
 */
export const DEFAULT_BOT_USERS: WikiBotUser[] = [
  {
    id: 'bot-citation-verifier',
    botId: 'citation-verifier',
    username: 'WikiBot-Citações',
    displayName: 'WikiBot de Verificação de Citações & Fontes',
    avatarIcon: 'BookCheck',
    enabled: true,
    role: 'bot',
    permissions: {
      canEdit: true,
      canFlag: true,
      canRevert: false,
      canSanitize: false,
      canNotifyAdmins: true,
    },
    totalActionsCount: 42,
    lastRunAt: new Date(Date.now() - 3600000).toISOString(),
    description: 'Analisa o corpo dos artigos e marca trechos sem fontes confiáveis ou com citações suspeitas (4.1.1.WV.1).',
    triggerMode: 'hybrid',
  },
  {
    id: 'bot-anti-vandalism',
    botId: 'anti-vandalism',
    username: 'WikiBot-AntiVandalismo',
    displayName: 'WikiBot Sentinela Anti-Vandalismo',
    avatarIcon: 'ShieldAlert',
    enabled: true,
    role: 'bot',
    permissions: {
      canEdit: true,
      canFlag: true,
      canRevert: true,
      canSanitize: false,
      canNotifyAdmins: true,
    },
    totalActionsCount: 128,
    lastRunAt: new Date(Date.now() - 1800000).toISOString(),
    description: 'Detecta esvaziamento massivo de páginas, flood de caracteres e vandalismo intencional (4.1.1.11E.1).',
    triggerMode: 'on-edit',
  },
  {
    id: 'bot-categorization',
    botId: 'categorization',
    username: 'WikiBot-Categorização',
    displayName: 'WikiBot de Organização & Categorias',
    avatarIcon: 'Tags',
    enabled: true,
    role: 'bot',
    permissions: {
      canEdit: true,
      canFlag: true,
      canRevert: false,
      canSanitize: false,
      canNotifyAdmins: false,
    },
    totalActionsCount: 86,
    lastRunAt: new Date(Date.now() - 7200000).toISOString(),
    description: 'Identifica o domínio temático do verbete e sugere ou auto-aplica categorias taxonômicas (4.1.1.G2.1).',
    triggerMode: 'hybrid',
  },
  {
    id: 'bot-quality-audit',
    botId: 'quality-audit',
    username: 'WikiBot-Qualidade',
    displayName: 'WikiBot Auditor de Qualidade & Estrutura',
    avatarIcon: 'Sparkles',
    enabled: true,
    role: 'bot',
    permissions: {
      canEdit: false,
      canFlag: true,
      canRevert: false,
      canSanitize: false,
      canNotifyAdmins: false,
    },
    totalActionsCount: 65,
    lastRunAt: new Date(Date.now() - 5400000).toISOString(),
    description: 'Verifica completude estrutural (introdução, cabeçalhos ==, tamanho e referências) (4.1.1.IL.1).',
    triggerMode: 'scheduled',
  },
  {
    id: 'bot-broken-links',
    botId: 'broken-links',
    username: 'WikiBot-LinksQuebrados',
    displayName: 'WikiBot Verificador de Links Externos',
    avatarIcon: 'Link2Off',
    enabled: true,
    role: 'bot',
    permissions: {
      canEdit: true,
      canFlag: true,
      canRevert: false,
      canSanitize: false,
      canNotifyAdmins: false,
    },
    totalActionsCount: 19,
    lastRunAt: new Date(Date.now() - 14400000).toISOString(),
    description: 'Varre links externos em busca de protocolos inválidos, links malformados e conexões HTTP inseguras (4.1.1.GW.1).',
    triggerMode: 'scheduled',
  },
  {
    id: 'bot-lgpd-moderator',
    botId: 'lgpd-moderator',
    username: 'WikiBot-LGPD-Protecao',
    displayName: 'WikiBot de Conformidade LGPD & Proteção de Dados',
    avatarIcon: 'Lock',
    enabled: true,
    role: 'bot',
    permissions: {
      canEdit: true,
      canFlag: true,
      canRevert: true,
      canSanitize: true,
      canNotifyAdmins: true,
    },
    totalActionsCount: 31,
    lastRunAt: new Date(Date.now() - 1200000).toISOString(),
    description: 'Monitora e expurga inserções de CPF, CNPJ, RG, cartões ou telefones sensíveis (4.1.1.E0.1 & 4.1.1-L8.3).',
    triggerMode: 'on-edit',
  },
  {
    id: 'bot-user-abuse-sentinel',
    botId: 'user-abuse-sentinel',
    username: 'WikiBot-SentinelaUsuario',
    displayName: 'WikiBot Sentinela de Conduta & Abuso de Usuários',
    avatarIcon: 'UserCheck',
    enabled: true,
    role: 'bot',
    permissions: {
      canEdit: false,
      canFlag: true,
      canRevert: false,
      canSanitize: false,
      canNotifyAdmins: true,
    },
    totalActionsCount: 54,
    lastRunAt: new Date(Date.now() - 900000).toISOString(),
    description: 'Verificação contínua das contribuições de usuários e histórico de abusos (4.1.1.18C.1).',
    triggerMode: 'hybrid',
  },
  {
    id: 'bot-spam-links',
    botId: 'spam-links',
    username: 'WikiBot-AntiSpam-Links',
    displayName: 'WikiBot Anti-Spam de Links e Domínios',
    avatarIcon: 'Link2',
    enabled: true,
    role: 'bot',
    permissions: {
      canEdit: false,
      canFlag: true,
      canRevert: false,
      canSanitize: false,
      canNotifyAdmins: true,
    },
    totalActionsCount: 0,
    lastRunAt: new Date().toISOString(),
    description: 'Detecta excesso de URLs externas, encurtadores, domínios suspeitos e links de afiliados (WAL.18.C.1234.7EA).',
    triggerMode: 'on-edit',
  },
  {
    id: 'bot-spam-promo',
    botId: 'spam-promo',
    username: 'WikiBot-AntiSpam-Promo',
    displayName: 'WikiBot Anti-Spam Promocional e Comercial',
    avatarIcon: 'ShieldAlert',
    enabled: true,
    role: 'bot',
    permissions: {
      canEdit: false,
      canFlag: true,
      canRevert: false,
      canSanitize: false,
      canNotifyAdmins: true,
    },
    totalActionsCount: 0,
    lastRunAt: new Date().toISOString(),
    description: 'Detecta propaganda comercial, chamadas para WhatsApp/Telegram, cupons e frases caça-cliques (WAL.18.C.1234.7EA).',
    triggerMode: 'on-edit',
  },
  {
    id: 'bot-spam-content',
    botId: 'spam-content',
    username: 'WikiBot-AntiSpam-Conteudo',
    displayName: 'WikiBot Anti-Spam de Repetição e Conteúdo Artificial',
    avatarIcon: 'Sparkles',
    enabled: true,
    role: 'bot',
    permissions: {
      canEdit: false,
      canFlag: true,
      canRevert: false,
      canSanitize: false,
      canNotifyAdmins: true,
    },
    totalActionsCount: 0,
    lastRunAt: new Date().toISOString(),
    description: 'Detecta parágrafos duplicados, keyword stuffing, textos de contato/venda e flood de spam (WAL.18.C.1234.7EA).',
    triggerMode: 'on-edit',
  },
];

export const DEFAULT_BOT_CONFIG: BotAgentConfig = {
  globalEnabled: true,
  bots: {
    'citation-verifier': {
      enabled: true,
      autoFix: false,
      notifyAdmins: true,
      thresholdMassiveDeletionPercent: 40,
      geminiVerificationEnabled: true,
      intervalMinutes: 120,
    },
    'anti-vandalism': {
      enabled: true,
      autoFix: true,
      notifyAdmins: true,
      thresholdMassiveDeletionPercent: 40,
      geminiVerificationEnabled: false,
      intervalMinutes: 15,
    },
    'categorization': {
      enabled: true,
      autoFix: true,
      notifyAdmins: false,
      thresholdMassiveDeletionPercent: 40,
      geminiVerificationEnabled: false,
      intervalMinutes: 360,
    },
    'quality-audit': {
      enabled: true,
      autoFix: false,
      notifyAdmins: false,
      thresholdMassiveDeletionPercent: 40,
      geminiVerificationEnabled: false,
      intervalMinutes: 240,
    },
    'broken-links': {
      enabled: true,
      autoFix: false,
      notifyAdmins: false,
      thresholdMassiveDeletionPercent: 40,
      geminiVerificationEnabled: false,
      intervalMinutes: 720,
    },
    'lgpd-moderator': {
      enabled: true,
      autoFix: true,
      notifyAdmins: true,
      thresholdMassiveDeletionPercent: 40,
      geminiVerificationEnabled: false,
      intervalMinutes: 10,
    },
    'user-abuse-sentinel': {
      enabled: true,
      autoFix: true,
      notifyAdmins: true,
      thresholdMassiveDeletionPercent: 40,
      geminiVerificationEnabled: false,
      intervalMinutes: 60,
    },
    'spam-links': {
      enabled: true,
      autoFix: false,
      notifyAdmins: true,
      thresholdMassiveDeletionPercent: 40,
      geminiVerificationEnabled: false,
      intervalMinutes: 10,
    },
    'spam-promo': {
      enabled: true,
      autoFix: false,
      notifyAdmins: true,
      thresholdMassiveDeletionPercent: 40,
      geminiVerificationEnabled: false,
      intervalMinutes: 10,
    },
    'spam-content': {
      enabled: true,
      autoFix: false,
      notifyAdmins: true,
      thresholdMassiveDeletionPercent: 40,
      geminiVerificationEnabled: false,
      intervalMinutes: 10,
    },
  },
  abuseThresholds: {
    maxEditsPerHour: 20,
    maxWarningsBeforeBlock: 3,
    revertOnCriticalLgpd: true,
  },
  updatedAt: new Date().toISOString(),
  updatedBy: 'Sistema WikiWorldWeb',
};

// Expressões Regulares de Detecção LGPD (Art. 5º e 18 da Lei 13.709/2018)
const REGEX_CPF = /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g;
const REGEX_CNPJ = /\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/g;
const REGEX_RG = /\b\d{1,2}\.?\d{3}\.?\d{3}-?[\dX]\b/gi;
const REGEX_CREDIT_CARD = /\b(?:\d{4}[ -]?){3}\d{4}\b/g;
const REGEX_PHONE = /\b(?:\+?55\s?)?(?:\(?\d{2}\)?[\s-]?)?9?\d{4}[-\s]?\d{4}\b/g;
const REGEX_PRIVATE_EMAIL = /\b[A-Za-z0-9._%+-]+@(gmail|hotmail|yahoo|outlook|icloud)\.com\b/gi;

export class BotAgentService {
  /**
   * Obtém a configuração do Agente de Bots
   */
  static getConfig(): BotAgentConfig {
    try {
      const stored = localStorage.getItem(BOT_CONFIG_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...DEFAULT_BOT_CONFIG,
          ...parsed,
          bots: {
            ...DEFAULT_BOT_CONFIG.bots,
            ...(parsed?.bots || {}),
          },
          abuseThresholds: {
            ...DEFAULT_BOT_CONFIG.abuseThresholds,
            ...(parsed?.abuseThresholds || {}),
          },
        };
      }
    } catch {
      // Ignora erro de JSON
    }
    return DEFAULT_BOT_CONFIG;
  }

  /**
   * Salva a configuração do Agente de Bots
   */
  static saveConfig(newConfig: Partial<BotAgentConfig>, updatedBy: string = 'Administrador'): BotAgentConfig {
    const current = this.getConfig();
    const updated: BotAgentConfig = {
      ...current,
      ...newConfig,
      updatedAt: new Date().toISOString(),
      updatedBy,
    };
    localStorage.setItem(BOT_CONFIG_KEY, JSON.stringify(updated));
    return updated;
  }

  /**
   * Ativa ou desativa um bot específico
   */
  static toggleBot(botId: WikiBotId, enabled: boolean): BotAgentConfig {
    const config = this.getConfig();
    if (config.bots[botId]) {
      config.bots[botId].enabled = enabled;
      return this.saveConfig(config);
    }
    return config;
  }

  /**
   * Obtém a lista de Bots Users do sistema
   */
  static getBotUsers(): WikiBotUser[] {
    const config = this.getConfig();
    return DEFAULT_BOT_USERS.map((user) => ({
      ...user,
      enabled: config.bots[user.botId]?.enabled ?? user.enabled,
    }));
  }

  /**
   * =========================================================================
   * 1. BOT DE VERIFICAÇÃO DE CITAÇÕES (4.1.1.WV.1)
   * =========================================================================
   */
  static inspectCitations(article: Partial<WikiArticle>): BotFinding[] {
    const text = article.descricao || '';
    const findings: BotFinding[] = [];
    const hasRefs = /<ref[^>]*>[\s\S]*?<\/ref>/i.test(text) || /\[\d+\]/.test(text) || /\[https?:\/\/[^\]]+\]/.test(text);

    // Se o artigo possui mais de 100 palavras e nenhuma citação
    const wordCount = text.trim().split(/\s+/).length;
    if (wordCount > 60 && !hasRefs) {
      findings.push({
        id: `cite-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        botId: 'citation-verifier',
        articleId: article.id || 'temp',
        articleTitle: article.titulo || 'Sem título',
        pageUid: article.pageUid,
        severity: 'warning',
        issueType: 'ausencia_de_fontes',
        summary: 'Artigo extenso sem citações ou fontes verificáveis.',
        details: `O verbete possui ${wordCount} palavras mas não apresenta nenhuma tag <ref> ou link de fonte externa.`,
        suggestedAction: 'Adicionar referências bibliográficas utilizando a ferramenta de Citações ou a sintaxe <ref>Fonte</ref>.',
        actionTaken: 'flagged',
        timestamp: new Date().toISOString(),
      });
    }

    // Procura por links suspeitos em referências (ex: localhost, teste, domínios proibidos)
    const suspiciousDomains = ['localhost', '127.0.0.1', 'example.com', 'teste.com', 'bit.ly/fake'];
    for (const d of suspiciousDomains) {
      if (text.toLowerCase().includes(d)) {
        findings.push({
          id: `cite-susp-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          botId: 'citation-verifier',
          articleId: article.id || 'temp',
          articleTitle: article.titulo || 'Sem título',
          pageUid: article.pageUid,
          severity: 'critical',
          issueType: 'fonte_suspeita',
          summary: `Citação com domínio suspeito detectada: ${d}`,
          details: `Foi encontrado o domínio "${d}" em uma referência ou link externo, o que viola o princípio de verificabilidade.`,
          suggestedAction: 'Remover a referência ou substituir por fonte bibliográfica idônea.',
          actionTaken: 'flagged',
          timestamp: new Date().toISOString(),
        });
      }
    }

    return findings;
  }

  /**
   * =========================================================================
   * 2. BOT ANTI-VANDALISMO (4.1.1.11E.1)
   * =========================================================================
   */
  static inspectVandalism(
    newArticle: Partial<WikiArticle>,
    previousArticle?: WikiArticle | null
  ): BotFinding[] {
    const findings: BotFinding[] = [];
    const newText = newArticle.descricao || '';
    const oldText = previousArticle?.descricao || '';

    // Esvaziamento massivo de página (remoção de mais de 40% de conteúdo preexistente)
    if (oldText.length > 250 && newText.length < oldText.length * 0.5) {
      const removedPercent = Math.round(((oldText.length - newText.length) / oldText.length) * 100);
      findings.push({
        id: `vand-del-${Date.now()}`,
        botId: 'anti-vandalism',
        articleId: newArticle.id || 'temp',
        articleTitle: newArticle.titulo || 'Sem título',
        pageUid: newArticle.pageUid,
        severity: 'critical',
        issueType: 'remocao_massiva',
        summary: `Esvaziamento em massa detectado (-${removedPercent}% do conteúdo).`,
        details: `O tamanho do artigo caiu de ${oldText.length} para ${newText.length} caracteres. Padrão compatível com vandalismo por esvaziamento.`,
        suggestedAction: 'Reversão automática imediata para a versão anterior ou notificação com bloqueio preventivo.',
        actionTaken: 'reverted',
        timestamp: new Date().toISOString(),
      });
    }

    // Repetição de caracteres/spam (ex: aaaaaaaa, kkkkkkk, teste teste teste...)
    const spamMatch = /(.)\1{12,}/i.test(newText) || /(teste\s+){4,}/i.test(newText);
    if (spamMatch) {
      findings.push({
        id: `vand-flood-${Date.now()}`,
        botId: 'anti-vandalism',
        articleId: newArticle.id || 'temp',
        articleTitle: newArticle.titulo || 'Sem título',
        pageUid: newArticle.pageUid,
        severity: 'critical',
        issueType: 'flood_de_caracteres',
        summary: 'Padrão de repetição excessiva ou texto de teste detectado.',
        details: 'O artigo contém sequência anômala de repetições contínuas de caracteres, indicativo de teste descuidado ou vandalismo.',
        suggestedAction: 'Rejeitar a edição e alertar o comitê de moderação.',
        actionTaken: 'flagged',
        timestamp: new Date().toISOString(),
      });
    }

    return findings;
  }

  /**
   * =========================================================================
   * 3. BOT DE CATEGORIZAÇÃO (4.1.1.G2.1)
   * =========================================================================
   */
  static inspectCategorization(article: Partial<WikiArticle>): {
    findings: BotFinding[];
    suggestedCategory?: string;
  } {
    const text = ((article.titulo || '') + ' ' + (article.descricao || '')).toLowerCase();
    const findings: BotFinding[] = [];
    let suggestedCategory: string | undefined = undefined;

    // Regras heurísticas de classificação taxonômica
    if (text.includes('metrô') || text.includes('trem') || text.includes('ferrovia') || text.includes('estação') || text.includes('ônibus') || text.includes('transporte')) {
      suggestedCategory = 'Transportes';
    } else if (text.includes('século') || text.includes('guerra') || text.includes('revolução') || text.includes('império') || text.includes('fundação')) {
      suggestedCategory = 'História';
    } else if (text.includes('física') || text.includes('química') || text.includes('biologia') || text.includes('algoritmo') || text.includes('computador') || text.includes('software')) {
      suggestedCategory = 'Ciência & Tecnologia';
    } else if (text.includes('música') || text.includes('filme') || text.includes('cinema') || text.includes('pintura') || text.includes('teatro') || text.includes('literatura')) {
      suggestedCategory = 'Cultura & Arte';
    } else if (text.includes('lei') || text.includes('artigo') || text.includes('constituição') || text.includes('tribunal') || text.includes('jurídico')) {
      suggestedCategory = 'Direito & Legislação';
    } else if (text.includes('futebol') || text.includes('olimpíadas') || text.includes('campeonato') || text.includes('atleta') || text.includes('estádio')) {
      suggestedCategory = 'Esportes';
    }

    const currentCat = article.categoria;
    if (!currentCat || currentCat === 'Geral' || currentCat.trim() === '') {
      if (suggestedCategory) {
        findings.push({
          id: `cat-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          botId: 'categorization',
          articleId: article.id || 'temp',
          articleTitle: article.titulo || 'Sem título',
          pageUid: article.pageUid,
          severity: 'info',
          issueType: 'categoria_ausente',
          summary: `Categoria sugerida: "${suggestedCategory}".`,
          details: `O verbete está marcado como "${currentCat || 'Nenhuma'}", mas os termos do conteúdo indicam forte pertinência com "${suggestedCategory}".`,
          suggestedAction: `Aplicar categoria "${suggestedCategory}".`,
          actionTaken: 'categorized',
          timestamp: new Date().toISOString(),
        });
      }
    }

    return { findings, suggestedCategory };
  }

  /**
   * =========================================================================
   * 4. BOT DE QUALIDADE ESTRUTURAL (4.1.1.IL.1)
   * =========================================================================
   */
  static inspectQuality(article: Partial<WikiArticle>): {
    findings: BotFinding[];
    qualityScore: number;
  } {
    const text = article.descricao || '';
    const findings: BotFinding[] = [];
    let score = 100;

    const words = text.trim().split(/\s+/).filter(Boolean).length;
    if (words < 40) {
      score -= 35;
      findings.push({
        id: `qual-short-${Date.now()}`,
        botId: 'quality-audit',
        articleId: article.id || 'temp',
        articleTitle: article.titulo || 'Sem título',
        pageUid: article.pageUid,
        severity: 'warning',
        issueType: 'artigo_muito_curto',
        summary: `Artigo incompleto ou esboço muito curto (${words} palavras).`,
        details: 'Verbetes enciclopédicos devem conter pelo menos uma introdução clara e um detalhamento básico (mínimo 40 palavras).',
        suggestedAction: 'Expandir o conteúdo com introdução e histórico.',
        actionTaken: 'flagged',
        timestamp: new Date().toISOString(),
      });
    }

    const hasHeadings = /^={1,3}[^=]+={1,3}/m.test(text);
    if (!hasHeadings && words > 80) {
      score -= 20;
      findings.push({
        id: `qual-head-${Date.now()}`,
        botId: 'quality-audit',
        articleId: article.id || 'temp',
        articleTitle: article.titulo || 'Sem título',
        pageUid: article.pageUid,
        severity: 'info',
        issueType: 'falta_de_secoes',
        summary: 'Artigo longo sem seções ou cabeçalhos estruturais (== Seção ==).',
        details: 'A divisão por seções melhora a legibilidade e permite a geração do sumário interativo.',
        suggestedAction: 'Dividir o texto em seções temáticas usando == Título ==.',
        actionTaken: 'flagged',
        timestamp: new Date().toISOString(),
      });
    }

    const hasImages = /\[\[(Arquivo|File|Imagem|Image):/i.test(text);
    if (!hasImages) {
      score -= 10;
    }

    return { findings, qualityScore: Math.max(10, score) };
  }

  /**
   * =========================================================================
   * 5. BOT DE LINKS QUEBRADOS (4.1.1.GW.1)
   * =========================================================================
   */
  static inspectBrokenLinks(article: Partial<WikiArticle>): BotFinding[] {
    const text = article.descricao || '';
    const findings: BotFinding[] = [];

    // Busca todos os links http:// e https://
    const urlMatches = text.match(/https?:\/\/[^\s\]'"<>]+/gi) || [];

    for (const url of urlMatches) {
      // 1. Link HTTP não criptografado (inseguro)
      if (url.startsWith('http://')) {
        findings.push({
          id: `link-insecure-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          botId: 'broken-links',
          articleId: article.id || 'temp',
          articleTitle: article.titulo || 'Sem título',
          pageUid: article.pageUid,
          severity: 'info',
          issueType: 'link_http_inseguro',
          summary: 'Link externo não seguro utilizando HTTP plano.',
          details: `URL: ${url}. Recomenda-se migrar para protocolo seguro HTTPS.`,
          suggestedAction: 'Atualizar protocolo para https:// se o servidor de destino suportar.',
          actionTaken: 'flagged',
          timestamp: new Date().toISOString(),
        });
      }

      // 2. Pontuação anexada por engano no fim da URL
      if (/[.,;:)!]$/.test(url)) {
        findings.push({
          id: `link-punct-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          botId: 'broken-links',
          articleId: article.id || 'temp',
          articleTitle: article.titulo || 'Sem título',
          pageUid: article.pageUid,
          severity: 'warning',
          issueType: 'link_com_pontuacao',
          summary: 'Link externo com caractere de pontuação anexado por engano.',
          details: `A URL "${url}" termina com pontuação que quebra o redirecionamento externo.`,
          suggestedAction: 'Remover o caractere final do endereço da web.',
          actionTaken: 'flagged',
          timestamp: new Date().toISOString(),
        });
      }
    }

    return findings;
  }

  /**
   * =========================================================================
   * 6. BOT DE LGPD / MODERAÇÃO SENSÍVEL (4.1.1.E0.1 & 4.1.1-L8.3)
   * =========================================================================
   */
  static inspectLgpd(article: Partial<WikiArticle>): {
    findings: BotFinding[];
    sanitizedDescription: string;
    hasViolations: boolean;
  } {
    let text = article.descricao || '';
    const findings: BotFinding[] = [];
    let hasViolations = false;

    // Função auxiliar para mascarar dados sensíveis
    const maskData = (val: string) => {
      if (val.length <= 4) return '****';
      return val.slice(0, 2) + '*'.repeat(val.length - 4) + val.slice(-2);
    };

    // 1. CPF (Cadastro de Pessoas Físicas)
    const cpfs = text.match(REGEX_CPF);
    if (cpfs && cpfs.length > 0) {
      hasViolations = true;
      cpfs.forEach((cpf) => {
        findings.push({
          id: `lgpd-cpf-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          botId: 'lgpd-moderator',
          articleId: article.id || 'temp',
          articleTitle: article.titulo || 'Sem título',
          pageUid: article.pageUid,
          severity: 'critical',
          issueType: 'cpf_detectado',
          summary: 'Dado pessoal sensível detectado: CPF exposto publicamente.',
          details: `Violação da LGPD (Lei nº 13.709/2018). Foi detectado um CPF no texto (${maskData(cpf)}).`,
          detectedDataSnippet: maskData(cpf),
          suggestedAction: 'Expurgo imediato e anonimização do registro.',
          actionTaken: 'sanitized',
          timestamp: new Date().toISOString(),
        });
        text = text.replace(cpf, '[DADO PESSOAL EXPURGADO - LGPD]');
      });
    }

    // 2. CNPJ
    const cnpjs = text.match(REGEX_CNPJ);
    if (cnpjs && cnpjs.length > 0) {
      cnpjs.forEach((cnpj) => {
        findings.push({
          id: `lgpd-cnpj-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          botId: 'lgpd-moderator',
          articleId: article.id || 'temp',
          articleTitle: article.titulo || 'Sem título',
          pageUid: article.pageUid,
          severity: 'warning',
          issueType: 'cnpj_detectado',
          summary: 'Número de CNPJ comercial detectado no corpo do verbete.',
          details: `Registro fiscal encontrado: ${maskData(cnpj)}. Se pertencer a MEI ou pessoa física, configura dado pessoal.`,
          detectedDataSnippet: maskData(cnpj),
          suggestedAction: 'Verificar pertinência pública e mascarar se desnecessário.',
          actionTaken: 'flagged',
          timestamp: new Date().toISOString(),
        });
      });
    }

    // 3. Cartões de Crédito
    const cards = text.match(REGEX_CREDIT_CARD);
    if (cards && cards.length > 0) {
      hasViolations = true;
      cards.forEach((card) => {
        findings.push({
          id: `lgpd-card-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          botId: 'lgpd-moderator',
          articleId: article.id || 'temp',
          articleTitle: article.titulo || 'Sem título',
          pageUid: article.pageUid,
          severity: 'critical',
          issueType: 'cartao_credito_detectado',
          summary: 'Possível número de cartão bancário exposto.',
          details: 'Sequência numérica correspondente a padrão bancário de cartão de crédito/débito.',
          detectedDataSnippet: maskData(card),
          suggestedAction: 'Sanitização imediata e auditoria de segurança.',
          actionTaken: 'sanitized',
          timestamp: new Date().toISOString(),
        });
        text = text.replace(card, '[DADO FINANCEIRO EXPURGADO]');
      });
    }

    // 4. E-mails Pessoais Privados
    const emails = text.match(REGEX_PRIVATE_EMAIL);
    if (emails && emails.length > 0) {
      emails.forEach((em) => {
        findings.push({
          id: `lgpd-email-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          botId: 'lgpd-moderator',
          articleId: article.id || 'temp',
          articleTitle: article.titulo || 'Sem título',
          pageUid: article.pageUid,
          severity: 'warning',
          issueType: 'email_privado_detectado',
          summary: `E-mail pessoal detectado: ${maskData(em)}.`,
          details: 'Endereço de correio eletrônico pessoal exposto no texto.',
          detectedDataSnippet: maskData(em),
          suggestedAction: 'Remover e-mail direto de contato.',
          actionTaken: 'flagged',
          timestamp: new Date().toISOString(),
        });
      });
    }

    return {
      findings,
      sanitizedDescription: text,
      hasViolations,
    };
  }

  /**
   * =========================================================================
   * 7. BOT SENTINELA DE USUÁRIO & CONTRIBUIÇÕES (4.1.1.18C.1)
   * =========================================================================
   */
  static inspectUserContribution(
    user: UserProfile | null,
    findings: BotFinding[],
    articleTitle: string
  ): UserAbuseRecord | null {
    if (!user || user.isGuest) return null;

    const abuseRecords = this.getUserAbuseRecords();
    let record = abuseRecords.find((r) => r.userUid === user.uid);

    if (!record) {
      record = {
        userUid: user.uid,
        username: user.username || 'usuario',
        displayName: user.displayName || 'Editor',
        reputationScore: user.reputationScore ?? 100,
        totalEdits: user.editsCount || 1,
        vandalismIncidents: 0,
        lgpdViolationsCount: 0,
        revertedEditsCount: 0,
        status: 'regular',
        incidentHistory: [],
      };
      abuseRecords.push(record);
    }

    record.totalEdits += 1;

    // Avalia achados críticos
    const criticalFindings = findings.filter((f) => f.severity === 'critical');
    if (criticalFindings.length > 0) {
      criticalFindings.forEach((cf) => {
        if (cf.botId === 'anti-vandalism') {
          record!.vandalismIncidents += 1;
          record!.revertedEditsCount += 1;
        } else if (cf.botId === 'lgpd-moderator') {
          record!.lgpdViolationsCount += 1;
        }

        record!.incidentHistory.unshift({
          date: new Date().toISOString(),
          botId: cf.botId,
          articleTitle,
          reason: cf.summary,
          severity: cf.severity,
        });
      });

      // Atualiza pontuação de reputação
      record.reputationScore = Math.max(0, record.reputationScore - criticalFindings.length * 15);
      record.lastIncidentAt = new Date().toISOString();

      if (record.vandalismIncidents >= 3 || record.lgpdViolationsCount >= 2) {
        record.status = 'bloqueado';
      } else if (record.vandalismIncidents > 0 || record.lgpdViolationsCount > 0) {
        record.status = 'advertido';
      } else {
        record.status = 'sob_observacao';
      }
    }

    localStorage.setItem(BOT_USER_ABUSE_KEY, JSON.stringify(abuseRecords));
    return record;
  }

  static getUserAbuseRecords(): UserAbuseRecord[] {
    try {
      const stored = localStorage.getItem(BOT_USER_ABUSE_KEY);
      if (stored) return JSON.parse(stored);
    } catch {
      // Ignora erro
    }
    return [];
  }

  /**
   * =========================================================================
   * EXECUÇÃO AUTOMÁTICA EM TEMPO DE SALVAMENTO DE ARTIGO (ON-SAVE HOOK)
   * =========================================================================
   */
  static processArticleOnSave(
    newArticle: Partial<WikiArticle>,
    previousArticle?: WikiArticle | null,
    user?: UserProfile | null
  ): {
    canSave: boolean;
    rejectionReason?: string;
    sanitizedArticle: Partial<WikiArticle>;
    findings: BotFinding[];
  } {
    const config = this.getConfig();
    if (!config.globalEnabled) {
      return { canSave: true, sanitizedArticle: newArticle, findings: [] };
    }

    let modifiedArticle = { ...newArticle };
    const allFindings: BotFinding[] = [];

    // 1. Anti-Vandalismo
    if (config.bots['anti-vandalism']?.enabled) {
      const vFindings = this.inspectVandalism(newArticle, previousArticle);
      allFindings.push(...vFindings);

      const criticalVandalism = vFindings.find((f) => f.severity === 'critical');
      if (criticalVandalism && config.bots['anti-vandalism']?.autoFix) {
        this.saveFindings(allFindings);
        const authorRef: Partial<WikiArticle> = {
          ...previousArticle,
          ...modifiedArticle,
          autor: previousArticle?.autor || modifiedArticle.autor || user?.displayName || user?.username,
          autorUid: previousArticle?.autorUid || modifiedArticle.autorUid || user?.uid,
          autorEmail: previousArticle?.autorEmail || modifiedArticle.autorEmail || user?.email,
          historico: previousArticle?.historico || modifiedArticle.historico,
        };
        this.notifyArticleAuthorsFromFindings(allFindings, [authorRef], user).catch(() => {});
        return {
          canSave: false,
          rejectionReason: `Edição rejeitada pelo WikiBot-AntiVandalismo: ${criticalVandalism.summary}`,
          sanitizedArticle: previousArticle || newArticle,
          findings: allFindings,
        };
      }
    }

    // 2. Proteção LGPD
    if (config.bots['lgpd-moderator']?.enabled) {
      const lgpdResult = this.inspectLgpd(modifiedArticle);
      allFindings.push(...lgpdResult.findings);
      if (lgpdResult.hasViolations && config.bots['lgpd-moderator']?.autoFix) {
        modifiedArticle.descricao = lgpdResult.sanitizedDescription;
      }
    }

    // 3. Verificação de Citações
    if (config.bots['citation-verifier']?.enabled) {
      const cFindings = this.inspectCitations(modifiedArticle);
      allFindings.push(...cFindings);
    }

    // 4. Categorização
    if (config.bots['categorization']?.enabled) {
      const catResult = this.inspectCategorization(modifiedArticle);
      allFindings.push(...catResult.findings);
      if (catResult.suggestedCategory && (!modifiedArticle.categoria || modifiedArticle.categoria === 'Geral')) {
        modifiedArticle.categoria = catResult.suggestedCategory;
      }
    }

    // 5. Sentinela de Usuário
    if (config.bots['user-abuse-sentinel']?.enabled && user) {
      this.inspectUserContribution(user, allFindings, modifiedArticle.titulo || 'Verbete');
    }

    // 6. Robôs Anti-Spam (WAL.18.C.1234.7EA)
    const spamFindings = this.inspectSpam(modifiedArticle, previousArticle);
    if (spamFindings.length > 0) {
      allFindings.push(...spamFindings);
    }

    this.saveFindings(allFindings);

    if (allFindings.length > 0) {
      const authorRef: Partial<WikiArticle> = {
        ...previousArticle,
        ...modifiedArticle,
        autor: previousArticle?.autor || modifiedArticle.autor || user?.displayName || user?.username,
        autorUid: previousArticle?.autorUid || modifiedArticle.autorUid || user?.uid,
        autorEmail: previousArticle?.autorEmail || modifiedArticle.autorEmail || user?.email,
        historico: previousArticle?.historico || modifiedArticle.historico,
      };
      this.notifyArticleAuthorsFromFindings(allFindings, [authorRef], user).catch((err) => {
        console.warn('[BotAgentService] Falha não bloqueante ao postar aviso de bot no User_talk:', err);
      });
    }

    return {
      canSave: true,
      sanitizedArticle: modifiedArticle,
      findings: allFindings,
    };
  }

  /**
   * Bot Anti-Spam de Links e Domínios (WAL.18.C.1234.7EA)
   */
  static inspectSpamLinks(article: Partial<WikiArticle>): BotFinding[] {
    const desc = article.descricao || '';
    const findings: BotFinding[] = [];
    const now = new Date().toISOString();
    const articleId = article.id || 'temp';
    const articleTitle = article.titulo || 'Sem título';

    const urls = desc.match(/https?:\/\/[^\s\]\)"'<>]+/gi) || [];
    const shortenerRegex = /https?:\/\/(?:www\.)?(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|shorturl\.at|is\.gd|goo\.gl|rb\.gy|ow\.ly)\//i;
    const suspiciousTldRegex = /https?:\/\/[^\s/]*\.(xyz|click|top|loan|bet|casino|vip|shop|win|gq|tk|ml|cf)(?:\/|\b)/i;
    const affiliateRegex = /[?&](?:ref|aff|affiliate|promo|coupon|utm_source|invite|referral)=/i;

    const shorteners = urls.filter((u) => shortenerRegex.test(u));
    if (shorteners.length > 0) {
      findings.push({
        id: `spam-shortener-${articleId}-${Date.now()}`,
        botId: 'spam-links',
        articleId,
        articleTitle,
        pageUid: article.pageUid,
        severity: 'warning',
        issueType: 'spam_link_encurtador',
        summary: `Foram detectados ${shorteners.length} link(s) encurtado(s) que podem ocultar destinos de spam.`,
        details: 'Encurtadores de URL dificultam a verificação de confiabilidade da fonte.',
        detectedDataSnippet: shorteners[0].slice(0, 120),
        suggestedAction: 'Substitua encurtadores pela URL original de fontes confiáveis.',
        actionTaken: 'flagged',
        timestamp: now,
      });
    }

    const suspiciousDomains = urls.filter((u) => suspiciousTldRegex.test(u));
    if (suspiciousDomains.length > 0) {
      findings.push({
        id: `spam-tld-${articleId}-${Date.now()}`,
        botId: 'spam-links',
        articleId,
        articleTitle,
        pageUid: article.pageUid,
        severity: 'critical',
        issueType: 'spam_dominio_suspeito',
        summary: `Detectado(s) ${suspiciousDomains.length} link(s) para domínio(s) com extensão de alto risco de spam.`,
        details: 'Extensões como .xyz, .click, .bet, .top ou .loan são frequentemente associadas a propaganda ou golpes.',
        detectedDataSnippet: suspiciousDomains[0].slice(0, 120),
        suggestedAction: 'Remova links para domínios suspeitos ou substitua por fontes verificáveis.',
        actionTaken: 'flagged',
        timestamp: now,
      });
    }

    const affiliateLinks = urls.filter((u) => affiliateRegex.test(u));
    if (affiliateLinks.length > 0) {
      findings.push({
        id: `spam-affiliate-${articleId}-${Date.now()}`,
        botId: 'spam-links',
        articleId,
        articleTitle,
        pageUid: article.pageUid,
        severity: 'warning',
        issueType: 'spam_link_afiliado',
        summary: `Detectado(s) ${affiliateLinks.length} link(s) com parâmetros de afiliado, cupom ou rastreamento comercial.`,
        details: 'Links de indicação/afiliado violam o caráter neutro e enciclopédico da WikiWorldWeb.',
        detectedDataSnippet: affiliateLinks[0].slice(0, 120),
        suggestedAction: 'Remova parâmetros de referência comercial (?ref=, ?utm_source=, etc.).',
        actionTaken: 'flagged',
        timestamp: now,
      });
    }

    const domainCounts = new Map<string, number>();
    for (const u of urls) {
      try {
        const host = new URL(u).hostname.toLowerCase().replace(/^www\./, '');
        domainCounts.set(host, (domainCounts.get(host) || 0) + 1);
      } catch {
        // Ignora URL malformada
      }
    }
    const repeatedEntry = Array.from(domainCounts.entries()).find(([, count]) => count >= 4);
    const plainLength = desc.replace(/https?:\/\/[^\s\]\)"'<>]+/gi, '').trim().length;
    if ((urls.length >= 6 && plainLength < 450) || repeatedEntry) {
      findings.push({
        id: `spam-linkdump-${articleId}-${Date.now()}`,
        botId: 'spam-links',
        articleId,
        articleTitle,
        pageUid: article.pageUid,
        severity: 'warning',
        issueType: 'spam_excesso_links',
        summary: repeatedEntry
          ? `O mesmo domínio "${repeatedEntry[0]}" foi repetido ${repeatedEntry[1]} vezes no artigo.`
          : `Excesso de links externos (${urls.length}) em relação ao volume de texto enciclopédico.`,
        details: 'Artigos com alta densidade de URLs ou repetição de um único domínio podem caracterizar link spam.',
        detectedDataSnippet: repeatedEntry ? repeatedEntry[0] : urls.slice(0, 2).join(', ').slice(0, 120),
        suggestedAction: 'Reduza os links externos mantendo apenas fontes relevantes.',
        actionTaken: 'flagged',
        timestamp: now,
      });
    }

    return findings;
  }

  /**
   * Bot Anti-Spam Promocional e Comercial (WAL.18.C.1234.7EA)
   */
  static inspectSpamPromo(article: Partial<WikiArticle>): BotFinding[] {
    const combined = `${article.titulo || ''}\n${article.descricao || ''}`;
    const normalized = combined
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    const findings: BotFinding[] = [];
    const now = new Date().toISOString();
    const articleId = article.id || 'temp';
    const articleTitle = article.titulo || 'Sem título';

    const promoPhrases = [
      'compre agora',
      'clique aqui',
      'desconto exclusivo',
      'promocao imperdivel',
      'ganhe dinheiro',
      'renda extra',
      'pix garantido',
      'aposte agora',
      'casa de apostas',
      'fale no whatsapp',
      'chame no whatsapp',
      'entre no telegram',
      'peca seu orcamento',
      'cupom de desconto',
      'frete gratis',
      'vagas limitadas',
      'buy now',
      'click here',
      'free money',
      'limited offer',
      'online casino',
      'bet365',
      'tigrinho',
      'fortune tiger',
    ];

    const matchedPhrases = promoPhrases.filter((phrase) => normalized.includes(phrase));
    if (matchedPhrases.length > 0) {
      findings.push({
        id: `spam-promo-phrase-${articleId}-${Date.now()}`,
        botId: 'spam-promo',
        articleId,
        articleTitle,
        pageUid: article.pageUid,
        severity: matchedPhrases.length >= 2 ? 'critical' : 'warning',
        issueType: 'spam_linguagem_promocional',
        summary: `Linguagem promocional/comercial detectada (${matchedPhrases.slice(0, 3).join(', ')}).`,
        details: 'A enciclopédia exige tom neutro e informativo, sem propaganda ou chamadas para ação comercial.',
        detectedDataSnippet: matchedPhrases.slice(0, 4).join(', '),
        suggestedAction: 'Reescreva o texto em tom enciclopédico neutro e remova expressões publicitárias.',
        actionTaken: 'flagged',
        timestamp: now,
      });
    }

    const messagingCta = /(?:wa\.me\/|api\.whatsapp\.com|t\.me\/|whatsapp\s*[:\-]?\s*\(?\d{2})/i.exec(combined);
    if (messagingCta) {
      findings.push({
        id: `spam-promo-cta-${articleId}-${Date.now()}`,
        botId: 'spam-promo',
        articleId,
        articleTitle,
        pageUid: article.pageUid,
        severity: 'warning',
        issueType: 'spam_contato_comercial',
        summary: 'Detectada divulgação direta de canal de mensagens (WhatsApp/Telegram) no artigo.',
        details: 'Convites para contato comercial direto costumam indicar autopromoção ou spam.',
        detectedDataSnippet: messagingCta[0].slice(0, 100),
        suggestedAction: 'Remova links ou números de contato direto promocional.',
        actionTaken: 'flagged',
        timestamp: now,
      });
    }

    const punctSpam = combined.match(/(!{3,}|\${3,})/g);
    const upperWords = (article.descricao || '')
      .split(/\s+/)
      .filter((w) => w.length >= 5 && w === w.toUpperCase() && /[A-ZÁÉÍÓÚÀÂÊÔÃÕÇ]{5,}/.test(w));
    if (punctSpam || upperWords.length >= 10) {
      findings.push({
        id: `spam-promo-shouting-${articleId}-${Date.now()}`,
        botId: 'spam-promo',
        articleId,
        articleTitle,
        pageUid: article.pageUid,
        severity: 'warning',
        issueType: 'spam_pontuacao_exagerada',
        summary: punctSpam
          ? 'Uso excessivo de exclamações ou símbolos monetários repetidos (!!! / $$$).'
          : `Uso exagerado de palavras em CAIXA ALTA (${upperWords.length} ocorrências).`,
        details: 'Padrões chamativos de pontuação ou maiúsculas são indicadores frequentes de spam.',
        detectedDataSnippet: punctSpam ? punctSpam[0] : upperWords.slice(0, 4).join(', '),
        suggestedAction: 'Use capitalização e pontuação padrão da língua portuguesa.',
        actionTaken: 'flagged',
        timestamp: now,
      });
    }

    return findings;
  }

  /**
   * Bot Anti-Spam de Conteúdo Repetitivo e Keyword Stuffing (WAL.18.C.1234.7EA)
   */
  static inspectSpamContent(article: Partial<WikiArticle>): BotFinding[] {
    const desc = (article.descricao || '').trim();
    const findings: BotFinding[] = [];
    const now = new Date().toISOString();
    const articleId = article.id || 'temp';
    const articleTitle = article.titulo || 'Sem título';

    if (!desc) return findings;

    // 1. Parágrafos exatamente duplicados
    const paragraphs = desc
      .split(/\n{2,}/)
      .map((p) => p.trim().toLowerCase().replace(/\s+/g, ' '))
      .filter((p) => p.length >= 35);
    const seenPara = new Map<string, number>();
    let duplicateParaSnippet = '';
    for (const p of paragraphs) {
      const next = (seenPara.get(p) || 0) + 1;
      seenPara.set(p, next);
      if (next >= 2 && !duplicateParaSnippet) {
        duplicateParaSnippet = p.slice(0, 90);
      }
    }
    if (duplicateParaSnippet) {
      findings.push({
        id: `spam-content-dup-${articleId}-${Date.now()}`,
        botId: 'spam-content',
        articleId,
        articleTitle,
        pageUid: article.pageUid,
        severity: 'warning',
        issueType: 'spam_conteudo_duplicado',
        summary: 'Detectado parágrafo idêntico repetido dentro do mesmo artigo.',
        details: 'Repetição literal de blocos de texto pode indicar preenchimento artificial ou spam.',
        detectedDataSnippet: `${duplicateParaSnippet}...`,
        suggestedAction: 'Remova parágrafos duplicados e mantenha texto original e conciso.',
        actionTaken: 'flagged',
        timestamp: now,
      });
    }

    // 2. Keyword stuffing (mesma palavra >= 5 chars com frequência anômala)
    const words = desc
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .match(/[a-z]{5,}/g) || [];
    if (words.length >= 30) {
      const stop = new Set([
        'sobre', 'entre', 'quando', 'onde', 'como', 'porque', 'para', 'pelos', 'pelas',
        'ainda', 'muito', 'todos', 'todas', 'mesmo', 'depois', 'antes', 'assim', 'outro',
        'outra', 'outros', 'outras', 'tambem', 'forma', 'parte', 'tempo', 'sendo', 'foram',
      ]);
      const counts = new Map<string, number>();
      for (const w of words) {
        if (stop.has(w)) continue;
        counts.set(w, (counts.get(w) || 0) + 1);
      }
      const worst = Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0];
      if (worst && worst[1] >= 12 && worst[1] / words.length >= 0.14) {
        findings.push({
          id: `spam-content-kw-${articleId}-${Date.now()}`,
          botId: 'spam-content',
          articleId,
          articleTitle,
          pageUid: article.pageUid,
          severity: 'warning',
          issueType: 'spam_keyword_stuffing',
          summary: `Possível repetição excessiva da palavra-chave "${worst[0]}" (${worst[1]} vezes / ${Math.round((worst[1] / words.length) * 100)}%).`,
          details: 'Keyword stuffing é uma técnica de spam usada para manipulação de buscas.',
          detectedDataSnippet: `${worst[0]} (${worst[1]}x)`,
          suggestedAction: 'Use sinônimos naturais e reduza a repetição da palavra.',
          actionTaken: 'flagged',
          timestamp: now,
        });
      }
    }

    // 3. Artigo curto que é basicamente só link/anúncio
    const urlCount = (desc.match(/https?:\/\/[^\s]+/gi) || []).length;
    const textWithoutUrls = desc.replace(/https?:\/\/[^\s]+/gi, '').trim();
    if (urlCount >= 1 && textWithoutUrls.length > 0 && textWithoutUrls.length < 40) {
      findings.push({
        id: `spam-content-tiny-link-${articleId}-${Date.now()}`,
        botId: 'spam-content',
        articleId,
        articleTitle,
        pageUid: article.pageUid,
        severity: 'warning',
        issueType: 'spam_pagina_link_curta',
        summary: 'O artigo contém apenas uma frase curta acompanhada de link externo.',
        details: 'Páginas criadas exclusivamente para divulgar um link são consideradas spam.',
        detectedDataSnippet: desc.slice(0, 100),
        suggestedAction: 'Desenvolva conteúdo enciclopédico substantivo com referências adequadas.',
        actionTaken: 'flagged',
        timestamp: now,
      });
    }

    return findings;
  }

  /**
   * Executa todos os robôs anti-spam habilitados sobre um artigo ao adicionar/editar.
   */
  static inspectSpam(
    article: Partial<WikiArticle>,
    _previousArticle?: Partial<WikiArticle> | null
  ): BotFinding[] {
    const config = this.getConfig();
    if (!config.globalEnabled) return [];
    const results: BotFinding[] = [];
    if (config.bots['spam-links']?.enabled !== false) {
      results.push(...this.inspectSpamLinks(article));
    }
    if (config.bots['spam-promo']?.enabled !== false) {
      results.push(...this.inspectSpamPromo(article));
    }
    if (config.bots['spam-content']?.enabled !== false) {
      results.push(...this.inspectSpamContent(article));
    }
    return results;
  }

  /**
   * Monta a predefinição {{Suspeita de spam|...}} inserida quando o editor ignora o alerta.
   */
  static buildSpamSuspectTemplate(findings: BotFinding[]): string {
    const botNames = Array.from(
      new Set(
        findings.map((f) => {
          const found = DEFAULT_BOT_USERS.find((b) => b.botId === f.botId);
          return found?.username || f.botId;
        })
      )
    );
    const reasons = Array.from(new Set(findings.map((f) => f.summary))).slice(0, 3);
    const dateLabel = this.formatMonthYearPtBr();
    const safeReasons = this.sanitizeTemplateArg(reasons.join(' • '));
    const safeBots = this.sanitizeTemplateArg(botNames.join(', '));
    return `{{Suspeita de spam|motivo=${safeReasons}|bots=${safeBots}|data=${dateLabel}}}`;
  }

  /**
   * Formata o aviso de bot usando a pré-definição oficial {{Aviso-bot|...}}
   */
  static formatBotWarningWikitext(finding: BotFinding, botUser?: WikiBotUser): string {
    const sanitizeParam = (v?: string | null): string =>
      String(v ?? '')
        .replace(/\{\{/g, '[')
        .replace(/\}\}/g, ']')
        .replace(/\|/g, '&#124;')
        .replace(/[\r\n]+/g, ' ')
        .trim();

    const botName = sanitizeParam(botUser?.username || `WikiBot-${finding.botId}`);
    const severityLabel =
      finding.severity === 'critical'
        ? 'crítico'
        : finding.severity === 'warning'
        ? 'aviso'
        : 'informativo';
    const actionLabelMap: Record<string, string> = {
      flagged: 'Sinalizado para revisão editorial',
      notified: 'Autor e moderação notificados',
      reverted: 'Edição bloqueada / revertida automaticamente',
      categorized: 'Categoria aplicada automaticamente',
      sanitized: 'Dados sensíveis sanitizados conforme LGPD',
      warned: 'Advertência registrada no histórico',
      quarantined: 'Artigo marcado em quarentena',
    };
    const amboxTipo =
      finding.severity === 'critical'
        ? 'exclusao'
        : finding.botId === 'lgpd-moderator'
        ? 'protecao'
        : finding.botId === 'categorization'
        ? 'noticia'
        : 'bot';
    const icon =
      finding.botId === 'anti-vandalism'
        ? '🛡️'
        : finding.botId === 'lgpd-moderator'
        ? '🔐'
        : finding.botId === 'citation-verifier'
        ? '📚'
        : finding.botId === 'broken-links'
        ? '🔗'
        : finding.botId === 'categorization'
        ? '🏷️'
        : '🤖';

    const formattedDate = new Date(finding.timestamp || Date.now()).toLocaleString('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    });

    const parts = [
      `bot=${botName}`,
      `artigo=${sanitizeParam(finding.articleTitle || 'Artigo')}`,
      `severidade=${severityLabel}`,
      `ocorrencia=${sanitizeParam(finding.summary)}`,
      ...(finding.details ? [`detalhes=${sanitizeParam(finding.details)}`] : []),
      ...(finding.actionTaken
        ? [`acao=${sanitizeParam(actionLabelMap[finding.actionTaken] || finding.actionTaken)}`]
        : []),
      ...(finding.suggestedAction ? [`sugestao=${sanitizeParam(finding.suggestedAction)}`] : []),
      `ambox_tipo=${amboxTipo}`,
      `icone=${icon}`,
      `data=${sanitizeParam(formattedDate)}`,
    ];

    return `{{Aviso-bot|${parts.join('|')}}}`;
  }

  /**
   * Insere avisos de bots na página de discussão (User_talk) do autor de cada artigo afetado
   */
  static async notifyArticleAuthorsFromFindings(
    findings: BotFinding[],
    articlesPool: Array<Partial<WikiArticle>> = [],
    fallbackUser?: UserProfile | null
  ): Promise<number> {
    if (!findings || findings.length === 0) return 0;

    const botUsers = this.getBotUsers();
    const articleById = new Map<string, Partial<WikiArticle>>();
    const articleByTitle = new Map<string, Partial<WikiArticle>>();

    for (const art of articlesPool) {
      if (art?.id) articleById.set(art.id, art);
      if (art?.titulo) articleByTitle.set(art.titulo.toLowerCase().trim(), art);
    }

    let postedCount = 0;
    const processedInBatch = new Set<string>();

    for (const finding of findings) {
      const batchKey = `${finding.botId}:${finding.articleId || finding.articleTitle}:${finding.issueType}`;
      if (processedInBatch.has(batchKey)) continue;
      processedInBatch.add(batchKey);

      const matchedArticle =
        (finding.articleId ? articleById.get(finding.articleId) : undefined) ||
        (finding.articleTitle ? articleByTitle.get(finding.articleTitle.toLowerCase().trim()) : undefined) ||
        (articlesPool.length === 1 ? articlesPool[0] : undefined);

      const targetArticle: Partial<WikiArticle> & { titulo: string } = {
        ...matchedArticle,
        id: matchedArticle?.id || (finding.articleId !== 'temp' ? finding.articleId : undefined),
        titulo: matchedArticle?.titulo || finding.articleTitle || 'Artigo',
        autor: matchedArticle?.autor || fallbackUser?.displayName || fallbackUser?.username || 'Autor WikiWorldWeb',
        autorUid: matchedArticle?.autorUid || fallbackUser?.uid,
        autorEmail: matchedArticle?.autorEmail || fallbackUser?.email,
      };

      const botUser = botUsers.find((b) => b.botId === finding.botId);
      const botUsername = botUser?.username || `WikiBot-${finding.botId}`;
      const wikitext = this.formatBotWarningWikitext(finding, botUser);
      const dedupKey = `bot:${finding.botId}:${targetArticle.id || targetArticle.titulo}:${finding.issueType}`;

      try {
        const target = await StorageService.resolveArticleAuthorTarget(targetArticle);
        const beforeIds = new Set(
          StorageService.getUserTalkMessages(target.uid).map((m) => m.id)
        );

        const postedMsg = await StorageService.postWarningToAuthorTalkPage({
          article: targetArticle,
          targetUid: target.uid,
          targetUsername: target.username,
          titulo: `🤖 Aviso de Bot (${botUsername}): ${targetArticle.titulo}`,
          conteudo: wikitext,
          tipo: 'aviso_bot',
          senderName: botUsername,
          senderRole: 'bot',
          isBotNotice: true,
          botId: finding.botId,
          templateName: 'Aviso-bot',
          changeType: finding.issueType,
          dedupKey,
          dedupWindowMs: 10 * 60 * 1000,
        });

        if (postedMsg && !beforeIds.has(postedMsg.id)) {
          postedCount++;
        }
      } catch (err) {
        console.warn('[BotAgentService] Erro ao inserir aviso de bot na discussão do autor:', err);
      }
    }

    return postedCount;
  }

  /**
   * =========================================================================
   * MOTOR DE VARREDURA COM CONDIÇÕES DE BUSCA (4.1.1.1JE.1)
   * =========================================================================
   */
  static async runScan(
    articles: WikiArticle[],
    condition: BotScanCondition
  ): Promise<BotScanSummary> {
    const startedAt = new Date().toISOString();
    const findings: BotFinding[] = [];

    // Filtra artigos de acordo com as condições de busca especificadas
    let targetArticles = [...articles];

    if (condition.query && condition.query.trim()) {
      const q = condition.query.toLowerCase().trim();
      targetArticles = targetArticles.filter(
        (a) =>
          a.titulo.toLowerCase().includes(q) ||
          (a.descricao && a.descricao.toLowerCase().includes(q))
      );
    }

    if (condition.categoryFilter && condition.categoryFilter !== 'all') {
      targetArticles = targetArticles.filter((a) => a.categoria === condition.categoryFilter);
    }

    if (condition.pageUidFilter && condition.pageUidFilter !== 'all') {
      targetArticles = targetArticles.filter((a) => a.pageUid === condition.pageUidFilter);
    }

    if (condition.limitArticles && condition.limitArticles > 0) {
      targetArticles = targetArticles.slice(0, condition.limitArticles);
    }

    // Executa os robôs selecionados em cada artigo
    for (const art of targetArticles) {
      // Citações
      if (condition.selectedBots.includes('citation-verifier')) {
        findings.push(...this.inspectCitations(art));
      }

      // Vandalismo
      if (condition.selectedBots.includes('anti-vandalism')) {
        findings.push(...this.inspectVandalism(art, null));
      }

      // Categorização
      if (condition.selectedBots.includes('categorization')) {
        const catRes = this.inspectCategorization(art);
        findings.push(...catRes.findings);
      }

      // Qualidade
      if (condition.selectedBots.includes('quality-audit')) {
        const qRes = this.inspectQuality(art);
        findings.push(...qRes.findings);
      }

      // Links Quebrados
      if (condition.selectedBots.includes('broken-links')) {
        findings.push(...this.inspectBrokenLinks(art));
      }

      // LGPD
      if (condition.selectedBots.includes('lgpd-moderator')) {
        const lgpdRes = this.inspectLgpd(art);
        findings.push(...lgpdRes.findings);
      }

      // Anti-Spam (WAL.18.C.1234.7EA)
      if (condition.selectedBots.includes('spam-links')) {
        findings.push(...this.inspectSpamLinks(art));
      }
      if (condition.selectedBots.includes('spam-promo')) {
        findings.push(...this.inspectSpamPromo(art));
      }
      if (condition.selectedBots.includes('spam-content')) {
        findings.push(...this.inspectSpamContent(art));
      }
    }

    // Filtro por severidade mínima se configurada
    let filteredFindings = findings;
    if (condition.minSeverity) {
      const ranks: Record<BotSeverity, number> = { info: 1, warning: 2, critical: 3 };
      const minRank = ranks[condition.minSeverity];
      filteredFindings = findings.filter((f) => ranks[f.severity] >= minRank);
    }

    const finishedAt = new Date().toISOString();
    const criticalCount = filteredFindings.filter((f) => f.severity === 'critical').length;
    const warningCount = filteredFindings.filter((f) => f.severity === 'warning').length;

    this.saveFindings(filteredFindings);

    const talkWarningsPostedCount = await this.notifyArticleAuthorsFromFindings(
      filteredFindings,
      targetArticles
    );

    const summary: BotScanSummary = {
      scanId: `scan-${Date.now()}`,
      startedAt,
      finishedAt,
      articlesScanned: targetArticles.length,
      findingsCount: filteredFindings.length,
      criticalIssuesCount: criticalCount,
      warningsCount: warningCount,
      actionsTakenCount: filteredFindings.filter((f) => f.actionTaken && f.actionTaken !== 'flagged').length,
      talkWarningsPostedCount,
      findings: filteredFindings,
    };

    return summary;
  }

  /**
   * Salva e acumula os achados no histórico de auditoria
   */
  static saveFindings(newFindings: BotFinding[]): void {
    if (!newFindings || newFindings.length === 0) return;
    try {
      const stored = localStorage.getItem(BOT_FINDINGS_KEY);
      const existing: BotFinding[] = stored ? JSON.parse(stored) : [];
      // Mantém até 300 achados recentes
      const merged = [...newFindings, ...existing].slice(0, 300);
      localStorage.setItem(BOT_FINDINGS_KEY, JSON.stringify(merged));
    } catch {
      // Ignora erro
    }
  }

  /**
   * Obtém os achados recentes do histórico
   */
  static getFindings(): BotFinding[] {
    try {
      const stored = localStorage.getItem(BOT_FINDINGS_KEY);
      if (stored) return JSON.parse(stored);
    } catch {
      // Ignora erro
    }
    return [];
  }

  /**
   * Limpa os achados do histórico
   */
  static clearFindings(): void {
    localStorage.removeItem(BOT_FINDINGS_KEY);
  }

  /**
   * =========================================================================
   * AUDITORIA MANUAL AVANÇADA & INSERÇÃO DE PRÉ-DEFINIÇÕES DE AVISO NA PÁGINA
   * =========================================================================
   */
  static readonly IRREGULARITY_PREDEFINITION_RULES: IrregularityPredefinitionRule[] = [
    {
      id: 'rule-ausencia-fontes',
      issueType: 'ausencia_de_fontes',
      botId: 'citation-verifier',
      templateName: 'Sem-fontes',
      familyKey: 'citations-missing',
      aliases: [
        'sem fontes',
        'mais fontes',
        'carece de fontes',
        'sem referencias',
        'sem fonte',
        'citacao necessaria',
      ],
      amboxKeywords: ['nao cita fontes', 'sem fontes', 'carece de fontes', 'fontes confiaveis', 'adicionar citacoes'],
      placement: 'top',
      label: 'Ausência de fontes verificáveis',
    },
    {
      id: 'rule-fonte-suspeita',
      issueType: 'fonte_suspeita',
      botId: 'citation-verifier',
      templateName: 'Mais fontes',
      familyKey: 'citations-suspicious',
      aliases: ['mais fontes', 'sem fontes', 'fonte suspeita', 'fontes suspeitas', 'carece de fontes'],
      amboxKeywords: ['fontes adicionais', 'dominio suspeito', 'substituir por fonte', 'fontes suspeitas'],
      placement: 'top',
      label: 'Fonte com domínio suspeito ou de teste',
    },
    {
      id: 'rule-artigo-curto',
      issueType: 'artigo_muito_curto',
      botId: 'quality-audit',
      templateName: 'Esboço',
      familyKey: 'quality-stub',
      aliases: ['esboco', 'stub', 'artigo curto', 'minimo'],
      amboxKeywords: ['esboco', 'muito curto', 'expandir este artigo'],
      placement: 'bottom',
      label: 'Artigo em esboço / conteúdo insuficiente',
    },
    {
      id: 'rule-falta-secoes',
      issueType: 'falta_de_secoes',
      botId: 'quality-audit',
      templateName: 'Revisão',
      familyKey: 'quality-revision',
      aliases: ['revisao', 'reciclagem', 'carece de revisao', 'wikificacao', 'contextualizar'],
      amboxKeywords: ['revisao editorial', 'necessita de revisao', 'divisao em secoes', 'wikificacao', 'formatacao'],
      placement: 'top',
      label: 'Falta de estruturação / revisão editorial',
    },
    {
      id: 'rule-sintaxe-incompleta',
      issueType: 'sintaxe_incompleta',
      botId: 'quality-audit',
      templateName: 'Revisão',
      familyKey: 'quality-revision',
      aliases: ['revisao', 'reciclagem', 'carece de revisao', 'wikificacao'],
      amboxKeywords: ['revisao editorial', 'necessita de revisao', 'sintaxe', 'wikitexto'],
      placement: 'top',
      label: 'Erro de sintaxe de wikitexto ou referências',
    },
    {
      id: 'rule-categoria-ausente',
      issueType: 'categoria_ausente',
      botId: 'categorization',
      templateName: 'Sem-categoria',
      familyKey: 'categorization-missing',
      aliases: ['sem categoria', 'categorizar', 'sem cat', 'uncategorized'],
      amboxKeywords: ['sem categoria', 'categorizacao', 'necessita de categorizacao'],
      placement: 'top',
      label: 'Artigo sem categoria temática',
    },
    {
      id: 'rule-link-inseguro',
      issueType: 'link_http_inseguro',
      botId: 'broken-links',
      templateName: 'Links-quebrados',
      familyKey: 'broken-links',
      aliases: ['links quebrados', 'link quebrado', 'ligacao inativa', 'link inativo', 'dead link'],
      amboxKeywords: ['links externos', 'links quebrados', 'link quebrado', 'protocolo http', 'url'],
      placement: 'top',
      label: 'Link externo HTTP não criptografado',
    },
    {
      id: 'rule-link-pontuacao',
      issueType: 'link_com_pontuacao',
      botId: 'broken-links',
      templateName: 'Links-quebrados',
      familyKey: 'broken-links',
      aliases: ['links quebrados', 'link quebrado', 'ligacao inativa', 'link inativo', 'dead link'],
      amboxKeywords: ['links externos', 'links quebrados', 'link quebrado', 'pontuacao', 'url'],
      placement: 'top',
      label: 'Link externo com pontuação anexada',
    },
    {
      id: 'rule-vandalismo-flood',
      issueType: 'flood_de_caracteres',
      botId: 'anti-vandalism',
      templateName: 'Aviso-vandalismo',
      familyKey: 'vandalism',
      aliases: ['aviso vandalismo', 'revisao vandalismo', 'vandalismo', 'revisao'],
      amboxKeywords: ['vandalismo', 'integridade', 'repeticao anomala', 'texto de teste'],
      placement: 'top',
      label: 'Suspeita de spam / flood de caracteres',
    },
    {
      id: 'rule-vandalismo-remocao',
      issueType: 'remocao_massiva',
      botId: 'anti-vandalism',
      templateName: 'Aviso-vandalismo',
      familyKey: 'vandalism',
      aliases: ['aviso vandalismo', 'revisao vandalismo', 'vandalismo', 'revisao'],
      amboxKeywords: ['vandalismo', 'esvaziamento', 'integridade'],
      placement: 'top',
      label: 'Suspeita de esvaziamento de conteúdo',
    },
    {
      id: 'rule-lgpd-cpf',
      issueType: 'cpf_detectado',
      botId: 'lgpd-moderator',
      templateName: 'Alerta-LGPD',
      familyKey: 'lgpd',
      aliases: ['alerta lgpd', 'lgpd', 'dados pessoais'],
      amboxKeywords: ['lgpd', '13.709', 'dados pessoais', 'dado pessoal'],
      placement: 'top',
      label: 'Exposição potencial de CPF (LGPD)',
    },
    {
      id: 'rule-lgpd-cnpj',
      issueType: 'cnpj_detectado',
      botId: 'lgpd-moderator',
      templateName: 'Alerta-LGPD',
      familyKey: 'lgpd',
      aliases: ['alerta lgpd', 'lgpd', 'dados pessoais'],
      amboxKeywords: ['lgpd', '13.709', 'dados pessoais', 'cnpj'],
      placement: 'top',
      label: 'Registro de CNPJ detectado (LGPD)',
    },
    {
      id: 'rule-lgpd-cartao',
      issueType: 'cartao_credito_detectado',
      botId: 'lgpd-moderator',
      templateName: 'Alerta-LGPD',
      familyKey: 'lgpd',
      aliases: ['alerta lgpd', 'lgpd', 'dados pessoais'],
      amboxKeywords: ['lgpd', '13.709', 'cartao', 'dado financeiro'],
      placement: 'top',
      label: 'Exposição potencial de cartão bancário (LGPD)',
    },
    {
      id: 'rule-lgpd-email',
      issueType: 'email_privado_detectado',
      botId: 'lgpd-moderator',
      templateName: 'Alerta-LGPD',
      familyKey: 'lgpd',
      aliases: ['alerta lgpd', 'lgpd', 'dados pessoais'],
      amboxKeywords: ['lgpd', '13.709', 'e-mail pessoal', 'dados pessoais'],
      placement: 'top',
      label: 'Exposição de e-mail pessoal (LGPD)',
    },
    {
      id: 'rule-spam-links',
      issueType: 'spam_link_encurtador',
      botId: 'spam-links',
      templateName: 'Suspeita de spam',
      familyKey: 'spam',
      aliases: ['suspeita de spam', 'possivel spam', 'spam', 'aviso spam'],
      amboxKeywords: ['suspeita de spam', 'possivel spam', 'promocional'],
      placement: 'top',
      label: 'Links encurtados / suspeitos (Spam)',
    },
    {
      id: 'rule-spam-tld',
      issueType: 'spam_dominio_suspeito',
      botId: 'spam-links',
      templateName: 'Suspeita de spam',
      familyKey: 'spam',
      aliases: ['suspeita de spam', 'possivel spam', 'spam', 'aviso spam'],
      amboxKeywords: ['suspeita de spam', 'possivel spam', 'promocional'],
      placement: 'top',
      label: 'Domínio de alto risco de spam',
    },
    {
      id: 'rule-spam-affiliate',
      issueType: 'spam_link_afiliado',
      botId: 'spam-links',
      templateName: 'Suspeita de spam',
      familyKey: 'spam',
      aliases: ['suspeita de spam', 'possivel spam', 'spam', 'aviso spam'],
      amboxKeywords: ['suspeita de spam', 'possivel spam', 'promocional'],
      placement: 'top',
      label: 'Link de afiliado/rastreamento comercial',
    },
    {
      id: 'rule-spam-linkdump',
      issueType: 'spam_excesso_links',
      botId: 'spam-links',
      templateName: 'Suspeita de spam',
      familyKey: 'spam',
      aliases: ['suspeita de spam', 'possivel spam', 'spam', 'aviso spam'],
      amboxKeywords: ['suspeita de spam', 'possivel spam', 'promocional'],
      placement: 'top',
      label: 'Excesso ou repetição de links externos',
    },
    {
      id: 'rule-spam-promo-phrase',
      issueType: 'spam_linguagem_promocional',
      botId: 'spam-promo',
      templateName: 'Suspeita de spam',
      familyKey: 'spam',
      aliases: ['suspeita de spam', 'possivel spam', 'spam', 'aviso spam'],
      amboxKeywords: ['suspeita de spam', 'possivel spam', 'promocional'],
      placement: 'top',
      label: 'Linguagem promocional ou comercial (Spam)',
    },
    {
      id: 'rule-spam-promo-cta',
      issueType: 'spam_contato_comercial',
      botId: 'spam-promo',
      templateName: 'Suspeita de spam',
      familyKey: 'spam',
      aliases: ['suspeita de spam', 'possivel spam', 'spam', 'aviso spam'],
      amboxKeywords: ['suspeita de spam', 'possivel spam', 'promocional'],
      placement: 'top',
      label: 'Divulgação de WhatsApp/Telegram comercial',
    },
    {
      id: 'rule-spam-promo-shouting',
      issueType: 'spam_pontuacao_exagerada',
      botId: 'spam-promo',
      templateName: 'Suspeita de spam',
      familyKey: 'spam',
      aliases: ['suspeita de spam', 'possivel spam', 'spam', 'aviso spam'],
      amboxKeywords: ['suspeita de spam', 'possivel spam', 'promocional'],
      placement: 'top',
      label: 'Pontuação ou caixa alta excessiva (Spam)',
    },
    {
      id: 'rule-spam-content-dup',
      issueType: 'spam_conteudo_duplicado',
      botId: 'spam-content',
      templateName: 'Suspeita de spam',
      familyKey: 'spam',
      aliases: ['suspeita de spam', 'possivel spam', 'spam', 'aviso spam'],
      amboxKeywords: ['suspeita de spam', 'possivel spam', 'promocional'],
      placement: 'top',
      label: 'Parágrafos duplicados (Spam)',
    },
    {
      id: 'rule-spam-content-kw',
      issueType: 'spam_keyword_stuffing',
      botId: 'spam-content',
      templateName: 'Suspeita de spam',
      familyKey: 'spam',
      aliases: ['suspeita de spam', 'possivel spam', 'spam', 'aviso spam'],
      amboxKeywords: ['suspeita de spam', 'possivel spam', 'promocional'],
      placement: 'top',
      label: 'Keyword stuffing detectado (Spam)',
    },
    {
      id: 'rule-spam-content-tiny',
      issueType: 'spam_pagina_link_curta',
      botId: 'spam-content',
      templateName: 'Suspeita de spam',
      familyKey: 'spam',
      aliases: ['suspeita de spam', 'possivel spam', 'spam', 'aviso spam'],
      amboxKeywords: ['suspeita de spam', 'possivel spam', 'promocional'],
      placement: 'top',
      label: 'Página curta apenas com link externo',
    },
  ];

  private static normalizeTemplateToken(raw: string): string {
    return (raw || '')
      .replace(/^:\s*/, '')
      .replace(/^(?:predefini[çc][ãa]o|template|mw)\s*:\s*/i, '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[-_\s]+/g, ' ')
      .trim();
  }

  private static normalizePlainSearchText(raw: string): string {
    return (raw || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Extrai todas as chamadas reais de pré-definições {{...}} presentes no wikitexto,
   * ignorando exemplos protegidos em <nowiki>, <code>, <pre>, <syntaxhighlight> e comentários HTML.
   */
  static extractExistingTemplateCalls(wikitext: string): Array<{
    raw: string;
    rawName: string;
    normalizedName: string;
    normalizedBody: string;
  }> {
    if (!wikitext) return [];

    const cleaned = wikitext
      .replace(/<nowiki>[\s\S]*?<\/nowiki>/gi, ' ')
      .replace(/<pre(?:\s+[^>]*)?>[\s\S]*?<\/pre>/gi, ' ')
      .replace(/<code(?:\s+[^>]*)?>[\s\S]*?<\/code>/gi, ' ')
      .replace(/<syntaxhighlight(?:\s+[^>]*)?>[\s\S]*?<\/syntaxhighlight>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ');

    const calls: Array<{
      raw: string;
      rawName: string;
      normalizedName: string;
      normalizedBody: string;
    }> = [];

    let i = 0;
    while (i < cleaned.length) {
      if (cleaned[i] === '{' && cleaned[i + 1] === '{') {
        if (cleaned[i + 2] === '{') {
          i += 3;
          continue;
        }
        let depth = 1;
        let j = i + 2;
        while (j < cleaned.length && depth > 0) {
          if (cleaned[j] === '{' && cleaned[j + 1] === '{') {
            depth++;
            j += 2;
          } else if (cleaned[j] === '}' && cleaned[j + 1] === '}') {
            depth--;
            j += 2;
          } else {
            j++;
          }
        }
        if (depth === 0) {
          const raw = cleaned.slice(i, j);
          const inner = cleaned.slice(i + 2, j - 2).trim();
          const pipeIdx = inner.indexOf('|');
          const rawName = (pipeIdx === -1 ? inner : inner.slice(0, pipeIdx)).trim();
          const body = pipeIdx === -1 ? '' : inner.slice(pipeIdx + 1);
          calls.push({
            raw,
            rawName,
            normalizedName: this.normalizeTemplateToken(rawName),
            normalizedBody: this.normalizePlainSearchText(body),
          });
          i = j;
          continue;
        }
      }
      i++;
    }

    return calls;
  }

  static getRuleForFinding(finding: BotFinding): IrregularityPredefinitionRule {
    const exact = this.IRREGULARITY_PREDEFINITION_RULES.find(
      (r) => r.issueType === finding.issueType && r.botId === finding.botId
    );
    if (exact) return exact;

    const byIssue = this.IRREGULARITY_PREDEFINITION_RULES.find((r) => r.issueType === finding.issueType);
    if (byIssue) return byIssue;

    return {
      id: `rule-generic-${finding.botId}`,
      issueType: finding.issueType,
      botId: finding.botId,
      templateName: 'Revisão',
      familyKey: `generic-${finding.botId}-${finding.issueType}`,
      aliases: ['revisao', 'aviso', 'ambox'],
      amboxKeywords: [this.normalizePlainSearchText(finding.summary)],
      placement: 'top',
      label: finding.summary,
    };
  }

  /**
   * Verifica se o wikitexto da página já contém uma pré-definição de aviso equivalente à irregularidade.
   */
  static hasExistingIrregularityNotice(
    wikitext: string,
    rule: IrregularityPredefinitionRule
  ): { alreadyHasNotice: boolean; matchedTemplate?: string } {
    const calls = this.extractExistingTemplateCalls(wikitext);
    const normalizedAliases = new Set(rule.aliases.map((a) => this.normalizeTemplateToken(a)));
    normalizedAliases.add(this.normalizeTemplateToken(rule.templateName));

    for (const call of calls) {
      if (normalizedAliases.has(call.normalizedName)) {
        return { alreadyHasNotice: true, matchedTemplate: call.raw };
      }
      if (['ambox', 'aviso', 'alerta', 'warning', 'nota'].includes(call.normalizedName)) {
        const hasKeyword = rule.amboxKeywords.some((kw) => {
          const normKw = this.normalizePlainSearchText(kw);
          return normKw.length >= 3 && call.normalizedBody.includes(normKw);
        });
        if (hasKeyword) {
          return { alreadyHasNotice: true, matchedTemplate: call.raw };
        }
      }
    }

    return { alreadyHasNotice: false };
  }

  private static sanitizeTemplateArg(value: string): string {
    return (value || '')
      .replace(/\{\{/g, '[')
      .replace(/\}\}/g, ']')
      .replace(/\|/g, '&#124;')
      .replace(/[\r\n]+/g, ' ')
      .trim();
  }

  private static formatMonthYearPtBr(date = new Date()): string {
    const months = [
      'Janeiro',
      'Fevereiro',
      'Março',
      'Abril',
      'Maio',
      'Junho',
      'Julho',
      'Agosto',
      'Setembro',
      'Outubro',
      'Novembro',
      'Dezembro',
    ];
    return `${months[date.getMonth()]} de ${date.getFullYear()}`;
  }

  /**
   * Gera a marcação Wikitext da pré-definição de aviso adequada para uma irregularidade detectada.
   */
  static buildProposedPredefinitionForFinding(
    finding: BotFinding,
    rule: IrregularityPredefinitionRule,
    options?: { suggestedCategory?: string; articleCategory?: string }
  ): string {
    const dateLabel = this.formatMonthYearPtBr();
    const motivo = this.sanitizeTemplateArg(finding.summary);

    if (rule.templateName === 'Esboço') {
      const catArg =
        options?.articleCategory && options.articleCategory !== 'Geral'
          ? this.sanitizeTemplateArg(options.articleCategory)
          : '';
      return catArg ? `{{Esboço|${catArg}}}` : '{{Esboço}}';
    }

    if (rule.templateName === 'Sem-categoria') {
      const sug = options?.suggestedCategory ? `|sugestao=${this.sanitizeTemplateArg(options.suggestedCategory)}` : '';
      return `{{Sem-categoria${sug}|motivo=${motivo}|data=${dateLabel}}}`;
    }

    return `{{${rule.templateName}|motivo=${motivo}|data=${dateLabel}}}`;
  }

  /**
   * Executa a verificação manual avançada sobre um conjunto de artigos e bots selecionados,
   * identificando quais irregularidades já possuem pré-definição na página e quais precisam de inserção.
   */
  static inspectArticlesManual(
    articles: WikiArticle[],
    options: {
      selectedBots: WikiBotId[];
      minSeverity?: BotSeverity;
      pages?: WikiPage[];
      currentUser?: UserProfile | null;
      query?: string;
      categoryFilter?: string;
      pageUidFilter?: string;
    }
  ): ManualArticleAuditResult[] {
    const {
      selectedBots,
      minSeverity = 'info',
      pages = [],
      currentUser = null,
      query = '',
      categoryFilter = 'all',
      pageUidFilter = 'all',
    } = options;

    const severityRank: Record<BotSeverity, number> = { info: 1, warning: 2, critical: 3 };
    const minRank = severityRank[minSeverity] || 1;
    const isModOrAdmin = currentUser?.role === 'admin' || currentUser?.role === 'moderador';
    const pageByUid = new Map<string, WikiPage>(pages.map((p) => [p.uid.toLowerCase(), p]));

    let targets = [...articles];
    if (query.trim()) {
      const q = this.normalizePlainSearchText(query);
      targets = targets.filter(
        (a) =>
          this.normalizePlainSearchText(a.titulo).includes(q) ||
          this.normalizePlainSearchText(a.descricao || '').includes(q) ||
          this.normalizePlainSearchText(a.categoria || '').includes(q)
      );
    }
    if (categoryFilter && categoryFilter !== 'all') {
      targets = targets.filter((a) => (a.categoria || 'Geral') === categoryFilter);
    }
    if (pageUidFilter && pageUidFilter !== 'all') {
      targets = targets.filter((a) => a.pageUid === pageUidFilter);
    }

    const auditedAt = new Date().toISOString();

    return targets.map((article) => {
      const rawFindings: BotFinding[] = [];
      let suggestedCategory: string | undefined;

      if (selectedBots.includes('citation-verifier')) {
        rawFindings.push(...this.inspectCitations(article));
      }

      if (selectedBots.includes('anti-vandalism')) {
        rawFindings.push(...this.inspectVandalism(article, null));
      }

      if (selectedBots.includes('categorization')) {
        const catRes = this.inspectCategorization(article);
        suggestedCategory = catRes.suggestedCategory;
        if (catRes.findings.length > 0) {
          rawFindings.push(...catRes.findings);
        } else {
          const hasInlineCat = /\[\[:?(?:Categoria|Category):[^\]]+\]\]/i.test(article.descricao || '');
          const currentCat = (article.categoria || '').trim();
          if ((!currentCat || currentCat === 'Geral') && !hasInlineCat) {
            rawFindings.push({
              id: `cat-missing-${article.id}-${Date.now()}`,
              botId: 'categorization',
              articleId: article.id,
              articleTitle: article.titulo,
              pageUid: article.pageUid,
              severity: 'info',
              issueType: 'categoria_ausente',
              summary: 'Artigo classificado apenas como "Geral" e sem [[Categoria:...]] explícita.',
              details: 'Recomenda-se atribuir uma categoria temática ou inserir ligação de categoria no rodapé.',
              suggestedAction: 'Definir categoria temática específica para facilitar a indexação.',
              actionTaken: 'flagged',
              timestamp: auditedAt,
            });
          }
        }
      }

      if (selectedBots.includes('quality-audit')) {
        const qRes = this.inspectQuality(article);
        rawFindings.push(...qRes.findings);

        // Checagem adicional de integridade de sintaxe em modo manual
        const desc = article.descricao || '';
        const openBraces = (desc.match(/\{\{/g) || []).length;
        const closeBraces = (desc.match(/\}\}/g) || []).length;
        const openRefs = (desc.match(/<ref(?:\s+[^>/]*)?>/gi) || []).length;
        const closeRefs = (desc.match(/<\/ref>/gi) || []).length;
        if (openBraces !== closeBraces || openRefs !== closeRefs) {
          rawFindings.push({
            id: `qual-syntax-${article.id}-${Date.now()}`,
            botId: 'quality-audit',
            articleId: article.id,
            articleTitle: article.titulo,
            pageUid: article.pageUid,
            severity: 'warning',
            issueType: 'sintaxe_incompleta',
            summary: `Possível marcação desbalanceada (${openBraces} "{{" vs ${closeBraces} "}}"; ${openRefs} "<ref>" vs ${closeRefs} "</ref>").`,
            details: 'Chaves de pré-definição ou tags <ref> abertas podem comprometer a renderização da página.',
            suggestedAction: 'Revisar fechamento de pré-definições e citações no editor wikitexto.',
            actionTaken: 'flagged',
            timestamp: auditedAt,
          });
        }
      }

      if (selectedBots.includes('broken-links')) {
        rawFindings.push(...this.inspectBrokenLinks(article));
      }

      if (selectedBots.includes('lgpd-moderator')) {
        const lgpdRes = this.inspectLgpd(article);
        rawFindings.push(...lgpdRes.findings);
      }

      if (selectedBots.includes('spam-links')) {
        rawFindings.push(...this.inspectSpamLinks(article));
      }
      if (selectedBots.includes('spam-promo')) {
        rawFindings.push(...this.inspectSpamPromo(article));
      }
      if (selectedBots.includes('spam-content')) {
        rawFindings.push(...this.inspectSpamContent(article));
      }

      const filteredFindings = rawFindings.filter((f) => (severityRank[f.severity] || 1) >= minRank);

      const irregularities: ManualIrregularityFinding[] = filteredFindings.map((finding) => {
        const rule = this.getRuleForFinding(finding);
        const check = this.hasExistingIrregularityNotice(article.descricao || '', rule);
        const proposedTemplateWikitext = this.buildProposedPredefinitionForFinding(finding, rule, {
          suggestedCategory,
          articleCategory: article.categoria,
        });
        return {
          finding,
          rule,
          proposedTemplateWikitext,
          alreadyHasNotice: check.alreadyHasNotice,
          matchedExistingTemplate: check.matchedTemplate,
        };
      });

      const targetPage = pageByUid.get((article.pageUid || '').toLowerCase());
      const isArticleLocked = !!article.isLocked || article.protectionLevel === 'moderators_only';
      const isPageLocked = !!targetPage?.isLocked;
      const isLocked = isArticleLocked || isPageLocked;
      const isLockedForCurrentUser = isLocked && !isModOrAdmin;
      const lockReason = isArticleLocked
        ? article.lockReason || 'Artigo protegido pela moderação'
        : isPageLocked
        ? targetPage?.lockReason || `Coleção "${targetPage?.titulo}" protegida pela moderação`
        : undefined;

      return {
        articleId: article.id,
        articleTitle: article.titulo,
        pageUid: article.pageUid,
        categoria: article.categoria,
        autor: article.autor,
        versao: article.versao || 1,
        isLocked,
        lockReason,
        isLockedForCurrentUser,
        auditedAt,
        botsExecuted: selectedBots,
        irregularities,
        missingCount: irregularities.filter((item) => !item.alreadyHasNotice).length,
        alreadyCoveredCount: irregularities.filter((item) => item.alreadyHasNotice).length,
      };
    });
  }

  /**
   * Monta o novo conteúdo do artigo inserindo apenas as pré-definições de aviso faltantes,
   * respeitando deduplicação por família de pré-definição e posicionamento limpo (topo ou rodapé).
   */
  static buildArticleWithInsertedNotices(
    currentContent: string,
    irregularities: ManualIrregularityFinding[]
  ): {
    updatedContent: string;
    insertedTemplates: string[];
    skippedAlreadyPresent: string[];
  } {
    const skippedAlreadyPresent: string[] = [];
    const groupedByFamily = new Map<
      string,
      { rule: IrregularityPredefinitionRule; items: ManualIrregularityFinding[] }
    >();

    for (const item of irregularities) {
      const recheck = this.hasExistingIrregularityNotice(currentContent, item.rule);
      if (item.alreadyHasNotice || recheck.alreadyHasNotice) {
        skippedAlreadyPresent.push(recheck.matchedTemplate || `{{${item.rule.templateName}}}`);
        continue;
      }
      const existingGroup = groupedByFamily.get(item.rule.familyKey);
      if (existingGroup) {
        existingGroup.items.push(item);
      } else {
        groupedByFamily.set(item.rule.familyKey, { rule: item.rule, items: [item] });
      }
    }

    const topTemplates: string[] = [];
    const bottomTemplates: string[] = [];
    const dateLabel = this.formatMonthYearPtBr();

    groupedByFamily.forEach(({ rule, items }) => {
      let templateTag = items[0].proposedTemplateWikitext;
      if (items.length > 1 && rule.templateName !== 'Esboço') {
        const distinctReasons = Array.from(
          new Set(items.map((it) => this.sanitizeTemplateArg(it.finding.summary)))
        ).slice(0, 3);
        const combinedReason = distinctReasons.join(' • ');
        templateTag = `{{${rule.templateName}|motivo=${combinedReason}|data=${dateLabel}}}`;
      }

      if (rule.placement === 'bottom') {
        bottomTemplates.push(templateTag);
      } else {
        topTemplates.push(templateTag);
      }
    });

    const insertedTemplates = [...topTemplates, ...bottomTemplates];
    if (insertedTemplates.length === 0) {
      return {
        updatedContent: currentContent,
        insertedTemplates: [],
        skippedAlreadyPresent,
      };
    }

    let nextContent = currentContent || '';

    // 1. Inserção no topo (respeitando eventual linha #REDIRECIONAMENTO / #REDIRECT)
    if (topTemplates.length > 0) {
      const topBlock = topTemplates.join('\n');
      const redirectMatch = nextContent.match(/^(\s*#(?:REDIRECIONAMENTO|REDIRECT)\s+\[\[[^\]]+\]\]\s*\n?)([\s\S]*)$/i);
      if (redirectMatch) {
        const redirectLine = redirectMatch[1].replace(/\s+$/, '');
        const rest = redirectMatch[2].replace(/^\n+/, '');
        nextContent = rest ? `${redirectLine}\n${topBlock}\n\n${rest}` : `${redirectLine}\n${topBlock}`;
      } else {
        const trimmedStart = nextContent.replace(/^\n+/, '');
        nextContent = trimmedStart ? `${topBlock}\n\n${trimmedStart}` : topBlock;
      }
    }

    // 2. Inserção no rodapé (ex: {{Esboço}} antes de categorias finais [[Categoria:...]])
    if (bottomTemplates.length > 0) {
      const bottomBlock = bottomTemplates.join('\n');
      const trailingCatsMatch = nextContent.match(/([\s\S]*?)\n*((?:\[\[:?(?:Categoria|Category):[^\]]+\]\]\s*)+)$/i);
      if (trailingCatsMatch && trailingCatsMatch[2].trim()) {
        const bodyPart = trailingCatsMatch[1].replace(/\s+$/, '');
        const catsPart = trailingCatsMatch[2].trim();
        nextContent = bodyPart ? `${bodyPart}\n\n${bottomBlock}\n\n${catsPart}` : `${bottomBlock}\n\n${catsPart}`;
      } else {
        const trimmedEnd = nextContent.replace(/\s+$/, '');
        nextContent = trimmedEnd ? `${trimmedEnd}\n\n${bottomBlock}` : bottomBlock;
      }
    }

    return {
      updatedContent: nextContent,
      insertedTemplates,
      skippedAlreadyPresent,
    };
  }

  /**
   * Aplica na página do artigo as pré-definições de aviso faltantes e registra histórico/aviso ao autor.
   */
  static async applyMissingIrregularityNotices(
    article: WikiArticle,
    irregularities: ManualIrregularityFinding[],
    user?: UserProfile | null
  ): Promise<ApplyIrregularityNoticesResult> {
    const previewBefore = article.descricao || '';
    const buildRes = this.buildArticleWithInsertedNotices(previewBefore, irregularities);

    if (buildRes.insertedTemplates.length === 0) {
      return {
        articleId: article.id,
        articleTitle: article.titulo,
        updated: false,
        insertedTemplates: [],
        skippedAlreadyPresent: buildRes.skippedAlreadyPresent,
        previewBefore,
        previewAfter: previewBefore,
        talkWarningsPostedCount: 0,
      };
    }

    try {
      const summaryTags = buildRes.insertedTemplates
        .map((t) => t.match(/^\{\{([^|}]+)/)?.[1]?.trim() || t)
        .join(', ');
      const editSummary = `WikiBot (Auditoria Manual): Inserida(s) pré-definição(ões) de aviso (${summaryTags})`;

      const saved = await StorageService.saveArticle(
        {
          id: article.id,
          pageUid: article.pageUid,
          titulo: article.titulo,
          descricao: buildRes.updatedContent,
          resumo: article.resumo,
          categoria: article.categoria,
          idioma: article.idioma,
          tags: article.tags,
        },
        user,
        editSummary,
        true
      );

      // Registra achados executados no histórico dos bots e notifica autor via {{Aviso-bot}} se aplicável
      const insertedFindings = irregularities
        .filter((it) => !it.alreadyHasNotice)
        .map((it) => ({
          ...it.finding,
          actionTaken: 'notified' as BotActionTaken,
          details: `${it.finding.details || it.finding.summary} | Pré-definição inserida na página: ${it.proposedTemplateWikitext}`,
        }));

      this.saveFindings(insertedFindings);
      const talkWarningsPostedCount = await this.notifyArticleAuthorsFromFindings(
        insertedFindings,
        [saved],
        user
      ).catch(() => 0);

      return {
        articleId: saved.id,
        articleTitle: saved.titulo,
        updated: true,
        insertedTemplates: buildRes.insertedTemplates,
        skippedAlreadyPresent: buildRes.skippedAlreadyPresent,
        previewBefore,
        previewAfter: saved.descricao,
        talkWarningsPostedCount,
      };
    } catch (err: any) {
      return {
        articleId: article.id,
        articleTitle: article.titulo,
        updated: false,
        insertedTemplates: [],
        skippedAlreadyPresent: buildRes.skippedAlreadyPresent,
        previewBefore,
        previewAfter: previewBefore,
        talkWarningsPostedCount: 0,
        error: err?.message || 'Não foi possível salvar a pré-definição na página do artigo.',
      };
    }
  }
}
