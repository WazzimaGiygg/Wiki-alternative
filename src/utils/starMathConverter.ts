import { MathSyntaxMode } from '../types/libreoffice';

const STARMATH_SYMBOLS: Array<[RegExp, string]> = [
  [/\bALPHA\b/g, 'A'],
  [/\bBETA\b/g, 'B'],
  [/\bGAMMA\b/g, '\\Gamma'],
  [/\bDELTA\b/g, '\\Delta'],
  [/\bEPSILON\b/g, 'E'],
  [/\bTHETA\b/g, '\\Theta'],
  [/\bLAMBDA\b/g, '\\Lambda'],
  [/\bPI\b/g, '\\Pi'],
  [/\bSIGMA\b/g, '\\Sigma'],
  [/\bPHI\b/g, '\\Phi'],
  [/\bOMEGA\b/g, '\\Omega'],
  [/\balpha\b/g, '\\alpha'],
  [/\bbeta\b/g, '\\beta'],
  [/\bgamma\b/g, '\\gamma'],
  [/\bdelta\b/g, '\\delta'],
  [/\bepsilon\b/g, '\\epsilon'],
  [/\bvarepsilon\b/g, '\\varepsilon'],
  [/\btheta\b/g, '\\theta'],
  [/\blambda\b/g, '\\lambda'],
  [/\bmu\b/g, '\\mu'],
  [/\bpi\b/g, '\\pi'],
  [/\brho\b/g, '\\rho'],
  [/\bsigma\b/g, '\\sigma'],
  [/\btau\b/g, '\\tau'],
  [/\bphi\b/g, '\\phi'],
  [/\bvarphi\b/g, '\\varphi'],
  [/\bomega\b/g, '\\omega'],
  [/\binfty\b/g, '\\infty'],
  [/\bpartial\b/g, '\\partial'],
  [/\bnabla\b/g, '\\nabla'],
  [/\bcdot\b/g, '\\cdot'],
  [/\btimes\b/g, '\\times'],
  [/\bdiv\b/g, '\\div'],
  [/\bnotin\b/g, '\\notin'],
  [/\bin\b/g, '\\in'],
  [/\bsubset\b/g, '\\subset'],
  [/\bsupset\b/g, '\\supset'],
  [/\bunion\b/g, '\\cup'],
  [/\bintersection\b/g, '\\cap'],
  [/\bemptyset\b/g, '\\emptyset'],
  [/\bforall\b/g, '\\forall'],
  [/\bexists\b/g, '\\exists'],
  [/\bRightarrow\b/g, '\\Rightarrow'],
  [/\bLeftarrow\b/g, '\\Leftarrow'],
  [/\bLeftrightarrow\b/g, '\\Leftrightarrow'],
  [/\brightarrow\b/g, '\\rightarrow'],
  [/\bleftarrow\b/g, '\\leftarrow'],
  [/\bapprox\b/g, '\\approx'],
  [/\bequiv\b/g, '\\equiv'],
  [/\bprop\b/g, '\\propto'],
  [/\bnewline\b/g, ' \\\\ '],
  [/\bdotsaxis\b/g, '\\cdots'],
  [/\bdotslow\b/g, '\\ldots'],
  [/\bcdots\b/g, '\\cdots'],
  [/\bldots\b/g, '\\ldots'],
];

function extractGroup(input: string, startIndex: number): { content: string; endIndex: number } | null {
  let i = startIndex;
  while (i < input.length && /\s/.test(input[i])) i += 1;
  if (i >= input.length) return null;

  if (input[i] === '{') {
    let depth = 0;
    const contentStart = i + 1;
    while (i < input.length) {
      if (input[i] === '{') depth += 1;
      else if (input[i] === '}') {
        depth -= 1;
        if (depth === 0) {
          return { content: input.slice(contentStart, i), endIndex: i + 1 };
        }
      }
      i += 1;
    }
    return { content: input.slice(contentStart), endIndex: input.length };
  }

  let end = i;
  while (end < input.length && !/[\s{}()^_#]/.test(input[end])) {
    end += 1;
  }
  return { content: input.slice(i, end), endIndex: end };
}

function replaceCommandOneArg(input: string, cmd: string, fn: (arg: string) => string): string {
  const token = new RegExp(`\\b${cmd}\\b`, 'g');
  let out = '';
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = token.exec(input)) !== null) {
    if (match.index < last) continue;
    const grp = extractGroup(input, match.index + match[0].length);
    if (!grp) continue;
    out += input.slice(last, match.index) + fn(grp.content);
    last = grp.endIndex;
    token.lastIndex = grp.endIndex;
  }
  return out + input.slice(last);
}

function replaceCommandTwoArgs(
  input: string,
  cmd: string,
  fn: (arg1: string, arg2: string) => string
): string {
  const token = new RegExp(`\\b${cmd}\\b`, 'g');
  let out = '';
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = token.exec(input)) !== null) {
    if (match.index < last) continue;
    const g1 = extractGroup(input, match.index + match[0].length);
    if (!g1) continue;
    const g2 = extractGroup(input, g1.endIndex);
    if (!g2) continue;
    out += input.slice(last, match.index) + fn(g1.content, g2.content);
    last = g2.endIndex;
    token.lastIndex = g2.endIndex;
  }
  return out + input.slice(last);
}

function convertOverOperators(input: string): string {
  // Handle simple `A over B` expressions (including braced groups `{a+b} over {c+d}`)
  let result = input;
  const maxPasses = 8;
  for (let pass = 0; pass < maxPasses; pass += 1) {
    const idx = result.search(/\bover\b/);
    if (idx === -1) break;

    // Scan left for numerator
    let leftEnd = idx;
    while (leftEnd > 0 && /\s/.test(result[leftEnd - 1])) leftEnd -= 1;
    let leftStart = leftEnd;
    if (leftEnd > 0 && result[leftEnd - 1] === '}') {
      let depth = 0;
      for (let i = leftEnd - 1; i >= 0; i -= 1) {
        if (result[i] === '}') depth += 1;
        else if (result[i] === '{') {
          depth -= 1;
          if (depth === 0) {
            leftStart = i;
            break;
          }
        }
      }
    } else {
      while (leftStart > 0 && !/[\s=+,;()[\]]/.test(result[leftStart - 1])) {
        leftStart -= 1;
      }
    }

    const numRaw = result.slice(leftStart, leftEnd).trim();
    const num =
      numRaw.startsWith('{') && numRaw.endsWith('}') ? numRaw.slice(1, -1) : numRaw;

    const grp = extractGroup(result, idx + 4);
    if (!grp) break;

    result = `${result.slice(0, leftStart)}\\frac{${num}}{${grp.content}}${result.slice(grp.endIndex)}`;
  }
  return result;
}

export function starMathToLatex(source: string): string {
  let out = source.trim();
  if (!out) return '';

  // Matrix { a # b ## c # d }
  out = replaceCommandOneArg(out, 'matrix', (body) => {
    const rows = body
      .split('##')
      .map((r) =>
        r
          .split('#')
          .map((cell) => cell.trim())
          .join(' & ')
      )
      .join(' \\\\ ');
    return `\\begin{pmatrix} ${rows} \\end{pmatrix}`;
  });

  // Binomial & roots
  out = replaceCommandTwoArgs(out, 'binom', (n, k) => `\\binom{${n}}{${k}}`);
  out = replaceCommandTwoArgs(out, 'nroot', (n, x) => `\\sqrt[${n}]{${x}}`);
  out = replaceCommandOneArg(out, 'sqrt', (x) => `\\sqrt{${x}}`);
  out = replaceCommandOneArg(out, 'bold', (x) => `\\mathbf{${x}}`);
  out = replaceCommandOneArg(out, 'italic', (x) => `\\mathit{${x}}`);
  out = replaceCommandOneArg(out, 'text', (x) => `\\text{${x}}`);
  out = replaceCommandOneArg(out, 'func', (x) => `\\operatorname{${x}}`);

  // Big operators with `from {a} to {b}`
  out = out
    .replace(/\b(sum|prod|int|iint|iiint|lim|sup|inf)\b/g, (_, op: string) => {
      if (op === 'iint') return '\\iint';
      if (op === 'iiint') return '\\iiint';
      return `\\${op}`;
    });
  out = replaceCommandOneArg(out, 'from', (a) => `_{${a}}`);
  out = replaceCommandOneArg(out, 'to', (b) => `^{${b}}`);
  out = out.replace(/\s+([_^]\{)/g, '$1');

  // Delimiters
  out = out
    .replace(/\bleft\s*\(/g, '\\left(')
    .replace(/\bright\s*\)/g, '\\right)')
    .replace(/\bleft\s*\[/g, '\\left[')
    .replace(/\bright\s*\]/g, '\\right]')
    .replace(/\bleft\s*\\?\{/g, '\\left\\{')
    .replace(/\bright\s*\\?\}/g, '\\right\\}')
    .replace(/\bleft\s*\|/g, '\\left|')
    .replace(/\bright\s*\|/g, '\\right|');

  // Fractions (`over`)
  out = convertOverOperators(out);

  // Common StarMath comparison operators
  out = out
    .replace(/\+\-/g, '\\pm')
    .replace(/\-\+/g, '\\mp')
    .replace(/<>/g, '\\neq')
    .replace(/!=/g, '\\neq')
    .replace(/<=/g, '\\leq')
    .replace(/>=/g, '\\geq');

  // Named symbols & Greek letters (skip already escaped LaTeX commands)
  for (const [pattern, replacement] of STARMATH_SYMBOLS) {
    out = out.replace(pattern, (match, offset, full) => {
      if (offset > 0 && full[offset - 1] === '\\') return match;
      return replacement;
    });
  }

  return out;
}

export function resolveToLatex(expression: string, mode: MathSyntaxMode): string {
  return mode === 'starmath' ? starMathToLatex(expression) : expression.trim();
}

export function toWikitextMath(expression: string, mode: MathSyntaxMode, displayMode = true): string {
  const latex = resolveToLatex(expression, mode);
  if (!latex) return '';
  return displayMode ? `<math display="block">${latex}</math>` : `<math>${latex}</math>`;
}

export interface MathTemplateItem {
  id: string;
  label: string;
  category: 'Operadores' | 'Cálculo' | 'Álgebra' | 'Matrizes' | 'Símbolos';
  starmath: string;
  latex: string;
}

export const MATH_TEMPLATES: MathTemplateItem[] = [
  {
    id: 'frac',
    label: 'Fração',
    category: 'Operadores',
    starmath: '{a + b} over {c - d}',
    latex: '\\frac{a + b}{c - d}',
  },
  {
    id: 'sqrt',
    label: 'Raiz quadrada',
    category: 'Operadores',
    starmath: 'sqrt{x^2 + y^2}',
    latex: '\\sqrt{x^2 + y^2}',
  },
  {
    id: 'nroot',
    label: 'Raiz n-ésima',
    category: 'Operadores',
    starmath: 'nroot{3}{x + 1}',
    latex: '\\sqrt[3]{x + 1}',
  },
  {
    id: 'pow',
    label: 'Potência / Índice',
    category: 'Operadores',
    starmath: 'x_i^n',
    latex: 'x_i^n',
  },
  {
    id: 'bhaskara',
    label: 'Bhaskara',
    category: 'Álgebra',
    starmath: 'x = {-b +- sqrt{b^2 - 4 a c}} over {2 a}',
    latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
  },
  {
    id: 'binom',
    label: 'Binômio',
    category: 'Álgebra',
    starmath: 'binom{n}{k} = {n!} over {k!(n-k)!}',
    latex: '\\binom{n}{k} = \\frac{n!}{k!(n-k)!}',
  },
  {
    id: 'sum',
    label: 'Somatório',
    category: 'Cálculo',
    starmath: 'sum from{i=1} to{n} i = {n(n+1)} over {2}',
    latex: '\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}',
  },
  {
    id: 'integral',
    label: 'Integral definida',
    category: 'Cálculo',
    starmath: 'int from{0} to{infty} e^{-x^2} dx = {sqrt{pi}} over {2}',
    latex: '\\int_{0}^{\\infty} e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}',
  },
  {
    id: 'limit',
    label: 'Limite',
    category: 'Cálculo',
    starmath: 'lim from{x rightarrow 0} {func sin(x)} over {x} = 1',
    latex: '\\lim_{x \\to 0} \\frac{\\sin(x)}{x} = 1',
  },
  {
    id: 'derivative',
    label: 'Derivada parcial',
    category: 'Cálculo',
    starmath: '{partial f} over {partial x} = lim from{h rightarrow 0} {f(x+h) - f(x)} over {h}',
    latex: '\\frac{\\partial f}{\\partial x} = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}',
  },
  {
    id: 'matrix2',
    label: 'Matriz 2×2',
    category: 'Matrizes',
    starmath: 'A = matrix{a # b ## c # d}',
    latex: 'A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}',
  },
  {
    id: 'matrix3',
    label: 'Matriz 3×3',
    category: 'Matrizes',
    starmath: 'I = matrix{1 # 0 # 0 ## 0 # 1 # 0 ## 0 # 0 # 1}',
    latex: 'I = \\begin{pmatrix} 1 & 0 & 0 \\\\ 0 & 1 & 0 \\\\ 0 & 0 & 1 \\end{pmatrix}',
  },
  {
    id: 'euler',
    label: 'Identidade de Euler',
    category: 'Símbolos',
    starmath: 'e^{i pi} + 1 = 0',
    latex: 'e^{i\\pi} + 1 = 0',
  },
  {
    id: 'set',
    label: 'Notação de conjuntos',
    category: 'Símbolos',
    starmath: 'forall x in A, exists y in B : x <= y',
    latex: '\\forall x \\in A,\\; \\exists y \\in B : x \\leq y',
  },
];

export const MATH_QUICK_SYMBOLS: Array<{ label: string; starmath: string; latex: string }> = [
  { label: 'α', starmath: 'alpha', latex: '\\alpha' },
  { label: 'β', starmath: 'beta', latex: '\\beta' },
  { label: 'γ', starmath: 'gamma', latex: '\\gamma' },
  { label: 'Δ', starmath: 'DELTA', latex: '\\Delta' },
  { label: 'θ', starmath: 'theta', latex: '\\theta' },
  { label: 'λ', starmath: 'lambda', latex: '\\lambda' },
  { label: 'μ', starmath: 'mu', latex: '\\mu' },
  { label: 'π', starmath: 'pi', latex: '\\pi' },
  { label: 'σ', starmath: 'sigma', latex: '\\sigma' },
  { label: 'Ω', starmath: 'OMEGA', latex: '\\Omega' },
  { label: '∞', starmath: 'infty', latex: '\\infty' },
  { label: '±', starmath: '+-', latex: '\\pm' },
  { label: '≤', starmath: '<=', latex: '\\leq' },
  { label: '≥', starmath: '>=', latex: '\\geq' },
  { label: '≠', starmath: '<>', latex: '\\neq' },
  { label: '≈', starmath: 'approx', latex: '\\approx' },
  { label: '·', starmath: 'cdot', latex: '\\cdot' },
  { label: '×', starmath: 'times', latex: '\\times' },
  { label: '∈', starmath: 'in', latex: '\\in' },
  { label: '→', starmath: 'rightarrow', latex: '\\rightarrow' },
  { label: '⇒', starmath: 'Rightarrow', latex: '\\Rightarrow' },
  { label: '∂', starmath: 'partial', latex: '\\partial' },
  { label: '∇', starmath: 'nabla', latex: '\\nabla' },
  { label: '∑', starmath: 'sum from{} to{}', latex: '\\sum_{}^{}' },
];
