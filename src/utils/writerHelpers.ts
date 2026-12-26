import { WriterHeadingItem, WriterNavigatorData, WriterStats } from '../types/libreoffice';

export function computeWriterStats(text: string): WriterStats {
  const safeText = text || '';
  const charsWithSpaces = safeText.length;
  const charsWithoutSpaces = safeText.replace(/\s+/g, '').length;
  const trimmed = safeText.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const lines = safeText ? safeText.split(/\r?\n/).length : 0;
  const paragraphs = trimmed
    ? trimmed
        .split(/\r?\n\s*\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean).length
    : 0;
  const sentences = trimmed
    ? trimmed
        .split(/[.!?]+(?:\s|$)/)
        .map((s) => s.trim())
        .filter((s) => s.length > 1).length
    : 0;
  const readingTimeMin = words === 0 ? 0 : Math.max(1, Math.ceil(words / 200));
  const estimatedPagesA4 = words === 0 ? 1 : Math.max(1, Math.ceil(words / 450));

  return {
    words,
    charsWithSpaces,
    charsWithoutSpaces,
    paragraphs,
    sentences,
    lines,
    readingTimeMin,
    estimatedPagesA4,
  };
}

export function extractNavigatorData(wikitext: string): WriterNavigatorData {
  const headings: WriterHeadingItem[] = [];
  const tables: Array<{ label: string; line: number; offset: number }> = [];
  const links: Array<{ label: string; line: number; offset: number }> = [];
  const refs: Array<{ label: string; line: number; offset: number }> = [];
  const files: Array<{ label: string; line: number; offset: number }> = [];
  const mentions: Array<{ label: string; line: number; offset: number }> = [];

  const lines = (wikitext || '').split(/\r?\n/);
  let offset = 0;

  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1;

    const headingMatch = lineText.match(/^(={1,4})\s*(.+?)\s*\1\s*$/);
    if (headingMatch) {
      headings.push({
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
        line: lineNum,
        offset,
      });
    }

    if (lineText.trim().startsWith('{|')) {
      const nextLine = (lines[idx + 1] || '').trim();
      const caption = nextLine.startsWith('|+')
        ? nextLine.slice(2).trim()
        : `Tabela (linha ${lineNum})`;
      tables.push({ label: caption, line: lineNum, offset });
    }

    const linkRegex = /\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g;
    let m: RegExpExecArray | null;
    while ((m = linkRegex.exec(lineText)) !== null) {
      const target = m[1].trim();
      if (/^(Arquivo|File|Imagem|Image|Categoria):/i.test(target)) {
        files.push({ label: target, line: lineNum, offset: offset + m.index });
      } else {
        links.push({ label: target, line: lineNum, offset: offset + m.index });
      }
    }

    const refRegex = /<ref(?:\s+name=["']?([^"'>]+)["']?)?[^>]*>/gi;
    while ((m = refRegex.exec(lineText)) !== null) {
      const label = m[1] ? `Ref: ${m[1]}` : `Referência (linha ${lineNum})`;
      refs.push({ label, line: lineNum, offset: offset + m.index });
    }

    const mentionRegex = /@([A-Za-zÀ-ÿ0-9_.-]{2,32})/g;
    while ((m = mentionRegex.exec(lineText)) !== null) {
      const cleanedMention = m[1].replace(/[.-]+$/, '');
      if (cleanedMention.length >= 2) {
        mentions.push({ label: `@${cleanedMention}`, line: lineNum, offset: offset + m.index });
      }
    }

    offset += lineText.length + 1;
  });

  return { headings, tables, links, refs, files, mentions };
}

export type CaseTransformMode = 'upper' | 'lower' | 'title' | 'sentence';

export function transformTextCase(input: string, mode: CaseTransformMode): string {
  if (mode === 'upper') return input.toLocaleUpperCase('pt-BR');
  if (mode === 'lower') return input.toLocaleLowerCase('pt-BR');
  if (mode === 'title') {
    const smallWords = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'no', 'na', 'para', 'por', 'a', 'o']);
    return input
      .toLocaleLowerCase('pt-BR')
      .split(/\s+/)
      .map((word, index) => {
        if (index > 0 && smallWords.has(word)) return word;
        return word.charAt(0).toLocaleUpperCase('pt-BR') + word.slice(1);
      })
      .join(' ');
  }
  // sentence case
  const lower = input.toLocaleLowerCase('pt-BR');
  return lower.replace(/(^\s*|[.!?]\s+)([a-zà-ÿ])/gi, (_, prefix: string, ch: string) => {
    return `${prefix}${ch.toLocaleUpperCase('pt-BR')}`;
  });
}

export const WRITER_PARAGRAPH_STYLES = [
  { id: 'normal', label: 'Texto normal', prefix: '', suffix: '' },
  { id: 'h1', label: 'Título 1', prefix: '= ', suffix: ' =' },
  { id: 'h2', label: 'Título 2', prefix: '== ', suffix: ' ==' },
  { id: 'h3', label: 'Título 3', prefix: '=== ', suffix: ' ===' },
  { id: 'h4', label: 'Título 4', prefix: '==== ', suffix: ' ====' },
  { id: 'quote', label: 'Citação', prefix: '<blockquote>', suffix: '</blockquote>' },
  { id: 'pre', label: 'Pré-formatado', prefix: '<pre>', suffix: '</pre>' },
  { id: 'note', label: 'Nota editorial', prefix: '{{Nota|', suffix: '}}' },
] as const;

export const WRITER_SPECIAL_CHARS: Array<{ category: string; chars: string[] }> = [
  {
    category: 'Pontuação',
    chars: ['—', '–', '…', '«', '»', '“', '”', '‘', '’', '§', '¶', '•', '†', '‡'],
  },
  {
    category: 'Símbolos',
    chars: ['©', '®', '™', '°', '‰', '€', '£', '¥', '¢', '✓', '✕', '★', '☆', '№'],
  },
  {
    category: 'Matemática',
    chars: ['±', '×', '÷', '≠', '≈', '≤', '≥', '∞', '∑', '∏', '√', '∫', '∂', 'π', 'Δ'],
  },
  {
    category: 'Setas',
    chars: ['←', '→', '↑', '↓', '↔', '⇐', '⇒', '⇔', '↦', '↗', '↘'],
  },
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function wikitextToMarkdown(wikitext: string): string {
  return (wikitext || '')
    .replace(/^====\s*(.+?)\s*====$/gm, '#### $1')
    .replace(/^===\s*(.+?)\s*===$/gm, '### $1')
    .replace(/^==\s*(.+?)\s*==$/gm, '## $1')
    .replace(/^=\s*(.+?)\s*=$/gm, '# $1')
    .replace(/'''(.+?)'''/g, '**$1**')
    .replace(/''(.+?)''/g, '*$1*')
    .replace(/^\*\s+/gm, '- ')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '[$2]($1)')
    .replace(/\[\[([^\]]+)\]\]/g, '[$1]($1)')
    .replace(/__TOC__/g, '[TOC]')
    .replace(/<!--\s*PAGEBREAK\s*-->/gi, '\n---\n');
}

export function wikitextToPlainText(wikitext: string): string {
  return (wikitext || '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^={1,4}\s*(.+?)\s*={1,4}$/gm, '$1')
    .replace(/'''(.+?)'''/g, '$1')
    .replace(/''(.+?)''/g, '$1')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/__TOC__/g, '')
    .trim();
}

export function wikitextToWordDocHtml(title: string, wikitext: string): string {
  const safeTitle = escapeHtml(title || 'Documento');
  const lines = (wikitext || '').split(/\r?\n/);
  const bodyParts: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      bodyParts.push('<p>&nbsp;</p>');
      continue;
    }
    if (/<!--\s*PAGEBREAK\s*-->/i.test(trimmed)) {
      bodyParts.push('<br clear="all" style="page-break-before:always" />');
      continue;
    }
    const h = trimmed.match(/^(={1,4})\s*(.+?)\s*\1$/);
    if (h) {
      const lvl = Math.min(4, h[1].length);
      bodyParts.push(`<h${lvl}>${escapeHtml(h[2])}</h${lvl}>`);
      continue;
    }
    if (trimmed === '----') {
      bodyParts.push('<hr />');
      continue;
    }
    const inline = escapeHtml(line)
      .replace(/'''(.+?)'''/g, '<strong>$1</strong>')
      .replace(/''(.+?)''/g, '<em>$1</em>')
      .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
      .replace(/\[\[([^\]]+)\]\]/g, '$1');
    bodyParts.push(`<p>${inline}</p>`);
  }

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>${safeTitle}</title>
<style>
  body { font-family: 'Liberation Serif', Georgia, serif; font-size: 11pt; line-height: 1.5; margin: 2cm; color: #111827; }
  h1, h2, h3, h4 { font-family: 'Liberation Sans', Arial, sans-serif; color: #0f172a; }
  h1 { font-size: 20pt; border-bottom: 1px solid #cbd5e1; padding-bottom: 4pt; }
  h2 { font-size: 15pt; margin-top: 16pt; }
  h3 { font-size: 12.5pt; margin-top: 12pt; }
  p { margin: 0 0 8pt 0; }
</style>
</head>
<body>
<h1>${safeTitle}</h1>
${bodyParts.join('\n')}
</body>
</html>`;
}

export function triggerTextDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function sanitizeFilename(raw: string, fallback = 'documento'): string {
  const clean = (raw || fallback)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  return clean || fallback;
}
