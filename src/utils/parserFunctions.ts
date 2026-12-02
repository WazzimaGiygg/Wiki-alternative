/**
 * @file parserFunctions.ts
 * @description Balanced MediaWiki parser functions ({{#if:}}, {{#ifeq:}}, {{#switch:}}, {{#expr:}},
 * {{lc:}}, {{uc:}}, {{lcfirst:}}, {{ucfirst:}}) and magic variables ({{PAGENAME}}, {{CURRENTYEAR}}, etc.).
 */

/**
 * Splits a string on top-level occurrences of `separator` (default `|`),
 * ignoring separators inside `{{...}}`, `{{{...}}}`, `[[...]]`, and `{|...|}`.
 */
export function splitTopLevelPipes(input: string, separator: string = '|'): string[] {
  const parts: string[] = [];
  let current = '';
  let braceDepth = 0;
  let bracketDepth = 0;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const next = input[i + 1];

    if (ch === '{' && next === '{') {
      braceDepth += 2;
      current += '{{';
      i++;
      continue;
    }
    if (ch === '}' && next === '}') {
      braceDepth = Math.max(0, braceDepth - 2);
      current += '}}';
      i++;
      continue;
    }
    if (ch === '{' && next === '|') {
      braceDepth += 2;
      current += '{|';
      i++;
      continue;
    }
    if (ch === '|' && next === '}' && braceDepth >= 2) {
      braceDepth = Math.max(0, braceDepth - 2);
      current += '|}';
      i++;
      continue;
    }
    if (ch === '[' && next === '[') {
      bracketDepth += 2;
      current += '[[';
      i++;
      continue;
    }
    if (ch === ']' && next === ']' && bracketDepth > 0) {
      bracketDepth = Math.max(0, bracketDepth - 2);
      current += ']]';
      i++;
      continue;
    }

    if (ch === separator && braceDepth === 0 && bracketDepth === 0) {
      parts.push(current);
      current = '';
      continue;
    }

    current += ch;
  }

  parts.push(current);
  return parts;
}

export function splitFirstTopLevelEquals(segment: string): [string, string] | null {
  let braceDepth = 0;
  let bracketDepth = 0;

  for (let i = 0; i < segment.length; i++) {
    const ch = segment[i];
    const next = segment[i + 1];

    if (ch === '{' && next === '{') {
      braceDepth += 2;
      i++;
      continue;
    }
    if (ch === '}' && next === '}') {
      braceDepth = Math.max(0, braceDepth - 2);
      i++;
      continue;
    }
    if (ch === '[' && next === '[') {
      bracketDepth += 2;
      i++;
      continue;
    }
    if (ch === ']' && next === ']' && bracketDepth > 0) {
      bracketDepth = Math.max(0, bracketDepth - 2);
      i++;
      continue;
    }
    if (ch === '=' && braceDepth === 0 && bracketDepth === 0) {
      return [segment.slice(0, i).trim(), segment.slice(i + 1).trim()];
    }
  }

  return null;
}

/**
 * Safe expression evaluator for MediaWiki {{#expr: ...}}
 * Supports arithmetic (+, -, *, /, div, %, mod, ^), comparisons, logic (and, or, not),
 * math helpers (round, floor, ceil, abs, trunc), parentheses, pi, and e.
 */
export function evaluateExpr(expr: string): string {
  const clean = (expr || '').trim();
  if (!clean) return '0';

  const tokens: Array<{ type: 'num' | 'id' | 'op'; val: string }> = [];
  let i = 0;

  while (i < clean.length) {
    const ch = clean[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/\d/.test(ch) || (ch === '.' && /\d/.test(clean[i + 1] || ''))) {
      let numStr = '';
      while (i < clean.length && /[\d.]/.test(clean[i])) {
        numStr += clean[i++];
      }
      tokens.push({ type: 'num', val: numStr });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let idStr = '';
      while (i < clean.length && /[a-zA-Z]/.test(clean[i])) {
        idStr += clean[i++];
      }
      tokens.push({ type: 'id', val: idStr.toLowerCase() });
      continue;
    }
    const twoChar = clean.slice(i, i + 2);
    if (['<=', '>=', '<>', '!=', '=='].includes(twoChar)) {
      tokens.push({ type: 'op', val: twoChar });
      i += 2;
      continue;
    }
    if ('+-*/%^()<>='.includes(ch)) {
      tokens.push({ type: 'op', val: ch });
      i++;
      continue;
    }
    return 'Erro: caractere inválido na expressão';
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const parsePrimary = (): number => {
    const tok = peek();
    if (!tok) throw new Error('Expressão incompleta');
    if (tok.type === 'op' && tok.val === '(') {
      consume();
      const val = parseOr();
      if (peek()?.val !== ')') throw new Error('Parêntese não fechado');
      consume();
      return val;
    }
    if (tok.type === 'num') {
      consume();
      const n = Number(tok.val);
      if (Number.isNaN(n)) throw new Error('Número inválido');
      return n;
    }
    if (tok.type === 'id') {
      consume();
      if (tok.val === 'pi') return Math.PI;
      if (tok.val === 'e') return Math.E;
      throw new Error(`Token inesperado: ${tok.val}`);
    }
    throw new Error(`Token inesperado: ${tok.val}`);
  };

  const parseUnary = (): number => {
    const tok = peek();
    if (tok?.type === 'op' && tok.val === '+') {
      consume();
      return parseUnary();
    }
    if (tok?.type === 'op' && tok.val === '-') {
      consume();
      return -parseUnary();
    }
    if (tok?.type === 'id' && tok.val === 'not') {
      consume();
      return parseUnary() === 0 ? 1 : 0;
    }
    if (tok?.type === 'id' && ['round', 'floor', 'ceil', 'abs', 'trunc'].includes(tok.val)) {
      const fn = consume().val;
      const arg = parseUnary();
      if (fn === 'round') return Math.round(arg);
      if (fn === 'floor') return Math.floor(arg);
      if (fn === 'ceil') return Math.ceil(arg);
      if (fn === 'abs') return Math.abs(arg);
      return Math.trunc(arg);
    }
    return parsePrimary();
  };

  const parsePower = (): number => {
    let left = parseUnary();
    while (peek()?.type === 'op' && peek()?.val === '^') {
      consume();
      const right = parseUnary();
      left = Math.pow(left, right);
    }
    return left;
  };

  const parseMulDivMod = (): number => {
    let left = parsePower();
    while (true) {
      const tok = peek();
      if (
        (tok?.type === 'op' && ['*', '/', '%'].includes(tok.val)) ||
        (tok?.type === 'id' && ['div', 'mod'].includes(tok.val))
      ) {
        const op = consume().val;
        const right = parsePower();
        if (op === '*') left *= right;
        else if (op === '/' || op === 'div') {
          if (right === 0) throw new Error('Divisão por zero');
          left /= right;
        } else {
          if (right === 0) throw new Error('Divisão por zero');
          left %= right;
        }
      } else {
        break;
      }
    }
    return left;
  };

  const parseAddSub = (): number => {
    let left = parseMulDivMod();
    while (peek()?.type === 'op' && ['+', '-'].includes(peek()!.val)) {
      const op = consume().val;
      const right = parseMulDivMod();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  const parseComparison = (): number => {
    let left = parseAddSub();
    while (
      peek()?.type === 'op' &&
      ['==', '=', '!=', '<>', '<=', '>=', '<', '>'].includes(peek()!.val)
    ) {
      const op = consume().val;
      const right = parseAddSub();
      if (op === '==' || op === '=') left = left === right ? 1 : 0;
      else if (op === '!=' || op === '<>') left = left !== right ? 1 : 0;
      else if (op === '<=') left = left <= right ? 1 : 0;
      else if (op === '>=') left = left >= right ? 1 : 0;
      else if (op === '<') left = left < right ? 1 : 0;
      else if (op === '>') left = left > right ? 1 : 0;
    }
    return left;
  };

  const parseAnd = (): number => {
    let left = parseComparison();
    while (peek()?.type === 'id' && peek()?.val === 'and') {
      consume();
      const right = parseComparison();
      left = left !== 0 && right !== 0 ? 1 : 0;
    }
    return left;
  };

  const parseOr = (): number => {
    let left = parseAnd();
    while (peek()?.type === 'id' && peek()?.val === 'or') {
      consume();
      const right = parseAnd();
      left = left !== 0 || right !== 0 ? 1 : 0;
    }
    return left;
  };

  try {
    const result = parseOr();
    if (pos < tokens.length || !Number.isFinite(result)) {
      return 'Erro: sintaxe inválida';
    }
    const rounded = Math.round(result * 1e10) / 1e10;
    return String(rounded);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Expressão inválida';
    return `Erro: ${msg}`;
  }
}

function resolveMagicWord(rawName: string, articleTitle?: string): string | null {
  const upper = rawName.trim().toUpperCase().replace(/\s+/g, '');
  const now = new Date();
  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
  ];

  const fullTitle = articleTitle?.trim() || 'Página';
  const colonIdx = fullTitle.indexOf(':');
  const namespace = colonIdx > 0 ? fullTitle.slice(0, colonIdx).trim() : '';
  const pagename = colonIdx > 0 ? fullTitle.slice(colonIdx + 1).trim() : fullTitle;

  switch (upper) {
    case '!':
      return '|';
    case 'PAGENAME':
    case 'NOMEDAPAGINA':
      return pagename;
    case 'PAGENAMEE':
      return pagename.replace(/\s+/g, '_');
    case 'FULLPAGENAME':
    case 'NOMECOMPLETODAPAGINA':
      return fullTitle;
    case 'FULLPAGENAMEE':
      return fullTitle.replace(/\s+/g, '_');
    case 'TALKPAGENAME':
      return `Discussão:${pagename}`;
    case 'NAMESPACE':
    case 'DOMINIO':
      return namespace;
    case 'CURRENTYEAR':
    case 'ANOATUAL':
      return String(now.getFullYear());
    case 'CURRENTMONTH':
    case 'MESATUAL':
      return String(now.getMonth() + 1).padStart(2, '0');
    case 'CURRENTMONTHNAME':
    case 'NOMEDOMESATUAL':
      return monthNames[now.getMonth()];
    case 'CURRENTDAY':
    case 'DIAATUAL':
      return String(now.getDate()).padStart(2, '0');
    case 'CURRENTDATE':
      return `${now.getDate()} de ${monthNames[now.getMonth()].toLowerCase()} de ${now.getFullYear()}`;
    case 'CURRENTTIME':
      return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    case 'SITENAME':
    case 'NOMEDOSITE':
      return 'WikiWorldWeb';
    case 'CURRENTVERSION':
    case 'VERSÃO':
    case 'VERSAO':
    case 'WIKIVERSION':
      return '4.1';
    case 'NUMBEROFPAGES':
      return '150';
    default:
      return null;
  }
}

const SUPPORTED_PARSER_FUNCS = new Set([
  '#if',
  '#ifeq',
  '#switch',
  '#expr',
  'lc',
  'uc',
  'lcfirst',
  'ucfirst',
]);

/**
 * Balanced-brace evaluator for MediaWiki parser functions ({{#if:}}, {{#ifeq:}}, {{#switch:}},
 * {{#expr:}}, {{lc:}}, {{uc:}}, {{lcfirst:}}, {{ucfirst:}}) and magic variables ({{PAGENAME}}, etc.).
 * Leaves non-parser-function templates ({{...}}) untouched while evaluating parser functions inside them.
 */
export function processParserFunctionsAndVariables(
  wikitext: string,
  articleTitle?: string,
  depth: number = 0
): string {
  if (!wikitext || depth >= 10 || !wikitext.includes('{{')) return wikitext || '';

  const evaluateCall = (
    funcName: string,
    firstArgRaw: string,
    restArgs: string[]
  ): string | null => {
    const fn = funcName.trim().toLowerCase();
    const expand = (v: string) =>
      processParserFunctionsAndVariables(v, articleTitle, depth + 1);

    if (fn === '#if') {
      const cond = expand(firstArgRaw).trim();
      const thenBranch = restArgs[0] ?? '';
      const elseBranch = restArgs.length > 1 ? restArgs.slice(1).join('|') : '';
      return cond !== '' ? expand(thenBranch).trim() : expand(elseBranch).trim();
    }

    if (fn === '#ifeq') {
      const left = expand(firstArgRaw).trim();
      const right = expand(restArgs[0] ?? '').trim();
      const thenBranch = restArgs[1] ?? '';
      const elseBranch = restArgs.length > 2 ? restArgs.slice(2).join('|') : '';
      const isNumL = left !== '' && !Number.isNaN(Number(left));
      const isNumR = right !== '' && !Number.isNaN(Number(right));
      const equal = isNumL && isNumR ? Number(left) === Number(right) : left === right;
      return equal ? expand(thenBranch).trim() : expand(elseBranch).trim();
    }

    if (fn === '#switch') {
      const testVal = expand(firstArgRaw).trim();
      let defaultBranch = '';
      let matchedFallthrough = false;

      for (let idx = 0; idx < restArgs.length; idx++) {
        const part = restArgs[idx];
        const eq = splitFirstTopLevelEquals(part);
        if (eq) {
          const [rawKey, rawVal] = eq;
          const key = expand(rawKey).trim();
          if (key.toLowerCase() === '#default') {
            defaultBranch = rawVal;
            if (matchedFallthrough) {
              return expand(rawVal).trim();
            }
          } else if (matchedFallthrough || key === testVal) {
            return expand(rawVal).trim();
          }
        } else {
          const bareKey = expand(part).trim();
          if (idx === restArgs.length - 1 && !matchedFallthrough) {
            return bareKey;
          }
          if (bareKey === testVal || bareKey.toLowerCase() === '#default') {
            matchedFallthrough = true;
          }
        }
      }

      return defaultBranch ? expand(defaultBranch).trim() : '';
    }

    if (fn === '#expr') {
      return evaluateExpr(expand(firstArgRaw).trim());
    }

    if (fn === 'lc') return expand(firstArgRaw).toLowerCase();
    if (fn === 'uc') return expand(firstArgRaw).toUpperCase();
    if (fn === 'lcfirst') {
      const val = expand(firstArgRaw);
      return val ? val.charAt(0).toLowerCase() + val.slice(1) : '';
    }
    if (fn === 'ucfirst') {
      const val = expand(firstArgRaw);
      return val ? val.charAt(0).toUpperCase() + val.slice(1) : '';
    }

    return null;
  };

  let out = '';
  let i = 0;

  while (i < wikitext.length) {
    // Preserve triple-brace parameter placeholders {{{...}}}
    if (wikitext[i] === '{' && wikitext[i + 1] === '{' && wikitext[i + 2] === '{') {
      let braceDepth = 3;
      let j = i + 3;
      while (j < wikitext.length && braceDepth > 0) {
        if (wikitext[j] === '{') braceDepth++;
        else if (wikitext[j] === '}') braceDepth--;
        j++;
      }
      out += wikitext.slice(i, j);
      i = j;
      continue;
    }

    if (wikitext[i] === '{' && wikitext[i + 1] === '{') {
      let braceDepth = 2;
      let j = i + 2;
      while (j < wikitext.length && braceDepth > 0) {
        if (wikitext[j] === '{') braceDepth++;
        else if (wikitext[j] === '}') braceDepth--;
        j++;
      }

      if (braceDepth === 0) {
        const inner = wikitext.slice(i + 2, j - 2);
        const parts = splitTopLevelPipes(inner, '|');
        const headRaw = parts[0] || '';
        const headTrimmed = headRaw.trim();
        const restParts = parts.slice(1);

        const colonIdx = headTrimmed.indexOf(':');
        if (colonIdx > 0) {
          const maybeFunc = headTrimmed.slice(0, colonIdx).trim();
          if (SUPPORTED_PARSER_FUNCS.has(maybeFunc.toLowerCase())) {
            const firstArg = headTrimmed.slice(colonIdx + 1);
            const evaluated = evaluateCall(maybeFunc, firstArg, restParts);
            if (evaluated !== null) {
              out += evaluated;
              i = j;
              continue;
            }
          }
        }

        if (restParts.length === 0) {
          const magic = resolveMagicWord(headTrimmed, articleTitle);
          if (magic !== null) {
            out += magic;
            i = j;
            continue;
          }
        }

        // Not a parser function: expand any inner parser functions inside its body cleanly
        if (inner.includes('{{')) {
          const expandedInner = processParserFunctionsAndVariables(inner, articleTitle, depth + 1);
          out += `{{${expandedInner}}}`;
        } else {
          out += wikitext.slice(i, j);
        }
        i = j;
        continue;
      }
    }

    out += wikitext[i];
    i++;
  }

  return out;
}
