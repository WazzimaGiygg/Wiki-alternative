/**
 * @file collectionsTaxonomy.ts
 * @description Taxonomia curada de Coleções Principais e Subcoleções do WikiWorldWeb
 * (modelo hierárquico análogo a Categorias e Subcategorias) com helpers para árvore e caminhos.
 */

import type { WikiArticle, WikiPage } from '../types';

export interface CollectionTaxonomyItem {
  uid: string;
  titulo: string;
  descricao: string;
  categoria: string;
  icon: string;
  tags: string[];
  parentUid?: string;
  isSubcollection?: boolean;
  ordem: number;
}

export interface MergedCollectionEntry extends WikiPage {
  isPersisted: boolean;
  isSuggestedTaxonomy: boolean;
  directArticleCount: number;
}

export interface CollectionTreeNode {
  entry: MergedCollectionEntry;
  subcollections: MergedCollectionEntry[];
  totalArticleCount: number;
}

export const COLLECTION_TAXONOMY_TEMPLATES: CollectionTaxonomyItem[] = [
  // 1. Ciência & Natureza
  {
    uid: 'ciencia_natureza',
    titulo: 'Ciência & Natureza',
    descricao: 'Ciências naturais, exatas, experimentais, descobertas e fundamentos do universo.',
    categoria: 'Ciência',
    icon: '🔬',
    tags: ['ciência', 'natureza', 'pesquisa'],
    ordem: 10,
  },
  {
    uid: 'fisica_astronomia',
    titulo: 'Física & Astronomia',
    descricao: 'Mecânica clássica, física quântica, astrofísica, cosmologia e exploração espacial.',
    categoria: 'Ciência',
    icon: '🌌',
    tags: ['física', 'astronomia', 'espaço'],
    parentUid: 'ciencia_natureza',
    isSubcollection: true,
    ordem: 11,
  },
  {
    uid: 'quimica_materiais',
    titulo: 'Química & Materiais',
    descricao: 'Elementos químicos, reações, bioquímica, nanotecnologia e ciência dos materiais.',
    categoria: 'Ciência',
    icon: '⚗️',
    tags: ['química', 'materiais', 'moléculas'],
    parentUid: 'ciencia_natureza',
    isSubcollection: true,
    ordem: 12,
  },
  {
    uid: 'biologia_ecologia',
    titulo: 'Biologia & Ecologia',
    descricao: 'Genética, evolução, botânica, zoologia, ecossistemas e biodiversidade.',
    categoria: 'Ciência',
    icon: '🧬',
    tags: ['biologia', 'ecologia', 'genética'],
    parentUid: 'ciencia_natureza',
    isSubcollection: true,
    ordem: 13,
  },
  {
    uid: 'matematica_estatistica',
    titulo: 'Matemática & Estatística',
    descricao: 'Álgebra, cálculo, geometria, lógica, probabilidade e modelagem estatística.',
    categoria: 'Ciência',
    icon: '📐',
    tags: ['matemática', 'estatística', 'lógica'],
    parentUid: 'ciencia_natureza',
    isSubcollection: true,
    ordem: 14,
  },

  // 2. Tecnologia & Computação
  {
    uid: 'tecnologia_computacao',
    titulo: 'Tecnologia & Computação',
    descricao: 'Ciência da computação, sistemas digitais, internet e inovações tecnológicas.',
    categoria: 'Tecnologia',
    icon: '💻',
    tags: ['tecnologia', 'computação', 'digital'],
    ordem: 20,
  },
  {
    uid: 'inteligencia_artificial',
    titulo: 'Inteligência Artificial',
    descricao: 'Aprendizado de máquina, redes neurais, IA generativa, visão computacional e ética em IA.',
    categoria: 'Tecnologia',
    icon: '🤖',
    tags: ['ia', 'machine learning', 'algoritmos'],
    parentUid: 'tecnologia_computacao',
    isSubcollection: true,
    ordem: 21,
  },
  {
    uid: 'programacao_software',
    titulo: 'Programação & Software',
    descricao: 'Linguagens de programação, arquitetura, engenharia de software, bancos de dados e open source.',
    categoria: 'Tecnologia',
    icon: '🧩',
    tags: ['programação', 'software', 'código'],
    parentUid: 'tecnologia_computacao',
    isSubcollection: true,
    ordem: 22,
  },
  {
    uid: 'redes_seguranca',
    titulo: 'Redes, Internet & Segurança',
    descricao: 'Protocolos web, infraestrutura em nuvem, criptografia, privacidade e cibersegurança.',
    categoria: 'Tecnologia',
    icon: '🔐',
    tags: ['redes', 'internet', 'cibersegurança'],
    parentUid: 'tecnologia_computacao',
    isSubcollection: true,
    ordem: 23,
  },
  {
    uid: 'hardware_eletronica',
    titulo: 'Hardware & Eletrônica',
    descricao: 'Processadores, microcontroladores, robótica, telecomunicações e sistemas embarcados.',
    categoria: 'Tecnologia',
    icon: '🔌',
    tags: ['hardware', 'eletrônica', 'robótica'],
    parentUid: 'tecnologia_computacao',
    isSubcollection: true,
    ordem: 24,
  },

  // 3. História & Civilizações
  {
    uid: 'historia_civilizacoes',
    titulo: 'História & Civilizações',
    descricao: 'Acontecimentos históricos, civilizações humanas, biografias e memória documental.',
    categoria: 'História',
    icon: '🏛️',
    tags: ['história', 'civilizações', 'memória'],
    ordem: 30,
  },
  {
    uid: 'historia_antiga_medieval',
    titulo: 'História Antiga & Medieval',
    descricao: 'Antiguidade clássica, impérios antigos, Idade Média e transições culturais.',
    categoria: 'História',
    icon: '🏺',
    tags: ['antiguidade', 'medieval', 'arqueologia'],
    parentUid: 'historia_civilizacoes',
    isSubcollection: true,
    ordem: 31,
  },
  {
    uid: 'historia_contemporanea',
    titulo: 'História Contemporânea',
    descricao: 'Séculos XIX, XX e XXI, revoluções industriais, guerras mundiais e geopolítica.',
    categoria: 'História',
    icon: '📰',
    tags: ['contemporânea', 'século xx', 'geopolítica'],
    parentUid: 'historia_civilizacoes',
    isSubcollection: true,
    ordem: 32,
  },
  {
    uid: 'historia_brasil',
    titulo: 'História do Brasil',
    descricao: 'Períodos colonial, imperial e republicano, movimentos sociais e marcos brasileiros.',
    categoria: 'História',
    icon: '🇧🇷',
    tags: ['brasil', 'república', 'império'],
    parentUid: 'historia_civilizacoes',
    isSubcollection: true,
    ordem: 33,
  },

  // 4. Geografia & Territórios
  {
    uid: 'geografia_territorios',
    titulo: 'Geografia & Territórios',
    descricao: 'Espaço geográfico, nações, ecossistemas terrestres, clima e organização urbana.',
    categoria: 'Geografia',
    icon: '🌍',
    tags: ['geografia', 'territórios', 'mapas'],
    ordem: 40,
  },
  {
    uid: 'paises_cidades',
    titulo: 'Países, Cidades & Regiões',
    descricao: 'Estados, capitais, municípios, províncias, fronteiras e dados regionais.',
    categoria: 'Geografia',
    icon: '🗺️',
    tags: ['países', 'cidades', 'municípios'],
    parentUid: 'geografia_territorios',
    isSubcollection: true,
    ordem: 41,
  },
  {
    uid: 'geografia_fisica_clima',
    titulo: 'Geografia Física & Clima',
    descricao: 'Relevo, hidrografia, biomas, meteorologia, oceanografia e mudanças climáticas.',
    categoria: 'Geografia',
    icon: '🌦️',
    tags: ['clima', 'biomas', 'hidrografia'],
    parentUid: 'geografia_territorios',
    isSubcollection: true,
    ordem: 42,
  },
  {
    uid: 'demografia_urbanismo',
    titulo: 'Demografia & Urbanismo',
    descricao: 'Dinâmica populacional, planejamento urbano, habitação e sustentabilidade de cidades.',
    categoria: 'Geografia',
    icon: '🏙️',
    tags: ['urbanismo', 'demografia', 'cidades'],
    parentUid: 'geografia_territorios',
    isSubcollection: true,
    ordem: 43,
  },

  // 5. Transporte & Infraestrutura
  {
    uid: 'transporte_infraestrutura',
    titulo: 'Transporte & Infraestrutura',
    descricao: 'Mobilidade urbana, modais de transporte, logística, energia e obras públicas.',
    categoria: 'Transporte & Infraestrutura',
    icon: '🚇',
    tags: ['transporte', 'infraestrutura', 'mobilidade'],
    ordem: 50,
  },
  {
    uid: 'metros_ferrovias',
    titulo: 'Metrôs & Ferrovias',
    descricao: 'Sistemas metropolitanos, trens urbanos, linhas ferroviárias, estações e material rodante.',
    categoria: 'Transporte & Infraestrutura',
    icon: '🚆',
    tags: ['metrô', 'ferrovias', 'trens'],
    parentUid: 'transporte_infraestrutura',
    isSubcollection: true,
    ordem: 51,
  },
  {
    uid: 'aviacao_navegacao',
    titulo: 'Aviação & Navegação',
    descricao: 'Aeroportos, aeronaves, transporte marítimo, portos, hidrovias e logística global.',
    categoria: 'Transporte & Infraestrutura',
    icon: '✈️',
    tags: ['aviação', 'aeroportos', 'portos'],
    parentUid: 'transporte_infraestrutura',
    isSubcollection: true,
    ordem: 52,
  },
  {
    uid: 'rodovias_energia',
    titulo: 'Rodovias, Energia & Saneamento',
    descricao: 'Malha rodoviária, redes elétricas, fontes renováveis, abastecimento e saneamento básico.',
    categoria: 'Transporte & Infraestrutura',
    icon: '⚡',
    tags: ['rodovias', 'energia', 'saneamento'],
    parentUid: 'transporte_infraestrutura',
    isSubcollection: true,
    ordem: 53,
  },

  // 6. Saúde & Medicina
  {
    uid: 'saude_medicina',
    titulo: 'Saúde & Medicina',
    descricao: 'Ciências da saúde, medicina baseada em evidências, bem-estar e pesquisa biomédica.',
    categoria: 'Saúde',
    icon: '🩺',
    tags: ['saúde', 'medicina', 'clínica'],
    ordem: 60,
  },
  {
    uid: 'medicina_clinica',
    titulo: 'Medicina Clínica & Especialidades',
    descricao: 'Diagnóstico, farmacologia, patologias, especialidades médicas e tratamentos.',
    categoria: 'Saúde',
    icon: '💊',
    tags: ['farmacologia', 'especialidades', 'doenças'],
    parentUid: 'saude_medicina',
    isSubcollection: true,
    ordem: 61,
  },
  {
    uid: 'saude_publica',
    titulo: 'Saúde Pública & Epidemiologia',
    descricao: 'Vacinação, vigilância sanitária, sistemas de saúde (SUS) e políticas de prevenção.',
    categoria: 'Saúde',
    icon: '🏥',
    tags: ['saúde pública', 'epidemiologia', 'sus'],
    parentUid: 'saude_medicina',
    isSubcollection: true,
    ordem: 62,
  },
  {
    uid: 'psicologia_neurociencias',
    titulo: 'Psicologia & Neurociências',
    descricao: 'Comportamento humano, cognição, saúde mental e funcionamento do sistema nervoso.',
    categoria: 'Saúde',
    icon: '🧠',
    tags: ['psicologia', 'neurociências', 'cognição'],
    parentUid: 'saude_medicina',
    isSubcollection: true,
    ordem: 63,
  },

  // 7. Direito, Política & Sociedade
  {
    uid: 'direito_politica',
    titulo: 'Direito, Política & Sociedade',
    descricao: 'Ordenamentos jurídicos, instituições públicas, ciência política e relações sociais.',
    categoria: 'Direito & Legislação',
    icon: '⚖️',
    tags: ['direito', 'política', 'sociedade'],
    ordem: 70,
  },
  {
    uid: 'legislacao_direito_digital',
    titulo: 'Legislação & Direito Digital',
    descricao: 'Constituições, códigos legais, LGPD, Marco Civil da Internet e proteção de dados.',
    categoria: 'Direito & Legislação',
    icon: '📜',
    tags: ['legislação', 'lgpd', 'direito digital'],
    parentUid: 'direito_politica',
    isSubcollection: true,
    ordem: 71,
  },
  {
    uid: 'politicas_publicas',
    titulo: 'Políticas Públicas & Governança',
    descricao: 'Administração pública, democracia, transparência, direitos humanos e cidadania.',
    categoria: 'Direito & Legislação',
    icon: '🏛️',
    tags: ['governança', 'políticas públicas', 'cidadania'],
    parentUid: 'direito_politica',
    isSubcollection: true,
    ordem: 72,
  },
  {
    uid: 'sociologia_antropologia',
    titulo: 'Sociologia & Antropologia',
    descricao: 'Estruturas sociais, etnografia, diversidade cultural e estudos contemporâneos.',
    categoria: 'Direito & Legislação',
    icon: '👥',
    tags: ['sociologia', 'antropologia', 'cultura'],
    parentUid: 'direito_politica',
    isSubcollection: true,
    ordem: 73,
  },

  // 8. Economia & Negócios
  {
    uid: 'economia_negocios',
    titulo: 'Economia & Negócios',
    descricao: 'Teoria econômica, finanças, gestão de organizações, comércio e desenvolvimento.',
    categoria: 'Economia',
    icon: '📊',
    tags: ['economia', 'finanças', 'gestão'],
    ordem: 80,
  },
  {
    uid: 'macroeconomia_financas',
    titulo: 'Macroeconomia & Finanças',
    descricao: 'Política monetária, inflação, sistemas financeiros, moedas e comércio internacional.',
    categoria: 'Economia',
    icon: '💰',
    tags: ['macroeconomia', 'finanças', 'mercados'],
    parentUid: 'economia_negocios',
    isSubcollection: true,
    ordem: 81,
  },
  {
    uid: 'empreendedorismo_gestao',
    titulo: 'Empreendedorismo & Gestão',
    descricao: 'Empresas, administração estratégica, inovação organizacional e governança corporativa.',
    categoria: 'Economia',
    icon: '🏢',
    tags: ['gestão', 'empresas', 'inovação'],
    parentUid: 'economia_negocios',
    isSubcollection: true,
    ordem: 82,
  },

  // 9. Educação & Academia
  {
    uid: 'educacao_academia',
    titulo: 'Educação & Academia',
    descricao: 'Ensino básico e superior, universidades, pesquisa científica e produção acadêmica.',
    categoria: 'Educação',
    icon: '🎓',
    tags: ['educação', 'academia', 'pesquisa'],
    ordem: 90,
  },
  {
    uid: 'metodologia_cientifica',
    titulo: 'Metodologia Científica',
    descricao: 'Normas ABNT, revisão por pares, redação acadêmica, citações e integridade científica.',
    categoria: 'Educação',
    icon: '📑',
    tags: ['abnt', 'metodologia', 'tcc'],
    parentUid: 'educacao_academia',
    isSubcollection: true,
    ordem: 91,
  },
  {
    uid: 'universidades_instituicoes',
    titulo: 'Universidades & Instituições',
    descricao: 'Instituições de ensino superior, centros de pesquisa, bibliotecas e arquivos abertos.',
    categoria: 'Educação',
    icon: '🏫',
    tags: ['universidades', 'bibliotecas', 'instituições'],
    parentUid: 'educacao_academia',
    isSubcollection: true,
    ordem: 92,
  },
  {
    uid: 'pedagogia_ensino',
    titulo: 'Pedagogia & Ensino',
    descricao: 'Teorias de aprendizagem, didática, educação a distância e recursos educacionais abertos.',
    categoria: 'Educação',
    icon: '📚',
    tags: ['pedagogia', 'didática', 'ead'],
    parentUid: 'educacao_academia',
    isSubcollection: true,
    ordem: 93,
  },

  // 10. Artes, Cultura & Mídia
  {
    uid: 'artes_cultura',
    titulo: 'Artes, Cultura & Mídia',
    descricao: 'Expressões artísticas, patrimônio cultural, literatura, comunicação e entretenimento.',
    categoria: 'Cultura & Tecnologia',
    icon: '🎨',
    tags: ['artes', 'cultura', 'mídia'],
    ordem: 100,
  },
  {
    uid: 'literatura_linguistica',
    titulo: 'Literatura & Linguística',
    descricao: 'Obras literárias, gêneros textuais, idiomas, semântica e história da escrita.',
    categoria: 'Cultura & Tecnologia',
    icon: '📖',
    tags: ['literatura', 'linguística', 'idiomas'],
    parentUid: 'artes_cultura',
    isSubcollection: true,
    ordem: 101,
  },
  {
    uid: 'musica_cinema_artes',
    titulo: 'Música, Cinema & Artes Visuais',
    descricao: 'História da música, cinema mundial, fotografia, pintura, arquitetura e teatro.',
    categoria: 'Cultura & Tecnologia',
    icon: '🎬',
    tags: ['música', 'cinema', 'artes visuais'],
    parentUid: 'artes_cultura',
    isSubcollection: true,
    ordem: 102,
  },
  {
    uid: 'jogos_cultura_pop',
    titulo: 'Jogos Digitais & Cultura Pop',
    descricao: 'Videogames, design de jogos, quadrinhos, animação, comunidades e cultura da internet.',
    categoria: 'Cultura & Tecnologia',
    icon: '🎮',
    tags: ['jogos', 'cultura pop', 'internet'],
    parentUid: 'artes_cultura',
    isSubcollection: true,
    ordem: 103,
  },

  // 11. Filosofia & Religiões
  {
    uid: 'filosofia_religioes',
    titulo: 'Filosofia & Religiões',
    descricao: 'Correntes filosóficas, ética, pensamento crítico, tradições religiosas e mitologias.',
    categoria: 'Geral',
    icon: '🧭',
    tags: ['filosofia', 'ética', 'religiões'],
    ordem: 110,
  },
  {
    uid: 'filosofia_etica',
    titulo: 'Filosofia & Ética',
    descricao: 'Epistemologia, metafísica, filosofia política, lógica formal e bioética.',
    categoria: 'Geral',
    icon: '💭',
    tags: ['filosofia', 'ética', 'epistemologia'],
    parentUid: 'filosofia_religioes',
    isSubcollection: true,
    ordem: 111,
  },
  {
    uid: 'religioes_mitologias',
    titulo: 'Religiões & Mitologias',
    descricao: 'História comparada das religiões, textos sagrados, simbolismos e mitologias clássicas.',
    categoria: 'Geral',
    icon: '🕊️',
    tags: ['religiões', 'mitologia', 'tradições'],
    parentUid: 'filosofia_religioes',
    isSubcollection: true,
    ordem: 112,
  },

  // 12. Ecossistema Wiki & Projetos
  {
    uid: 'ecossistema_wiki',
    titulo: 'Ecossistema Wiki & Projetos',
    descricao: 'Documentação oficial, diretrizes editoriais e iniciativas da rede WikiWorldWeb.',
    categoria: 'Geral',
    icon: '🌐',
    tags: ['wiki', 'projetos', 'documentação'],
    ordem: 120,
  },
  {
    uid: 'projetos_wazzimagiygg',
    titulo: 'Projetos WazzimaGiygg',
    descricao: 'Iniciativas, ferramentas, bibliotecas científicas, extensões e registros do ecossistema.',
    categoria: 'Geral',
    icon: '🛠️',
    tags: ['wazzimagiygg', 'projetos', 'ferramentas'],
    parentUid: 'ecossistema_wiki',
    isSubcollection: true,
    ordem: 121,
  },
  {
    uid: 'manuais_normas_wiki',
    titulo: 'Manuais, Normas & Documentação',
    descricao: 'Guias de edição wikitexto, pré-definições, boas práticas e políticas comunitárias.',
    categoria: 'Geral',
    icon: '📋',
    tags: ['manuais', 'normas', 'wikitexto'],
    parentUid: 'ecossistema_wiki',
    isSubcollection: true,
    ordem: 122,
  },
  {
    uid: 'bots_automacao_wiki',
    titulo: 'Bots, Auditoria & Automação',
    descricao: 'Verificação manual de irregularidades, regras de bots, pré-definições e scripts editoriais.',
    categoria: 'Geral',
    icon: '🤖',
    tags: ['bots', 'auditoria', 'automação'],
    parentUid: 'ecossistema_wiki',
    isSubcollection: true,
    ordem: 123,
  },
  {
    uid: 'extensoes_recursos_wiki',
    titulo: 'Extensões, Imagens JSON & Recursos',
    descricao: 'Módulos extensíveis, editor de imagens em JSON, temas visuais e recursos multimídia.',
    categoria: 'Geral',
    icon: '🧩',
    tags: ['extensões', 'json', 'recursos'],
    parentUid: 'ecossistema_wiki',
    isSubcollection: true,
    ordem: 124,
  },

  // Subcoleções adicionais para as 11 primeiras coleções principais
  {
    uid: 'ciencias_terra_geologia',
    titulo: 'Ciências da Terra & Geologia',
    descricao: 'Tectônica de placas, mineralogia, paleontologia, vulcanologia e estratigrafia.',
    categoria: 'Ciência',
    icon: '🪨',
    tags: ['geologia', 'paleontologia', 'terra'],
    parentUid: 'ciencia_natureza',
    isSubcollection: true,
    ordem: 15,
  },
  {
    uid: 'design_ux_interfaces',
    titulo: 'Design, UX & Interfaces',
    descricao: 'Design de interação, usabilidade, acessibilidade digital, sistemas de design e tipografia.',
    categoria: 'Tecnologia',
    icon: '🎨',
    tags: ['ux', 'ui', 'design', 'acessibilidade'],
    parentUid: 'tecnologia_computacao',
    isSubcollection: true,
    ordem: 25,
  },
  {
    uid: 'dados_analytics',
    titulo: 'Ciência de Dados & Analytics',
    descricao: 'Big data, visualização de dados, engenharia de dados, BI e pipelines analíticos.',
    categoria: 'Tecnologia',
    icon: '📈',
    tags: ['dados', 'analytics', 'big data'],
    parentUid: 'tecnologia_computacao',
    isSubcollection: true,
    ordem: 26,
  },
  {
    uid: 'historia_mundial_moderna',
    titulo: 'História Moderna & Renascimento',
    descricao: 'Séculos XV ao XVIII, grandes navegações, Renascimento, Iluminismo e revoluções.',
    categoria: 'História',
    icon: '⛵',
    tags: ['renascimento', 'iluminismo', 'história moderna'],
    parentUid: 'historia_civilizacoes',
    isSubcollection: true,
    ordem: 34,
  },
  {
    uid: 'fronteiras_territorios_especiais',
    titulo: 'Fronteiras & Territórios Especiais',
    descricao: 'Enclaves, territórios ultramarinos, zonas internacionais, tratados e divisas.',
    categoria: 'Geografia',
    icon: '🧭',
    tags: ['fronteiras', 'enclaves', 'territórios'],
    parentUid: 'geografia_territorios',
    isSubcollection: true,
    ordem: 44,
  },
  {
    uid: 'transporte_urbano_bicicletas',
    titulo: 'Transporte Coletivo & Mobilidade Ativa',
    descricao: 'Ônibus, BRT, VLTs, ciclovias, acessibilidade urbana e integração tarifária.',
    categoria: 'Transporte & Infraestrutura',
    icon: '🚌',
    tags: ['ônibus', 'brt', 'ciclovias', 'mobilidade'],
    parentUid: 'transporte_infraestrutura',
    isSubcollection: true,
    ordem: 54,
  },
  {
    uid: 'nutricao_bem_estar',
    titulo: 'Nutrição & Bem-Estar',
    descricao: 'Alimentação saudável, nutrientes, medicina preventiva, sono e qualidade de vida.',
    categoria: 'Saúde',
    icon: '🥗',
    tags: ['nutrição', 'bem-estar', 'prevenção'],
    parentUid: 'saude_medicina',
    isSubcollection: true,
    ordem: 64,
  },
  {
    uid: 'relacoes_internacionais',
    titulo: 'Relações Internacionais & Diplomacia',
    descricao: 'Organizações multilaterais, tratados globais, comércio exterior e política externa.',
    categoria: 'Direito & Legislação',
    icon: '🌐',
    tags: ['diplomacia', 'onu', 'tratados'],
    parentUid: 'direito_politica',
    isSubcollection: true,
    ordem: 74,
  },
  {
    uid: 'sustentabilidade_esg',
    titulo: 'Sustentabilidade & Economia Verde',
    descricao: 'Economia circular, crédito de carbono, impacto socioambiental e critérios ESG.',
    categoria: 'Economia',
    icon: '🌱',
    tags: ['esg', 'economia verde', 'sustentabilidade'],
    parentUid: 'economia_negocios',
    isSubcollection: true,
    ordem: 83,
  },
  {
    uid: 'educacao_tecnologica_stem',
    titulo: 'Educação Tecnológica & STEM',
    descricao: 'Ensino de ciências, programação educacional, robótica escolar e letramento digital.',
    categoria: 'Educação',
    icon: '🧪',
    tags: ['stem', 'educação digital', 'robótica'],
    parentUid: 'educacao_academia',
    isSubcollection: true,
    ordem: 94,
  },
  {
    uid: 'arquitetura_urbanismo_artistico',
    titulo: 'Arquitetura & Patrimônio Histórico',
    descricao: 'Estilos arquitetônicos, monumentos, engenharia patrimonial e restauro cultural.',
    categoria: 'Cultura & Tecnologia',
    icon: '🏛️',
    tags: ['arquitetura', 'patrimônio', 'monumentos'],
    parentUid: 'artes_cultura',
    isSubcollection: true,
    ordem: 104,
  },
  {
    uid: 'historia_das_ideias',
    titulo: 'História das Ideias & Pensamento Crítico',
    descricao: 'Escolas de pensamento, debates intelectuais, retórica e evolução científica.',
    categoria: 'Geral',
    icon: '💡',
    tags: ['ideias', 'pensamento crítico', 'retórica'],
    parentUid: 'filosofia_religioes',
    isSubcollection: true,
    ordem: 113,
  },

  // 13. Engenharia & Indústria
  {
    uid: 'engenharia_industria',
    titulo: 'Engenharia & Indústria',
    descricao: 'Ramos da engenharia aplicada, processos industriais, fabricação e controle de qualidade.',
    categoria: 'Engenharia',
    icon: '⚙️',
    tags: ['engenharia', 'indústria', 'manufatura'],
    ordem: 130,
  },
  {
    uid: 'engenharia_civil',
    titulo: 'Engenharia Civil & Construção',
    descricao: 'Estruturas, pontes, túneis, geotecnia, barragens e normas construtivas.',
    categoria: 'Engenharia',
    icon: '🏗️',
    tags: ['civil', 'estruturas', 'construção'],
    parentUid: 'engenharia_industria',
    isSubcollection: true,
    ordem: 131,
  },
  {
    uid: 'engenharia_mecanica',
    titulo: 'Engenharia Mecânica & Manufatura',
    descricao: 'Termodinâmica, máquinas, usinagem, CAD/CAM, veículos e linhas de produção.',
    categoria: 'Engenharia',
    icon: '🔩',
    tags: ['mecânica', 'máquinas', 'manufatura'],
    parentUid: 'engenharia_industria',
    isSubcollection: true,
    ordem: 132,
  },
  {
    uid: 'engenharia_eletrica',
    titulo: 'Engenharia Elétrica & Automação',
    descricao: 'Sistemas de potência, controle industrial, CLPs, instrumentação e smart grids.',
    categoria: 'Engenharia',
    icon: '🔌',
    tags: ['elétrica', 'automação', 'potência'],
    parentUid: 'engenharia_industria',
    isSubcollection: true,
    ordem: 133,
  },
  {
    uid: 'engenharia_aeroespacial',
    titulo: 'Engenharia Aeroespacial & Defesa',
    descricao: 'Aerodinâmica, propulsão aeronáutica, materiais compostos e aviônica.',
    categoria: 'Engenharia',
    icon: '🛩️',
    tags: ['aeroespacial', 'aerodinâmica', 'aviônica'],
    parentUid: 'engenharia_industria',
    isSubcollection: true,
    ordem: 134,
  },

  // 14. Meio Ambiente & Sustentabilidade
  {
    uid: 'meio_ambiente',
    titulo: 'Meio Ambiente & Sustentabilidade',
    descricao: 'Preservação ambiental, recursos hídricos, mudanças climáticas e transição ecológica.',
    categoria: 'Meio Ambiente',
    icon: '🌿',
    tags: ['meio ambiente', 'sustentabilidade', 'natureza'],
    ordem: 140,
  },
  {
    uid: 'conservacao_biomas',
    titulo: 'Conservação & Biomas',
    descricao: 'Amazônia, Cerrado, Mata Atlântica, parques nacionais e proteção da fauna.',
    categoria: 'Meio Ambiente',
    icon: '🌳',
    tags: ['biomas', 'conservação', 'amazônia'],
    parentUid: 'meio_ambiente',
    isSubcollection: true,
    ordem: 141,
  },
  {
    uid: 'mudancas_climaticas',
    titulo: 'Mudanças Climáticas & Carbono',
    descricao: 'Efeito estufa, acordos climáticos, mitigação, adaptação e monitoramento ambiental.',
    categoria: 'Meio Ambiente',
    icon: '🌡️',
    tags: ['clima', 'carbono', 'aquecimento'],
    parentUid: 'meio_ambiente',
    isSubcollection: true,
    ordem: 142,
  },
  {
    uid: 'energias_renovaveis',
    titulo: 'Energias Renováveis & Transição',
    descricao: 'Energia solar, eólica, hidrelétrica, biomassa, hidrogênio verde e eficiência energética.',
    categoria: 'Meio Ambiente',
    icon: '☀️',
    tags: ['solar', 'eólica', 'renovável'],
    parentUid: 'meio_ambiente',
    isSubcollection: true,
    ordem: 143,
  },

  // 15. Esportes & Atividade Física
  {
    uid: 'esportes_atividade',
    titulo: 'Esportes & Atividade Física',
    descricao: 'Modalidades esportivas, torneios internacionais, atletas, clubes e educação física.',
    categoria: 'Esportes',
    icon: '🏆',
    tags: ['esportes', 'competições', 'atletas'],
    ordem: 150,
  },
  {
    uid: 'futebol_esportes_coletivos',
    titulo: 'Futebol & Esportes Coletivos',
    descricao: 'Futebol, basquete, vôlei, handebol, campeonatos, táticas e clubes históricos.',
    categoria: 'Esportes',
    icon: '⚽',
    tags: ['futebol', 'basquete', 'vôlei'],
    parentUid: 'esportes_atividade',
    isSubcollection: true,
    ordem: 151,
  },
  {
    uid: 'olimpiadas_atletismo',
    titulo: 'Olimpíadas & Atletismo',
    descricao: 'Jogos Olímpicos e Paralímpicos, natação, ginástica, recordes e modalidades individuais.',
    categoria: 'Esportes',
    icon: '🥇',
    tags: ['olimpíadas', 'atletismo', 'recordes'],
    parentUid: 'esportes_atividade',
    isSubcollection: true,
    ordem: 152,
  },
  {
    uid: 'esportes_a_motor',
    titulo: 'Automobilismo & Esportes a Motor',
    descricao: 'Fórmula 1, Stock Car, MotoGP, rali, circuitos, equipes e engenharia de pista.',
    categoria: 'Esportes',
    icon: '🏎️',
    tags: ['automobilismo', 'fórmula 1', 'circuitos'],
    parentUid: 'esportes_atividade',
    isSubcollection: true,
    ordem: 153,
  },
  {
    uid: 'esports_competicoes',
    titulo: 'eSports & Competições Digitais',
    descricao: 'Torneios de jogos eletrônicos, ligas profissionais, equipes e modalidades competitivas.',
    categoria: 'Esportes',
    icon: '🕹️',
    tags: ['esports', 'torneios', 'gaming'],
    parentUid: 'esportes_atividade',
    isSubcollection: true,
    ordem: 154,
  },

  // 16. Comunicação, Jornalismo & Mídia
  {
    uid: 'comunicacao_midia',
    titulo: 'Comunicação, Jornalismo & Mídia',
    descricao: 'Meios de comunicação de massa, imprensa, radiodifusão e ecossistema midiático.',
    categoria: 'Comunicação',
    icon: '📡',
    tags: ['comunicação', 'jornalismo', 'mídia'],
    ordem: 160,
  },
  {
    uid: 'jornalismo_imprensa',
    titulo: 'Jornalismo & Imprensa',
    descricao: 'Jornais, revistas, reportagem investigativa, checagem de fatos e ética jornalística.',
    categoria: 'Comunicação',
    icon: '🗞️',
    tags: ['jornalismo', 'imprensa', 'fact-checking'],
    parentUid: 'comunicacao_midia',
    isSubcollection: true,
    ordem: 161,
  },
  {
    uid: 'radio_tv_streaming',
    titulo: 'Rádio, TV & Streaming',
    descricao: 'Emissoras, podcasts, plataformas de vídeo sob demanda e história da radiodifusão.',
    categoria: 'Comunicação',
    icon: '📺',
    tags: ['rádio', 'tv', 'streaming', 'podcast'],
    parentUid: 'comunicacao_midia',
    isSubcollection: true,
    ordem: 162,
  },
  {
    uid: 'publicidade_comunicacao',
    titulo: 'Publicidade & Comunicação Digital',
    descricao: 'Marketing editorial, redes sociais, branding, relações públicas e SEO.',
    categoria: 'Comunicação',
    icon: '📣',
    tags: ['publicidade', 'seo', 'comunicação digital'],
    parentUid: 'comunicacao_midia',
    isSubcollection: true,
    ordem: 163,
  },

  // 17. Agricultura, Alimentação & Gastronomia
  {
    uid: 'agricultura_gastronomia',
    titulo: 'Agricultura, Alimentação & Gastronomia',
    descricao: 'Produção rural, culturas alimentares, técnicas culinárias e tradições gastronômicas.',
    categoria: 'Gastronomia',
    icon: '🌾',
    tags: ['agricultura', 'gastronomia', 'alimentos'],
    ordem: 170,
  },
  {
    uid: 'agronegocio_agroecologia',
    titulo: 'Agricultura, Pecuária & Agroecologia',
    descricao: 'Cultivos agrícolas, agricultura familiar, irrigação, solos e práticas sustentáveis.',
    categoria: 'Gastronomia',
    icon: '🚜',
    tags: ['agronegócio', 'agroecologia', 'safras'],
    parentUid: 'agricultura_gastronomia',
    isSubcollection: true,
    ordem: 171,
  },
  {
    uid: 'gastronomia_culinarias',
    titulo: 'Gastronomia & Culinárias do Mundo',
    descricao: 'Pratos típicos, culinária brasileira e internacional, confeitaria e bebidas.',
    categoria: 'Gastronomia',
    icon: '🍽️',
    tags: ['culinária', 'gastronomia', 'receitas'],
    parentUid: 'agricultura_gastronomia',
    isSubcollection: true,
    ordem: 172,
  },
  {
    uid: 'ciencia_alimentos',
    titulo: 'Ciência & Segurança de Alimentos',
    descricao: 'Conservação, fermentação, rotulagem nutricional, inspeção sanitária e tecnologia alimentar.',
    categoria: 'Gastronomia',
    icon: '🔬',
    tags: ['alimentos', 'conservação', 'fermentação'],
    parentUid: 'agricultura_gastronomia',
    isSubcollection: true,
    ordem: 173,
  },

  // 18. Biografias & Personalidades
  {
    uid: 'biografias_personalidades',
    titulo: 'Biografias & Personalidades',
    descricao: 'Perfis biográficos de personalidades que marcaram a ciência, história, arte e tecnologia.',
    categoria: 'Biografias',
    icon: '👤',
    tags: ['biografias', 'personalidades', 'perfis'],
    ordem: 180,
  },
  {
    uid: 'cientistas_inventores',
    titulo: 'Cientistas & Inventores',
    descricao: 'Pesquisadores, matemáticos, físicos, médicos e inventores de grandes descobertas.',
    categoria: 'Biografias',
    icon: '🧑‍🔬',
    tags: ['cientistas', 'inventores', 'prêmios'],
    parentUid: 'biografias_personalidades',
    isSubcollection: true,
    ordem: 181,
  },
  {
    uid: 'lideres_figuras_historicas',
    titulo: 'Líderes & Figuras Históricas',
    descricao: 'Estadistas, pensadores políticos, ativistas e protagonistas de marcos históricos.',
    categoria: 'Biografias',
    icon: '🏛️',
    tags: ['líderes', 'história', 'ativismo'],
    parentUid: 'biografias_personalidades',
    isSubcollection: true,
    ordem: 182,
  },
  {
    uid: 'escritores_artistas_biografias',
    titulo: 'Escritores, Artistas & Criadores',
    descricao: 'Autores, compositores, cineastas, pintores e criadores culturais de destaque.',
    categoria: 'Biografias',
    icon: '✍️',
    tags: ['escritores', 'artistas', 'criadores'],
    parentUid: 'biografias_personalidades',
    isSubcollection: true,
    ordem: 183,
  },
  {
    uid: 'pioneiros_tecnologia',
    titulo: 'Pioneiros da Tecnologia & Internet',
    descricao: 'Programadores, arquitetos de software, fundadores do open source e inovadores digitais.',
    categoria: 'Biografias',
    icon: '💡',
    tags: ['tecnologia', 'pioneiros', 'open source'],
    parentUid: 'biografias_personalidades',
    isSubcollection: true,
    ordem: 184,
  },

  // 19. Astronáutica & Exploração Espacial
  {
    uid: 'astronautica_espaco',
    titulo: 'Astronáutica & Exploração Espacial',
    descricao: 'Missões espaciais, agências, lançadores, estações orbitais e exploração planetária.',
    categoria: 'Astronáutica',
    icon: '🚀',
    tags: ['astronáutica', 'espaço', 'missões'],
    ordem: 190,
  },
  {
    uid: 'missoes_sondas_espaciais',
    titulo: 'Missões, Sondas & Telescópios',
    descricao: 'Programas lunares e marcianos, telescópios espaciais, rovers e descobertas orbitais.',
    categoria: 'Astronáutica',
    icon: '🛰️',
    tags: ['sondas', 'telescópios', 'missões'],
    parentUid: 'astronautica_espaco',
    isSubcollection: true,
    ordem: 191,
  },
  {
    uid: 'agencias_estacoes_espaciais',
    titulo: 'Agências & Estações Espaciais',
    descricao: 'NASA, ESA, AEB, JAXA, ISS e cooperação científica internacional em órbita.',
    categoria: 'Astronáutica',
    icon: '🛸',
    tags: ['agências', 'iss', 'órbita'],
    parentUid: 'astronautica_espaco',
    isSubcollection: true,
    ordem: 192,
  },
  {
    uid: 'foguetes_lancadores',
    titulo: 'Foguetes, Veículos & Propulsão',
    descricao: 'Veículos lançadores, estágios reutilizáveis, motores de foguete e bases de lançamento.',
    categoria: 'Astronáutica',
    icon: '🔥',
    tags: ['foguetes', 'propulsão', 'lançamento'],
    parentUid: 'astronautica_espaco',
    isSubcollection: true,
    ordem: 193,
  },

  // 20. Turismo, Lazer & Patrimônio
  {
    uid: 'turismo_lazer',
    titulo: 'Turismo, Lazer & Patrimônio',
    descricao: 'Patrimônio mundial, destinos culturais, museus, parques e celebrações tradicionais.',
    categoria: 'Turismo & Lazer',
    icon: '🧭',
    tags: ['turismo', 'patrimônio', 'lazer'],
    ordem: 200,
  },
  {
    uid: 'destinos_turisticos',
    titulo: 'Destinos Turísticos & Maravilhas',
    descricao: 'Pontos históricos, maravilhas naturais, rotas turísticas e cidades patrimônio.',
    categoria: 'Turismo & Lazer',
    icon: '🏝️',
    tags: ['destinos', 'maravilhas', 'rotas'],
    parentUid: 'turismo_lazer',
    isSubcollection: true,
    ordem: 201,
  },
  {
    uid: 'museus_acervos',
    titulo: 'Museus, Arquivos & Acervos',
    descricao: 'Museus de arte, ciência e história, memoriais, centros culturais e acervos digitais.',
    categoria: 'Turismo & Lazer',
    icon: '🖼️',
    tags: ['museus', 'acervos', 'cultura'],
    parentUid: 'turismo_lazer',
    isSubcollection: true,
    ordem: 202,
  },
  {
    uid: 'festivais_tradicoes',
    titulo: 'Festivais, Eventos & Tradições',
    descricao: 'Manifestações folclóricas, feiras literárias, carnavais e festividades populares.',
    categoria: 'Turismo & Lazer',
    icon: '🎭',
    tags: ['festivais', 'folclore', 'tradições'],
    parentUid: 'turismo_lazer',
    isSubcollection: true,
    ordem: 203,
  },

  // 21. Ciências Forenses & Segurança Pública
  {
    uid: 'seguranca_forense',
    titulo: 'Ciências Forenses & Segurança Pública',
    descricao: 'Prevenção de riscos, perícia técnica, defesa civil e segurança coletiva.',
    categoria: 'Segurança',
    icon: '🛡️',
    tags: ['segurança', 'forense', 'emergências'],
    ordem: 210,
  },
  {
    uid: 'pericia_criminalistica',
    titulo: 'Perícia & Criminalística',
    descricao: 'Métodos laboratoriais, cadeia de custódia, perícia digital e documentação forense.',
    categoria: 'Segurança',
    icon: '🔍',
    tags: ['perícia', 'criminalística', 'forense'],
    parentUid: 'seguranca_forense',
    isSubcollection: true,
    ordem: 211,
  },
  {
    uid: 'defesa_civil_emergencias',
    titulo: 'Defesa Civil & Gestão de Emergências',
    descricao: 'Planos de contingência, prevenção de desastres, resgate e resposta a crises.',
    categoria: 'Segurança',
    icon: '🚒',
    tags: ['defesa civil', 'emergências', 'desastres'],
    parentUid: 'seguranca_forense',
    isSubcollection: true,
    ordem: 212,
  },
  {
    uid: 'seguranca_viaria_publica',
    titulo: 'Segurança Pública & Viária',
    descricao: 'Educação no trânsito, sinalização, estatísticas viárias e políticas preventivas.',
    categoria: 'Segurança',
    icon: '🚦',
    tags: ['trânsito', 'segurança viária', 'prevenção'],
    parentUid: 'seguranca_forense',
    isSubcollection: true,
    ordem: 213,
  },

  // 22. Referências, Dados & Enciclopédia
  {
    uid: 'referencias_dados',
    titulo: 'Referências, Dados & Enciclopédia',
    descricao: 'Compilações enciclopédicas, indicadores, linhas do tempo, glossários e bases confiáveis.',
    categoria: 'Referências & Dados',
    icon: '📚',
    tags: ['referências', 'dados', 'enciclopédia'],
    ordem: 220,
  },
  {
    uid: 'estatisticas_indicadores',
    titulo: 'Estatísticas, Censos & Indicadores',
    descricao: 'Séries históricas, rankings demográficos, índices de desenvolvimento e dados abertos.',
    categoria: 'Referências & Dados',
    icon: '📊',
    tags: ['estatísticas', 'censos', 'dados abertos'],
    parentUid: 'referencias_dados',
    isSubcollection: true,
    ordem: 221,
  },
  {
    uid: 'cronologias_linhas_tempo',
    titulo: 'Cronologias & Linhas do Tempo',
    descricao: 'Sequências cronológicas de descobertas, períodos históricos, obras e eventos.',
    categoria: 'Referências & Dados',
    icon: '⏳',
    tags: ['cronologia', 'linha do tempo', 'marcos'],
    parentUid: 'referencias_dados',
    isSubcollection: true,
    ordem: 222,
  },
  {
    uid: 'glossarios_terminologias',
    titulo: 'Glossários & Terminologias',
    descricao: 'Dicionários temáticos, siglas, vocabulários técnicos e conceitos interdisciplinares.',
    categoria: 'Referências & Dados',
    icon: '🔤',
    tags: ['glossário', 'siglas', 'termos'],
    parentUid: 'referencias_dados',
    isSubcollection: true,
    ordem: 223,
  },
  {
    uid: 'fontes_bases_academicas',
    titulo: 'Fontes, Bases & Acervos Acadêmicos',
    descricao: 'Repositórios científicos, periódicos indexados, bases abertas e referências bibliográficas.',
    categoria: 'Referências & Dados',
    icon: '📖',
    tags: ['fontes', 'acadêmico', 'bibliografia'],
    parentUid: 'referencias_dados',
    isSubcollection: true,
    ordem: 224,
  },
];

export const TAXONOMY_BY_UID: Record<string, CollectionTaxonomyItem> = Object.fromEntries(
  COLLECTION_TAXONOMY_TEMPLATES.map((item) => [item.uid.toLowerCase(), item])
);

export function findTaxonomyItem(uid?: string): CollectionTaxonomyItem | undefined {
  if (!uid) return undefined;
  return TAXONOMY_BY_UID[uid.trim().toLowerCase()];
}

export function getSuggestedRootCollections(): CollectionTaxonomyItem[] {
  return COLLECTION_TAXONOMY_TEMPLATES.filter((c) => !c.parentUid).sort((a, b) => a.ordem - b.ordem);
}

export function getSuggestedSubcollections(parentUid: string): CollectionTaxonomyItem[] {
  const target = parentUid.trim().toLowerCase();
  return COLLECTION_TAXONOMY_TEMPLATES.filter(
    (c) => c.parentUid && c.parentUid.toLowerCase() === target
  ).sort((a, b) => a.ordem - b.ordem);
}

/**
 * Combina coleções reais do banco (pages) com a taxonomia padrão curada sem gravar nada automaticamente no Firestore.
 */
export function mergePagesWithTaxonomy(
  pages: WikiPage[],
  articles: WikiArticle[] = [],
  includeSuggested = true
): MergedCollectionEntry[] {
  const articleCounts = new Map<string, number>();
  for (const art of articles) {
    if (!art?.pageUid) continue;
    const key = art.pageUid.toLowerCase();
    articleCounts.set(key, (articleCounts.get(key) || 0) + 1);
  }

  const byUid = new Map<string, MergedCollectionEntry>();

  for (const page of pages || []) {
    if (!page?.uid) continue;
    const key = page.uid.toLowerCase();
    const taxonomyMatch = TAXONOMY_BY_UID[key];
    const effectiveParentUid = page.parentUid || taxonomyMatch?.parentUid;
    byUid.set(key, {
      ...page,
      icon: page.icon || taxonomyMatch?.icon || (effectiveParentUid ? '📂' : '📚'),
      parentUid: effectiveParentUid,
      isSubcollection: Boolean(page.isSubcollection || effectiveParentUid),
      ordem: page.ordem ?? taxonomyMatch?.ordem ?? 999,
      isPersisted: true,
      isSuggestedTaxonomy: Boolean(taxonomyMatch),
      directArticleCount: articleCounts.get(key) || 0,
    });
  }

  if (includeSuggested) {
    for (const tpl of COLLECTION_TAXONOMY_TEMPLATES) {
      const key = tpl.uid.toLowerCase();
      if (!byUid.has(key)) {
        byUid.set(key, {
          uid: tpl.uid,
          titulo: tpl.titulo,
          descricao: tpl.descricao,
          categoria: tpl.categoria,
          icon: tpl.icon,
          tags: tpl.tags,
          parentUid: tpl.parentUid,
          isSubcollection: Boolean(tpl.isSubcollection),
          ordem: tpl.ordem,
          criadoEm: '',
          status: 'ativo',
          articleCount: articleCounts.get(key) || 0,
          isPersisted: false,
          isSuggestedTaxonomy: true,
          directArticleCount: articleCounts.get(key) || 0,
        });
      }
    }
  }

  return Array.from(byUid.values()).sort((a, b) => {
    const orderDiff = (a.ordem ?? 999) - (b.ordem ?? 999);
    if (orderDiff !== 0) return orderDiff;
    return a.titulo.localeCompare(b.titulo, 'pt-BR');
  });
}

export function buildCollectionTree(
  pages: WikiPage[],
  articles: WikiArticle[] = [],
  includeSuggested = true
): {
  entries: MergedCollectionEntry[];
  roots: CollectionTreeNode[];
  orphans: MergedCollectionEntry[];
  totalRootCount: number;
  totalSubcollectionCount: number;
  persistedCount: number;
  suggestedOnlyCount: number;
} {
  const entries = mergePagesWithTaxonomy(pages, articles, includeSuggested);
  const entryByUid = new Map(entries.map((e) => [e.uid.toLowerCase(), e]));
  const childrenByParent = new Map<string, MergedCollectionEntry[]>();
  const orphans: MergedCollectionEntry[] = [];
  const rootEntries: MergedCollectionEntry[] = [];

  for (const entry of entries) {
    if (entry.parentUid) {
      const pKey = entry.parentUid.toLowerCase();
      if (entryByUid.has(pKey) && pKey !== entry.uid.toLowerCase()) {
        const list = childrenByParent.get(pKey) || [];
        list.push(entry);
        childrenByParent.set(pKey, list);
      } else {
        orphans.push(entry);
      }
    } else {
      rootEntries.push(entry);
    }
  }

  const roots: CollectionTreeNode[] = rootEntries.map((entry) => {
    const subs = (childrenByParent.get(entry.uid.toLowerCase()) || []).sort((a, b) => {
      const orderDiff = (a.ordem ?? 999) - (b.ordem ?? 999);
      if (orderDiff !== 0) return orderDiff;
      return a.titulo.localeCompare(b.titulo, 'pt-BR');
    });
    const subCount = subs.reduce((sum, s) => sum + s.directArticleCount, 0);
    return {
      entry,
      subcollections: subs,
      totalArticleCount: entry.directArticleCount + subCount,
    };
  });

  const totalSubcollectionCount =
    roots.reduce((sum, node) => sum + node.subcollections.length, 0) + orphans.length;
  const persistedCount = entries.filter((e) => e.isPersisted).length;
  const suggestedOnlyCount = entries.filter((e) => !e.isPersisted).length;

  return {
    entries,
    roots,
    orphans,
    totalRootCount: roots.length,
    totalSubcollectionCount,
    persistedCount,
    suggestedOnlyCount,
  };
}

export function getCollectionPathLabel(
  pageUid: string,
  pages: WikiPage[]
): string {
  const key = pageUid.toLowerCase();
  const existing = pages.find((p) => p.uid.toLowerCase() === key);
  const tpl = TAXONOMY_BY_UID[key];
  const label = existing?.titulo || tpl?.titulo || pageUid;
  const parentUid = existing?.parentUid || tpl?.parentUid;
  if (!parentUid) return label;
  const parentExisting = pages.find((p) => p.uid.toLowerCase() === parentUid.toLowerCase());
  const parentTpl = TAXONOMY_BY_UID[parentUid.toLowerCase()];
  const parentLabel = parentExisting?.titulo || parentTpl?.titulo || parentUid;
  return `${parentLabel} › ${label}`;
}
