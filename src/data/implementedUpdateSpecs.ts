/**
 * Registro centralizado de especificação de recursos implementados por ID Update.
 * Atende diretamente ao requisito WAL.15.C.160721.7EA ("Especificar recursos implementados pelo ID Update").
 */

export interface ImplementedUpdateFeatureSpec {
  updateId: string;
  project: string;
  category: 'Sistema' | 'Segurança' | 'Ferramenta' | 'Interface';
  registeredAt: string;
  status: 'Publicado';
  title: string;
  summary: string;
  features: string[];
  locations: string[];
}

export const IMPLEMENTED_UPDATE_SPECS: ImplementedUpdateFeatureSpec[] = [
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
