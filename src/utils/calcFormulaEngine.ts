import { CalcCell, CalcCellFormat, CalcSheet } from '../types/libreoffice';

export type CalcEvalValue = number | string | boolean;

export interface CalcEvalResult {
  value: CalcEvalValue;
  error?: string;
}

const MAX_RANGE_CELLS = 5000;

export function colIndexToLabel(index: number): string {
  let n = index;
  let label = '';
  while (n >= 0) {
    label = String.fromCharCode((n % 26) + 65) + label;
    n = Math.floor(n / 26) - 1;
  }
  return label;
}

export function labelToColIndex(label: string): number {
  const clean = label.toUpperCase().replace(/\$/g, '');
  if (!/^[A-Z]+$/.test(clean)) return -1;
  let result = 0;
  for (let i = 0; i < clean.length; i += 1) {
    result = result * 26 + (clean.charCodeAt(i) - 64);
  }
  return result - 1;
}

export function makeCellKey(row: number, col: number): string {
  return `${colIndexToLabel(col)}${row + 1}`;
}

export function parseCellRef(ref: string): { row: number; col: number } | null {
  const match = ref.trim().toUpperCase().match(/^\$?([A-Z]{1,3})\$?(\d{1,5})$/);
  if (!match) return null;
  const col = labelToColIndex(match[1]);
  const row = parseInt(match[2], 10) - 1;
  if (col < 0 || row < 0) return null;
  return { row, col };
}

function normalizeLiteral(raw: string): CalcEvalValue {
  const trimmed = raw.trim();
  if (trimmed === '') return '';
  const upper = trimmed.toUpperCase();
  if (upper === 'TRUE' || upper === 'VERDADEIRO') return true;
  if (upper === 'FALSE' || upper === 'FALSO') return false;
  const numericCandidate = trimmed.replace(/\s+/g, '');
  if (/^-?\d+(\.\d+)?$/.test(numericCandidate)) {
    return Number(numericCandidate);
  }
  // Support Brazilian decimal comma for standalone numbers like "12,50"
  if (/^-?\d+,\d+$/.test(numericCandidate)) {
    return Number(numericCandidate.replace(',', '.'));
  }
  return raw;
}

function toNumber(val: CalcEvalValue): number {
  if (typeof val === 'number') return val;
  if (typeof val === 'boolean') return val ? 1 : 0;
  if (val.trim() === '') return 0;
  const cleaned = val.trim().replace(/\s+/g, '').replace(',', '.');
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : NaN;
}

function isErrorString(val: CalcEvalValue): string | null {
  if (typeof val === 'string' && /^#[A-Z0-9_/]+[!?.]?$/.test(val)) {
    return val;
  }
  return null;
}

// -----------------------------------------------------------------------------
// Tokenizer & Recursive-Descent Parser (zero eval / zero new Function)
// -----------------------------------------------------------------------------

type TokenType =
  | 'number'
  | 'string'
  | 'ident'
  | 'ref'
  | 'op'
  | 'lparen'
  | 'rparen'
  | 'comma'
  | 'colon'
  | 'eof';

interface Token {
  type: TokenType;
  value: string;
}

function tokenize(formula: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const len = formula.length;

  while (i < len) {
    const ch = formula[i];
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i += 1;
      continue;
    }

    if (ch === '"') {
      let str = '';
      i += 1;
      while (i < len) {
        if (formula[i] === '"' && formula[i + 1] === '"') {
          str += '"';
          i += 2;
        } else if (formula[i] === '"') {
          i += 1;
          break;
        } else {
          str += formula[i];
          i += 1;
        }
      }
      tokens.push({ type: 'string', value: str });
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen', value: '(' });
      i += 1;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen', value: ')' });
      i += 1;
      continue;
    }
    if (ch === ',' || ch === ';') {
      tokens.push({ type: 'comma', value: ch });
      i += 1;
      continue;
    }
    if (ch === ':') {
      tokens.push({ type: 'colon', value: ':' });
      i += 1;
      continue;
    }

    const two = formula.slice(i, i + 2);
    if (two === '<>' || two === '!=' || two === '<=' || two === '>=') {
      tokens.push({ type: 'op', value: two });
      i += 2;
      continue;
    }

    if ('+-*/^&<>=%'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i += 1;
      continue;
    }

    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(formula[i + 1] || ''))) {
      let numStr = '';
      while (i < len && /[0-9.]/.test(formula[i])) {
        numStr += formula[i];
        i += 1;
      }
      tokens.push({ type: 'number', value: numStr });
      continue;
    }

    if (/[A-Za-zÀ-ÿ_$]/.test(ch)) {
      let ident = '';
      while (i < len && /[A-Za-zÀ-ÿ0-9_.$]/.test(formula[i])) {
        ident += formula[i];
        i += 1;
      }
      if (/^\$?[A-Za-z]{1,3}\$?\d{1,5}$/.test(ident)) {
        tokens.push({ type: 'ref', value: ident.toUpperCase() });
      } else {
        tokens.push({ type: 'ident', value: ident.toUpperCase() });
      }
      continue;
    }

    throw new Error('#VALUE!');
  }

  tokens.push({ type: 'eof', value: '' });
  return tokens;
}

class FormulaParser {
  private tokens: Token[];
  private pos = 0;
  private getCellRaw: (key: string) => string;
  private evaluateKey: (key: string, stack: Set<string>) => CalcEvalResult;
  private stack: Set<string>;

  constructor(
    formula: string,
    getCellRaw: (key: string) => string,
    evaluateKey: (key: string, stack: Set<string>) => CalcEvalResult,
    stack: Set<string>
  ) {
    this.tokens = tokenize(formula);
    this.getCellRaw = getCellRaw;
    this.evaluateKey = evaluateKey;
    this.stack = stack;
  }

  private peek(): Token {
    return this.tokens[this.pos] || { type: 'eof', value: '' };
  }

  private consume(): Token {
    const t = this.peek();
    this.pos += 1;
    return t;
  }

  parse(): CalcEvalValue {
    const val = this.parseComparison();
    if (this.peek().type !== 'eof') {
      throw new Error('#VALUE!');
    }
    return val;
  }

  private parseComparison(): CalcEvalValue {
    let left = this.parseConcat();
    while (
      this.peek().type === 'op' &&
      ['=', '<>', '!=', '<', '<=', '>', '>='].includes(this.peek().value)
    ) {
      const op = this.consume().value;
      const right = this.parseConcat();
      const err = isErrorString(left) || isErrorString(right);
      if (err) throw new Error(err);

      const ln = typeof left === 'number' ? left : Number(left);
      const rn = typeof right === 'number' ? right : Number(right);
      const bothNumeric =
        typeof left !== 'boolean' &&
        typeof right !== 'boolean' &&
        String(left).trim() !== '' &&
        String(right).trim() !== '' &&
        Number.isFinite(ln) &&
        Number.isFinite(rn);

      const a = bothNumeric ? ln : typeof left === 'string' ? left.toLowerCase() : left;
      const b = bothNumeric ? rn : typeof right === 'string' ? right.toLowerCase() : right;

      if (op === '=') left = a === b;
      else if (op === '<>' || op === '!=') left = a !== b;
      else if (op === '<') left = a < b;
      else if (op === '<=') left = a <= b;
      else if (op === '>') left = a > b;
      else if (op === '>=') left = a >= b;
    }
    return left;
  }

  private parseConcat(): CalcEvalValue {
    let left = this.parseAdditive();
    while (this.peek().type === 'op' && this.peek().value === '&') {
      this.consume();
      const right = this.parseAdditive();
      left = `${left}${right}`;
    }
    return left;
  }

  private parseAdditive(): CalcEvalValue {
    let left = this.parseMultiplicative();
    while (this.peek().type === 'op' && (this.peek().value === '+' || this.peek().value === '-')) {
      const op = this.consume().value;
      const right = this.parseMultiplicative();
      const err = isErrorString(left) || isErrorString(right);
      if (err) throw new Error(err);
      const ln = toNumber(left);
      const rn = toNumber(right);
      if (Number.isNaN(ln) || Number.isNaN(rn)) throw new Error('#VALUE!');
      left = op === '+' ? ln + rn : ln - rn;
    }
    return left;
  }

  private parseMultiplicative(): CalcEvalValue {
    let left = this.parsePower();
    while (this.peek().type === 'op' && (this.peek().value === '*' || this.peek().value === '/')) {
      const op = this.consume().value;
      const right = this.parsePower();
      const err = isErrorString(left) || isErrorString(right);
      if (err) throw new Error(err);
      const ln = toNumber(left);
      const rn = toNumber(right);
      if (Number.isNaN(ln) || Number.isNaN(rn)) throw new Error('#VALUE!');
      if (op === '/') {
        if (rn === 0) throw new Error('#DIV/0!');
        left = ln / rn;
      } else {
        left = ln * rn;
      }
    }
    return left;
  }

  private parsePower(): CalcEvalValue {
    let base = this.parseUnary();
    if (this.peek().type === 'op' && this.peek().value === '^') {
      this.consume();
      const exp = this.parsePower();
      const err = isErrorString(base) || isErrorString(exp);
      if (err) throw new Error(err);
      const bn = toNumber(base);
      const en = toNumber(exp);
      if (Number.isNaN(bn) || Number.isNaN(en)) throw new Error('#VALUE!');
      base = Math.pow(bn, en);
    }
    return base;
  }

  private parseUnary(): CalcEvalValue {
    if (this.peek().type === 'op' && this.peek().value === '+') {
      this.consume();
      const val = this.parseUnary();
      const n = toNumber(val);
      if (Number.isNaN(n)) throw new Error('#VALUE!');
      return n;
    }
    if (this.peek().type === 'op' && this.peek().value === '-') {
      this.consume();
      const val = this.parseUnary();
      const n = toNumber(val);
      if (Number.isNaN(n)) throw new Error('#VALUE!');
      return -n;
    }
    let val = this.parsePrimary();
    while (this.peek().type === 'op' && this.peek().value === '%') {
      this.consume();
      const n = toNumber(val);
      if (Number.isNaN(n)) throw new Error('#VALUE!');
      val = n / 100;
    }
    return val;
  }

  private parsePrimary(): CalcEvalValue {
    const t = this.peek();

    if (t.type === 'number') {
      this.consume();
      return Number(t.value);
    }
    if (t.type === 'string') {
      this.consume();
      return t.value;
    }
    if (t.type === 'lparen') {
      this.consume();
      const val = this.parseComparison();
      if (this.peek().type !== 'rparen') throw new Error('#VALUE!');
      this.consume();
      return val;
    }
    if (t.type === 'ref') {
      this.consume();
      const key = this.normalizeRefKey(t.value);
      const res = this.evaluateKey(key, this.stack);
      if (res.error) throw new Error(res.error);
      return res.value;
    }
    if (t.type === 'ident') {
      this.consume();
      if (t.value === 'TRUE' || t.value === 'VERDADEIRO') return true;
      if (t.value === 'FALSE' || t.value === 'FALSO') return false;
      if (t.value === 'PI' && this.peek().type === 'lparen') {
        this.consume();
        if (this.peek().type !== 'rparen') throw new Error('#VALUE!');
        this.consume();
        return Math.PI;
      }
      if (this.peek().type === 'lparen') {
        return this.parseFunctionCall(t.value);
      }
      throw new Error('#NAME?');
    }

    throw new Error('#VALUE!');
  }

  private normalizeRefKey(ref: string): string {
    const parsed = parseCellRef(ref);
    if (!parsed) throw new Error('#REF!');
    return makeCellKey(parsed.row, parsed.col);
  }

  private expandRange(startRef: string, endRef: string): CalcEvalValue[] {
    const start = parseCellRef(startRef);
    const end = parseCellRef(endRef);
    if (!start || !end) throw new Error('#REF!');

    const rMin = Math.min(start.row, end.row);
    const rMax = Math.max(start.row, end.row);
    const cMin = Math.min(start.col, end.col);
    const cMax = Math.max(start.col, end.col);

    if ((rMax - rMin + 1) * (cMax - cMin + 1) > MAX_RANGE_CELLS) {
      throw new Error('#VALUE!');
    }

    const values: CalcEvalValue[] = [];
    for (let r = rMin; r <= rMax; r += 1) {
      for (let c = cMin; c <= cMax; c += 1) {
        const key = makeCellKey(r, c);
        const res = this.evaluateKey(key, this.stack);
        if (res.error) throw new Error(res.error);
        values.push(res.value);
      }
    }
    return values;
  }

  private parseArgListRaw(): CalcEvalValue[][] {
    this.consume(); // '('
    const groups: CalcEvalValue[][] = [];
    if (this.peek().type === 'rparen') {
      this.consume();
      return groups;
    }

    while (true) {
      const cur = this.peek();
      const next = this.tokens[this.pos + 1];
      const next2 = this.tokens[this.pos + 2];
      if (
        cur.type === 'ref' &&
        next &&
        next.type === 'colon' &&
        next2 &&
        next2.type === 'ref'
      ) {
        const startRef = this.consume().value;
        this.consume(); // ':'
        const endRef = this.consume().value;
        groups.push(this.expandRange(startRef, endRef));
      } else {
        groups.push([this.parseComparison()]);
      }

      if (this.peek().type === 'comma') {
        this.consume();
        continue;
      }
      if (this.peek().type === 'rparen') {
        this.consume();
        break;
      }
      throw new Error('#VALUE!');
    }

    return groups;
  }

  private parseFunctionCall(name: string): CalcEvalValue {
    const fn = name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase();

    const groups = this.parseArgListRaw();
    const flat = groups.flat();
    const nums = () =>
      flat
        .filter((v) => v !== '' && typeof v !== 'boolean')
        .map((v) => (typeof v === 'number' ? v : Number(String(v).replace(',', '.'))))
        .filter((n) => Number.isFinite(n));

    if (fn === 'SUM' || fn === 'SOMA') {
      return nums().reduce((acc, n) => acc + n, 0);
    }
    if (fn === 'AVERAGE' || fn === 'AVG' || fn === 'MEDIA') {
      const list = nums();
      if (list.length === 0) throw new Error('#DIV/0!');
      return list.reduce((acc, n) => acc + n, 0) / list.length;
    }
    if (fn === 'MIN' || fn === 'MINIMO') {
      const list = nums();
      return list.length === 0 ? 0 : Math.min(...list);
    }
    if (fn === 'MAX' || fn === 'MAXIMO') {
      const list = nums();
      return list.length === 0 ? 0 : Math.max(...list);
    }
    if (fn === 'COUNT' || fn === 'CONT.NUM' || fn === 'CONTNUM') {
      return nums().length;
    }
    if (fn === 'COUNTA' || fn === 'CONT.VALORES' || fn === 'CONTVALORES') {
      return flat.filter((v) => String(v).trim() !== '').length;
    }
    if (fn === 'IF' || fn === 'SE') {
      if (groups.length < 2) throw new Error('#VALUE!');
      const cond = groups[0][0];
      const truthy = typeof cond === 'boolean' ? cond : Number(cond) !== 0 && String(cond).trim() !== '';
      if (truthy) return groups[1][0];
      return groups[2] ? groups[2][0] : false;
    }
    if (fn === 'ROUND' || fn === 'ARRED') {
      if (groups.length < 1) throw new Error('#VALUE!');
      const n = toNumber(groups[0][0]);
      const digits = groups[1] ? toNumber(groups[1][0]) : 0;
      if (Number.isNaN(n) || Number.isNaN(digits)) throw new Error('#VALUE!');
      const factor = Math.pow(10, Math.round(digits));
      return Math.round(n * factor) / factor;
    }
    if (fn === 'ABS') {
      const n = toNumber(flat[0] ?? 0);
      if (Number.isNaN(n)) throw new Error('#VALUE!');
      return Math.abs(n);
    }
    if (fn === 'SQRT' || fn === 'RAIZ') {
      const n = toNumber(flat[0] ?? 0);
      if (Number.isNaN(n) || n < 0) throw new Error('#VALUE!');
      return Math.sqrt(n);
    }
    if (fn === 'POWER' || fn === 'POTENCIA') {
      if (groups.length < 2) throw new Error('#VALUE!');
      const base = toNumber(groups[0][0]);
      const exp = toNumber(groups[1][0]);
      if (Number.isNaN(base) || Number.isNaN(exp)) throw new Error('#VALUE!');
      return Math.pow(base, exp);
    }
    if (fn === 'CONCAT' || fn === 'CONCATENATE' || fn === 'CONCATENAR') {
      return flat.map((v) => String(v ?? '')).join('');
    }
    if (fn === 'MEDIAN' || fn === 'MED') {
      const list = nums().sort((a, b) => a - b);
      if (list.length === 0) throw new Error('#DIV/0!');
      const mid = Math.floor(list.length / 2);
      return list.length % 2 === 0 ? (list[mid - 1] + list[mid]) / 2 : list[mid];
    }

    throw new Error('#NAME?');
  }
}

export function evaluateSheet(sheet: CalcSheet): Record<string, CalcEvalResult> {
  const cache: Record<string, CalcEvalResult> = {};

  const getCellRaw = (key: string): string => sheet.cells[key]?.raw ?? '';

  const evaluateKey = (key: string, stack: Set<string>): CalcEvalResult => {
    if (cache[key]) return cache[key];
    if (stack.has(key)) {
      return { value: '#CYCLE!', error: '#CYCLE!' };
    }
    const raw = getCellRaw(key);
    if (raw === '') {
      const res: CalcEvalResult = { value: '' };
      cache[key] = res;
      return res;
    }
    if (!raw.startsWith('=')) {
      const res: CalcEvalResult = { value: normalizeLiteral(raw) };
      cache[key] = res;
      return res;
    }

    const nextStack = new Set(stack);
    nextStack.add(key);
    try {
      const parser = new FormulaParser(raw.slice(1), getCellRaw, evaluateKey, nextStack);
      const val = parser.parse();
      const res: CalcEvalResult = { value: val };
      cache[key] = res;
      return res;
    } catch (err) {
      const code = err instanceof Error && err.message.startsWith('#') ? err.message : '#VALUE!';
      const res: CalcEvalResult = { value: code, error: code };
      cache[key] = res;
      return res;
    }
  };

  for (const key of Object.keys(sheet.cells)) {
    evaluateKey(key, new Set());
  }
  return cache;
}

export function formatCalcValue(result: CalcEvalResult | undefined, format?: CalcCellFormat): string {
  if (!result) return '';
  if (result.error) return result.error;
  const val = result.value;
  if (typeof val === 'boolean') return val ? 'VERDADEIRO' : 'FALSO';
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) return '#DIV/0!';
    const mode = format?.numberFormat || 'auto';
    if (mode === 'currency') {
      return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
    if (mode === 'percent') {
      return `${(val * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;
    }
    if (mode === 'number') {
      return val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return Number.isInteger(val)
      ? val.toLocaleString('pt-BR')
      : val.toLocaleString('pt-BR', { maximumFractionDigits: 6 });
  }
  return val;
}

export function getSheetBounds(sheet: CalcSheet): { maxRow: number; maxCol: number } {
  let maxRow = -1;
  let maxCol = -1;
  for (const [key, cell] of Object.entries(sheet.cells)) {
    if (!cell || cell.raw.trim() === '') continue;
    const ref = parseCellRef(key);
    if (!ref) continue;
    if (ref.row > maxRow) maxRow = ref.row;
    if (ref.col > maxCol) maxCol = ref.col;
  }
  return { maxRow, maxCol };
}

export function sheetToCsv(sheet: CalcSheet): string {
  const evaluated = evaluateSheet(sheet);
  const { maxRow, maxCol } = getSheetBounds(sheet);
  if (maxRow < 0 || maxCol < 0) return '';

  const escapeCsv = (value: string) => {
    if (/[",\n;]/.test(value)) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  };

  const lines: string[] = [];
  for (let r = 0; r <= maxRow; r += 1) {
    const rowValues: string[] = [];
    for (let c = 0; c <= maxCol; c += 1) {
      const key = makeCellKey(r, c);
      const cell = sheet.cells[key];
      const text = evaluated[key]
        ? String(evaluated[key].error ? evaluated[key].error : evaluated[key].value)
        : cell?.raw ?? '';
      rowValues.push(escapeCsv(text));
    }
    lines.push(rowValues.join(','));
  }
  return lines.join('\n');
}

export function csvToCells(csvText: string): { cells: Record<string, CalcCell>; rowCount: number; colCount: number } {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  const firstLine = csvText.split(/\r?\n/)[0] || '';
  const delimiter = firstLine.includes(';') && !firstLine.includes(',') ? ';' : ',';

  for (let i = 0; i < csvText.length; i += 1) {
    const ch = csvText[i];
    if (inQuotes) {
      if (ch === '"' && csvText[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && csvText[i + 1] === '\n') i += 1;
      row.push(field);
      field = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }
  row.push(field);
  if (row.some((v) => v !== '')) rows.push(row);

  const cells: Record<string, CalcCell> = {};
  let maxCols = 0;
  rows.forEach((cols, rIdx) => {
    if (cols.length > maxCols) maxCols = cols.length;
    cols.forEach((raw, cIdx) => {
      if (raw.trim() !== '') {
        cells[makeCellKey(rIdx, cIdx)] = {
          raw: raw.trim(),
          format: rIdx === 0 ? { bold: true } : undefined,
        };
      }
    });
  });

  return {
    cells,
    rowCount: Math.max(20, rows.length + 5),
    colCount: Math.max(10, maxCols + 2),
  };
}

export function sheetToWikitext(sheet: CalcSheet): string {
  const evaluated = evaluateSheet(sheet);
  const { maxRow, maxCol } = getSheetBounds(sheet);
  if (maxRow < 0 || maxCol < 0) return '';

  const lines: string[] = [
    `{| class="wikitable"`,
    `|+ ${sheet.name}`,
  ];

  for (let r = 0; r <= maxRow; r += 1) {
    lines.push('|-');
    const sep = r === 0 ? '!' : '|';
    const parts: string[] = [];
    for (let c = 0; c <= maxCol; c += 1) {
      const key = makeCellKey(r, c);
      const cell = sheet.cells[key];
      const text = formatCalcValue(evaluated[key], cell?.format);
      parts.push(text);
    }
    lines.push(`${sep} ${parts.join(` ${sep}${sep} `)}`);
  }

  lines.push('|}');
  return lines.join('\n');
}
