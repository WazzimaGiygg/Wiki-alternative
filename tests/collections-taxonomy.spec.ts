import { describe, it, expect } from 'vitest';
import {
  COLLECTION_TAXONOMY_TEMPLATES,
  DEFAULT_TAXONOMY_CATEGORIES,
  buildCollectionTree,
  findRelatedTaxonomyForCategory,
  getAdministrativeRootCollections,
  getAdministrativeTaxonomyItems,
  getCollectionPathLabel,
  getSuggestedRootCollections,
  getSuggestedSubcollections,
  mergePagesWithTaxonomy,
} from '../src/data/collectionsTaxonomy';
import type { WikiArticle, WikiPage } from '../src/types';

describe('collectionsTaxonomy', () => {
  it('possui UIDs únicos e 68 coleções principais + 291 subcoleções válidas (incl. administrativas)', () => {
    const uids = COLLECTION_TAXONOMY_TEMPLATES.map((item) => item.uid.toLowerCase());
    expect(new Set(uids).size).toBe(COLLECTION_TAXONOMY_TEMPLATES.length);

    const roots = getSuggestedRootCollections();
    const subs = COLLECTION_TAXONOMY_TEMPLATES.filter((item) => Boolean(item.parentUid));

    expect(roots).toHaveLength(68);
    expect(subs).toHaveLength(291);

    const adminRoots = getAdministrativeRootCollections();
    const adminItems = getAdministrativeTaxonomyItems();
    expect(adminRoots).toHaveLength(12);
    expect(adminItems).toHaveLength(60);

    const rootUidSet = new Set(roots.map((r) => r.uid.toLowerCase()));
    for (const sub of subs) {
      expect(sub.isSubcollection).toBe(true);
      expect(rootUidSet.has(sub.parentUid!.toLowerCase())).toBe(true);
    }

    expect(rootUidSet.has('engenharia_industria')).toBe(true);
    expect(rootUidSet.has('astronautica_espaco')).toBe(true);
    expect(rootUidSet.has('referencias_dados')).toBe(true);
    expect(rootUidSet.has('linguas_idiomas')).toBe(true);
    expect(rootUidSet.has('oceanografia_ciencias_mar')).toBe(true);
    expect(rootUidSet.has('arqueologia_pre_historia')).toBe(true);
    expect(rootUidSet.has('energia_recursos_naturais')).toBe(true);
    expect(rootUidSet.has('telecomunicacoes_conectividade')).toBe(true);
    expect(rootUidSet.has('biotecnologia_genomica')).toBe(true);
    expect(rootUidSet.has('musica_producao_audio')).toBe(true);
    expect(rootUidSet.has('audiovisual_fotografia_design')).toBe(true);
    expect(rootUidSet.has('ciencias_sociais_cidadania')).toBe(true);
    expect(rootUidSet.has('ciencia_informacao_biblioteconomia')).toBe(true);
    expect(rootUidSet.has('criptografia_logica_teorica')).toBe(true);
    expect(rootUidSet.has('farmacia_quimica_medicinal')).toBe(true);
    expect(rootUidSet.has('veterinaria_zoologia_aplicada')).toBe(true);
    expect(rootUidSet.has('moda_textil_indumentaria')).toBe(true);
    expect(rootUidSet.has('logistica_comercio_exterior')).toBe(true);
    expect(rootUidSet.has('financas_pessoais_investimentos')).toBe(true);
    expect(rootUidSet.has('robotica_iot_mecatronica')).toBe(true);
    expect(rootUidSet.has('realidade_estendida_simulacao')).toBe(true);
    expect(rootUidSet.has('defesa_estrategia_geopolitica')).toBe(true);
    expect(rootUidSet.has('genealogia_heraldica_memoria')).toBe(true);
    expect(rootUidSet.has('meteorologia_ciencias_atmosfericas')).toBe(true);
    expect(rootUidSet.has('hobbies_oficios_faca_voce_mesmo')).toBe(true);
    expect(rootUidSet.has('urbanismo_habitacao_cidades')).toBe(true);
    expect(rootUidSet.has('psiquiatria_saude_mental_clinica')).toBe(true);
    expect(rootUidSet.has('estudos_genero_familia_juventude')).toBe(true);
    expect(rootUidSet.has('propriedade_intelectual_patentes')).toBe(true);
    expect(rootUidSet.has('artes_plasticas_escultura_design_obj')).toBe(true);
    expect(rootUidSet.has('astronomia_observacional_cosmos')).toBe(true);
    expect(rootUidSet.has('ciencias_atuariais_seguros')).toBe(true);
    expect(rootUidSet.has('hotelaria_turismo_eventos')).toBe(true);
    expect(rootUidSet.has('ciencias_cognitivas_ihc')).toBe(true);
    expect(rootUidSet.has('industria_criativa_entretenimento')).toBe(true);
    expect(rootUidSet.has('ciencias_florestais_silvicultura')).toBe(true);
    expect(rootUidSet.has('enfermagem_paramedica_cuidados')).toBe(true);
    expect(rootUidSet.has('adm_governanca_eleicoes')).toBe(true);
    expect(rootUidSet.has('adm_moderacao_arbitragem')).toBe(true);
    expect(rootUidSet.has('adm_seguranca_privacidade')).toBe(true);
    expect(rootUidSet.has('adm_editorial_qualidade')).toBe(true);
    expect(rootUidSet.has('adm_operacoes_tecnicas')).toBe(true);
    expect(rootUidSet.has('adm_comunidade_transparencia')).toBe(true);
    expect(rootUidSet.has('adm_infraestrutura_sre')).toBe(true);
    expect(rootUidSet.has('adm_taxonomia_nomenclatura')).toBe(true);
    expect(rootUidSet.has('adm_arquivos_midia_licencas')).toBe(true);
    expect(rootUidSet.has('adm_i18n_acessibilidade')).toBe(true);
    expect(rootUidSet.has('adm_incidentes_continuidade')).toBe(true);
    expect(rootUidSet.has('adm_integracoes_apis_externas')).toBe(true);

    expect(DEFAULT_TAXONOMY_CATEGORIES).toContain('Línguas & Idiomas');
    expect(DEFAULT_TAXONOMY_CATEGORIES).toContain('Ciência da Informação');
    expect(DEFAULT_TAXONOMY_CATEGORIES).toContain('Robótica & IoT');
    expect(DEFAULT_TAXONOMY_CATEGORIES).toContain('Ofícios & Maker');
    expect(DEFAULT_TAXONOMY_CATEGORIES).toContain('Urbanismo & Cidades');
    expect(DEFAULT_TAXONOMY_CATEGORIES).toContain('Seguros & Atuária');
    expect(DEFAULT_TAXONOMY_CATEGORIES).toContain('Enfermagem & Cuidados');
    expect(DEFAULT_TAXONOMY_CATEGORIES).toContain('Administração: Governança');
    expect(DEFAULT_TAXONOMY_CATEGORIES).toContain('Administração: Segurança & LGPD');
    expect(DEFAULT_TAXONOMY_CATEGORIES).toContain('Administração: Infraestrutura');
    expect(DEFAULT_TAXONOMY_CATEGORIES).toContain('Administração: Integrações & APIs');
    expect(DEFAULT_TAXONOMY_CATEGORIES).toContain('Geral');
    expect(DEFAULT_TAXONOMY_CATEGORIES.length).toBeGreaterThanOrEqual(66);
  });

  it('retorna subcoleções ordenadas por ordem para uma coleção pai', () => {
    const techSubs = getSuggestedSubcollections('tecnologia_computacao');
    expect(techSubs.length).toBeGreaterThanOrEqual(4);
    expect(techSubs.map((s) => s.uid)).toContain('inteligencia_artificial');
    for (let i = 1; i < techSubs.length; i += 1) {
      expect(techSubs[i].ordem).toBeGreaterThanOrEqual(techSubs[i - 1].ordem);
    }
  });

  it('mescla coleções persistidas e sugeridas sem duplicação e soma artigos da subcoleção no pai', () => {
    const persistedPages: WikiPage[] = [
      {
        uid: 'tecnologia_computacao',
        titulo: 'Tecnologia & Computação',
        descricao: 'Coleção raiz salva',
        categoria: 'Tecnologia',
        criadoEm: '2026-12-23T00:00:00.000Z',
        status: 'ativo',
        articleCount: 0,
      },
      {
        uid: 'sub_custom_ia',
        titulo: 'Agentes Autônomos',
        descricao: 'Subcoleção personalizada',
        categoria: 'Tecnologia',
        parentUid: 'tecnologia_computacao',
        isSubcollection: true,
        criadoEm: '2026-12-23T00:00:00.000Z',
        status: 'ativo',
        articleCount: 0,
      },
      {
        uid: 'sub_orfa',
        titulo: 'Órfã',
        descricao: 'Pai inexistente',
        categoria: 'Geral',
        parentUid: 'pai_inexistente',
        isSubcollection: true,
        criadoEm: '2026-12-23T00:00:00.000Z',
        status: 'ativo',
        articleCount: 0,
      },
    ];

    const articles: WikiArticle[] = [
      {
        id: 'a1',
        pageUid: 'tecnologia_computacao',
        titulo: 'Computação Moderna',
        descricao: 'Resumo',
        categoria: 'Tecnologia',
        dataCriacao: '2026-12-23T00:00:00.000Z',
      },
      {
        id: 'a2',
        pageUid: 'inteligencia_artificial',
        titulo: 'Redes Neurais',
        descricao: 'Resumo',
        categoria: 'Tecnologia',
        dataCriacao: '2026-12-23T00:00:00.000Z',
      },
      {
        id: 'a3',
        pageUid: 'sub_custom_ia',
        titulo: 'Sistemas Multiagente',
        descricao: 'Resumo',
        categoria: 'Tecnologia',
        dataCriacao: '2026-12-23T00:00:00.000Z',
      },
    ];

    const merged = mergePagesWithTaxonomy(persistedPages, articles, true);
    const techMatches = merged.filter((e) => e.uid === 'tecnologia_computacao');
    expect(techMatches).toHaveLength(1);
    expect(techMatches[0].isPersisted).toBe(true);

    const tree = buildCollectionTree(persistedPages, articles, true);
    expect(tree.persistedCount).toBe(3);
    expect(tree.orphans.map((o) => o.uid)).toContain('sub_orfa');

    const techNode = tree.roots.find((n) => n.entry.uid === 'tecnologia_computacao');
    expect(techNode).toBeDefined();
    expect(techNode!.entry.directArticleCount).toBe(1);
    expect(techNode!.totalArticleCount).toBe(3);
    expect(techNode!.subcollections.map((s) => s.uid)).toContain('sub_custom_ia');
    expect(techNode!.subcollections.map((s) => s.uid)).toContain('inteligencia_artificial');
  });

  it('gera breadcrumb completo Pai › Subcoleção em getCollectionPathLabel', () => {
    const label = getCollectionPathLabel('inteligencia_artificial', []);
    expect(label).toBe('Tecnologia & Computação › Inteligência Artificial');

    const rootLabel = getCollectionPathLabel('ciencia_natureza', []);
    expect(rootLabel).toBe('Ciência & Natureza');

    const infoLabel = getCollectionPathLabel('identificadores_isbn_issn_doi', []);
    expect(infoLabel).toBe(
      'Ciência da Informação, Arquivos & Identificadores › Identificadores Persistentes (ISBN, ISSN, DOI & CID)'
    );
  });

  it('resolve subcategorias e categoria pai em findRelatedTaxonomyForCategory', () => {
    const rootMatch = findRelatedTaxonomyForCategory('Tecnologia');
    expect(rootMatch.matchedItem?.uid).toBe('tecnologia_computacao');
    expect(rootMatch.parent).toBeNull();
    expect(rootMatch.subcategories.map((s) => s.uid)).toContain('computacao_quantica');

    const subMatch = findRelatedTaxonomyForCategory('MIDI, Síntese Sonora & Produção Digital');
    expect(subMatch.parent?.uid).toBe('musica_producao_audio');
    expect(subMatch.subcategories.map((s) => s.uid)).toContain('teoria_musical_composicao');
    expect(subMatch.subcategories.map((s) => s.uid)).not.toContain('midi_sintese_producao');

    const admMatch = findRelatedTaxonomyForCategory('Administração: Segurança & LGPD');
    expect(admMatch.matchedItem?.uid).toBe('adm_seguranca_privacidade');
    expect(admMatch.matchedItem?.isAdministrative).toBe(true);
    expect(admMatch.subcategories.map((s) => s.uid)).toContain('adm_lgpd_protecao_dados');

    const merged = mergePagesWithTaxonomy([], [], true);
    const admEntry = merged.find((m) => m.uid === 'adm_governanca_eleicoes');
    expect(admEntry?.isAdministrative).toBe(true);
  });
});
