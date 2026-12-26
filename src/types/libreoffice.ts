export type LibreOfficeAppId =
  | 'home'
  | 'writer'
  | 'calc'
  | 'impress'
  | 'draw'
  | 'math'
  | 'base';

export type LibreOfficeStoredAppId = Exclude<LibreOfficeAppId, 'home' | 'writer'>;

// -----------------------------------------------------------------------------
// Calc (sc/)
// -----------------------------------------------------------------------------

export type CalcAlign = 'left' | 'center' | 'right';

export interface CalcCellFormat {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: CalcAlign;
  textColor?: string;
  bgColor?: string;
  numberFormat?: 'auto' | 'number' | 'currency' | 'percent';
}

export interface CalcCell {
  raw: string;
  format?: CalcCellFormat;
}

export interface CalcSheet {
  id: string;
  name: string;
  rowCount: number;
  colCount: number;
  cells: Record<string, CalcCell>;
  colWidths?: Record<number, number>;
}

export interface CalcWorkbook {
  activeSheetId: string;
  sheets: CalcSheet[];
}

// -----------------------------------------------------------------------------
// Impress (sd/)
// -----------------------------------------------------------------------------

export type SlideLayout = 'title' | 'bullets' | 'two-column' | 'quote';

export type SlideThemeId =
  | 'claro'
  | 'ardosia'
  | 'azul'
  | 'esmeralda'
  | 'sepia'
  | 'noite';

export interface ImpressSlide {
  id: string;
  title: string;
  subtitle?: string;
  body: string;
  secondaryBody?: string;
  layout: SlideLayout;
  notes: string;
}

export interface ImpressPresentation {
  theme: SlideThemeId;
  slides: ImpressSlide[];
}

// -----------------------------------------------------------------------------
// Draw (sd/)
// -----------------------------------------------------------------------------

export type DrawToolId =
  | 'select'
  | 'rect'
  | 'rounded-rect'
  | 'ellipse'
  | 'diamond'
  | 'line'
  | 'arrow'
  | 'text'
  | 'pen';

export interface DrawShape {
  id: string;
  type: Exclude<DrawToolId, 'select'>;
  x: number;
  y: number;
  width: number;
  height: number;
  x2?: number;
  y2?: number;
  points?: Array<{ x: number; y: number }>;
  text?: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  fontSize?: number;
  name?: string;
}

export interface DrawDocument {
  width: number;
  height: number;
  background: string;
  showGrid: boolean;
  snapToGrid: boolean;
  gridSize: number;
  shapes: DrawShape[];
}

// -----------------------------------------------------------------------------
// Math (starmath/)
// -----------------------------------------------------------------------------

export type MathSyntaxMode = 'starmath' | 'latex';

export interface MathDocument {
  mode: MathSyntaxMode;
  expression: string;
  displayMode: boolean;
  caption: string;
}

// -----------------------------------------------------------------------------
// Base (dbaccess/)
// -----------------------------------------------------------------------------

export type BaseColumnType = 'text' | 'number' | 'date' | 'boolean' | 'url';

export interface BaseColumn {
  id: string;
  name: string;
  type: BaseColumnType;
  required?: boolean;
}

export interface BaseRow {
  id: string;
  values: Record<string, string | number | boolean>;
}

export interface BaseTable {
  id: string;
  name: string;
  columns: BaseColumn[];
  rows: BaseRow[];
}

export interface BaseDatabase {
  tables: BaseTable[];
}

// -----------------------------------------------------------------------------
// Storage wrapper
// -----------------------------------------------------------------------------

export type LibreOfficeDocData =
  | CalcWorkbook
  | ImpressPresentation
  | DrawDocument
  | MathDocument
  | BaseDatabase;

export interface LibreOfficeDocumentRecord<T extends LibreOfficeDocData = LibreOfficeDocData> {
  id: string;
  app: LibreOfficeStoredAppId;
  title: string;
  updatedAt: string;
  createdAt: string;
  data: T;
}

export interface LibreOfficeModuleMeta {
  id: LibreOfficeAppId;
  name: string;
  repoModule: string;
  subtitle: string;
  description: string;
  accentClass: string;
  badgeBgClass: string;
}

// -----------------------------------------------------------------------------
// Writer (sw/) helpers
// -----------------------------------------------------------------------------

export interface WriterStats {
  words: number;
  charsWithSpaces: number;
  charsWithoutSpaces: number;
  paragraphs: number;
  sentences: number;
  lines: number;
  readingTimeMin: number;
  estimatedPagesA4: number;
}

export interface WriterHeadingItem {
  level: number;
  text: string;
  line: number;
  offset: number;
}

export interface WriterNavigatorData {
  headings: WriterHeadingItem[];
  tables: Array<{ label: string; line: number; offset: number }>;
  links: Array<{ label: string; line: number; offset: number }>;
  refs: Array<{ label: string; line: number; offset: number }>;
  files: Array<{ label: string; line: number; offset: number }>;
  mentions: Array<{ label: string; line: number; offset: number }>;
}
