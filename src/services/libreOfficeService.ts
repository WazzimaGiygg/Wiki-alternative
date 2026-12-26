import {
  BaseDatabase,
  BaseTable,
  CalcWorkbook,
  DrawDocument,
  ImpressPresentation,
  LibreOfficeDocData,
  LibreOfficeDocumentRecord,
  LibreOfficeModuleMeta,
  LibreOfficeStoredAppId,
  MathDocument,
} from '../types/libreoffice';

export const LIBREOFFICE_STORAGE_KEY = 'wikizero_libreoffice_docs_v1';

export const LIBREOFFICE_MODULES: LibreOfficeModuleMeta[] = [
  {
    id: 'writer',
    name: 'Writer',
    repoModule: 'sw/',
    subtitle: 'Processador de texto',
    description: 'Edição com estilos de parágrafo, régua, Navegador, contagem detalhada, modo página A4 e exportação .doc/.md/.txt.',
    accentClass: 'text-blue-700 dark:text-blue-400',
    badgeBgClass: 'bg-blue-50 border-blue-200 dark:bg-blue-950/50 dark:border-blue-900/60',
  },
  {
    id: 'calc',
    name: 'Calc',
    repoModule: 'sc/',
    subtitle: 'Planilhas e fórmulas',
    description: 'Grade multi-planilha com motor de fórmulas (SOMA, MÉDIA, SE, etc.), gráficos SVG, importação CSV e tabela Wikitext.',
    accentClass: 'text-emerald-700 dark:text-emerald-400',
    badgeBgClass: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/50 dark:border-emerald-900/60',
  },
  {
    id: 'impress',
    name: 'Impress',
    repoModule: 'sd/',
    subtitle: 'Apresentações de slides',
    description: 'Criação de slides com layouts, temas, notas do apresentador, modo tela cheia e exportação HTML/Wikitext.',
    accentClass: 'text-amber-700 dark:text-amber-400',
    badgeBgClass: 'bg-amber-50 border-amber-200 dark:bg-amber-950/50 dark:border-amber-900/60',
  },
  {
    id: 'draw',
    name: 'Draw',
    repoModule: 'sd/',
    subtitle: 'Diagramas vetoriais',
    description: 'Editor vetorial SVG com formas geométricas, setas, texto, traço livre, grade magnética e exportação SVG/PNG.',
    accentClass: 'text-rose-700 dark:text-rose-400',
    badgeBgClass: 'bg-rose-50 border-rose-200 dark:bg-rose-950/50 dark:border-rose-900/60',
  },
  {
    id: 'math',
    name: 'Math',
    repoModule: 'starmath/',
    subtitle: 'Editor de fórmulas',
    description: 'Sintaxe StarMath e LaTeX com renderização KaTeX em tempo real, biblioteca de modelos e exportação <math>.',
    accentClass: 'text-indigo-700 dark:text-indigo-400',
    badgeBgClass: 'bg-indigo-50 border-indigo-200 dark:bg-indigo-950/50 dark:border-indigo-900/60',
  },
  {
    id: 'base',
    name: 'Base',
    repoModule: 'dbaccess/',
    subtitle: 'Banco de dados local',
    description: 'Tabelas estruturadas, visão em grade e formulário, filtros, consultas SELECT/WHERE/ORDER BY e exportação CSV/Wikitext.',
    accentClass: 'text-violet-700 dark:text-violet-400',
    badgeBgClass: 'bg-violet-50 border-violet-200 dark:bg-violet-950/50 dark:border-violet-900/60',
  },
];

function nowIso(): string {
  return new Date().toISOString();
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createDefaultCalcData(): CalcWorkbook {
  return {
    activeSheetId: 'sheet-resumo',
    sheets: [
      {
        id: 'sheet-resumo',
        name: 'Orçamento Editorial',
        rowCount: 24,
        colCount: 10,
        cells: {
          A1: { raw: 'Categoria', format: { bold: true, bgColor: '#eef2ff' } },
          B1: { raw: 'Q1 (R$)', format: { bold: true, align: 'right', bgColor: '#eef2ff' } },
          C1: { raw: 'Q2 (R$)', format: { bold: true, align: 'right', bgColor: '#eef2ff' } },
          D1: { raw: 'Q3 (R$)', format: { bold: true, align: 'right', bgColor: '#eef2ff' } },
          E1: { raw: 'Total', format: { bold: true, align: 'right', bgColor: '#eef2ff' } },
          F1: { raw: 'Média', format: { bold: true, align: 'right', bgColor: '#eef2ff' } },

          A2: { raw: 'Infraestrutura' },
          B2: { raw: '1200', format: { numberFormat: 'currency' } },
          C2: { raw: '1350', format: { numberFormat: 'currency' } },
          D2: { raw: '1280', format: { numberFormat: 'currency' } },
          E2: { raw: '=SOMA(B2:D2)', format: { bold: true, numberFormat: 'currency' } },
          F2: { raw: '=MEDIA(B2:D2)', format: { numberFormat: 'currency' } },

          A3: { raw: 'Revisão Técnica' },
          B3: { raw: '950', format: { numberFormat: 'currency' } },
          C3: { raw: '1100', format: { numberFormat: 'currency' } },
          D3: { raw: '1050', format: { numberFormat: 'currency' } },
          E3: { raw: '=SOMA(B3:D3)', format: { bold: true, numberFormat: 'currency' } },
          F3: { raw: '=MEDIA(B3:D3)', format: { numberFormat: 'currency' } },

          A4: { raw: 'Acervo Digital' },
          B4: { raw: '600', format: { numberFormat: 'currency' } },
          C4: { raw: '750', format: { numberFormat: 'currency' } },
          D4: { raw: '900', format: { numberFormat: 'currency' } },
          E4: { raw: '=SOMA(B4:D4)', format: { bold: true, numberFormat: 'currency' } },
          F4: { raw: '=MEDIA(B4:D4)', format: { numberFormat: 'currency' } },

          A5: { raw: 'Pesquisa & Fontes' },
          B5: { raw: '800', format: { numberFormat: 'currency' } },
          C5: { raw: '820', format: { numberFormat: 'currency' } },
          D5: { raw: '940', format: { numberFormat: 'currency' } },
          E5: { raw: '=SOMA(B5:D5)', format: { bold: true, numberFormat: 'currency' } },
          F5: { raw: '=MEDIA(B5:D5)', format: { numberFormat: 'currency' } },

          A6: { raw: 'Total Geral', format: { bold: true, bgColor: '#f1f5f9' } },
          B6: { raw: '=SOMA(B2:B5)', format: { bold: true, numberFormat: 'currency', bgColor: '#f1f5f9' } },
          C6: { raw: '=SOMA(C2:C5)', format: { bold: true, numberFormat: 'currency', bgColor: '#f1f5f9' } },
          D6: { raw: '=SOMA(D2:D5)', format: { bold: true, numberFormat: 'currency', bgColor: '#f1f5f9' } },
          E6: { raw: '=SOMA(E2:E5)', format: { bold: true, numberFormat: 'currency', bgColor: '#f1f5f9' } },
          F6: { raw: '=MEDIA(E2:E5)', format: { bold: true, numberFormat: 'currency', bgColor: '#f1f5f9' } },
        },
      },
      {
        id: 'sheet-metricas',
        name: 'Métricas de Artigos',
        rowCount: 20,
        colCount: 8,
        cells: {
          A1: { raw: 'Mês', format: { bold: true, bgColor: '#ecfdf5' } },
          B1: { raw: 'Novos Artigos', format: { bold: true, bgColor: '#ecfdf5' } },
          C1: { raw: 'Revisões', format: { bold: true, bgColor: '#ecfdf5' } },
          D1: { raw: 'Status Meta', format: { bold: true, bgColor: '#ecfdf5' } },
          A2: { raw: 'Setembro' },
          B2: { raw: '42' },
          C2: { raw: '118' },
          D2: { raw: '=SE(B2>=40,"Atingida","Abaixo")' },
          A3: { raw: 'Outubro' },
          B3: { raw: '55' },
          C3: { raw: '140' },
          D3: { raw: '=SE(B3>=40,"Atingida","Abaixo")' },
          A4: { raw: 'Novembro' },
          B4: { raw: '38' },
          C4: { raw: '129' },
          D4: { raw: '=SE(B4>=40,"Atingida","Abaixo")' },
          A5: { raw: 'Dezembro' },
          B5: { raw: '64' },
          C5: { raw: '175' },
          D5: { raw: '=SE(B5>=40,"Atingida","Abaixo")' },
        },
      },
    ],
  };
}

export function createDefaultImpressData(): ImpressPresentation {
  return {
    theme: 'ardosia',
    slides: [
      {
        id: 'slide-1',
        title: 'Conhecimento Aberto e Estruturado',
        subtitle: 'Guia editorial e ferramentas de produtividade da enciclopédia',
        body: '',
        layout: 'title',
        notes: 'Apresentar a visão geral da suíte de produtividade inspirada no LibreOffice.',
      },
      {
        id: 'slide-2',
        title: 'Módulos Integrados',
        body: [
          'Writer (sw/): redação avançada com estilos, régua e Navegador',
          'Calc (sc/): planilhas com fórmulas e tabelas Wikitext',
          'Impress (sd/): apresentações com notas e modo tela cheia',
          'Draw (sd/): diagramas vetoriais exportáveis em SVG e PNG',
          'Math (starmath/): equações StarMath e LaTeX com KaTeX',
          'Base (dbaccess/): banco de dados local com consultas SELECT',
        ].join('\n'),
        layout: 'bullets',
        notes: 'Destacar que todos os módulos permitem enviar conteúdo diretamente para o editor de artigos.',
      },
      {
        id: 'slide-3',
        title: 'Fluxo de Trabalho Editorial',
        body: 'Pesquisa e Coleta\n- Estruture fontes no Base\n- Valide dados e somas no Calc\n- Desenhe esquemas no Draw',
        secondaryBody: 'Publicação na Wiki\n- Escreva o artigo no Writer\n- Insira equações via Math\n- Exporte resumo para slides',
        layout: 'two-column',
        notes: 'Explicar como os dados fluem entre os aplicativos sem sair da plataforma.',
      },
      {
        id: 'slide-4',
        title: 'Princípio Editorial',
        body: 'A clareza de um artigo nasce da organização das suas fontes, tabelas e ilustrações antes mesmo do primeiro parágrafo.',
        subtitle: 'Manual Interno de Redação',
        layout: 'quote',
        notes: 'Encerrar reforçando o papel da verificação documental.',
      },
    ],
  };
}

export function createDefaultDrawData(): DrawDocument {
  return {
    width: 900,
    height: 520,
    background: '#ffffff',
    showGrid: true,
    snapToGrid: true,
    gridSize: 20,
    shapes: [
      {
        id: 'shp-1',
        type: 'rounded-rect',
        x: 60,
        y: 190,
        width: 190,
        height: 90,
        text: 'Fontes & Base',
        fill: '#eff6ff',
        stroke: '#2563eb',
        strokeWidth: 2,
        opacity: 1,
        fontSize: 15,
        name: 'Bloco Fontes',
      },
      {
        id: 'shp-2',
        type: 'diamond',
        x: 340,
        y: 170,
        width: 180,
        height: 130,
        text: 'Revisão\nEditorial',
        fill: '#fef3c7',
        stroke: '#d97706',
        strokeWidth: 2,
        opacity: 1,
        fontSize: 14,
        name: 'Decisão Revisão',
      },
      {
        id: 'shp-3',
        type: 'rounded-rect',
        x: 620,
        y: 100,
        width: 210,
        height: 84,
        text: 'Artigo Publicado',
        fill: '#ecfdf5',
        stroke: '#059669',
        strokeWidth: 2,
        opacity: 1,
        fontSize: 15,
        name: 'Bloco Artigo',
      },
      {
        id: 'shp-4',
        type: 'ellipse',
        x: 620,
        y: 280,
        width: 210,
        height: 84,
        text: 'Apresentação / PDF',
        fill: '#f5f3ff',
        stroke: '#7c3aed',
        strokeWidth: 2,
        opacity: 1,
        fontSize: 14,
        name: 'Bloco Saída',
      },
      {
        id: 'shp-5',
        type: 'arrow',
        x: 250,
        y: 235,
        width: 90,
        height: 0,
        x2: 340,
        y2: 235,
        fill: 'none',
        stroke: '#475569',
        strokeWidth: 2,
        opacity: 1,
        name: 'Seta 1',
      },
      {
        id: 'shp-6',
        type: 'arrow',
        x: 520,
        y: 215,
        width: 100,
        height: -73,
        x2: 620,
        y2: 142,
        fill: 'none',
        stroke: '#059669',
        strokeWidth: 2,
        opacity: 1,
        name: 'Seta 2',
      },
      {
        id: 'shp-7',
        type: 'arrow',
        x: 520,
        y: 255,
        width: 100,
        height: 67,
        x2: 620,
        y2: 322,
        fill: 'none',
        stroke: '#7c3aed',
        strokeWidth: 2,
        opacity: 1,
        name: 'Seta 3',
      },
      {
        id: 'shp-8',
        type: 'text',
        x: 60,
        y: 44,
        width: 380,
        height: 36,
        text: 'Arquitetura de Publicação Editorial',
        fill: 'transparent',
        stroke: '#0f172a',
        strokeWidth: 0,
        opacity: 1,
        fontSize: 20,
        name: 'Título',
      },
    ],
  };
}

export function createDefaultMathData(): MathDocument {
  return {
    mode: 'starmath',
    expression: 'sum from{n=1} to{infty} {1} over {n^2} = {pi^2} over {6}',
    displayMode: true,
    caption: 'Problema de Basileia (Euler, 1734)',
  };
}

export function createDefaultBaseData(): BaseDatabase {
  return {
    tables: [
      {
        id: 'tbl-artigos',
        name: 'Artigos',
        columns: [
          { id: 'c-titulo', name: 'titulo', type: 'text', required: true },
          { id: 'c-categoria', name: 'categoria', type: 'text' },
          { id: 'c-palavras', name: 'palavras', type: 'number' },
          { id: 'c-revisado', name: 'revisado', type: 'boolean' },
          { id: 'c-data', name: 'atualizado', type: 'date' },
        ],
        rows: [
          {
            id: 'r1',
            values: {
              'c-titulo': 'História da Computação',
              'c-categoria': 'Tecnologia',
              'c-palavras': 3420,
              'c-revisado': true,
              'c-data': '2026-12-10',
            },
          },
          {
            id: 'r2',
            values: {
              'c-titulo': 'Termodinâmica Clássica',
              'c-categoria': 'Física',
              'c-palavras': 2890,
              'c-revisado': true,
              'c-data': '2026-12-14',
            },
          },
          {
            id: 'r3',
            values: {
              'c-titulo': 'Biomas Brasileiros',
              'c-categoria': 'Geografia',
              'c-palavras': 1950,
              'c-revisado': false,
              'c-data': '2026-12-18',
            },
          },
          {
            id: 'r4',
            values: {
              'c-titulo': 'Álgebra Linear Aplicada',
              'c-categoria': 'Matemática',
              'c-palavras': 4110,
              'c-revisado': true,
              'c-data': '2026-12-21',
            },
          },
          {
            id: 'r5',
            values: {
              'c-titulo': 'Arquitetura Barroca',
              'c-categoria': 'Artes',
              'c-palavras': 1520,
              'c-revisado': false,
              'c-data': '2026-12-23',
            },
          },
        ],
      },
      {
        id: 'tbl-fontes',
        name: 'Fontes',
        columns: [
          { id: 'f-autor', name: 'autor', type: 'text', required: true },
          { id: 'f-obra', name: 'obra', type: 'text', required: true },
          { id: 'f-ano', name: 'ano', type: 'number' },
          { id: 'f-url', name: 'url', type: 'url' },
        ],
        rows: [
          {
            id: 'rf1',
            values: {
              'f-autor': 'The Document Foundation',
              'f-obra': 'LibreOffice Core Repository',
              'f-ano': 2026,
              'f-url': 'https://github.com/libreoffice/core',
            },
          },
          {
            id: 'rf2',
            values: {
              'f-autor': 'Knuth, D. E.',
              'f-obra': 'The Art of Computer Programming',
              'f-ano': 1997,
              'f-url': 'https://www-cs-faculty.stanford.edu/~knuth/taocp.html',
            },
          },
        ],
      },
    ],
  };
}

function createSeedDocuments(): LibreOfficeDocumentRecord[] {
  const ts = nowIso();
  return [
    {
      id: 'seed-calc-orcamento',
      app: 'calc',
      title: 'Orçamento Editorial 2026',
      createdAt: ts,
      updatedAt: ts,
      data: createDefaultCalcData(),
    },
    {
      id: 'seed-impress-guia',
      app: 'impress',
      title: 'Apresentação da Suíte Editorial',
      createdAt: ts,
      updatedAt: ts,
      data: createDefaultImpressData(),
    },
    {
      id: 'seed-draw-fluxo',
      app: 'draw',
      title: 'Arquitetura de Publicação',
      createdAt: ts,
      updatedAt: ts,
      data: createDefaultDrawData(),
    },
    {
      id: 'seed-math-basileia',
      app: 'math',
      title: 'Problema de Basileia',
      createdAt: ts,
      updatedAt: ts,
      data: createDefaultMathData(),
    },
    {
      id: 'seed-base-catalogo',
      app: 'base',
      title: 'Catálogo de Artigos e Fontes',
      createdAt: ts,
      updatedAt: ts,
      data: createDefaultBaseData(),
    },
  ];
}

export function loadLibreOfficeDocs(): LibreOfficeDocumentRecord[] {
  try {
    const raw = localStorage.getItem(LIBREOFFICE_STORAGE_KEY);
    if (!raw) {
      const seed = createSeedDocuments();
      saveLibreOfficeDocs(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seed = createSeedDocuments();
      saveLibreOfficeDocs(seed);
      return seed;
    }
    return parsed as LibreOfficeDocumentRecord[];
  } catch {
    return createSeedDocuments();
  }
}

export function saveLibreOfficeDocs(docs: LibreOfficeDocumentRecord[]): void {
  try {
    localStorage.setItem(LIBREOFFICE_STORAGE_KEY, JSON.stringify(docs));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function createNewDocForApp(app: LibreOfficeStoredAppId, title?: string): LibreOfficeDocumentRecord {
  const ts = nowIso();
  let data: LibreOfficeDocData;
  let defaultTitle = 'Novo documento';
  if (app === 'calc') {
    data = {
      activeSheetId: 'sheet-1',
      sheets: [{ id: 'sheet-1', name: 'Planilha 1', rowCount: 24, colCount: 10, cells: {} }],
    };
    defaultTitle = 'Nova planilha';
  } else if (app === 'impress') {
    data = {
      theme: 'claro',
      slides: [
        {
          id: createId('slide'),
          title: 'Título da Apresentação',
          subtitle: 'Subtítulo ou autor',
          body: '',
          layout: 'title',
          notes: '',
        },
      ],
    };
    defaultTitle = 'Nova apresentação';
  } else if (app === 'draw') {
    data = {
      width: 900,
      height: 520,
      background: '#ffffff',
      showGrid: true,
      snapToGrid: true,
      gridSize: 20,
      shapes: [],
    };
    defaultTitle = 'Novo diagrama';
  } else if (app === 'math') {
    data = {
      mode: 'starmath',
      expression: 'E = m c^2',
      displayMode: true,
      caption: 'Nova equação',
    };
    defaultTitle = 'Nova fórmula';
  } else {
    data = {
      tables: [
        {
          id: createId('tbl'),
          name: 'Registros',
          columns: [
            { id: createId('col'), name: 'nome', type: 'text', required: true },
            { id: createId('col'), name: 'valor', type: 'number' },
            { id: createId('col'), name: 'ativo', type: 'boolean' },
          ],
          rows: [],
        },
      ],
    };
    defaultTitle = 'Novo banco de dados';
  }

  return {
    id: createId(app),
    app,
    title: title?.trim() || defaultTitle,
    createdAt: ts,
    updatedAt: ts,
    data,
  };
}

// -----------------------------------------------------------------------------
// Export helpers for Impress & Base
// -----------------------------------------------------------------------------

export function impressToWikitext(title: string, presentation: ImpressPresentation): string {
  const parts: string[] = [`== ${title || 'Apresentação'} ==`];
  presentation.slides.forEach((slide, idx) => {
    parts.push(`\n=== Slide ${idx + 1}: ${slide.title || 'Sem título'} ===`);
    if (slide.subtitle) parts.push(`''${slide.subtitle}''`);
    if (slide.body) {
      const lines = slide.body
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      if (slide.layout === 'bullets') {
        lines.forEach((l) => parts.push(`* ${l.replace(/^[-*•]\s*/, '')}`));
      } else if (slide.layout === 'quote') {
        parts.push(`<blockquote>${lines.join(' ')}</blockquote>`);
      } else {
        parts.push(lines.join('\n\n'));
      }
    }
    if (slide.secondaryBody) {
      parts.push(`\n${slide.secondaryBody}`);
    }
    if (slide.notes) {
      parts.push(`\n<!-- Notas do apresentador: ${slide.notes} -->`);
    }
  });
  return parts.join('\n');
}

export function baseTableToCsv(table: BaseTable): string {
  const escapeCsv = (val: string) => {
    if (/[",\n;]/.test(val)) return `"${val.replace(/"/g, '""')}"`;
    return val;
  };
  const header = table.columns.map((c) => escapeCsv(c.name)).join(',');
  const body = table.rows.map((row) =>
    table.columns
      .map((c) => {
        const v = row.values[c.id];
        if (typeof v === 'boolean') return v ? 'SIM' : 'NAO';
        return escapeCsv(String(v ?? ''));
      })
      .join(',')
  );
  return [header, ...body].join('\n');
}

export function baseTableToWikitext(table: BaseTable): string {
  const lines = [
    `{| class="wikitable"`,
    `|+ ${table.name}`,
    '|-',
    `! ${table.columns.map((c) => c.name).join(' !! ')}`,
  ];
  table.rows.forEach((row) => {
    lines.push('|-');
    const cells = table.columns.map((c) => {
      const v = row.values[c.id];
      if (typeof v === 'boolean') return v ? 'Sim' : 'Não';
      return String(v ?? '');
    });
    lines.push(`| ${cells.join(' || ')}`);
  });
  lines.push('|}');
  return lines.join('\n');
}

export interface BaseQueryResult {
  columns: string[];
  rows: Array<Record<string, string | number | boolean>>;
  error?: string;
}

/**
 * Safe in-memory SQL-like query runner for LibreOffice Base tables.
 * Supports: SELECT (* | col1, col2) FROM table [WHERE col op val [AND/OR ...]] [ORDER BY col [ASC|DESC]] [LIMIT n]
 */
export function runBaseQuery(db: BaseDatabase, queryText: string): BaseQueryResult {
  const cleaned = queryText.trim().replace(/;\s*$/, '').replace(/\s+/g, ' ');
  if (!cleaned) {
    return { columns: [], rows: [], error: 'Informe uma consulta SELECT.' };
  }

  const match = cleaned.match(
    /^SELECT\s+(.+?)\s+FROM\s+([A-Za-zÀ-ÿ0-9_]+)(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+([A-Za-zÀ-ÿ0-9_]+)(?:\s+(ASC|DESC))?)?(?:\s+LIMIT\s+(\d+))?$/i
  );

  if (!match) {
    return {
      columns: [],
      rows: [],
      error:
        'Sintaxe esperada: SELECT colunas FROM tabela [WHERE condicao] [ORDER BY coluna ASC|DESC] [LIMIT n]',
    };
  }

  const [, selectPart, tableName, wherePart, orderColName, orderDir, limitRaw] = match;
  const table = db.tables.find((t) => t.name.toLowerCase() === tableName.toLowerCase());
  if (!table) {
    return {
      columns: [],
      rows: [],
      error: `Tabela "${tableName}" não encontrada. Disponíveis: ${db.tables.map((t) => t.name).join(', ')}`,
    };
  }

  const colByName = new Map(table.columns.map((c) => [c.name.toLowerCase(), c]));

  let selectedCols = table.columns;
  if (selectPart.trim() !== '*') {
    const requested = selectPart.split(',').map((s) => s.trim()).filter(Boolean);
    const missing = requested.find((name) => !colByName.has(name.toLowerCase()));
    if (missing) {
      return {
        columns: [],
        rows: [],
        error: `Coluna "${missing}" não existe em "${table.name}".`,
      };
    }
    selectedCols = requested.map((name) => colByName.get(name.toLowerCase())!);
  }

  let matchedRows = [...table.rows];

  if (wherePart) {
    const evalClause = (clause: string, row: Record<string, string | number | boolean>): boolean => {
      const m = clause.trim().match(/^([A-Za-zÀ-ÿ0-9_]+)\s*(=|!=|<>|<=|>=|<|>|LIKE|CONTAINS)\s*(.+)$/i);
      if (!m) {
        throw new Error(`Condição inválida: "${clause.trim()}"`);
      }
      const [, rawCol, rawOp, rawVal] = m;
      const col = colByName.get(rawCol.toLowerCase());
      if (!col) throw new Error(`Coluna "${rawCol}" não existe em "${table.name}".`);
      const cellVal = row[col.id];
      const stripped = rawVal.trim().replace(/^['"]|['"]$/g, '');
      const op = rawOp.toUpperCase();

      if (op === 'LIKE' || op === 'CONTAINS') {
        const needle = stripped.replace(/%/g, '').toLowerCase();
        return String(cellVal ?? '').toLowerCase().includes(needle);
      }

      if (col.type === 'boolean') {
        const target = ['true', 'sim', '1', 'verdadeiro'].includes(stripped.toLowerCase());
        if (op === '=') return Boolean(cellVal) === target;
        if (op === '!=' || op === '<>') return Boolean(cellVal) !== target;
        return false;
      }

      if (col.type === 'number') {
        const a = Number(cellVal ?? 0);
        const b = Number(stripped.replace(',', '.'));
        if (op === '=') return a === b;
        if (op === '!=' || op === '<>') return a !== b;
        if (op === '<') return a < b;
        if (op === '<=') return a <= b;
        if (op === '>') return a > b;
        if (op === '>=') return a >= b;
      }

      const sa = String(cellVal ?? '').toLowerCase();
      const sb = stripped.toLowerCase();
      if (op === '=') return sa === sb;
      if (op === '!=' || op === '<>') return sa !== sb;
      if (op === '<') return sa < sb;
      if (op === '<=') return sa <= sb;
      if (op === '>') return sa > sb;
      if (op === '>=') return sa >= sb;
      return false;
    };

    try {
      const orGroups = wherePart.split(/\s+OR\s+/i);
      matchedRows = matchedRows.filter((row) =>
        orGroups.some((group) =>
          group.split(/\s+AND\s+/i).every((clause) => evalClause(clause, row.values))
        )
      );
    } catch (err) {
      return {
        columns: [],
        rows: [],
        error: err instanceof Error ? err.message : 'Erro ao avaliar cláusula WHERE.',
      };
    }
  }

  if (orderColName) {
    const orderCol = colByName.get(orderColName.toLowerCase());
    if (!orderCol) {
      return {
        columns: [],
        rows: [],
        error: `Coluna ORDER BY "${orderColName}" não encontrada.`,
      };
    }
    const factor = orderDir?.toUpperCase() === 'DESC' ? -1 : 1;
    matchedRows.sort((a, b) => {
      const va = a.values[orderCol.id];
      const vb = b.values[orderCol.id];
      if (orderCol.type === 'number') {
        return (Number(va ?? 0) - Number(vb ?? 0)) * factor;
      }
      return String(va ?? '').localeCompare(String(vb ?? ''), 'pt-BR') * factor;
    });
  }

  if (limitRaw) {
    const limit = Math.max(0, parseInt(limitRaw, 10));
    matchedRows = matchedRows.slice(0, limit);
  }

  return {
    columns: selectedCols.map((c) => c.name),
    rows: matchedRows.map((r) => {
      const out: Record<string, string | number | boolean> = {};
      selectedCols.forEach((c) => {
        out[c.name] = r.values[c.id] ?? '';
      });
      return out;
    }),
  };
}
