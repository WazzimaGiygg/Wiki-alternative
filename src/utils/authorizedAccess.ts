import { UserProfile, ViewMode, WikiArticle, WikiPage } from '../types';
import { getFriendlyUidLabel, resolveNavigationUid } from './urlRouter';

export type PageAccessLevel =
  | 'public'
  | 'authenticated'
  | 'checkuser'
  | 'arbcom'
  | 'moderator'
  | 'admin'
  | 'superadmin';

export type AuthorizationStatus =
  | 'authorized'
  | 'login_required'
  | 'restricted'
  | 'banned'
  | 'not_found';

export interface AuthorizedPageCatalogEntry {
  uid: string;
  view?: ViewMode;
  label: string;
  category: 'Geral' | 'Conta & Colaboração' | 'Governança & Mediação' | 'Administração';
  description: string;
  requiredLevel: PageAccessLevel;
}

export interface PageAuthorizationResult {
  uid: string;
  canonicalUid: string;
  label: string;
  status: AuthorizationStatus;
  allowed: boolean;
  requiredLevel: PageAccessLevel;
  reason: string;
  dedicatedLink: string;
  targetType:
    | 'view'
    | 'article'
    | 'article-title'
    | 'page'
    | 'category'
    | 'user'
    | 'file'
    | 'arbitration-case'
    | 'checkuser'
    | 'upload'
    | 'editor'
    | 'create-page'
    | 'diff'
    | 'not-found';
}

export const SUPERADMIN_EMAIL = 'pedrohenriquecardonaperes@gmail.com';

export const AUTHORIZED_ACCESS_LEVEL_LABELS: Record<PageAccessLevel, string> = {
  public: 'Acesso público',
  authenticated: 'Conta autenticada',
  checkuser: 'Equipe CheckUser ou Admin',
  arbcom: 'Conselho de Arbitragem (ArbCom) ou Admin',
  moderator: 'Moderador ou Admin',
  admin: 'Administrador',
  superadmin: 'Superadministrador verificado',
};

export const AUTHORIZED_PAGE_CATALOG: AuthorizedPageCatalogEntry[] = [
  {
    uid: 'hub',
    view: 'hub',
    label: 'Página Principal',
    category: 'Geral',
    description: 'Portal enciclopédico principal da WikiWorldWeb.',
    requiredLevel: 'public',
  },
  {
    uid: 'Special:Collections',
    view: 'collections',
    label: 'Coleções & Subcoleções',
    category: 'Geral',
    description: 'Navegue por todas as categorias, subcategorias e coleções.',
    requiredLevel: 'public',
  },
  {
    uid: 'Special:SpecialPages',
    view: 'special-pages',
    label: 'Páginas Especiais',
    category: 'Geral',
    description: 'Diretório de ferramentas, relatórios e módulos especiais.',
    requiredLevel: 'public',
  },
  {
    uid: 'Special:RecentChanges',
    view: 'recent-changes',
    label: 'Mudanças Recentes',
    category: 'Geral',
    description: 'Histórico público das edições mais recentes.',
    requiredLevel: 'public',
  },
  {
    uid: 'Special:Library',
    view: 'library',
    label: 'Wiki dos Livros & Periódicos',
    category: 'Geral',
    description: 'Acervo bibliográfico e consulta por ISBN/ISSN/DOI.',
    requiredLevel: 'public',
  },
  {
    uid: 'Special:Academic',
    view: 'academic',
    label: 'Wiki Universitário',
    category: 'Geral',
    description: 'Repositório acadêmico e avaliação por pares.',
    requiredLevel: 'public',
  },
  {
    uid: 'Special:News',
    view: 'news',
    label: 'Jornal de Notícias',
    category: 'Geral',
    description: 'Boletins, atualizações e reportagens comunitárias.',
    requiredLevel: 'public',
  },
  {
    uid: 'Special:SiteUpdates',
    view: 'site-updates',
    label: 'Notas de Atualização',
    category: 'Geral',
    description: 'Registro cronológico de melhorias e correções do sistema.',
    requiredLevel: 'public',
  },
  {
    uid: 'Special:Security',
    view: 'security',
    label: 'Segurança da Plataforma',
    category: 'Geral',
    description: 'Políticas de proteção de conta, dados e integridade.',
    requiredLevel: 'public',
  },
  {
    uid: 'Special:Privacy',
    view: 'privacy',
    label: 'Privacidade & Dossiê',
    category: 'Geral',
    description: 'Termos de proteção de dados e direitos LGPD.',
    requiredLevel: 'public',
  },
  {
    uid: 'Special:AuthorizedAccess',
    view: 'authorized-access',
    label: 'Link de Acesso Autorizado',
    category: 'Conta & Colaboração',
    description: 'Valide permissões e gere links diretos para qualquer página autorizada.',
    requiredLevel: 'public',
  },
  {
    uid: 'Special:Notifications',
    view: 'notifications',
    label: 'Notificações',
    category: 'Conta & Colaboração',
    description: 'Central privada de avisos, menções e respostas da sua conta.',
    requiredLevel: 'authenticated',
  },
  {
    uid: 'Special:Watchlist',
    view: 'watchlist',
    label: 'Páginas Vigiadas',
    category: 'Conta & Colaboração',
    description: 'Lista privada de artigos monitorados por você.',
    requiredLevel: 'authenticated',
  },
  {
    uid: 'Special:MyData',
    view: 'mydata',
    label: 'Meus Dados (LGPD)',
    category: 'Conta & Colaboração',
    description: 'Exportação e gestão dos seus dados pessoais.',
    requiredLevel: 'authenticated',
  },
  {
    uid: 'Special:Editor',
    view: 'editor',
    label: 'Editor Wikitext',
    category: 'Conta & Colaboração',
    description: 'Crie ou edite artigos enciclopédicos autorizados.',
    requiredLevel: 'authenticated',
  },
  {
    uid: 'Special:CreatePage',
    view: 'create-page',
    label: 'Criar Coleção',
    category: 'Conta & Colaboração',
    description: 'Abertura de novas coleções temáticas.',
    requiredLevel: 'authenticated',
  },
  {
    uid: 'Special:Upload',
    view: 'upload',
    label: 'Carregar Arquivo',
    category: 'Conta & Colaboração',
    description: 'Envio de imagens e documentos para o acervo.',
    requiredLevel: 'authenticated',
  },
  {
    uid: 'Special:AntiPlagio',
    view: 'antiplagio',
    label: 'Antiplágio & TCC (ABNT)',
    category: 'Conta & Colaboração',
    description: 'Seus relatórios privados de análise acadêmica.',
    requiredLevel: 'authenticated',
  },
  {
    uid: 'Special:ContactAdmin',
    view: 'contact-admin',
    label: 'Contato com Administração',
    category: 'Conta & Colaboração',
    description: 'Abertura e acompanhamento dos seus chamados de suporte.',
    requiredLevel: 'authenticated',
  },
  {
    uid: 'Special:Arbitration',
    view: 'arbitration',
    label: 'Conselho de Arbitragem (ArbCom)',
    category: 'Governança & Mediação',
    description: 'Consulta comunitária e gestão de casos pelo comitê ArbCom.',
    requiredLevel: 'public',
  },
  {
    uid: 'Special:PromotionRequests',
    view: 'promotion-requests',
    label: 'Pedidos de Promoção (RfA)',
    category: 'Governança & Mediação',
    description: 'Votações e avaliações comunitárias de cargos.',
    requiredLevel: 'public',
  },
  {
    uid: 'Special:UnblockRequests',
    view: 'unblock-requests',
    label: 'Pedidos de Desbloqueio',
    category: 'Governança & Mediação',
    description: 'Análise administrativa de recursos de bloqueio.',
    requiredLevel: 'moderator',
  },
  {
    uid: 'Special:BotIrregularidades',
    view: 'bot-audit',
    label: 'Auditoria Manual de Bots',
    category: 'Governança & Mediação',
    description: 'Verificação manual de irregularidades e avisos de bots.',
    requiredLevel: 'moderator',
  },
  {
    uid: 'Special:CheckUser',
    view: 'checkuser',
    label: 'CheckUser & Investigações',
    category: 'Administração',
    description: 'Auditoria restrita de logs técnicos e contas múltiplas.',
    requiredLevel: 'checkuser',
  },
  {
    uid: 'Special:AdminDashboard',
    view: 'admin-dashboard',
    label: 'Painel Administrativo',
    category: 'Administração',
    description: 'Central de moderação, configurações e governança.',
    requiredLevel: 'admin',
  },
  {
    uid: 'Special:ListUsers',
    view: 'admin-users',
    label: 'Gestão de Usuários',
    category: 'Administração',
    description: 'Gerenciamento de papéis, permissões e bloqueios.',
    requiredLevel: 'admin',
  },
  {
    uid: 'Special:Bureaucrats',
    view: 'admin-council',
    label: 'Conselho de Burocratas',
    category: 'Administração',
    description: 'Deliberações de burocratas e promoções sensíveis.',
    requiredLevel: 'admin',
  },
  {
    uid: 'Special:DataRemovalRequests',
    view: 'admin-data-removal',
    label: 'Solicitações de Remoção de Dados',
    category: 'Administração',
    description: 'Fila administrativa de pedidos LGPD.',
    requiredLevel: 'admin',
  },
  {
    uid: 'Special:Extensions',
    view: 'admin-extensions',
    label: 'Extensões do Sistema',
    category: 'Administração',
    description: 'Controle e ativação de extensões da plataforma.',
    requiredLevel: 'admin',
  },
  {
    uid: 'Special:Templates',
    view: 'admin-templates',
    label: 'Predefinições (Templates)',
    category: 'Administração',
    description: 'Gestão editorial de templates e infoboxes.',
    requiredLevel: 'admin',
  },
  {
    uid: 'Special:AdminFirebase',
    view: 'admin-firebase',
    label: 'Console de Segurança Firebase',
    category: 'Administração',
    description: 'Configuração interna, regras e backups restritos ao superadmin.',
    requiredLevel: 'superadmin',
  },
];

const VIEW_ACCESS_LEVELS: Partial<Record<ViewMode, PageAccessLevel>> = {
  'admin-firebase': 'superadmin',
  'admin-dashboard': 'admin',
  'admin-users': 'admin',
  'admin-council': 'admin',
  'admin-data-removal': 'admin',
  'admin-extensions': 'admin',
  'admin-templates': 'admin',
  checkuser: 'checkuser',
  'unblock-requests': 'moderator',
  'bot-audit': 'moderator',
  notifications: 'authenticated',
  watchlist: 'authenticated',
  mydata: 'authenticated',
  editor: 'authenticated',
  'create-page': 'authenticated',
  'create-article': 'authenticated',
  upload: 'authenticated',
  'contact-admin': 'authenticated',
  'gemini-notebook': 'authenticated',
  antiplagio: 'authenticated',
};

export interface UserAccessContext {
  isAuthenticated: boolean;
  isBanned: boolean;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isModerator: boolean;
  isCheckUser: boolean;
  isArbCom: boolean;
  canEdit: boolean;
  roleLabel: string;
}

export function getUserAccessContext(
  user: UserProfile | null | undefined,
  options?: { emailVerified?: boolean }
): UserAccessContext {
  if (!user || user.isGuest || !user.uid) {
    return {
      isAuthenticated: false,
      isBanned: false,
      isSuperAdmin: false,
      isAdmin: false,
      isModerator: false,
      isCheckUser: false,
      isArbCom: false,
      canEdit: false,
      roleLabel: 'Visitante',
    };
  }

  const role = String(user.role || '').toLowerCase();
  const group = String(user.group || '').toLowerCase();
  const emailVerified = options?.emailVerified ?? false;
  const isVerifiedFounder =
    user.email === SUPERADMIN_EMAIL && emailVerified === true;

  const isSuperAdmin = Boolean(
    isVerifiedFounder ||
      role === 'superadmin' ||
      group === 'superadmin' ||
      user.isFoundingBureaucrat === true
  );

  const isAdmin = Boolean(
    isSuperAdmin ||
      role === 'admin' ||
      role === 'administrador' ||
      group === 'admin' ||
      group === 'administrador' ||
      (user.permissions as unknown as Record<string, unknown> | undefined)?.isAdmin === true
  );

  const isModerator = Boolean(
    isAdmin ||
      role === 'moderador' ||
      role === 'moderator' ||
      group === 'moderador' ||
      group === 'moderator'
  );

  const isCheckUser = Boolean(
    isAdmin || role === 'checkuser' || group === 'checkuser'
  );

  const isArbCom = Boolean(
    isAdmin ||
      role === 'arbcom' ||
      role === 'arbitrador' ||
      group === 'arbcom' ||
      group === 'arbitrador'
  );

  const isBanned = Boolean(user.isBanned);
  const canEdit = !isBanned && user.permissions?.canEdit !== false;

  let roleLabel = 'Conta autenticada';
  if (isSuperAdmin) roleLabel = 'Superadministrador';
  else if (isAdmin) roleLabel = 'Administrador';
  else if (isModerator) roleLabel = 'Moderador';
  else if (isCheckUser) roleLabel = 'CheckUser';
  else if (isArbCom) roleLabel = 'ArbCom';
  else if (role === 'editor' || group === 'editor') roleLabel = 'Editor';
  else if (isBanned) roleLabel = 'Conta bloqueada';

  return {
    isAuthenticated: true,
    isBanned,
    isSuperAdmin,
    isAdmin,
    isModerator,
    isCheckUser,
    isArbCom,
    canEdit,
    roleLabel,
  };
}

export function hasRequiredAccessLevel(
  level: PageAccessLevel,
  ctx: UserAccessContext
): boolean {
  switch (level) {
    case 'public':
      return true;
    case 'authenticated':
      return ctx.isAuthenticated && !ctx.isBanned;
    case 'checkuser':
      return ctx.isCheckUser;
    case 'arbcom':
      return ctx.isArbCom;
    case 'moderator':
      return ctx.isModerator;
    case 'admin':
      return ctx.isAdmin;
    case 'superadmin':
      return ctx.isSuperAdmin;
    default:
      return false;
  }
}

export function buildDedicatedAuthorizedLink(uid: string): string {
  const cleanUid = (uid || 'hub').trim() || 'hub';
  const query = `/?uid=${encodeURIComponent(cleanUid)}&access=direct`;
  if (typeof window === 'undefined') return query;
  try {
    return `${window.location.origin}${query}`;
  } catch {
    return query;
  }
}

export function getRequiredLevelForView(view: ViewMode): PageAccessLevel {
  return VIEW_ACCESS_LEVELS[view] || 'public';
}

export function evaluatePageAuthorization(
  rawUid: string,
  user: UserProfile | null | undefined,
  articles: WikiArticle[],
  pages: WikiPage[],
  options?: { emailVerified?: boolean }
): PageAuthorizationResult {
  const cleanUid = (rawUid || '').trim() || 'hub';
  const ctx = getUserAccessContext(user, options);

  if (cleanUid === 'hub' || cleanUid === 'home') {
    return {
      uid: cleanUid,
      canonicalUid: 'hub',
      label: 'Página Principal',
      status: 'authorized',
      allowed: true,
      requiredLevel: 'public',
      reason: 'Página pública acessível para todos os visitantes.',
      dedicatedLink: buildDedicatedAuthorizedLink('hub'),
      targetType: 'view',
    };
  }

  const target = resolveNavigationUid(cleanUid, articles, pages);
  const dedicatedLink = buildDedicatedAuthorizedLink(cleanUid);

  if (target.type === 'not-found') {
    return {
      uid: cleanUid,
      canonicalUid: cleanUid,
      label: getFriendlyUidLabel(cleanUid),
      status: 'not_found',
      allowed: false,
      requiredLevel: 'public',
      reason: 'O identificador informado não corresponde a uma página registrada.',
      dedicatedLink,
      targetType: 'not-found',
    };
  }

  let requiredLevel: PageAccessLevel = 'public';
  let label = getFriendlyUidLabel(cleanUid);
  let canonicalUid = cleanUid;

  switch (target.type) {
    case 'view':
      requiredLevel = getRequiredLevelForView(target.view);
      break;
    case 'checkuser':
      requiredLevel = 'checkuser';
      label = `CheckUser: ${target.target}`;
      canonicalUid = `CheckUser:${target.target}`;
      break;
    case 'upload':
      requiredLevel = 'authenticated';
      label = target.targetName ? `Carregar Arquivo: ${target.targetName}` : 'Carregar Arquivo';
      break;
    case 'create-page':
      requiredLevel = 'authenticated';
      label = 'Criar Coleção';
      canonicalUid = 'Special:CreatePage';
      break;
    case 'editor':
      requiredLevel = 'authenticated';
      label = target.title ? `Editor: ${target.title}` : 'Editor Wikitext';
      canonicalUid = target.articleId ? `Edit:${target.articleId}` : 'Special:Editor';
      break;
    case 'article': {
      const art = target.article || articles.find((a) => a.id === target.articleId);
      if (art) {
        label = art.titulo;
        canonicalUid = art.id;
      }
      requiredLevel = 'public';
      break;
    }
    case 'page': {
      const pg = pages.find((p) => p.uid === target.pageUid);
      if (pg) {
        label = pg.titulo || pg.uid;
        canonicalUid = `Page:${pg.uid}`;
      }
      requiredLevel = 'public';
      break;
    }
    case 'category':
      label = `Categoria: ${target.categoryName}`;
      canonicalUid = `Categoria:${target.categoryName.replace(/\s+/g, '_')}`;
      requiredLevel = 'public';
      break;
    case 'user':
      label = `Perfil: ${target.username}`;
      canonicalUid = `User:${target.username}`;
      requiredLevel = target.initialTab === 'admin' ? 'admin' : 'public';
      break;
    case 'file':
      label = `Arquivo: ${target.fileName}`;
      canonicalUid = `File:${target.fileName}`;
      requiredLevel = 'public';
      break;
    case 'arbitration-case':
      label = `Processo ArbCom: ${target.caseId}`;
      canonicalUid = `Case:${target.caseId}`;
      requiredLevel = 'public';
      break;
    case 'diff':
      label = `Comparação de Versões: ${target.articleId}`;
      canonicalUid = cleanUid;
      requiredLevel = 'public';
      break;
    default:
      requiredLevel = 'public';
  }

  const finalLink = buildDedicatedAuthorizedLink(canonicalUid);

  if (requiredLevel === 'public') {
    return {
      uid: cleanUid,
      canonicalUid,
      label,
      status: 'authorized',
      allowed: true,
      requiredLevel,
      reason: 'Página pública liberada para acesso direto.',
      dedicatedLink: finalLink,
      targetType: target.type,
    };
  }

  if (!ctx.isAuthenticated) {
    return {
      uid: cleanUid,
      canonicalUid,
      label,
      status: 'login_required',
      allowed: false,
      requiredLevel,
      reason: `Entre na sua conta para verificar a autorização (${AUTHORIZED_ACCESS_LEVEL_LABELS[requiredLevel]}).`,
      dedicatedLink: finalLink,
      targetType: target.type,
    };
  }

  if (ctx.isBanned && !ctx.isAdmin) {
    return {
      uid: cleanUid,
      canonicalUid,
      label,
      status: 'banned',
      allowed: false,
      requiredLevel,
      reason: 'Sua conta está suspensa para páginas restritas ou de edição.',
      dedicatedLink: finalLink,
      targetType: target.type,
    };
  }

  const allowed = hasRequiredAccessLevel(requiredLevel, ctx);
  return {
    uid: cleanUid,
    canonicalUid,
    label,
    status: allowed ? 'authorized' : 'restricted',
    allowed,
    requiredLevel,
    reason: allowed
      ? `Acesso confirmado para seu perfil (${ctx.roleLabel}).`
      : `Esta página exige permissão de ${AUTHORIZED_ACCESS_LEVEL_LABELS[requiredLevel]}.`,
    dedicatedLink: finalLink,
    targetType: target.type,
  };
}
