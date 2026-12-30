/**
 * Registro centralizado de especificação de recursos implementados por ID Update.
 * Atende diretamente ao requisito WAL.15.C.160721.7EA ("Especificar recursos implementados pelo ID Update").
 */

export interface ImplementedUpdateFeatureSpec {
  updateId: string;
  project: string;
  category: 'Sistema' | 'Correção' | 'Segurança' | 'Ferramenta' | 'Interface';
  registeredAt: string;
  status: 'Publicado' | 'Rascunho';
  title: string;
  summary: string;
  features: string[];
  locations: string[];
  sourcePdfUrl?: string;
  sourcePdfLabel?: string;
}

export const UPDATE_2026_12_30_PDF_URL =
  '/assets/aistudio/relatorio-updates-2026-12-30wikiworldweb_edb7e2fc.pdf';
export const UPDATE_2026_12_30_PDF_LABEL =
  'relatorio-updates-2026-12-30wikiworldweb_edb7e2fc.pdf';

export const IMPLEMENTED_UPDATE_SPECS: ImplementedUpdateFeatureSpec[] = [
  {
    updateId: 'WAL.1E.C.1311.7EA',
    project: 'WikiWorldWeb',
    category: 'Sistema',
    registeredAt: '30/12/2026, 13:11',
    status: 'Publicado',
    title: 'Exibição do PDF de origem no link dos updates relacionados',
    summary:
      'Exibe o PDF que deu origem ao UPDATE diretamente nos cards e especificações relacionados, com link direto e visualizador inline.',
    features: [
      'Botão "Ver PDF do update" e link direto para o relatório em PDF nos updates e recursos vinculados.',
      'Visualizador modal integrado do PDF de origem na Central de Updates (SiteUpdatesView).',
      'Metadados sourcePdfUrl e sourcePdfLabel adicionados a SystemUpdateEntry e ImplementedUpdateFeatureSpec.',
    ],
    locations: [
      'Central de Updates (Notas de Release)',
      'Central de Updates → Recursos por ID Update',
      'Editor de Imagens → Especificações por ID Update',
    ],
    sourcePdfUrl: UPDATE_2026_12_30_PDF_URL,
    sourcePdfLabel: UPDATE_2026_12_30_PDF_LABEL,
  },
  {
    updateId: 'WAL.1E.C.130426.7EA',
    project: 'WikiWorldWeb',
    category: 'Sistema',
    registeredAt: '30/12/2026, 13:04',
    status: 'Publicado',
    title: 'Exibição dos recursos com o ID Update',
    summary:
      'Exibe explicitamente o ID Update correspondente ao lado de cada recurso implementado, tanto na Central de Updates quanto nas ferramentas e no log de fundo.',
    features: [
      'Painel "Recursos por ID Update" na Central de Updates exibindo selo, status, PDF de origem e lista de funcionalidades.',
      'Destaque automático de IDs (WAL.* / WZ*) nos itens e chips de cada atualização.',
      'Selos WAL.1E.C.1304.7EA e WAL.1E.C.130416.7EA exibidos diretamente no botão e no modal do Log de Fundo.',
    ],
    locations: [
      'Central de Updates (Notas de Release & Recursos por ID Update)',
      'Modal Log de Fundo',
      'Rodapé global → Log de Fundo',
    ],
    sourcePdfUrl: UPDATE_2026_12_30_PDF_URL,
    sourcePdfLabel: UPDATE_2026_12_30_PDF_LABEL,
  },
  {
    updateId: 'WAL.1E.C.130416.7EA',
    project: 'WikiWorldWeb',
    category: 'Sistema',
    registeredAt: '30/12/2026, 13:04',
    status: 'Publicado',
    title: 'Download do log de fundo em arquivo TXT',
    summary:
      'Permite baixar todo o log de fundo (ou apenas os registros filtrados) em arquivo .txt estruturado com cabeçalho de sessão e metadados completos.',
    features: [
      'Botão "Baixar .txt" e "Filtrado .txt" dentro do modal do Log de Fundo.',
      'Atalho direto de download TXT também na Central de Updates.',
      'Formatação legível contendo timestamp local/ISO, sequência, nível, categoria, ID Update, rota e detalhes JSON.',
    ],
    locations: [
      'Modal Log de Fundo → Baixar .txt',
      'Central de Updates → Baixar Log .txt',
    ],
    sourcePdfUrl: UPDATE_2026_12_30_PDF_URL,
    sourcePdfLabel: UPDATE_2026_12_30_PDF_LABEL,
  },
  {
    updateId: 'WAL.1E.C.1304.7EA',
    project: 'WikiWorldWeb',
    category: 'Sistema',
    registeredAt: '30/12/2026, 13:04',
    status: 'Publicado',
    title: 'Log de fundo em tempo real com visualizador completo',
    summary:
      'Registra automaticamente durante o tempo de uso ações, navegações, requisições de rede, console e erros em segundo plano, permitindo abrir o log para inspecionar todos os detalhes.',
    features: [
      'Captura contínua de cliques, envios de formulário, atalhos, navegação, chamadas fetch, console, erros e ciclo de vida da aba.',
      'Persistência local com buffer circular e mascaramento automático de dados sensíveis (senhas, tokens e chaves).',
      'Visualizador completo com busca, filtros por categoria e nível, pausa/retomada, cópia e expansão de detalhes JSON em cada linha.',
    ],
    locations: [
      'Rodapé global → Log de Fundo',
      'Central de Updates → Abrir Log de Fundo',
    ],
    sourcePdfUrl: UPDATE_2026_12_30_PDF_URL,
    sourcePdfLabel: UPDATE_2026_12_30_PDF_LABEL,
  },
  {
    updateId: 'WAL.18.C.123429.7EA',
    project: 'WikiWorldWeb',
    category: 'Correção',
    registeredAt: '24/12/2026, 12:34',
    status: 'Publicado',
    title: 'Categorias de imagens anexadas em JSON',
    summary:
      'Implementação de categorias padronizadas, seleção rápida por chips, filtragem e edição direta para imagens anexadas em JSON.',
    features: [
      'Catálogo de categorias sugeridas (JSON_IMAGE_CATEGORIES) com normalização automática e limite de até 12 categorias por imagem.',
      'Filtro por categoria, chips clicáveis e filtro exclusivo para imagens JSON na Galeria de Ficheiros.',
      'Edição inline de categorias diretamente na janela de visualização da imagem JSON, no Editor JSON e na página do arquivo.',
    ],
    locations: [
      'Especial:Ficheiros',
      'Ferramentas → Editor de Imagens',
      'Especial:Upload',
      'Página do Arquivo (Arquivo:*.json)',
    ],
  },
  {
    updateId: 'WAL.18.C.123412.7EA',
    project: 'WikiWorldWeb',
    category: 'Sistema',
    registeredAt: '24/12/2026, 12:34',
    status: 'Publicado',
    title: 'Status "Visto" sincronizado em notificações (usuário e administradores)',
    summary:
      'Adiciona o recurso "Visto" / "Não visto" nas notificações. Quando um usuário pressiona "Visto", o status é sincronizado em sua página e no painel dos administradores.',
    features: [
      'Botão "Visto" e selo de status com data/hora na página de Notificações e no menu do sininho.',
      'Painel de Notificações na Administração e Burocracia exibindo status "Visto" sincronizado em tempo real.',
      'Propagação de visualização entre notificações vinculadas por groupId / sourceNotificationId.',
    ],
    locations: [
      'Página de Notificações',
      'Menu de Notificações (cabeçalho)',
      'Painel Admin → Notificações',
    ],
  },
  {
    updateId: 'WAL.18.C.1234.7EA',
    project: 'WikiWorldWeb',
    category: 'Sistema',
    registeredAt: '24/12/2026, 12:33',
    status: 'Rascunho',
    title: 'Robôs adicionais anti-spam com alerta, predefinição e notificação',
    summary:
      'Adiciona robôs especializados de verificação de spam ao adicionar ou editar artigos, exibindo alerta preventivo e aplicando {{Suspeita de spam}} com notificação para administração, burocratas e autor caso o editor ignore o aviso.',
    features: [
      'Três novos robôs especializados: WikiBot-AntiSpam-Links, WikiBot-AntiSpam-Promo e WikiBot-AntiSpam-Conteudo.',
      'Modal de alerta preventivo ao salvar/criar artigos com evidências detectadas e opções "Voltar e Corrigir" ou "Ignorar e Salvar com Aviso".',
      'Inserção automática da predefinição {{Suspeita de spam}} no topo do artigo ao ignorar o alerta.',
      'Disparo imediato de notificações para administração, burocratas e página de notificações do usuário editor.',
    ],
    locations: [
      'Editor Wikitext (adicionar e editar artigos)',
      'Painel de Bots / Auditoria de Irregularidades',
      'Painel Admin → Notificações',
      'Página de Notificações do usuário',
    ],
  },
  {
    updateId: 'WAL.15.C.160721.7EA',
    project: 'WikiWorldWeb (WAL)',
    category: 'Sistema',
    registeredAt: '21/12/2026, 16:07',
    status: 'Publicado',
    title: 'Especificação de recursos por ID Update',
    summary:
      'Padroniza a identificação explícita de cada recurso implementado com seu respectivo ID Update na interface, metadados e banco de dados.',
    features: [
      'Painel de especificação de recursos por ID Update integrado ao Editor de Imagens e ao catálogo.',
      'Rótulos rastreáveis de ID Update gravados no payload JSON exportado e nos documentos do Firestore.',
      'Referência cruzada com atualizações anteriores exibidas no painel administrativo.',
    ],
    locations: ['Ferramentas → Editor de Imagens', 'Especial:Upload', 'Painel Admin → Firebase'],
  },
  {
    updateId: 'WAL.15.C.1607.7EA',
    project: 'WikiWorldWeb (WAL)',
    category: 'Sistema',
    registeredAt: '21/12/2026, 16:07',
    status: 'Publicado',
    title: 'Editor de Imagens JSON com redimensionamento e anexo ao banco',
    summary:
      'Implementa o aplicativo de editor de imagens inspirado no fluxo JSON do Ecossistema WazzimaGiygg, com redimensionamento, exportação/importação de arquivo JSON e uso direto em artigos e páginas.',
    features: [
      'Canvas interativo com desenho (pincel, borracha, linha, retângulo, elipse e texto), rotação, espelhamento, recorte e desfazer/refazer.',
      'Opção dedicada para redimensionar a imagem (largura/altura em px, bloqueio de proporção e presets rápidos) com reamostragem de alta qualidade.',
      'Filtros e ajustes de cor em tempo real (brilho, contraste, saturação, escala de cinza, inversão e desfoque).',
      'Exportação e importação do arquivo de imagem em JSON estruturado (wzzm-image-json v1.0) com metadados, dimensões e histórico de redimensionamento.',
      'Anexo direto ao banco de dados (coleção wiki_json_images no Firestore com otimização abaixo de 1 MiB) e registro síncrono no catálogo [[Arquivo:Nome.json]].',
      'Suporte para envio e pré-visualização de arquivos de imagem .json também em Especial:Upload.',
    ],
    locations: [
      'Ferramentas → Editor de Imagens',
      'Especial:Upload (importar .json)',
      'Especial:Ficheiros',
      'Artigos & Páginas via [[Arquivo:Nome.json]]',
      'Painel Admin → Firebase → coleções/wiki_json_images',
    ],
  },
  {
    updateId: 'WAL.13.C.1045.7EA',
    project: 'WikiWorldWeb',
    category: 'Sistema',
    registeredAt: '19/12/2026, 10:45',
    status: 'Publicado',
    title: 'Navegador de arquivos OS nas configurações do Wiki',
    summary:
      'Classifica categorias e configurações da administração do Wiki em um navegador de arquivos estilo sistema operacional, preservando as configurações existentes.',
    features: [
      'Alternância entre exibição em navegador de arquivos OS e formulário tradicional.',
      'Categorias exibidas como pastas e configurações internas como itens navegáveis.',
    ],
    locations: ['Painel Admin → Visão Unificada'],
  },
  {
    updateId: 'WAL.13.C.1044.7EA',
    project: 'WikiWorldWeb',
    category: 'Sistema',
    registeredAt: '19/12/2026, 10:44',
    status: 'Publicado',
    title: 'Navegador OS no Firebase e nas Extensões',
    summary:
      'Classifica arquivos JSON como texto, coleções como pastas e extensões como aplicações editáveis dentro de sistema/extensões.',
    features: [
      'Coleção wiki_json_images integrada como pasta dentro de coleções/ no explorador Firebase.',
      'Arquivos JSON exportados pelo Editor de Imagens exibidos como Arquivo de texto (JSON).',
    ],
    locations: ['Painel Admin → Firebase', 'Painel Admin → Extensões'],
  },
];

export function getUpdateSpecById(updateId: string): ImplementedUpdateFeatureSpec | undefined {
  return IMPLEMENTED_UPDATE_SPECS.find((item) => item.updateId === updateId);
}
