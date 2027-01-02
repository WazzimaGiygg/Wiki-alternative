import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  getUidFromUrl,
  setBrowserUid,
  getFriendlyUidLabel,
  buildUidPermalink,
  getCanonicalUid,
  resolveNavigationUid,
} from '../src/utils/urlRouter';
import type { WikiArticle, WikiPage, ViewMode } from '../src/types';

const sampleArticles: WikiArticle[] = [
  {
    id: 'art-ferrovia',
    titulo: 'História da Ferrovia',
    descricao: 'Conteúdo sobre ferrovias. [[Categoria:Transportes]]',
    pageUid: 'transportes',
    categoria: 'História',
    idioma: 'Português',
    autor: 'Autor',
    dataCriacao: '2026-01-01T00:00:00.000Z',
    dataEdicao: '2026-01-02T00:00:00.000Z',
    visualizacoes: 10,
    versao: 1,
  },
];

const samplePages: WikiPage[] = [
  {
    uid: 'transportes',
    titulo: 'Transportes',
    descricao: 'Coleção de transportes',
    categoria: 'Geral',
    icon: 'train',
    articleCount: 1,
    criadoEm: '2026-01-01T00:00:00.000Z',
  },
];

describe('src/utils/urlRouter', () => {
  const origWindow = (globalThis as any).window;

  beforeEach(() => {
    (globalThis as any).window = {
      location: {
        href: 'https://wikizero.wazzimagiygg.com/',
        origin: 'https://wikizero.wazzimagiygg.com',
        pathname: '/',
        search: '',
        hash: '',
      },
      history: {
        pushState: vi.fn(),
        replaceState: vi.fn(),
      },
    };
  });

  afterEach(() => {
    (globalThis as any).window = origWindow;
    vi.restoreAllMocks();
  });

  it('extrai UID de query params e formatos de hash', () => {
    window.location.href = 'https://wikizero.wazzimagiygg.com/?uid=Special:Tools';
    expect(getUidFromUrl()).toBe('Special:Tools');

    window.location.href = 'https://wikizero.wazzimagiygg.com/?id=art-123';
    expect(getUidFromUrl()).toBe('art-123');

    window.location.href = 'https://wikizero.wazzimagiygg.com/';
    window.location.hash = '#uid=Special%3AUCoC';
    expect(getUidFromUrl()).toBe('Special:UCoC');

    window.location.hash = '#wiki:Brasil';
    expect(getUidFromUrl()).toBe('Brasil');

    window.location.hash = '#file:Logo.png';
    expect(getUidFromUrl()).toBe('File:Logo.png');

    window.location.hash = '#upload:Foto.jpg';
    expect(getUidFromUrl()).toBe('Upload:Foto.jpg');

    window.location.hash = '#user:Maria';
    expect(getUidFromUrl()).toBe('User:Maria');

    window.location.hash = '#/Historia';
    expect(getUidFromUrl()).toBe('Historia');
  });

  it('atualiza endereço via history pushState/replaceState e monta permalink', () => {
    setBrowserUid('art-ferrovia', 'push');
    expect(window.history.pushState).toHaveBeenCalledWith(
      expect.objectContaining({ uid: 'art-ferrovia' }),
      '',
      '/?uid=art-ferrovia'
    );

    window.location.href = 'https://wikizero.wazzimagiygg.com/?uid=art-ferrovia';
    window.location.search = '?uid=art-ferrovia';
    setBrowserUid(null, 'replace');
    expect(window.history.replaceState).toHaveBeenCalledWith(
      expect.objectContaining({ uid: 'hub' }),
      '',
      '/'
    );

    expect(buildUidPermalink('Special:Tools')).toBe(
      'https://wikizero.wazzimagiygg.com/?uid=Special%3ATools'
    );
  });

  it('retorna rótulos amigáveis para namespaces e diffs', () => {
    expect(getFriendlyUidLabel(null)).toBe('Página Principal');
    expect(getFriendlyUidLabel('Special:Tools')).toBe('Ferramentas');
    expect(getFriendlyUidLabel('Special:UnknownThing')).toBe('Especial: UnknownThing');
    expect(getFriendlyUidLabel('User:Joao_Silva')).toBe('Usuário: Joao Silva');
    expect(getFriendlyUidLabel('File:Mapa.svg')).toBe('Arquivo: Mapa.svg');
    expect(getFriendlyUidLabel('Page:transportes')).toBe('Coleção: transportes');
    expect(getFriendlyUidLabel('Edit:art-1')).toBe('Editar: art-1');
    expect(getFriendlyUidLabel('Diff:art-1/v1/v2')).toContain('Diff de Alterações');
    expect(getFriendlyUidLabel('Categoria:Ciência')).toBe('Categoria: Ciência');
    expect(getFriendlyUidLabel('QualquerCoisa')).toBe('QualquerCoisa');
  });

  it('calcula getCanonicalUid para todas as views principais', () => {
    const viewExpectations: Array<[ViewMode, string]> = [
      ['admin-dashboard', 'Special:AdminDashboard'],
      ['admin-users', 'Special:ListUsers'],
      ['admin-council', 'Special:Bureaucrats'],
      ['admin-extensions', 'Special:Extensions'],
      ['admin-templates', 'Special:Templates'],
      ['arbitration', 'Special:Arbitration'],
      ['recent-changes', 'Special:RecentChanges'],
      ['special-pages', 'Special:SpecialPages'],
      ['collections', 'Special:Collections'],
      ['notifications', 'Special:Notifications'],
      ['watchlist', 'Special:Watchlist'],
      ['site-updates', 'Special:SiteUpdates'],
      ['unblock-requests', 'Special:UnblockRequests'],
      ['admin-data-removal', 'Special:DataRemovalRequests'],
      ['promotion-requests', 'Special:PromotionRequests'],
      ['contact-admin', 'Special:ContactAdmin'],
      ['emergency-contact', 'Special:EmergencyContact'],
      ['ucoc', 'Special:UCoC'],
      ['admin-firebase', 'Special:AdminFirebase'],
      ['vpn-checker', 'Special:VpnChecker'],
      ['tools', 'Special:Tools'],
      ['library', 'Special:Library'],
      ['privacy', 'Special:Privacy'],
      ['terms', 'Special:Terms'],
      ['editing-ethics', 'Special:EditingEthics'],
      ['ai-ethics', 'Special:AIEthics'],
      ['firebase-ethics', 'Special:FirebaseEthics'],
      ['real-names-lgpd', 'Special:NoRealNamesLGPD'],
      ['about-wikiworldweb', 'Special:AboutWikiWorldWeb'],
      ['other-rules', 'Special:OtherRules'],
      ['security', 'Special:Security'],
      ['donation', 'Special:Donation'],
      ['mydata', 'Special:MyData'],
      ['beta', 'Special:Beta'],
      ['offline', 'Special:Offline'],
      ['appearance', 'Special:Appearance'],
      ['comparison', 'Special:Comparison'],
      ['wazzimagiygg', 'Special:WazzimaGiygg'],
      ['academic', 'Special:Academic'],
      ['news', 'Special:News'],
      ['antiplagio', 'Special:AntiPlagio'],
      ['wz507-importer', 'Special:Wz507Importer'],
      ['bot-audit', 'Special:BotIrregularidades'],
      ['authorized-access', 'Special:AuthorizedAccess'],
      ['create-page', 'Special:CreatePage'],
      ['files-list', 'Special:ListFiles'],
    ];

    for (const [view, expected] of viewExpectations) {
      expect(getCanonicalUid(view, {})).toBe(expected);
    }

    expect(getCanonicalUid('article', { selectedArticle: sampleArticles[0] })).toBe('art-ferrovia');
    expect(getCanonicalUid('editor', { selectedArticle: sampleArticles[0] })).toBe('Edit:art-ferrovia');
    expect(getCanonicalUid('editor', { selectedPageUid: 'transportes' })).toBe('NewArticle:transportes');
    expect(getCanonicalUid('hub', { selectedPageUid: 'transportes' })).toBe('Page:transportes');
    expect(getCanonicalUid('not-found', { notFoundQuery: 'abc def' })).toBe('Special:NotFound/abc%20def');
  });

  it('resolveNavigationUid roteia namespaces, artigos, coleções e casos inválidos', () => {
    expect(resolveNavigationUid('', sampleArticles, samplePages)).toEqual({ type: 'view', view: 'hub' });
    expect(resolveNavigationUid('?uid=Special:Tools', sampleArticles, samplePages)).toEqual({
      type: 'view',
      view: 'tools',
      initialTab: undefined,
    });
    expect(resolveNavigationUid('User:Maria/talk', sampleArticles, samplePages)).toEqual({
      type: 'user',
      username: 'Maria',
      initialTab: 'talk',
    });
    expect(resolveNavigationUid('user-abc123', sampleArticles, samplePages)).toEqual({
      type: 'user',
      username: 'user-abc123',
      initialTab: 'profile',
    });
    expect(resolveNavigationUid('File:Meu Arquivo.png', sampleArticles, samplePages)).toEqual({
      type: 'file',
      fileName: 'Meu_Arquivo.png',
    });
    expect(resolveNavigationUid('documento.pdf', sampleArticles, samplePages)).toEqual({
      type: 'file',
      fileName: 'documento.pdf',
    });
    expect(resolveNavigationUid('Upload:banner.png', sampleArticles, samplePages)).toEqual({
      type: 'upload',
      targetName: 'banner.png',
    });
    expect(resolveNavigationUid('CheckUser:suspeito', sampleArticles, samplePages)).toEqual({
      type: 'checkuser',
      target: 'suspeito',
    });
    expect(resolveNavigationUid('ARB-BR-2026-001', sampleArticles, samplePages)).toEqual({
      type: 'arbitration-case',
      caseId: 'ARB-BR-2026-001',
    });
    expect(resolveNavigationUid('UCOC-2026-0001', sampleArticles, samplePages)).toEqual({
      type: 'view',
      view: 'ucoc',
      initialProtocol: 'UCOC-2026-0001',
    });
    expect(resolveNavigationUid('Page:transportes', sampleArticles, samplePages)).toEqual({
      type: 'page',
      pageUid: 'transportes',
    });
    expect(resolveNavigationUid('Page:inexistente', sampleArticles, samplePages)).toEqual({
      type: 'not-found',
      query: 'Page:inexistente',
    });
    expect(resolveNavigationUid('Special:Inexistente', sampleArticles, samplePages)).toEqual({
      type: 'not-found',
      query: 'Special:Inexistente',
    });
    expect(resolveNavigationUid('Diff:art-ferrovia/v1/v2', sampleArticles, samplePages)).toEqual({
      type: 'diff',
      articleId: 'art-ferrovia',
      oldRevisionId: 'v1',
      newRevisionId: 'v2',
    });
    expect(resolveNavigationUid('Diff:incompleto', sampleArticles, samplePages)).toEqual({
      type: 'not-found',
      query: 'Diff:incompleto',
    });
    expect(resolveNavigationUid('historia da ferrovia', sampleArticles, samplePages)).toMatchObject({
      type: 'article',
      articleId: 'art-ferrovia',
    });
    expect(resolveNavigationUid('ferrovia', sampleArticles, samplePages)).toMatchObject({
      type: 'article',
      articleId: 'art-ferrovia',
    });
    expect(resolveNavigationUid('Tema_Novo_Inexistente', sampleArticles, samplePages)).toEqual({
      type: 'article-title',
      title: 'Tema Novo Inexistente',
    });
  });
});
