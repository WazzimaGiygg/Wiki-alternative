import katex from 'katex';
import { ExtensionManager } from '../core/ExtensionManager';
import { formatExternalUrl } from './linkUtils';
import { FileStorageService } from '../services/fileStorageService';
import { templateService } from '../services/templateService';
import { INFOBOX_THEME_COLORS } from './infoboxCatalog';
import { normalizeCategoryKey } from './categoryResolver';
import { WikiTemplate } from '../types';
import {
  processParserFunctionsAndVariables,
  evaluateExpr,
  splitTopLevelPipes,
} from './parserFunctions';
import { convertWikidotFootnotes, expandWikidotSyntax } from './wikidotSyntax';
import { renderNmwBuiltinTemplate } from './nmwBuiltinTemplates';

export { evaluateExpr, processParserFunctionsAndVariables };

export interface TocItem {
  id: string;
  text: string;
  level: number;
  number: string;
}

export interface ParseResult {
  html: string;
  toc: TocItem[];
  references: string[];
  categories: string[];
  redirectTarget?: string;
  hasNotoc?: boolean;
  hasExplicitToc?: boolean;
}

export function parseWikitext(
  rawWikitext: string,
  _onWikiLinkClick?: (target: string) => void,
  articleTitle?: string,
  customTemplates?: WikiTemplate[]
): ParseResult {
  // Protege blocos literais (<nowiki>, blocos de código e código inline) antes de hooks de extensão (ex: MathKatex)
  const preHookLiterals: string[] = [];
  const protectPreHookLiteral = (raw: string): string => {
    const token = `___PRE_HOOK_LITERAL_${preHookLiterals.length}___`;
    preHookLiterals.push(raw);
    return token;
  };

  let hookInput = rawWikitext || '';
  hookInput = hookInput
    .replace(/<nowiki>[\s\S]*?<\/nowiki>/gi, protectPreHookLiteral)
    .replace(/```[a-zA-Z0-9_-]*\n[\s\S]*?```/g, protectPreHookLiteral)
    .replace(/<pre(?:\s+[^>]*)?>[\s\S]*?<\/pre>/gi, protectPreHookLiteral)
    .replace(/<(?:syntaxhighlight|source)(?:\s+[^>]*)?>[\s\S]*?<\/(?:syntaxhighlight|source)>/gi, protectPreHookLiteral)
    .replace(/<code(?:\s+[^>]*)?>[\s\S]*?<\/code>/gi, protectPreHookLiteral)
    .replace(/`[^`\n]+`/g, protectPreHookLiteral);

  // Aplica filtros registrados por extensões antes de iniciar o parsing do Wikitext
  let wikitext = ExtensionManager.getInstance()
    .getHooks()
    .applyFilters<string>('render:wikitext', hookInput, articleTitle);

  if (preHookLiterals.length > 0) {
    preHookLiterals.forEach((raw, idx) => {
      wikitext = wikitext.split(`___PRE_HOOK_LITERAL_${idx}___`).join(raw);
    });
  }

  if (!wikitext || !wikitext.trim()) {
    return {
      html: '<p class="text-slate-400 dark:text-slate-500 italic py-4">Sem conteúdo disponível.</p>',
      toc: [],
      references: [],
      categories: [],
    };
  }

  const toc: TocItem[] = [];
  const references: string[] = [];
  const referenceTooltips: string[] = [];
  const categories: string[] = [];
  const namedRefsMap = new Map<string, number>();

  const blockPlaceholders = new Map<string, string>();
  const inlinePlaceholders = new Map<string, string>();
  const inlineRawValues = new Map<string, string>();
  let placeholderCount = 0;

  const addBlockPlaceholder = (html: string): string => {
    const id = `___WIKI_BLOCK_${++placeholderCount}___`;
    blockPlaceholders.set(id, html);
    return `\n\n${id}\n\n`;
  };

  const addInlinePlaceholder = (html: string, rawSource?: string): string => {
    const id = `___WIKI_INLINE_${++placeholderCount}___`;
    inlinePlaceholders.set(id, html);
    if (rawSource !== undefined) {
      inlineRawValues.set(id, rawSource);
    }
    return id;
  };

  const resolveRawInline = (input: string): string => {
    if (!input || inlineRawValues.size === 0) return input;
    return input.replace(/___WIKI_INLINE_\d+___/g, (token) => inlineRawValues.get(token) ?? token);
  };

  let text = wikitext;

  // 0. Extract Redirects (#REDIRECT [[Target]] or #REDIRECIONAMENTO [[Target]])
  let redirectTarget: string | undefined;
  const redirectMatch = text.match(/^\s*#(?:REDIRECT|REDIRECIONAMENTO)\s*\[\[(.*?)\]\]/i);
  if (redirectMatch) {
    redirectTarget = redirectMatch[1].trim();
  }

  // 0.05 Extract <nowiki>...</nowiki> literals before directives, templates, math, tables, or inline markup
  text = text.replace(/<nowiki>([\s\S]*?)<\/nowiki>/gi, (fullMatch, rawLiteral) =>
    addInlinePlaceholder(
      `<code class="wiki-nowiki px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-xs border border-slate-200 dark:border-slate-700">${escapeHtml(rawLiteral)}</code>`,
      fullMatch
    )
  );

  // 0.1 Check for __NOTOC__ / __SEM_SUMÁRIO__
  let hasNotoc = false;
  if (/__NOTOC__|__SEM_SUM[AÁ]RIO__/i.test(text)) {
    hasNotoc = true;
    text = text.replace(/__(?:NOTOC|SEM_SUM[AÁ]RIO)__/gi, '');
  }

  // 0.2 Check for __TOC__ / __SUMÁRIO__
  let hasExplicitToc = false;
  if (/__TOC__|__SUM[AÁ]RIO__/i.test(text)) {
    hasExplicitToc = true;
    text = text.replace(/__(?:TOC|SUM[AÁ]RIO)__/gi, '\n\n___WIKI_EXPLICIT_TOC___\n\n');
  }

  // 0.21 Protect fenced/tag/inline code literals before template and parser-function expansion
  const preTplLiterals: string[] = [];
  const protectPreTplLiteral = (raw: string): string => {
    const token = `___PRE_TPL_LITERAL_${preTplLiterals.length}___`;
    preTplLiterals.push(raw);
    return token;
  };
  text = text
    .replace(/```[a-zA-Z0-9_-]*\n[\s\S]*?```/g, protectPreTplLiteral)
    .replace(/<pre(?:\s+[^>]*)?>[\s\S]*?<\/pre>/gi, protectPreTplLiteral)
    .replace(/<(?:syntaxhighlight|source)(?:\s+[^>]*)?>[\s\S]*?<\/(?:syntaxhighlight|source)>/gi, protectPreTplLiteral)
    .replace(/<code(?:\s+[^>]*)?>[\s\S]*?<\/code>/gi, protectPreTplLiteral)
    .replace(/`[^`\n]+`/g, protectPreTplLiteral);

  // 0.22 Expand user-defined MediaWiki templates {{NomeDaPredefinição|parâmetro}} via templateService
  text = templateService.processWikitext(text, customTemplates, 5, articleTitle);

  // 0.25 Handle MediaWiki template inclusion tags & parameter defaults {{{param|default}}}
  text = text.replace(/<includeonly>[\s\S]*?<\/includeonly>/gi, '');
  text = text.replace(/<\/?(?:noinclude|onlyinclude)>/gi, '');
  text = text.replace(/\{\{\{([^|{}]+)\|([^{}]*)\}\}\}/g, (_m, _param, fallback) => fallback);

  // 0.3 Preprocess MediaWiki Parser Functions (#if, #ifeq, #switch, #expr) and Magic Variables
  text = processParserFunctionsAndVariables(text, articleTitle);

  if (preTplLiterals.length > 0) {
    preTplLiterals.forEach((raw, idx) => {
      text = text.split(`___PRE_TPL_LITERAL_${idx}___`).join(raw);
    });
  }

  // 0.38 Isolate KaTeX HTML blocks/spans pre-rendered by MathKatex extension so formatInline won't escape MathML tags
  text = text.replace(/<div class="wiki-math-block[^"]*">[\s\S]*?<\/div>/gi, (blockHtml) =>
    addBlockPlaceholder(blockHtml)
  );
  if (text.includes('class="wiki-math-inline')) {
    let outMath = '';
    let pos = 0;
    const marker = '<span class="wiki-math-inline';
    while (pos < text.length) {
      const start = text.indexOf(marker, pos);
      if (start === -1) {
        outMath += text.slice(pos);
        break;
      }
      outMath += text.slice(pos, start);
      let scan = start;
      let spanDepth = 0;
      let foundEnd = -1;
      while (scan < text.length) {
        if (text.slice(scan, scan + 5).toLowerCase() === '<span') {
          spanDepth++;
          scan += 5;
          continue;
        }
        if (text.slice(scan, scan + 7).toLowerCase() === '</span>') {
          spanDepth--;
          scan += 7;
          if (spanDepth <= 0) {
            foundEnd = scan;
            break;
          }
          continue;
        }
        scan++;
      }
      if (foundEnd !== -1) {
        const inlineMathHtml = text.slice(start, foundEnd);
        outMath += addInlinePlaceholder(inlineMathHtml, '<math>...</math>');
        pos = foundEnd;
      } else {
        outMath += text.slice(start);
        break;
      }
    }
    text = outMath;
  }

  // 0.4 Extract Math Formulas (<math>...</math> and <math display="block">...</math>) using KaTeX
  text = text.replace(/<math(?:\s+display=["']?(inline|block)["']?)?>([\s\S]*?)<\/math>/gi, (fullMath, displayAttr, mathContent) => {
    const isBlock = displayAttr?.toLowerCase() === 'block' || mathContent.includes('\n');
    try {
      const rendered = katex.renderToString(mathContent.trim(), {
        throwOnError: false,
        displayMode: isBlock,
        output: 'htmlAndMathml',
      });
      if (isBlock) {
        const mathHtml = `
          <div class="wiki-math-block my-4 p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto text-center not-prose shadow-xs">
            ${rendered}
          </div>
        `;
        return addBlockPlaceholder(mathHtml);
      } else {
        const mathHtml = `<span class="wiki-math-inline align-middle mx-1 inline-block">${rendered}</span>`;
        return addInlinePlaceholder(mathHtml, fullMath);
      }
    } catch {
      const fallbackHtml = `<code class="font-mono text-xs text-rose-500 bg-rose-50 dark:bg-rose-950/40 px-1 py-0.5 rounded border border-rose-200 dark:border-rose-800">${escapeHtml(mathContent.trim())}</code>`;
      return isBlock ? addBlockPlaceholder(fallbackHtml) : addInlinePlaceholder(fallbackHtml, fullMath);
    }
  });

  // 1. Extract Code Blocks & Inline Code BEFORE category extraction so literal examples (e.g. `[[Categoria:Exemplo]]`) are never stripped or treated as live tags
  const renderCodeBlockHtml = (lang: string, code: string) => {
    const cleanLang = (lang || '').trim();
    const langLabel = cleanLang
      ? `<div class="text-[10px] font-mono text-slate-400 border-b border-slate-700/60 pb-1 mb-2 uppercase">${escapeHtml(cleanLang)}</div>`
      : '';
    return `
      <div class="wiki-code-block my-4 rounded-lg bg-slate-900 border border-slate-800 p-3.5 text-slate-100 font-mono text-xs overflow-x-auto shadow-xs not-prose">
        ${langLabel}
        <pre class="leading-relaxed"><code>${escapeHtml(code.trim())}</code></pre>
      </div>
    `;
  };

  text = text.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_m, lang, code) =>
    addBlockPlaceholder(renderCodeBlockHtml(lang, code))
  );

  text = text.replace(
    /<pre(?:\s+(?:lang=["']?([^"'>]+)["']?|[^>]*))?>([\s\S]*?)<\/pre>/gi,
    (_m, lang, code) => addBlockPlaceholder(renderCodeBlockHtml(lang || '', code))
  );

  text = text.replace(
    /<(?:syntaxhighlight|source)(?:\s+lang=["']?([a-zA-Z0-9_-]+)["']?[^>]*)?>([\s\S]*?)<\/(?:syntaxhighlight|source)>/gi,
    (_m, lang, code) => addBlockPlaceholder(renderCodeBlockHtml(lang || '', code))
  );

  text = text.replace(/<code(?:\s+[^>]*)?>([\s\S]*?)<\/code>/gi, (fullCode, codeInner) =>
    addInlinePlaceholder(
      `<code class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300 font-mono text-xs border border-slate-200 dark:border-slate-700 font-semibold">${escapeHtml(String(codeInner || ''))}</code>`,
      fullCode
    )
  );

  text = text.replace(/`([^`\n]+)`/g, (fullCode, codeInner) =>
    addInlinePlaceholder(
      `<code class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300 font-mono text-xs border border-slate-200 dark:border-slate-700 font-semibold">${escapeHtml(String(codeInner || ''))}</code>`,
      fullCode
    )
  );

  // 2. Extract Categories: [[Categoria:Nome]] or [[Category:Name]] (supporting optional whitespace, underscores, and |sortKey)
  const categorySeen = new Set<string>();
  const registerParsedCategory = (rawCat: string) => {
    const cleanCat = rawCat
      .split('|')[0]
      .replace(/_/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const normKey = normalizeCategoryKey(cleanCat);
    if (cleanCat && normKey && !categorySeen.has(normKey)) {
      categorySeen.add(normKey);
      categories.push(cleanCat);
    }
  };

  text = text.replace(
    /^[ \t]*(?:\[\[\s*(?:Categoria|Category)\s*:\s*[^\]\r\n]+?\s*\]\][ \t]*)+(?:\r?\n|$)/gim,
    (fullLine) => {
      const innerMatches = fullLine.matchAll(
        /\[\[\s*(?:Categoria|Category)\s*:\s*([^\]\r\n]+?)\s*\]\]/gi
      );
      for (const m of innerMatches) {
        registerParsedCategory(m[1]);
      }
      return '';
    }
  );

  text = text.replace(/\[\[\s*(?:Categoria|Category)\s*:\s*([^\]\r\n]+?)\s*\]\]/gi, (_m, cat) => {
    registerParsedCategory(cat);
    return '';
  });

  // 3. Extract MediaWiki Tables: {| ... |} (supports whitespace/newlines like {\n|)
  text = text.replace(/\{\s*\|([\s\S]*?)\|\}/g, (_m, tableContent) => {
    const tableHtml = renderMediaWikiTable(tableContent, inlinePlaceholders, addInlinePlaceholder, resolveRawInline);
    return addBlockPlaceholder(tableHtml);
  });

  // 3b. Convert Wikidot [[footnote]]...[[/footnote]] into <ref>...</ref> before extracting references
  text = convertWikidotFootnotes(text);

  // 4. Extract Footnotes / References: <ref name="name">Citation</ref> or <ref name="name" /> or <ref>Citation</ref>
  const hasRefSectionInSource = /(?:==\s*Refer[êe]ncias\s*==|==\s*Referencias\s*==|==\s*References\s*==|<references\s*\/?>|\{\{reflist\}\}|\{\{Reflist\}\})/i.test(wikitext);

  // Handle standard <ref> tags first to populate namedRefsMap
  text = text.replace(/<ref(?:\s+name=["']([^"']+)["'])?>([\s\S]*?)<\/ref>/gi, (fullRef, name, refContent) => {
    const cleanContent = refContent.trim();
    const cleanTooltip = resolveRawInline(cleanContent)
      .replace(/<[^>]*>/g, '')
      .replace(/\[\[(.*?)(?:\|(.*?))?\]\]/g, (_m, p1, p2) => p2 || p1)
      .replace(/"/g, '&quot;');

    let refIndex: number;
    if (name && namedRefsMap.has(name.trim())) {
      refIndex = namedRefsMap.get(name.trim())!;
    } else {
      references.push(cleanContent);
      referenceTooltips.push(cleanTooltip);
      refIndex = references.length;
      if (name) {
        namedRefsMap.set(name.trim(), refIndex);
      }
    }

    const isValid = hasRefSectionInSource && cleanContent.length > 0;
    const indicatorClass = isValid ? 'wiki-citation-valid' : 'wiki-citation-broken';
    const statusDot = isValid
      ? '<span class="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block mr-0.5"></span>'
      : '<span class="w-1.5 h-1.5 rounded-full bg-rose-500 inline-block mr-0.5 animate-pulse"></span>';
    const labelSuffix = isValid ? '' : ' ⚠';

    const footnoteHtml = `<sup class="wiki-footnote inline-block ml-0.5 cursor-pointer" data-ref-index="${refIndex}" data-ref-name="${name ? escapeHtml(name.trim()) : ''}" data-ref-tooltip="${cleanTooltip}"><a href="#cite_note-${refIndex}" id="cite_ref-${refIndex}" data-ref-index="${refIndex}" data-ref-name="${name ? escapeHtml(name.trim()) : ''}" data-ref-tooltip="${cleanTooltip}" class="${indicatorClass} font-mono text-[11px] font-bold hover:underline" title="${cleanTooltip}">${statusDot}[${refIndex}${labelSuffix}]</a></sup>`;
    return addInlinePlaceholder(footnoteHtml, fullRef);
  });

  // Handle self-closing reused named refs: <ref name="xyz" />
  text = text.replace(/<ref\s+name=["']([^"']+)["']\s*\/>/gi, (fullRef, name) => {
    const trimmedName = name.trim();
    const existingIndex = namedRefsMap.get(trimmedName);
    if (existingIndex !== undefined) {
      const tooltip = referenceTooltips[existingIndex - 1] || `Ver referência [${existingIndex}]`;
      const isValid = hasRefSectionInSource;
      const indicatorClass = isValid ? 'wiki-citation-valid' : 'wiki-citation-broken';
      const statusDot = isValid
        ? '<span class="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block mr-0.5"></span>'
        : '<span class="w-1.5 h-1.5 rounded-full bg-rose-500 inline-block mr-0.5 animate-pulse"></span>';
      const labelSuffix = isValid ? '' : ' ⚠';

      const footnoteHtml = `<sup class="wiki-footnote inline-block ml-0.5 cursor-pointer" data-ref-index="${existingIndex}" data-ref-name="${escapeHtml(trimmedName)}" data-ref-tooltip="${tooltip}"><a href="#cite_note-${existingIndex}" id="cite_ref-${existingIndex}" data-ref-index="${existingIndex}" data-ref-name="${escapeHtml(trimmedName)}" data-ref-tooltip="${tooltip}" class="${indicatorClass} font-mono text-[11px] font-bold hover:underline" title="${tooltip}">${statusDot}[${existingIndex}${labelSuffix}]</a></sup>`;
      return addInlinePlaceholder(footnoteHtml, fullRef);
    }
    // Highlight undefined citation inconsistency in rendered article in RED
    const errorTooltip = `Esta referência ("${escapeHtml(trimmedName)}") foi invocada no texto mas não possui uma entrada correspondente definida na seção de referências. Use o botão 'Fix Citations' para gerar a entrada correspondente.`;
    const errorHtml = `<sup class="wiki-footnote inline-block ml-0.5 not-prose cursor-pointer" data-ref-error="true" data-ref-name="${escapeHtml(trimmedName)}" data-ref-tooltip="${errorTooltip}"><span data-ref-error="true" data-ref-name="${escapeHtml(trimmedName)}" data-ref-tooltip="${errorTooltip}" class="wiki-citation-broken font-mono text-[10px] font-bold" title="Erro de Citação: O marcador <ref name=&quot;${trimmedName}&quot; /> não possui uma definição no artigo."><span class="w-1.5 h-1.5 rounded-full bg-rose-600 inline-block mr-0.5 animate-ping"></span>[Erro: ref ${escapeHtml(trimmedName)} ⚠]</span></sup>`;
    return addInlinePlaceholder(errorHtml, fullRef);
  });

  // 5. Extract Galleries: <gallery> ... </gallery> or {{Galeria|...}}
  text = text.replace(/<gallery(?:\s+caption="([^"]*)")?>([\s\S]*?)<\/gallery>/gi, (_m, caption, galleryContent) => {
    const galleryHtml = renderGallery(galleryContent, caption, inlinePlaceholders);
    return addBlockPlaceholder(galleryHtml);
  });

  // 6. Expand Wikidot syntax blocks ([[note]], [[callout]], [[quote]], [[collapsible]], [[tabview]], [[div]], [[module]], [[toc]], [[code]], [[size]], [[span]])
  text = expandWikidotSyntax(text);
  text = text.replace(
    /<pre class="wiki-code-block[^"]*" data-wikidot="code">[\s\S]*?<\/pre>/gi,
    (preHtml) => addBlockPlaceholder(preHtml)
  );

  // 7. Extract MediaWiki Images: [[Ficheiro:...]], [[Arquivo:...]], [[Imagem:...]], [[File:...]], [[Image:...]]
  text = text.replace(/\[\[(?:Ficheiro|Arquivo|Imagem|File|Image):([\s\S]*?)\]\]/gi, (_m, content) => {
    const imageHtml = renderMediaWikiImage(content, inlinePlaceholders);
    return addBlockPlaceholder(imageHtml);
  });

  // Also Markdown images: ![alt](url)
  text = text.replace(/!\[(.*?)\]\((.*?)\)/g, (_m, alt, url) => {
    const cleanUrl = url.trim();
    const cleanAlt = alt.trim() || 'Imagem do artigo';
    const html = `
      <figure class="wiki-image-thumb my-4 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-2 rounded-lg max-w-lg mx-auto not-prose shadow-xs text-center">
        <img src="${escapeHtml(cleanUrl)}" alt="${escapeHtml(cleanAlt)}" class="max-h-72 w-auto mx-auto rounded object-cover" loading="lazy" />
        ${cleanAlt ? `<figcaption class="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-snug italic font-sans">${escapeHtml(cleanAlt)}</figcaption>` : ''}
      </figure>
    `;
    return addBlockPlaceholder(html);
  });

  // 8. Balanced Templates Parser (handles nested templates {{...}} safely)
  text = parseTemplatesWithBalancedBraces(text, {
    onInfobox: (content, tName) => addBlockPlaceholder(renderInfobox(content, inlinePlaceholders, tName, resolveRawInline)),
    onAviso: (content) => addBlockPlaceholder(renderWarningNotice(content, inlinePlaceholders)),
    onNota: (content) => addBlockPlaceholder(renderInfoNotice(content, inlinePlaceholders)),
    onDestaque: (content) => addBlockPlaceholder(renderHighlightNotice(content, inlinePlaceholders)),
    onEsboco: (topic) => addBlockPlaceholder(renderStubNotice(topic)),
    onCitacao: (content) => addBlockPlaceholder(renderQuote(content, inlinePlaceholders)),
    onUserbox: (content) => addBlockPlaceholder(renderUserbox(content, inlinePlaceholders)),
    onMainArticle: (target) => addBlockPlaceholder(renderMainArticle(target)),
    onSeeAlso: (targets) => addBlockPlaceholder(renderSeeAlso(targets)),
    onCitationNeeded: () => addInlinePlaceholder(renderCitationNeeded(), '{{Carece de fontes}}'),
    onDisambig: (content) => addBlockPlaceholder(renderDisambig(content)),
    onCitationTemplate: (content) => addInlinePlaceholder(renderCitationTemplate(resolveRawInline(content)), `{{${resolveRawInline(content)}}}`),
    onCollapsible: (content) => addBlockPlaceholder(renderCollapsibleTemplate(content, inlinePlaceholders)),
    onAmbox: (kind, content) => addBlockPlaceholder(renderAmbox(kind, content, inlinePlaceholders)),
    onNavbox: (content) => addBlockPlaceholder(renderNavbox(content, inlinePlaceholders)),
    onPortal: (targets) => addBlockPlaceholder(renderPortalBox(targets)),
    onHatnote: (content) => addBlockPlaceholder(renderHatnote(content, inlinePlaceholders)),
    onColumns: (content) => addBlockPlaceholder(renderColumns(content, inlinePlaceholders)),
    onReflist: () => addBlockPlaceholder('___WIKI_REFLIST_PLACEHOLDER___'),
    onNmwBuiltin: (tName, tBody, fullTpl) => {
      const nmwHtml = renderNmwBuiltinTemplate(tName, tBody, articleTitle || 'Artigo');
      if (!nmwHtml) return null;
      const trimmedNmw = nmwHtml.trim();
      if (/^<(?:div|aside|table|blockquote|details|section|dl|nav|ul|ol|figure|pre|hr|h[1-6])\b/i.test(trimmedNmw)) {
        return addBlockPlaceholder(trimmedNmw);
      }
      return addInlinePlaceholder(trimmedNmw, `{{${resolveRawInline(fullTpl)}}}`);
    },
    onGenericTemplate: (name, params) => addInlinePlaceholder(renderGenericBadge(name, params.map(resolveRawInline)), `{{${name}${params.length ? '|' + params.map(resolveRawInline).join('|') : ''}}}`),
  });

  // 8b. Compact multi-line HTML block structures emitted by expanded templates onto single lines
  text = compactMultilineHtmlBlocks(text);

  // 9. Line-by-Line Section & Block Parsing
  const rawLines = text.split('\n');
  const processedLines: string[] = [];

  let inUl = false;
  let inOl = false;
  let inBlockquote = false;
  let blockquoteBuffer: string[] = [];

  // TOC numbering counters (Section 1, 1.1, 1.2, 2, etc.)
  const sectionCounters = [0, 0, 0, 0, 0, 0];
  let headerGlobalIndex = 0;

  const flushBlockquote = () => {
    if (inBlockquote) {
      processedLines.push(`
        <blockquote class="my-3 border-l-4 border-blue-500 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-r-lg text-xs italic text-slate-700 dark:text-slate-300 shadow-xs not-prose leading-relaxed">
          ${blockquoteBuffer.map((l) => formatInline(l, inlinePlaceholders)).join('<br />')}
        </blockquote>
      `);
      inBlockquote = false;
      blockquoteBuffer = [];
    }
  };

  const flushLists = () => {
    if (inUl) {
      processedLines.push('</ul>');
      inUl = false;
    }
    if (inOl) {
      processedLines.push('</ol>');
      inOl = false;
    }
  };

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    const trimmed = line.trim();

    // Check if line is a block placeholder (e.g. ___WIKI_BLOCK_1___)
    if (/^___WIKI_BLOCK_\d+___$/.test(trimmed)) {
      flushLists();
      flushBlockquote();
      processedLines.push(trimmed);
      continue;
    }

    // Check if line is a self-contained HTML block emitted by expanded templates or Wikidot syntax
    if (
      /^<(?:div|aside|table|blockquote|details|section|ul|ol|dl|nav|figure|footer|header)\b[^>]*>/i.test(trimmed) &&
      /<\/(?:div|aside|table|blockquote|details|section|ul|ol|dl|nav|figure|footer|header)>\s*$/i.test(trimmed)
    ) {
      flushLists();
      flushBlockquote();
      processedLines.push(formatInline(trimmed, inlinePlaceholders));
      continue;
    }

    // Check if line is reflist placeholder
    if (
      trimmed === '___WIKI_REFLIST_PLACEHOLDER___' ||
      trimmed === '<references />' ||
      trimmed === '<references/>' ||
      trimmed === '{{reflist}}' ||
      trimmed === '{{Reflist}}'
    ) {
      flushLists();
      flushBlockquote();
      processedLines.push(renderReferencesSection(references, inlinePlaceholders));
      continue;
    }

    // Blockquotes (> text)
    if (trimmed.startsWith('>')) {
      flushLists();
      inBlockquote = true;
      blockquoteBuffer.push(trimmed.replace(/^>\s*/, ''));
      continue;
    } else if (inBlockquote) {
      flushBlockquote();
    }

    // Horizontal Rules
    if (trimmed === '---' || trimmed === '***' || trimmed === '----' || trimmed === '_____') {
      flushLists();
      processedLines.push('<hr class="my-5 border-slate-200 dark:border-slate-800" />');
      continue;
    }

    // Headers (= H1 =, == H2 ==, === H3 ===, ==== H4 ====, etc., Markdown #, ##, ###, and HTML <h2>...</h2>)
    const wikiHeaderMatch = line.match(/^(={1,6})\s*(.*?)\s*\1$/);
    const mdHeaderMatch = !wikiHeaderMatch ? line.match(/^(#{2,6})\s+(.*)$/) : null;
    const htmlHeaderMatch = !wikiHeaderMatch && !mdHeaderMatch ? line.match(/^<h([1-6])(?:\s+[^>]*)?>(.*?)<\/h\1>$/i) : null;
    const headerMatch = wikiHeaderMatch || mdHeaderMatch || htmlHeaderMatch;

    if (headerMatch) {
      flushLists();
      const level = wikiHeaderMatch
        ? wikiHeaderMatch[1].length
        : mdHeaderMatch
        ? mdHeaderMatch[1].length
        : parseInt(htmlHeaderMatch![1], 10);
      const rawText = wikiHeaderMatch
        ? wikiHeaderMatch[2]
        : mdHeaderMatch
        ? mdHeaderMatch[2]
        : htmlHeaderMatch![2].replace(/<[^>]+>/g, '');
      const headerText = rawText.trim();

      // Compute hierarchical numbering skipping leading empty levels (e.g. == H2 == without = H1 =)
      sectionCounters[level - 1]++;
      for (let l = level; l < sectionCounters.length; l++) {
        sectionCounters[l] = 0;
      }
      const rawSlice = sectionCounters.slice(0, level);
      const firstNonZero = rawSlice.findIndex((n) => n > 0);
      const numberStr = (firstNonZero !== -1 ? rawSlice.slice(firstNonZero) : rawSlice).join('.');

      headerGlobalIndex++;
      const id = `section-${headerGlobalIndex}-${slugify(headerText)}`;

      // Include H1, H2, H3 and subheaders in Table of Contents
      if (level >= 1) {
        toc.push({
          id,
          text: headerText,
          level,
          number: numberStr,
        });
      }

      const formattedTitle = formatInline(headerText, inlinePlaceholders);

      if (level === 1) {
        processedLines.push(`
          <h1 id="${id}" data-header-title="${escapeHtml(headerText)}" class="text-2xl sm:text-3xl font-serif-heading font-bold text-slate-900 dark:text-white mt-6 mb-3 pb-2 border-b border-slate-200 dark:border-slate-800">
            ${formattedTitle}
          </h1>
        `);
      } else if (level === 2) {
        processedLines.push(`
          <h2 id="${id}" data-header-title="${escapeHtml(headerText)}" class="text-xl sm:text-2xl font-serif-heading font-semibold text-slate-900 dark:text-white mt-7 mb-3 pb-1.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between group">
            <span class="flex items-center gap-2">
              <span class="text-slate-400 dark:text-slate-500 font-mono text-sm font-normal">${numberStr}</span>
              <span>${formattedTitle}</span>
            </span>
            <a href="#${id}" class="text-slate-300 dark:text-slate-600 hover:text-blue-500 text-sm opacity-0 group-hover:opacity-100 transition font-mono" title="Link para esta seção">#</a>
          </h2>
        `);
      } else if (level === 3) {
        processedLines.push(`
          <h3 id="${id}" data-header-title="${escapeHtml(headerText)}" class="text-base sm:text-lg font-serif-heading font-bold text-slate-800 dark:text-slate-200 mt-5 mb-2 flex items-center gap-2">
            <span class="text-slate-400 dark:text-slate-500 font-mono text-xs font-normal">${numberStr}</span>
            <span>${formattedTitle}</span>
          </h3>
        `);
      } else {
        processedLines.push(`
          <h4 id="${id}" data-header-title="${escapeHtml(headerText)}" class="text-sm font-bold text-slate-700 dark:text-slate-300 mt-4 mb-1.5 flex items-center gap-1.5">
            <span class="text-slate-400 dark:text-slate-500 font-mono text-[11px] font-normal">${numberStr}</span>
            <span>${formattedTitle}</span>
          </h4>
        `);
      }
      continue;
    }

    // Unordered Lists (* item, ** sub-item)
    const ulMatch = line.match(/^(\*{1,3})\s*(.*)$/);
    if (ulMatch) {
      if (inOl) {
        processedLines.push('</ol>');
        inOl = false;
      }
      if (!inUl) {
        processedLines.push('<ul class="wiki-list list-disc list-outside ml-5 space-y-1 my-2.5 text-slate-700 dark:text-slate-300 text-xs sm:text-sm">');
        inUl = true;
      }
      const listLevel = ulMatch[1].length;
      const itemContent = ulMatch[2];
      const indentClass = listLevel > 1 ? `ml-${(listLevel - 1) * 4}` : '';
      processedLines.push(`<li class="${indentClass}">${formatInline(itemContent, inlinePlaceholders)}</li>`);
      continue;
    }

    // Ordered Lists (# item, ## sub-item)
    const olMatch = line.match(/^(#{1,3}|\d+\.)\s*(.*)$/);
    if (olMatch) {
      if (inUl) {
        processedLines.push('</ul>');
        inUl = false;
      }
      if (!inOl) {
        processedLines.push('<ol class="wiki-list list-decimal list-outside ml-5 space-y-1 my-2.5 text-slate-700 dark:text-slate-300 text-xs sm:text-sm">');
        inOl = true;
      }
      const listLevel = olMatch[1].startsWith('#') ? olMatch[1].length : 1;
      const itemContent = olMatch[2];
      const indentClass = listLevel > 1 ? `ml-${(listLevel - 1) * 4}` : '';
      processedLines.push(`<li class="${indentClass}">${formatInline(itemContent, inlinePlaceholders)}</li>`);
      continue;
    }

    // Close open lists if regular line
    flushLists();

    // Definition Lists (; Term : Definition)
    if (trimmed.startsWith(';')) {
      const defParts = trimmed.substring(1).split(':');
      const term = defParts[0].trim();
      const def = defParts.slice(1).join(':').trim();
      processedLines.push(`
        <dl class="my-2 text-xs sm:text-sm">
          <dt class="font-bold text-slate-900 dark:text-slate-100">${formatInline(term, inlinePlaceholders)}</dt>
          ${def ? `<dd class="ml-4 text-slate-600 dark:text-slate-400 mt-0.5">${formatInline(def, inlinePlaceholders)}</dd>` : ''}
        </dl>
      `);
      continue;
    }

    // MediaWiki Indentation (: indented text)
    if (trimmed.startsWith(':')) {
      const indentCount = (line.match(/^:+/) || [''])[0].length;
      const textAfter = line.replace(/^:+/, '').trim();
      const indentClass =
        indentCount === 1 ? 'ml-6' : indentCount === 2 ? 'ml-12' : indentCount === 3 ? 'ml-16' : 'ml-20';
      processedLines.push(`
        <div class="wiki-indent-block ${indentClass} my-1.5 text-slate-700 dark:text-slate-300 text-xs sm:text-sm border-l-2 border-slate-200 dark:border-slate-700 pl-2">
          ${formatInline(textAfter, inlinePlaceholders)}
        </div>
      `);
      continue;
    }

    // Empty Lines
    if (trimmed === '') {
      processedLines.push('<div class="h-2"></div>');
      continue;
    }

    // Regular Paragraphs
    processedLines.push(`
      <p class="my-2.5 leading-relaxed text-slate-800 dark:text-slate-200 font-wiki-body text-xs sm:text-sm">
        ${formatInline(line, inlinePlaceholders)}
      </p>
    `);
  }

  flushLists();
  flushBlockquote();

  // Auto-append references section if citations exist and no reflist was placed in text
  const hasReflistInText =
    text.includes('<references />') ||
    text.includes('<references/>') ||
    text.includes('{{reflist}}') ||
    text.includes('{{Reflist}}') ||
    text.includes('___WIKI_REFLIST_PLACEHOLDER___');

  if (references.length > 0 && !hasReflistInText) {
    processedLines.push(renderReferencesSection(references, inlinePlaceholders));
  }

  let finalHtml = processedLines.join('\n');

  // Substitute all block placeholders back
  blockPlaceholders.forEach((blockHtml, placeholder) => {
    finalHtml = finalHtml.split(placeholder).join(blockHtml);
  });

  // Substitute all inline placeholders back
  inlinePlaceholders.forEach((inlineHtml, placeholder) => {
    finalHtml = finalHtml.split(placeholder).join(inlineHtml);
  });

  // Render explicit inline TOC if __TOC__ was present
  if (hasExplicitToc && finalHtml.includes('___WIKI_EXPLICIT_TOC___')) {
    finalHtml = finalHtml.split('___WIKI_EXPLICIT_TOC___').join(renderInlineTableOfContents(toc));
  } else {
    finalHtml = finalHtml.split('___WIKI_EXPLICIT_TOC___').join('');
  }

  // Prepend Wikipedia-style redirect banner if this page is a redirect
  if (redirectTarget) {
    const redirectBanner = `
      <div class="wiki-redirect-banner my-4 p-4 rounded-xl border border-blue-200 dark:border-blue-800/60 bg-blue-50/80 dark:bg-blue-950/40 flex items-center gap-3 shadow-xs not-prose">
        <span class="text-3xl text-blue-600 dark:text-blue-400 font-bold leading-none select-none">↳</span>
        <div class="flex-1">
          <div class="text-[11px] uppercase font-mono font-bold tracking-wider text-blue-600 dark:text-blue-400 mb-0.5">Redirecionamento de Página</div>
          <a href="#wiki:${encodeURIComponent(redirectTarget)}" data-wiki-target="${escapeHtml(redirectTarget)}" class="text-base sm:text-lg font-serif-heading font-bold text-blue-700 dark:text-blue-300 hover:underline inline-flex items-center gap-1.5">
            <span>${escapeHtml(redirectTarget)}</span>
            <span class="text-sm">→</span>
          </a>
        </div>
      </div>
    `;
    finalHtml = redirectBanner + finalHtml;
  }

  // Aplica filtros de pós-processamento HTML registrados por extensões
  const filteredHtml = ExtensionManager.getInstance()
    .getHooks()
    .applyFilters<string>('render:html', finalHtml, { toc, references, categories, articleTitle });

  return {
    html: filteredHtml,
    toc,
    references,
    categories,
    redirectTarget,
    hasNotoc,
    hasExplicitToc,
  };
}

/**
 * Parses balanced braces {{ ... }} correctly without getting cut off by nested tags
 */
function parseTemplatesWithBalancedBraces(
  text: string,
  handlers: {
    onInfobox: (content: string, templateName?: string) => string;
    onAviso: (content: string) => string;
    onNota: (content: string) => string;
    onDestaque: (content: string) => string;
    onEsboco: (topic?: string) => string;
    onCitacao: (content: string) => string;
    onUserbox: (content: string) => string;
    onMainArticle: (target: string) => string;
    onSeeAlso: (targets: string[]) => string;
    onCitationNeeded: () => string;
    onDisambig: (content?: string) => string;
    onCitationTemplate: (content: string) => string;
    onCollapsible: (content: string) => string;
    onAmbox: (kind: string, content: string) => string;
    onNavbox: (content: string) => string;
    onPortal: (targets: string[]) => string;
    onHatnote: (content: string) => string;
    onColumns: (content: string) => string;
    onReflist: () => string;
    onNmwBuiltin?: (name: string, body: string, fullTemplate: string) => string | null;
    onGenericTemplate: (name: string, params: string[]) => string;
  }
): string {
  let result = '';
  let i = 0;

  while (i < text.length) {
    if (text[i] === '{' && text[i + 1] === '{') {
      // Find matching }} with depth counting
      let depth = 1;
      let j = i + 2;
      while (j < text.length && depth > 0) {
        if (text[j] === '{' && text[j + 1] === '{') {
          depth++;
          j += 2;
        } else if (text[j] === '}' && text[j + 1] === '}') {
          depth--;
          j += 2;
        } else {
          j++;
        }
      }

      if (depth === 0) {
        // We extracted a full template from i to j
        const fullTemplate = text.substring(i + 2, j - 2).trim();
        // Normalize any <br> or &nbsp; inside template declaration
        const normalizedTemplate = fullTemplate.replace(/<br\s*\/?>/gi, '\n').replace(/&nbsp;/gi, ' ');
        const firstPipe = normalizedTemplate.indexOf('|');
        const templateName = (firstPipe === -1 ? normalizedTemplate : normalizedTemplate.substring(0, firstPipe)).trim();
        const templateBody = firstPipe === -1 ? '' : normalizedTemplate.substring(firstPipe + 1);

        // Strip optional MediaWiki namespace prefixes like Predefinição: or Template:
        const lowerName = templateName
          .toLowerCase()
          .replace(/<[^>]*>/g, '')
          .replace(/^(?:predefini[çc][ãa]o|template|mw)\s*:\s*/i, '')
          .trim();

        let replacement = '';

        if (
          lowerName === 'infobox' ||
          lowerName.startsWith('infobox ') ||
          lowerName.startsWith('infobox/') ||
          lowerName.startsWith('info/') ||
          lowerName.startsWith('ficha')
        ) {
          replacement = handlers.onInfobox(templateBody || normalizedTemplate, templateName);
        } else if (lowerName === 'aviso' || lowerName === 'alerta' || lowerName === 'warning') {
          replacement = handlers.onAviso(templateBody);
        } else if (lowerName === 'nota' || lowerName === 'info') {
          replacement = handlers.onNota(templateBody);
        } else if (lowerName === 'destaque' || lowerName === 'highlight') {
          replacement = handlers.onDestaque(templateBody);
        } else if (lowerName === 'esboço' || lowerName === 'esboco' || lowerName === 'stub') {
          replacement = handlers.onEsboco(templateBody);
        } else if (lowerName === 'citação' || lowerName === 'citacao' || lowerName === 'quote' || lowerName === 'cita') {
          replacement = handlers.onCitacao(templateBody);
        } else if (lowerName === 'userbox') {
          replacement = handlers.onUserbox(templateBody);
        } else if (
          lowerName === 'artigo principal' ||
          lowerName === 'ver artigo principal' ||
          lowerName === 'main'
        ) {
          replacement = handlers.onMainArticle(templateBody);
        } else if (lowerName === 'ver também' || lowerName === 'ver tambem' || lowerName === 'see also') {
          const targets = splitTopLevelPipes(templateBody).map((s) => s.trim()).filter(Boolean);
          replacement = handlers.onSeeAlso(targets);
        } else if (
          lowerName === 'carece de fontes' ||
          lowerName === 'citacao necessaria' ||
          lowerName === 'citação necessária' ||
          lowerName === 'cn' ||
          lowerName === 'citation needed'
        ) {
          replacement = handlers.onCitationNeeded();
        } else if (
          lowerName === 'ambox' ||
          lowerName === 'sem-fontes' ||
          lowerName === 'sem fontes' ||
          lowerName === 'mais fontes' ||
          lowerName === 'mais-fontes' ||
          lowerName === 'em construção' ||
          lowerName === 'em construcao' ||
          lowerName === 'em edição' ||
          lowerName === 'em edicao' ||
          lowerName === 'revisão' ||
          lowerName === 'revisao' ||
          lowerName === 'reciclagem' ||
          lowerName === 'parcial' ||
          lowerName === 'controverso' ||
          lowerName === 'desatualizado' ||
          lowerName === 'fusão' ||
          lowerName === 'fusao' ||
          lowerName === 'evento atual' ||
          lowerName === 'spoiler' ||
          lowerName === 'sem-categoria' ||
          lowerName === 'sem categoria' ||
          lowerName === 'categorizar' ||
          lowerName === 'links-quebrados' ||
          lowerName === 'links quebrados' ||
          lowerName === 'link quebrado' ||
          lowerName === 'link-quebrado' ||
          lowerName === 'alerta-lgpd' ||
          lowerName === 'alerta lgpd' ||
          lowerName === 'aviso-vandalismo' ||
          lowerName === 'aviso vandalismo' ||
          lowerName === 'revisao-vandalismo' ||
          lowerName === 'revisão-vandalismo'
        ) {
          replacement = handlers.onAmbox(lowerName, templateBody);
        } else if (
          lowerName === 'navbox' ||
          lowerName === 'caixa de navegação' ||
          lowerName === 'caixa de navegacao'
        ) {
          replacement = handlers.onNavbox(templateBody);
        } else if (lowerName === 'portal' || lowerName === 'portais') {
          const targets = splitTopLevelPipes(templateBody).map((s) => s.trim()).filter(Boolean);
          replacement = handlers.onPortal(targets);
        } else if (
          lowerName === 'hatnote' ||
          lowerName === 'nota de desambiguação' ||
          lowerName === 'nota de desambiguacao' ||
          lowerName === 'ver desambiguação' ||
          lowerName === 'ver desambiguacao'
        ) {
          replacement = handlers.onHatnote(templateBody);
        } else if (lowerName === 'colunas' || lowerName === 'columns' || lowerName === 'div col') {
          replacement = handlers.onColumns(templateBody);
        } else if (lowerName === 'desambiguação' || lowerName === 'desambiguacao' || lowerName === 'desambig') {
          replacement = handlers.onDisambig(templateBody);
        } else if (
          lowerName === 'citar web' ||
          lowerName === 'cite web' ||
          lowerName === 'citar livro' ||
          lowerName === 'cite book' ||
          lowerName === 'citar jornal' ||
          lowerName === 'cite journal'
        ) {
          replacement = handlers.onCitationTemplate(fullTemplate);
        } else if (
          lowerName === 'collapsible' ||
          lowerName === 'oculto' ||
          lowerName === 'expandir' ||
          lowerName === 'caixa expansível' ||
          lowerName === 'caixa expansivel'
        ) {
          replacement = handlers.onCollapsible(templateBody);
        } else if (lowerName === 'reflist' || lowerName === 'referências' || lowerName === 'referencias') {
          replacement = handlers.onReflist();
        } else {
          const nmwRendered = handlers.onNmwBuiltin?.(templateName, templateBody, fullTemplate);
          if (nmwRendered !== null && nmwRendered !== undefined) {
            replacement = nmwRendered;
          } else {
            const params = templateBody ? splitTopLevelPipes(templateBody).map((p) => p.trim()) : [];
            replacement = handlers.onGenericTemplate(templateName, params);
          }
        }

        result += replacement;
        i = j;
        continue;
      }
    }

    result += text[i];
    i++;
  }

  return result;
}

/**
 * Format inline text (Bold, Italics, Links, Tooltips, Code, Math)
 */
export function formatInline(text: string, inlineMap?: Map<string, string>): string {
  if (!text) return '';

  // 1. Temporarily extract safe HTML tags commonly found in wikitext and expanded templates
  const safeTags: string[] = [];
  const safeTagRegex = /<\/?(br|hr|small|big|sub|sup|b|strong|i|em|u|s|del|ins|mark|code|kbd|abbr|span|div|center|blockquote|q|font|p|a|img|table|thead|tbody|tfoot|tr|th|td|caption|ul|ol|li|dl|dt|dd|aside|section|article|details|summary|figure|figcaption|footer|header|nav|time|cite|ruby|rp|rt|h1|h2|h3|h4|h5|h6)(?:\s+[^>]*)?\/?>/gi;

  const protectedText = text.replace(safeTagRegex, (match) => {
    // Prevent malicious script injection while keeping presentation tags
    if (/on\w+\s*=|javascript:/i.test(match)) return '';
    safeTags.push(match);
    return `___SAFE_HTML_TAG_${safeTags.length - 1}___`;
  });

  let res = escapeHtml(protectedText);

  // Bold & Italic: '''''text'''''
  res = res.replace(/'''''([\s\S]*?)'''''/g, '<strong><em>$1</em></strong>');

  // Bold: '''text''' or **text**
  res = res.replace(/'''([\s\S]*?)'''/g, '<strong>$1</strong>');
  res = res.replace(/\*\*([\s\S]*?)\*\*/g, '<strong>$1</strong>');

  // Italic: ''text'' or *text* or _text_
  res = res.replace(/''([\s\S]*?)''/g, '<em>$1</em>');
  res = res.replace(/(?<!\*)\*(?!\*)(.*?)(?<!\*)\*(?!\*)/g, '<em>$1</em>');

  // Strikethrough: ~~text~~ or <s>text</s>
  res = res.replace(/~~(.*?)~~/g, '<del class="text-slate-400 dark:text-slate-500">$1</del>');

  // Inline code: `code`
  res = res.replace(
    /`([^`]+)`/g,
    '<code class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300 font-mono text-xs border border-slate-200 dark:border-slate-700 font-semibold">$1</code>'
  );

  // Internal Wiki Links: [[Destino|Texto]] or [[Destino]] (also [[:Categoria:Nome]] inline links)
  res = res.replace(/\[\[(.*?)(?:\|(.*?))?\]\]/g, (_m, target, title) => {
    const rawTarget = target.trim();
    const hasLeadingColon = rawTarget.startsWith(':');
    const cleanTarget = rawTarget.replace(/^:\s*/, '').trim();
    if (
      !hasLeadingColon &&
      /^(?:categoria|category)\s*:/i.test(cleanTarget)
    ) {
      return '';
    }
    const isUserNamespace = /^(?:usu[aá]rio|user)\s*:/i.test(cleanTarget);
    const label = title ? title.trim() : cleanTarget;
    if (isUserNamespace) {
      const displayLabel = label.replace(/^(?:usu[aá]rio|user)\s*:\s*/i, '');
      const formattedLabel = displayLabel.startsWith('@') ? displayLabel : `@${displayLabel}`;
      return `<a href="#wiki:${encodeURIComponent(cleanTarget)}" data-wiki-target="${escapeHtml(cleanTarget)}" class="wiki-link wiki-user-mention inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 font-semibold text-[0.92em] no-underline transition cursor-pointer" title="Ir para a página do usuário">${escapeHtml(formattedLabel)}</a>`;
    }
    return `<a href="#wiki:${encodeURIComponent(cleanTarget)}" data-wiki-target="${escapeHtml(cleanTarget)}" class="wiki-link text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium underline underline-offset-2 decoration-blue-300 dark:decoration-blue-700 transition cursor-pointer">${escapeHtml(label)}</a>`;
  });

  // External Links: [https://url.com Texto do Link] or [https://url.com]
  res = res.replace(/\[(https?:\/\/[^\s\]]+)(?:\s+([^\]]+))?\]/g, (_m, url, title) => {
    const label = title ? title.trim() : url;
    const redirectUrl = formatExternalUrl(url);
    return `<a href="${redirectUrl}" target="_blank" rel="noopener noreferrer" class="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-0.5">${escapeHtml(label)} <span class="text-[10px] text-slate-400">↗</span></a>`;
  });

  // Plain URLs (e.g. https://domain.com) not already inside href
  res = res.replace(
    /(?<!href=")(https?:\/\/[^\s<>"']+)/gi,
    (_m, url) => {
      const redirectUrl = formatExternalUrl(url);
      return `<a href="${redirectUrl}" target="_blank" rel="noopener noreferrer" class="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-0.5">${url} <span class="text-[10px] text-slate-400">↗</span></a>`;
    }
  );

  // Standalone @username mentions (only inside text segments outside HTML tags/anchors/code)
  const htmlSegments = res.split(/(<[^>]+>)/g);
  let insideAnchorOrCode = 0;
  res = htmlSegments
    .map((segment) => {
      if (segment.startsWith('<')) {
        if (/^<(?:a|code)\b/i.test(segment) && !segment.endsWith('/>')) {
          insideAnchorOrCode += 1;
        } else if (/^<\/(?:a|code)\s*>/i.test(segment) && insideAnchorOrCode > 0) {
          insideAnchorOrCode -= 1;
        }
        return segment;
      }
      if (insideAnchorOrCode > 0 || !segment.includes('@')) {
        return segment;
      }
      return segment.replace(
        /(^|[\s([{"'.,;:!?\-–—])@([A-Za-zÀ-ÖØ-öø-ÿ0-9][A-Za-zÀ-ÖØ-öø-ÿ0-9._-]{1,48})/g,
        (fullMatch, prefix, handle, offset, whole) => {
          const prevChar = offset > 0 ? whole[offset - 1] : '';
          if (/[A-Za-z0-9._%+-]/.test(prevChar)) return fullMatch;
          const cleanHandle = String(handle).replace(/[.,;:!?]+$/, '');
          if (cleanHandle.length < 2) return fullMatch;
          const trailingPunct = String(handle).slice(cleanHandle.length);
          const target = `User:${cleanHandle}`;
          return `${prefix}<a href="#wiki:${encodeURIComponent(target)}" data-wiki-target="${escapeHtml(target)}" class="wiki-link wiki-user-mention inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 font-semibold text-[0.92em] no-underline transition cursor-pointer" title="Referência ao usuário @${escapeHtml(cleanHandle)}">@${escapeHtml(cleanHandle)}</a>${trailingPunct}`;
        }
      );
    })
    .join('');

  // Restore safe HTML tags
  if (safeTags.length > 0) {
    safeTags.forEach((tag, idx) => {
      res = res.split(`___SAFE_HTML_TAG_${idx}___`).join(tag);
    });
  }

  // Restore inline placeholders if map provided
  if (inlineMap) {
    inlineMap.forEach((val, key) => {
      res = res.split(key).join(val);
    });
  }

  return res;
}

// === RENDERERS FOR WIKIPEDIA TEMPLATES & BLOCKS ===

function getInfoboxDefaultTheme(templateName: string): { colorKey: string; defaultSubtitle: string } {
  const lower = templateName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (lower.includes('usuario') || lower.includes('user')) {
    return { colorKey: 'azul', defaultSubtitle: 'Perfil de Usuário · WikiWorldWeb' };
  }
  if (lower.includes('biografia') || lower.includes('pessoa')) {
    return { colorKey: 'indigo', defaultSubtitle: 'Biografia' };
  }
  if (lower.includes('pais') || lower.includes('ciencia') || lower.includes('especie')) {
    return { colorKey: 'esmeralda', defaultSubtitle: lower.includes('pais') ? 'País / Território' : 'Ciência' };
  }
  if (lower.includes('cidade') || lower.includes('municipio')) {
    return { colorKey: 'teal', defaultSubtitle: 'Município / Localidade' };
  }
  if (lower.includes('software') || lower.includes('tecnologia') || lower.includes('app')) {
    return { colorKey: 'ciano', defaultSubtitle: 'Software & Tecnologia' };
  }
  if (lower.includes('jogo') || lower.includes('game')) {
    return { colorKey: 'roxo', defaultSubtitle: 'Jogo Eletrônico' };
  }
  if (lower.includes('filme') || lower.includes('serie')) {
    return { colorKey: 'ardosia', defaultSubtitle: 'Cinema & Audiovisual' };
  }
  if (lower.includes('livro') || lower.includes('obra')) {
    return { colorKey: 'ambar', defaultSubtitle: 'Obra Literária' };
  }
  if (lower.includes('musica') || lower.includes('album')) {
    return { colorKey: 'rosa', defaultSubtitle: 'Música' };
  }
  if (lower.includes('evento') || lower.includes('historia')) {
    return { colorKey: 'vermelho', defaultSubtitle: 'Evento Histórico' };
  }
  if (lower.includes('transporte') || lower.includes('metro') || lower.includes('estacao')) {
    return { colorKey: 'indigo', defaultSubtitle: 'Transporte & Mobilidade' };
  }
  if (lower.includes('animal') || lower.includes('especie') || lower.includes('planta')) {
    return { colorKey: 'verde', defaultSubtitle: 'Taxonomia & Biologia' };
  }
  if (lower.includes('planeta') || lower.includes('astro') || lower.includes('estrela')) {
    return { colorKey: 'indigo', defaultSubtitle: 'Astronomia' };
  }
  if (lower.includes('hardware') || lower.includes('dispositivo')) {
    return { colorKey: 'ardosia', defaultSubtitle: 'Hardware & Eletrônica' };
  }
  if (lower.includes('personagem')) {
    return { colorKey: 'roxo', defaultSubtitle: 'Personagem Ficcional' };
  }
  if (lower.includes('esporte') || lower.includes('clube')) {
    return { colorKey: 'esmeralda', defaultSubtitle: 'Esporte' };
  }
  if (lower.includes('universidade') || lower.includes('escola')) {
    return { colorKey: 'azul', defaultSubtitle: 'Instituição de Ensino' };
  }
  if (lower.includes('idioma') || lower.includes('lingua')) {
    return { colorKey: 'teal', defaultSubtitle: 'Linguística' };
  }
  if (lower.includes('alimento') || lower.includes('culinaria') || lower.includes('prato')) {
    return { colorKey: 'ambar', defaultSubtitle: 'Culinária & Gastronomia' };
  }
  if (lower.includes('empresa') || lower.includes('organizacao') || lower.includes('instituicao')) {
    return { colorKey: 'azul', defaultSubtitle: 'Organização' };
  }
  return { colorKey: 'azul', defaultSubtitle: '' };
}

function normalizeInfoboxKey(key: string): string {
  return key
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '_')
    .trim();
}

function renderInfobox(
  content: string,
  inlineMap?: Map<string, string>,
  templateName: string = 'Infobox',
  resolveRaw?: (s: string) => string
): string {
  const normalizedContent = content.replace(/<br\s*\/?>/gi, '\n').replace(/&nbsp;/gi, ' ');
  const lines = normalizedContent.split('\n');
  const defaults = getInfoboxDefaultTheme(templateName);

  let infoboxTitle = 'Informações';
  let infoboxSubtitle = defaults.defaultSubtitle;
  let infoboxIcon = '';
  let infoboxImage = '';
  let infoboxImageCaption = '';
  let infoboxImageShape: 'default' | 'circle' = 'default';
  let infoboxImageWidthPx: number | null = null;
  let infoboxColorInput = defaults.colorKey;
  let infoboxAlign: 'right' | 'left' | 'center' = 'right';
  let infoboxWidthClass = 'sm:w-80';
  let infoboxCustomWidthPx: number | null = null;
  let infoboxBadge = '';
  let infoboxStyleVariant: 'default' | 'highlight' | 'minimal' = 'default';
  let infoboxCompact = false;
  let infoboxSource = '';
  let infoboxFooter = '';

  const rows: {
    label: string;
    value: string;
    isHeader?: boolean;
    kind?: 'default' | 'status' | 'progress' | 'rating' | 'coords' | 'tags';
    progressPct?: number;
  }[] = [];

  const paramPairs: string[] = [];
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const clean = trimmed.startsWith('|') ? trimmed.substring(1).trim() : trimmed;
    if (clean.includes('=')) {
      paramPairs.push(clean);
    }
  });

  for (const pair of paramPairs) {
    const eqIdx = pair.indexOf('=');
    if (eqIdx === -1) continue;

    const rawKey = pair.substring(0, eqIdx).trim();
    const key = normalizeInfoboxKey(rawKey);
    const rawVal = pair.substring(eqIdx + 1).trim();
    if (!rawVal) continue;

    const formattedVal = formatInline(rawVal, inlineMap);

    if (key === 'nome' || key === 'titulo' || key === 'title' || key === 'name') {
      infoboxTitle = rawVal;
    } else if (key === 'subtitulo' || key === 'subtitle' || key === 'categoria_topo') {
      infoboxSubtitle = rawVal;
    } else if (key === 'icone' || key === 'icon' || key === 'emblema') {
      infoboxIcon = rawVal;
    } else if (
      key === 'imagem' ||
      key === 'image' ||
      key === 'foto' ||
      key === 'avatar' ||
      key === 'capa' ||
      key === 'logo' ||
      key === 'logotipo' ||
      key === 'poster' ||
      key === 'bandeira' ||
      key === 'brasao' ||
      key === 'escudo' ||
      key === 'distintivo' ||
      key === 'mapa' ||
      key === 'screenshot'
    ) {
      let resolvedImg = rawVal;
      const cleanFileRef = rawVal.replace(/^(?:Arquivo|Ficheiro|File|Imagem|Image):/i, '').trim();
      const registeredFile = FileStorageService.getFileByNameSync(cleanFileRef);
      if (registeredFile) {
        resolvedImg = registeredFile.thumbnails?.md || registeredFile.url;
      }
      infoboxImage = resolvedImg;
    } else if (key === 'legenda' || key === 'caption' || key === 'imagem_legenda') {
      infoboxImageCaption = rawVal;
    } else if (key === 'imagem_forma' || key === 'avatar_forma' || key === 'forma_imagem') {
      const shapeNorm = normalizeInfoboxKey(rawVal);
      infoboxImageShape = shapeNorm === 'circulo' || shapeNorm === 'circle' || shapeNorm === 'redondo' ? 'circle' : 'default';
    } else if (key === 'imagem_largura' || key === 'tamanho_imagem' || key === 'image_size') {
      const pxMatch = rawVal.match(/(\d+)/);
      if (pxMatch) {
        infoboxImageWidthPx = Math.max(64, Math.min(320, parseInt(pxMatch[1], 10)));
      }
    } else if (key === 'cor' || key === 'tema' || key === 'cor_cabecalho' || key === 'cor_fundo' || key === 'color') {
      infoboxColorInput = rawVal;
    } else if (key === 'alinhamento' || key === 'align' || key === 'posicao') {
      const alignNorm = normalizeInfoboxKey(rawVal);
      if (alignNorm === 'esquerda' || alignNorm === 'left') infoboxAlign = 'left';
      else if (alignNorm === 'centro' || alignNorm === 'center') infoboxAlign = 'center';
      else infoboxAlign = 'right';
    } else if (key === 'largura' || key === 'width') {
      const widthNorm = normalizeInfoboxKey(rawVal);
      if (widthNorm === 'compacto' || widthNorm === 'sm' || widthNorm === 'pequeno') {
        infoboxWidthClass = 'sm:w-64';
      } else if (widthNorm === 'largo' || widthNorm === 'lg' || widthNorm === 'grande') {
        infoboxWidthClass = 'sm:w-96';
      } else {
        const pxMatch = rawVal.match(/^(\d+)px$/i);
        if (pxMatch) {
          infoboxCustomWidthPx = Math.max(220, Math.min(440, parseInt(pxMatch[1], 10)));
        }
      }
    } else if (key === 'selo' || key === 'destaque_topo' || key === 'etiqueta') {
      infoboxBadge = rawVal;
    } else if (key === 'estilo' || key === 'borda' || key === 'variante') {
      const styleNorm = normalizeInfoboxKey(rawVal);
      if (styleNorm === 'destaque' || styleNorm === 'highlight') infoboxStyleVariant = 'highlight';
      else if (styleNorm === 'minimalista' || styleNorm === 'minimal') infoboxStyleVariant = 'minimal';
      else infoboxStyleVariant = 'default';
    } else if (key === 'compacto' || key === 'densidade') {
      const compactNorm = normalizeInfoboxKey(rawVal);
      infoboxCompact = compactNorm === 'sim' || compactNorm === 'true' || compactNorm === 'compacto' || compactNorm === '1';
    } else if (key === 'fonte' || key === 'citar' || key === 'referencia_ficha') {
      infoboxSource = formattedVal;
    } else if (key === 'rodape' || key === 'footer' || key === 'notas' || key === 'observacoes') {
      infoboxFooter = formattedVal;
    } else if (key.startsWith('secao') || key.startsWith('header') || key.startsWith('subsecao') || key.startsWith('titulo_secao')) {
      rows.push({ label: rawVal, value: '', isHeader: true });
    } else if (key === 'status' || key === 'estado' || key === 'estado_conta') {
      rows.push({ label: rawKey.replace(/_/g, ' '), value: rawVal, kind: 'status' });
    } else if (key === 'avaliacao' || key === 'nota' || key === 'rating' || key === 'pontuacao') {
      const ratioMatch = rawVal.match(/(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)/);
      if (ratioMatch) {
        const num = parseFloat(ratioMatch[1].replace(',', '.'));
        const den = parseFloat(ratioMatch[2].replace(',', '.'));
        const pct = den > 0 ? Math.max(0, Math.min(100, (num / den) * 100)) : 0;
        rows.push({ label: rawKey.replace(/_/g, ' '), value: rawVal, kind: 'rating', progressPct: pct });
      } else {
        rows.push({ label: rawKey.replace(/_/g, ' '), value: formattedVal });
      }
    } else if (key === 'progresso' || key === 'porcentagem' || key === 'completude') {
      const pctMatch = rawVal.match(/(\d+(?:[.,]\d+)?)/);
      const pct = pctMatch ? Math.max(0, Math.min(100, parseFloat(pctMatch[1].replace(',', '.')))) : null;
      if (pct !== null) {
        rows.push({ label: rawKey.replace(/_/g, ' '), value: `${Math.round(pct)}%`, kind: 'progress', progressPct: pct });
      } else {
        rows.push({ label: rawKey.replace(/_/g, ' '), value: formattedVal });
      }
    } else if (key === 'coordenadas' || key === 'coord') {
      rows.push({ label: rawKey.replace(/_/g, ' '), value: escapeHtml(rawVal), kind: 'coords' });
    } else if (
      key === 'tags' ||
      key === 'palavras_chave' ||
      key === 'idiomas' ||
      key === 'areas_interesse' ||
      key === 'areas_de_interesse'
    ) {
      const items = rawVal
        .split(/[,;]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => formatInline(s, inlineMap));
      rows.push({
        label: rawKey.replace(/_/g, ' '),
        value: items.join(' <span class="text-slate-400 mx-0.5" aria-hidden="true">·</span> '),
        kind: 'tags',
      });
    } else {
      const cleanLabel = rawKey.replace(/_/g, ' ');
      rows.push({ label: cleanLabel, value: formattedVal });
    }
  }

  // Resolve header theme palette (100% Tailwind classes — seguro sob DOMPurify)
  const colorKeyNorm = normalizeInfoboxKey(infoboxColorInput);
  const namedTheme = INFOBOX_THEME_COLORS[colorKeyNorm] || INFOBOX_THEME_COLORS.azul;
  const headerClass = namedTheme.headerClass;
  const barClass = namedTheme.barClass;

  const alignClasses =
    infoboxAlign === 'left'
      ? 'float-none sm:float-left sm:mr-6'
      : infoboxAlign === 'center'
      ? 'float-none mx-auto'
      : 'float-none sm:float-right sm:ml-6';

  const resolvedWidthClass =
    infoboxCustomWidthPx !== null
      ? infoboxCustomWidthPx <= 270
        ? 'sm:w-64'
        : infoboxCustomWidthPx >= 360
        ? 'sm:w-96'
        : 'sm:w-80'
      : infoboxWidthClass;

  const resolveImageSizeClass = (px: number | null, circle: boolean): string => {
    if (circle) {
      if (px !== null && px <= 88) return 'w-20 h-20';
      if (px !== null && px >= 128) return 'w-32 h-32';
      return 'w-24 h-24';
    }
    if (px !== null && px <= 130) return 'w-32 max-h-40';
    if (px !== null && px <= 190) return 'w-44 max-h-48';
    if (px !== null && px >= 240) return 'w-64 max-h-56';
    return 'max-h-48';
  };

  const resolveProgressWidthClass = (pct: number): string => {
    if (pct <= 0) return 'w-0';
    if (pct < 15) return 'w-1/12';
    if (pct < 25) return 'w-1/5';
    if (pct < 35) return 'w-1/4';
    if (pct < 45) return 'w-2/5';
    if (pct < 55) return 'w-1/2';
    if (pct < 65) return 'w-3/5';
    if (pct < 75) return 'w-2/3';
    if (pct < 85) return 'w-3/4';
    if (pct < 95) return 'w-5/6';
    return 'w-full';
  };

  const imgShapeClass =
    infoboxImageShape === 'circle'
      ? `${resolveImageSizeClass(infoboxImageWidthPx, true)} rounded-full object-cover mx-auto border-2 border-slate-200 dark:border-slate-700 shadow-xs`
      : `${resolveImageSizeClass(infoboxImageWidthPx, false)} mx-auto rounded object-cover shadow-xs border border-slate-200 dark:border-slate-700`;

  const imageHtml = infoboxImage
    ? `
    <div class="p-3 text-center bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700/80">
      <img src="${escapeHtml(infoboxImage)}" alt="${escapeHtml(infoboxTitle)}" referrerPolicy="no-referrer" class="${imgShapeClass}" loading="lazy" />
      ${infoboxImageCaption ? `<p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 italic font-sans">${escapeHtml(infoboxImageCaption)}</p>` : ''}
    </div>
  `
    : '';

  const rowsHtml = rows
    .map((r) => {
      if (r.isHeader) {
        return `
          <tr class="bg-slate-100/90 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700">
            <th colspan="2" class="py-1.5 px-2.5 text-center font-bold text-slate-800 dark:text-slate-100 text-[11px] font-sans tracking-wide">
              ${escapeHtml(r.label)}
            </th>
          </tr>
        `;
      }

      let cellContent = r.value;
      if (r.kind === 'status') {
        const statusNorm = normalizeInfoboxKey(r.value);
        const statusColor =
          statusNorm.includes('suspens') || statusNorm.includes('banid') || statusNorm.includes('inativ')
            ? 'text-red-700 dark:text-red-300'
            : statusNorm.includes('desenvolv') || statusNorm.includes('pendente') || statusNorm.includes('revis')
            ? 'text-amber-700 dark:text-amber-300'
            : 'text-emerald-700 dark:text-emerald-300';
        cellContent = `<span class="font-semibold ${statusColor}">${escapeHtml(r.value)}</span>`;
      } else if ((r.kind === 'progress' || r.kind === 'rating') && typeof r.progressPct === 'number') {
        const barWidthClass = resolveProgressWidthClass(r.progressPct);
        cellContent = `
          <div class="space-y-1">
            <div class="flex items-center justify-between text-[11px] font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-200">
              <span>${escapeHtml(r.value)}</span>
            </div>
            <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div class="h-full rounded-full ${barClass} ${barWidthClass}"></div>
            </div>
          </div>
        `;
      } else if (r.kind === 'coords') {
        cellContent = `<span class="font-mono tabular-nums text-[11px] text-slate-700 dark:text-slate-200">${r.value}</span>`;
      }

      const cellPad = infoboxCompact ? 'py-1 px-2' : 'py-1.5 px-2.5';

      return `
        <tr class="border-b border-slate-200/80 dark:border-slate-700/60 text-xs">
          <th class="text-left font-semibold text-slate-700 dark:text-slate-300 ${cellPad} bg-slate-50/80 dark:bg-slate-800/60 w-2/5 align-top">
            ${escapeHtml(r.label)}
          </th>
          <td class="text-slate-800 dark:text-slate-200 ${cellPad} align-top leading-snug break-words">
            ${cellContent}
          </td>
        </tr>
      `;
    })
    .join('');

  const badgeHtml = infoboxBadge
    ? `
      <div class="px-3 py-1 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 text-center">
        ${escapeHtml(infoboxBadge)}
      </div>
    `
    : '';

  const sourceHtml = infoboxSource
    ? `
      <div class="px-3 py-1.5 bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-700/80 text-[11px] text-slate-600 dark:text-slate-300">
        <span class="font-semibold">Fonte:</span> ${infoboxSource}
      </div>
    `
    : '';

  const footerHtml = infoboxFooter
    ? `
      <div class="px-3 py-2 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-700/80 text-[11px] text-slate-500 dark:text-slate-400 text-center leading-snug">
        ${infoboxFooter}
      </div>
    `
    : '';

  const containerStyleClass =
    infoboxStyleVariant === 'highlight'
      ? 'border-2 border-blue-500 dark:border-blue-500 shadow-md'
      : infoboxStyleVariant === 'minimal'
      ? 'border border-slate-200 dark:border-slate-800 shadow-none'
      : 'border border-slate-300 dark:border-slate-700 shadow-xs';

  const rawAttrWikitext = resolveRaw ? resolveRaw(normalizedContent.trim()) : normalizedContent.trim();

  return `
    <div class="wiki-infobox not-prose mb-4 ${alignClasses} ${resolvedWidthClass} bg-white dark:bg-slate-900 ${containerStyleClass} rounded-lg overflow-hidden" data-wikitext="{{${escapeHtml(templateName)}\n${escapeHtml(rawAttrWikitext)}\n}}">
      <div class="font-bold text-center py-2.5 px-3 text-xs sm:text-sm tracking-wide ${headerClass}">
        <span class="block font-serif-heading">${infoboxIcon ? `<span class="mr-1.5">${escapeHtml(infoboxIcon)}</span>` : ''}${escapeHtml(infoboxTitle)}</span>
        ${infoboxSubtitle ? `<span class="block text-[11px] opacity-85 font-normal mt-0.5">${escapeHtml(infoboxSubtitle)}</span>` : ''}
      </div>
      ${badgeHtml}
      ${imageHtml}
      <table class="w-full border-collapse">
        <tbody>${rowsHtml}</tbody>
      </table>
      ${sourceHtml}
      ${footerHtml}
    </div>
  `;
}

function renderMediaWikiImage(content: string, inlineMap?: Map<string, string>): string {
  const parts = content.split('|').map((p) => p.trim());
  const rawTarget = parts[0];
  let caption = '';
  let align = 'right'; // default float right in Wikipedia
  let widthClass = 'max-w-xs';
  let isThumb = false;
  let customWidthPx: number | null = null;
  let altText = '';

  for (let i = 1; i < parts.length; i++) {
    const p = parts[i];
    const pLower = p.toLowerCase();
    if (pLower === 'thumb' || pLower === 'miniatura' || pLower === 'frame') {
      isThumb = true;
    } else if (pLower === 'left' || pLower === 'esquerda') {
      align = 'left';
    } else if (pLower === 'right' || pLower === 'direita') {
      align = 'right';
    } else if (pLower === 'center' || pLower === 'centro') {
      align = 'center';
    } else if (pLower === 'none') {
      align = 'none';
    } else if (/^\d+px$/.test(pLower)) {
      const num = parseInt(pLower, 10);
      customWidthPx = num;
      if (num < 200) widthClass = 'max-w-[180px]';
      else if (num < 350) widthClass = 'max-w-xs';
      else if (num < 600) widthClass = 'max-w-md';
      else widthClass = 'max-w-xl';
    } else if (pLower.startsWith('alt=')) {
      altText = p.substring(4).trim();
    } else {
      caption = p;
    }
  }

  // Tenta resolver o ficheiro no catálogo local da WikiWorldWeb
  const cleanFileName = rawTarget
    .replace(/^(?:Arquivo|Ficheiro|File|Imagem|Image):/i, '')
    .trim();

  const registeredFile = FileStorageService.getFileByNameSync(cleanFileName);

  let imageUrl = rawTarget;
  let isRegistered = false;
  let isJsonImage = false;
  let fileDisplayName = cleanFileName;
  let jsonSizeLabel = '';

  if (registeredFile) {
    isRegistered = true;
    isJsonImage = registeredFile.mimeType === 'application/json';
    if (isJsonImage && registeredFile.sizeBytes > 0) {
      jsonSizeLabel = `${Math.max(1, Math.round(registeredFile.sizeBytes / 1024))} KB`;
    }
    fileDisplayName = registeredFile.name;
    // Seleciona a miniatura mais apropriada (imagens JSON são recompiladas direto da dataUrl armazenada)
    if (customWidthPx && customWidthPx <= 200) {
      imageUrl = registeredFile.thumbnails?.sm || registeredFile.url;
    } else if (customWidthPx && customWidthPx <= 450) {
      imageUrl = registeredFile.thumbnails?.md || registeredFile.url;
    } else if (customWidthPx && customWidthPx <= 850) {
      imageUrl = registeredFile.thumbnails?.lg || registeredFile.url;
    } else {
      imageUrl = registeredFile.thumbnails?.md || registeredFile.url;
    }
  } else if (!rawTarget.startsWith('http://') && !rawTarget.startsWith('https://') && !rawTarget.startsWith('data:image/')) {
    // Arquivo referenciado por nome mas que ainda não foi enviado
    return `
      <div class="wiki-image-missing not-prose my-3 p-3 rounded-lg border-2 border-dashed border-amber-300 dark:border-amber-700/70 bg-amber-50/60 dark:bg-amber-950/20 text-xs flex items-center justify-between gap-3 shadow-xs">
        <div class="flex items-center gap-2">
          <span class="text-base">🖼️</span>
          <div>
            <span class="font-semibold text-amber-900 dark:text-amber-300">Ficheiro não encontrado:</span>
            <span class="font-mono text-amber-700 dark:text-amber-400 ml-1">[[Arquivo:${escapeHtml(cleanFileName)}]]</span>
          </div>
        </div>
        <a href="#upload:${encodeURIComponent(cleanFileName)}" data-wiki-target="Especial:Upload" class="px-2.5 py-1 text-[11px] font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded shadow-xs transition inline-flex items-center gap-1">
          <span>Carregar agora</span>
          <span>↗</span>
        </a>
      </div>
    `;
  }

  const floatClass =
    align === 'center'
      ? 'mx-auto my-4 text-center'
      : align === 'left'
      ? 'float-none sm:float-left sm:mr-5 mb-4 my-2'
      : align === 'none'
      ? 'my-3 inline-block'
      : 'float-none sm:float-right sm:ml-5 mb-4 my-2';

  const fileTarget = `Arquivo:${fileDisplayName}`;
  const effectiveAlt = altText || caption || fileDisplayName;
  const linkTitle = isJsonImage
    ? `Imagem recompilada de JSON (${jsonSizeLabel || '< 1 MB'}) · Ver ${fileTarget}`
    : `Ver detalhes do ficheiro ${fileTarget}`;

  const imageElement = `
    <img
      src="${escapeHtml(imageUrl)}"
      alt="${escapeHtml(effectiveAlt)}"
      ${isJsonImage ? 'data-json-image="true"' : ''}
      class="w-full h-auto rounded object-cover border border-slate-200 dark:border-slate-700/60 transition group-hover:opacity-95"
      loading="lazy"
    />
  `;

  const wrappedImage = `
    <a
      href="#file:${encodeURIComponent(fileDisplayName)}"
      data-wiki-target="${escapeHtml(fileTarget)}"
      class="wiki-file-link block group relative cursor-pointer"
      title="${escapeHtml(linkTitle)}"
    >
      ${imageElement}
      <div class="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded pointer-events-none"></div>
    </a>
  `;

  const magnifyIcon = isRegistered
    ? `
      <a
        href="#file:${encodeURIComponent(fileDisplayName)}"
        data-wiki-target="${escapeHtml(fileTarget)}"
        class="inline-flex items-center justify-center w-4 h-4 ml-1 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition"
        title="Ampliar / Ver detalhes do ficheiro"
      >
        <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd" />
        </svg>
      </a>
    `
    : '';

  return `
    <figure class="wiki-image-thumb not-prose ${floatClass} ${widthClass} border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900 p-2 rounded-lg shadow-xs">
      ${wrappedImage}
      ${
        caption || isThumb
          ? `
        <figcaption class="text-[11px] text-slate-600 dark:text-slate-400 mt-1.5 leading-snug font-sans flex items-start justify-between gap-1">
          <div class="flex-1">${caption ? formatInline(caption, inlineMap) : `<span class="italic text-slate-400">${escapeHtml(fileDisplayName)}</span>`}</div>
          ${magnifyIcon}
        </figcaption>
      `
          : ''
      }
    </figure>
  `;
}

function renderMediaWikiTable(
  content: string,
  _inlineMap?: Map<string, string>,
  _addInline?: (html: string) => string,
  resolveRaw?: (s: string) => string
): string {
  const normalizedContent = content.replace(/<br\s*\/?>/gi, '\n').replace(/&nbsp;/gi, ' ');
  const lines = normalizedContent.split('\n');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let tableCaption = '';

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith('|+')) {
      tableCaption = trimmed.substring(2).trim();
      continue;
    }

    if (trimmed.startsWith('|-')) {
      if (currentRow.length > 0) {
        rows.push(currentRow);
        currentRow = [];
      }
      continue;
    }

    if (trimmed.startsWith('!')) {
      const headers = trimmed.substring(1).split('!!').map((h) => h.trim());
      headers.forEach((h) => {
        // MediaWiki: cell attributes can precede pipe, e.g. style="..." | Title
        let headerText = h;
        const pipeIdx = h.indexOf('|');
        if (pipeIdx !== -1) {
          const beforePipe = h.slice(0, pipeIdx).trim();
          if (/^(?:class|style|align|valign|width|height|colspan|rowspan|scope|bgcolor|data-[a-z0-9-]+)\s*=/i.test(beforePipe)) {
            headerText = h.substring(pipeIdx + 1).trim();
          }
        }
        currentRow.push(
          `<th class="bg-slate-100 dark:bg-slate-800 py-2 px-3 font-semibold text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-serif-heading">${formatInline(
            headerText,
            _inlineMap
          )}</th>`
        );
      });
      continue;
    }

    if (trimmed.startsWith('|')) {
      const cells = trimmed.substring(1).split('||').map((c) => c.trim());
      cells.forEach((c) => {
        // MediaWiki: cell attributes can precede pipe, e.g. style="..." | Text
        let cellText = c;
        const pipeIdx = c.indexOf('|');
        if (pipeIdx !== -1) {
          const beforePipe = c.slice(0, pipeIdx).trim();
          if (/^(?:class|style|align|valign|width|height|colspan|rowspan|scope|bgcolor|data-[a-z0-9-]+)\s*=/i.test(beforePipe)) {
            cellText = c.substring(pipeIdx + 1).trim();
          }
        }
        currentRow.push(
          `<td class="py-2 px-3 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs leading-relaxed">${formatInline(
            cellText,
            _inlineMap
          )}</td>`
        );
      });
      continue;
    }
  }

  if (currentRow.length > 0) {
    rows.push(currentRow);
  }

  const tableBody = rows.map((r) => `<tr>${r.join('')}</tr>`).join('');

  const rawAttrWikitext = resolveRaw ? resolveRaw(normalizedContent.trim()) : normalizedContent.trim();

  return `
    <div class="wiki-table-container overflow-x-auto my-4 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xs not-prose bg-white dark:bg-slate-900" data-wikitext="{|\n${escapeHtml(rawAttrWikitext)}\n|}">
      ${tableCaption ? `<div class="p-2 font-bold text-xs text-center border-b border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/40">${escapeHtml(tableCaption)}</div>` : ''}
      <table class="wikitable w-full text-xs border-collapse">
        <tbody>${tableBody}</tbody>
      </table>
    </div>
  `;
}

function renderGallery(galleryContent: string, caption?: string, inlineMap?: Map<string, string>): string {
  const lines = galleryContent.split('\n').map((l) => l.trim()).filter(Boolean);
  const itemsHtml = lines
    .map((line) => {
      const parts = line.split('|').map((p) => p.trim());
      const img = parts[0];
      const cap = parts[1] || '';
      return `
        <div class="flex flex-col items-center bg-slate-50 dark:bg-slate-800/60 p-2 rounded-lg border border-slate-200 dark:border-slate-700/60">
          <img src="${escapeHtml(img)}" alt="${escapeHtml(cap)}" class="max-h-36 w-auto object-cover rounded shadow-xs" loading="lazy" />
          ${cap ? `<span class="text-[11px] text-slate-600 dark:text-slate-400 mt-1.5 text-center leading-snug font-sans">${formatInline(cap, inlineMap)}</span>` : ''}
        </div>
      `;
    })
    .join('');

  return `
    <div class="wiki-gallery my-4 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 not-prose shadow-xs">
      ${caption ? `<h4 class="font-bold text-xs text-slate-800 dark:text-slate-200 mb-2 border-b border-slate-200 dark:border-slate-800 pb-1">${escapeHtml(caption)}</h4>` : ''}
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        ${itemsHtml}
      </div>
    </div>
  `;
}

function renderWarningNotice(content: string, inlineMap?: Map<string, string>): string {
  const { named, positional } = splitTemplateParams(content);
  const title = named.titulo || named.title || 'Aviso Editorial';
  const body =
    named.texto ||
    named.text ||
    named.mensagem ||
    named.conteudo ||
    named.content ||
    positional.join(' | ').trim() ||
    content.trim();
  const article = named.artigo || named.article || '';
  const editor = named.editor || named.autor || named.bot || '';
  const dataParam = named.data || named.date || '';
  const icon = named.icone || named.icon || '⚠️';

  const metaParts: string[] = [];
  if (article) metaParts.push(`Artigo: [[${article}]]`);
  if (editor) metaParts.push(`Responsável: '''${editor}'''`);
  if (dataParam) metaParts.push(`Data: ${dataParam}`);
  const metaHtml =
    metaParts.length > 0
      ? `<div class="mt-1.5 text-[11px] opacity-85 font-sans">${formatInline(metaParts.join(' • '), inlineMap)}</div>`
      : '';

  return `
    <div role="note" class="wiki-warning-notice my-3.5 p-3.5 rounded-lg border border-amber-300 dark:border-amber-800/80 border-l-4 border-l-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2.5 shadow-xs not-prose">
      <span class="text-amber-600 dark:text-amber-400 text-base font-bold flex-shrink-0 select-none" aria-hidden="true">${escapeHtml(icon)}</span>
      <div class="flex-1 min-w-0 leading-relaxed break-words">
        <div class="font-bold text-amber-950 dark:text-amber-100">${formatInline(title, inlineMap)}</div>
        ${body ? `<div class="mt-0.5 text-justify">${formatInline(body, inlineMap)}</div>` : ''}
        ${metaHtml}
      </div>
    </div>
  `;
}

function renderInfoNotice(content: string, inlineMap?: Map<string, string>): string {
  return `
    <div class="my-3.5 p-3.5 rounded-lg border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 text-xs flex items-start gap-2.5 shadow-xs not-prose">
      <span class="text-blue-600 dark:text-blue-400 text-base font-bold flex-shrink-0">ℹ️</span>
      <div class="flex-1 leading-relaxed text-justify"><strong>Nota Informativa:</strong> ${formatInline(content.trim(), inlineMap)}</div>
    </div>
  `;
}

function renderHighlightNotice(content: string, inlineMap?: Map<string, string>): string {
  return `
    <div class="my-3.5 p-3.5 rounded-lg border-l-4 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 text-xs flex items-start gap-2.5 shadow-xs not-prose">
      <span class="text-emerald-600 dark:text-emerald-400 text-base font-bold flex-shrink-0">✨</span>
      <div class="flex-1 leading-relaxed text-justify"><strong>Destaque Enciclopédico:</strong> ${formatInline(content.trim(), inlineMap)}</div>
    </div>
  `;
}

function renderStubNotice(topic?: string): string {
  const topicText = topic ? ` sobre <em>${escapeHtml(topic.trim())}</em>` : '';
  return `
    <div class="my-3.5 p-3 rounded-lg border border-dashed border-cyan-400 dark:border-cyan-700 bg-cyan-50/70 dark:bg-cyan-950/30 text-cyan-900 dark:text-cyan-200 text-xs flex items-center gap-2.5 shadow-xs not-prose">
      <span class="text-cyan-600 dark:text-cyan-400 text-lg flex-shrink-0">🧩</span>
      <div class="flex-1 leading-relaxed">
        <strong>Artigo em Esboço:</strong> Este artigo${topicText} é considerado um esboço. Você pode colaborar expandindo-o com informações verificáveis.
      </div>
    </div>
  `;
}

function renderQuote(content: string, inlineMap?: Map<string, string>): string {
  const parts = content.split('|').map((p) => p.trim());
  const quote = parts[0];
  const author = parts[1] || '';
  const source = parts[2] || '';

  const citeText = [author, source].filter(Boolean).join(', ');

  return `
    <blockquote class="my-4 border-l-4 border-blue-500 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-r-lg text-xs italic text-slate-800 dark:text-slate-200 shadow-xs not-prose leading-relaxed">
      <p class="mb-1">“${formatInline(quote, inlineMap)}”</p>
      ${citeText ? `<cite class="block text-right mt-1.5 font-semibold not-italic text-slate-500 dark:text-slate-400 text-[11px] font-sans">— ${escapeHtml(citeText)}</cite>` : ''}
    </blockquote>
  `;
}

function renderUserbox(content: string, inlineMap?: Map<string, string>): string {
  const parts = content.split('|').map((p) => p.trim());
  const icon = parts[0] || '👤';
  const text = parts[1] || '';

  return `
    <div class="wiki-userbox inline-flex items-center border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-900 shadow-xs overflow-hidden text-xs my-1 mr-2 not-prose max-w-sm">
      <div class="w-8 h-8 flex items-center justify-center bg-slate-100 dark:bg-slate-800 border-r border-slate-300 dark:border-slate-700 font-bold text-sm flex-shrink-0">
        ${escapeHtml(icon)}
      </div>
      <div class="px-2.5 py-1 text-slate-800 dark:text-slate-200 text-[11px] leading-snug font-sans">
        ${formatInline(text, inlineMap)}
      </div>
    </div>
  `;
}

function renderMainArticle(target: string): string {
  const cleanTarget = target.trim();
  return `
    <div class="my-2 py-1 px-2.5 rounded bg-slate-50 dark:bg-slate-800/50 border-l-2 border-blue-600 text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1.5 not-prose font-sans">
      <span class="text-blue-600 font-bold">📄</span>
      <span>Artigo principal: <a href="#wiki:${encodeURIComponent(cleanTarget)}" data-wiki-target="${escapeHtml(cleanTarget)}" class="text-blue-600 dark:text-blue-400 font-semibold hover:underline">${escapeHtml(cleanTarget)}</a></span>
    </div>
  `;
}

function renderSeeAlso(targets: string[]): string {
  const links = targets
    .map(
      (t) =>
        `<a href="#wiki:${encodeURIComponent(t)}" data-wiki-target="${escapeHtml(t)}" class="text-blue-600 dark:text-blue-400 font-semibold hover:underline">${escapeHtml(t)}</a>`
    )
    .join(', ');

  return `
    <div class="my-2 py-1 px-2.5 rounded bg-slate-50 dark:bg-slate-800/50 border-l-2 border-indigo-600 text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1.5 not-prose font-sans">
      <span class="text-indigo-600 font-bold">👉</span>
      <span>Ver também: ${links}</span>
    </div>
  `;
}

function renderCitationNeeded(): string {
  return `<sup class="inline-block ml-0.5 not-prose"><span title="Esta afirmação carece de fontes confiáveis" class="text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-1 py-0.2 rounded border border-amber-300 dark:border-amber-700/80 font-serif italic text-[10px] cursor-help font-bold">[carece de fontes]</span></sup>`;
}

function renderDisambig(content?: string): string {
  const desc = content ? `: ${content.trim()}` : '';
  return `
    <div class="my-3 p-3 rounded-lg border-l-4 border-purple-500 bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200 text-xs flex items-center gap-2 shadow-xs not-prose font-sans">
      <span class="text-purple-600 dark:text-purple-400 text-base font-bold flex-shrink-0">🔀</span>
      <div class="flex-1"><strong>Página de Desambiguação${escapeHtml(desc)}:</strong> Esta página lista verbetes e artigos associados a títulos idênticos ou semelhantes.</div>
    </div>
  `;
}

function renderCitationTemplate(content: string): string {
  // Parses {{Citar web|...}}, {{Citar livro|...}}, {{Citar jornal|...}}
  const params: Record<string, string> = {};
  const parts = content.split('|');

  for (let i = 1; i < parts.length; i++) {
    const pair = parts[i].split('=');
    if (pair.length >= 2) {
      params[pair[0].trim().toLowerCase()] = pair.slice(1).join('=').trim();
    }
  }

  const autor = params.autor || params.author || '';
  const titulo = params.titulo || params.title || 'Referência';
  const url = params.url || '';
  const data = params.data || params.date || '';
  const ano = params.ano || params.year || '';
  const acessodata = params.acessodata || params.access_date || '';
  const editora = params.editora || params.publisher || '';
  const site = params.site || params.website || params.obra || params.work || '';
  const jornal = params.jornal || params.journal || params.revista || '';
  const paginas = params.paginas || params.pages || params.pagina || params.page || '';
  const isbn = params.isbn || '';

  const authorPart = autor ? `<strong>${escapeHtml(autor)}</strong>. ` : '';
  const titlePart = url
    ? `<a href="${formatExternalUrl(url)}" target="_blank" rel="noopener noreferrer" class="text-blue-600 dark:text-blue-400 font-semibold hover:underline">“${escapeHtml(titulo)}”</a>. `
    : `“${escapeHtml(titulo)}”. `;
  const venue = jornal || site || editora;
  const venuePart = venue ? `<em>${escapeHtml(venue)}</em>. ` : '';
  const pagesPart = paginas ? `p. ${escapeHtml(paginas)}. ` : '';
  const dateVal = data || ano;
  const datePart = dateVal ? `Publicado em ${escapeHtml(dateVal)}. ` : '';
  const isbnPart = isbn ? `<span class="text-slate-500 font-mono text-[10px]">ISBN ${escapeHtml(isbn)}. </span>` : '';
  const accessPart = acessodata ? `<span class="text-slate-400 text-[10px]">Acesso em ${escapeHtml(acessodata)}.</span>` : '';

  return `<span class="wiki-citation font-sans text-xs">${authorPart}${titlePart}${venuePart}${pagesPart}${datePart}${isbnPart}${accessPart}</span>`;
}

/**
 * Splits template parameters on top-level `|` ignoring pipes inside [[...]] or {{...}}
 */
function splitTemplateParams(body: string): { named: Record<string, string>; positional: string[] } {
  const named: Record<string, string> = {};
  const positional: string[] = [];
  if (!body || !body.trim()) return { named, positional };

  const parts: string[] = [];
  let current = '';
  let linkDepth = 0;
  let braceDepth = 0;

  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    const next = body[i + 1];
    if (ch === '[' && next === '[') {
      linkDepth++;
      current += '[[';
      i++;
      continue;
    }
    if (ch === ']' && next === ']' && linkDepth > 0) {
      linkDepth--;
      current += ']]';
      i++;
      continue;
    }
    if (ch === '{' && next === '{') {
      braceDepth++;
      current += '{{';
      i++;
      continue;
    }
    if (ch === '}' && next === '}' && braceDepth > 0) {
      braceDepth--;
      current += '}}';
      i++;
      continue;
    }
    if (ch === '|' && linkDepth === 0 && braceDepth === 0) {
      parts.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  parts.push(current);

  for (const rawPart of parts) {
    const trimmed = rawPart.trim();
    if (!trimmed) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      const rawKey = trimmed.substring(0, eqIdx).trim();
      if (/^[a-zA-ZÀ-ÿ0-9_\-\s]{1,32}$/.test(rawKey)) {
        const normKey = rawKey
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/\s+/g, '_');
        named[normKey] = trimmed.substring(eqIdx + 1).trim();
        continue;
      }
    }
    positional.push(trimmed);
  }

  return { named, positional };
}

function renderAmbox(kind: string, body: string, inlineMap?: Map<string, string>): string {
  const { named, positional } = splitTemplateParams(body);
  const dataParam = named.data || named.date || '';
  const motivoParam = named.motivo || named.reason || named.detalhe || '';

  type AmboxStyle = {
    border: string;
    bg: string;
    titleColor: string;
    icon: string;
    defaultTitle: string;
    defaultMessage: string;
  };

  const stylesByType: Record<string, Omit<AmboxStyle, 'defaultTitle' | 'defaultMessage'>> = {
    conteudo: {
      border: 'border-l-amber-500 border-amber-200 dark:border-amber-800/70',
      bg: 'bg-amber-50/80 dark:bg-amber-950/30',
      titleColor: 'text-amber-900 dark:text-amber-200',
      icon: '📚',
    },
    estilo: {
      border: 'border-l-orange-500 border-orange-200 dark:border-orange-800/70',
      bg: 'bg-orange-50/80 dark:bg-orange-950/30',
      titleColor: 'text-orange-900 dark:text-orange-200',
      icon: '🧹',
    },
    noticia: {
      border: 'border-l-blue-500 border-blue-200 dark:border-blue-800/70',
      bg: 'bg-blue-50/80 dark:bg-blue-950/30',
      titleColor: 'text-blue-900 dark:text-blue-200',
      icon: '🚧',
    },
    fusao: {
      border: 'border-l-purple-500 border-purple-200 dark:border-purple-800/70',
      bg: 'bg-purple-50/80 dark:bg-purple-950/30',
      titleColor: 'text-purple-900 dark:text-purple-200',
      icon: '🔀',
    },
    exclusao: {
      border: 'border-l-rose-600 border-rose-200 dark:border-rose-800/70',
      bg: 'bg-rose-50/80 dark:bg-rose-950/30',
      titleColor: 'text-rose-900 dark:text-rose-200',
      icon: '⛔',
    },
    protecao: {
      border: 'border-l-slate-500 border-slate-300 dark:border-slate-700',
      bg: 'bg-slate-50 dark:bg-slate-900',
      titleColor: 'text-slate-900 dark:text-slate-100',
      icon: '🔒',
    },
    aviso: {
      border: 'border-l-amber-500 border-amber-300 dark:border-amber-800/80',
      bg: 'bg-amber-50/90 dark:bg-amber-950/35',
      titleColor: 'text-amber-950 dark:text-amber-200',
      icon: '⚠️',
    },
    bot: {
      border: 'border-l-indigo-500 border-indigo-300 dark:border-indigo-800/80',
      bg: 'bg-indigo-50/85 dark:bg-indigo-950/35',
      titleColor: 'text-indigo-950 dark:text-indigo-200',
      icon: '🤖',
    },
  };

  let style = stylesByType.conteudo;
  let title = '';
  let message = '';
  let icon = '';

  if (kind === 'sem-fontes' || kind === 'sem fontes') {
    style = stylesByType.conteudo;
    icon = '📚';
    title = 'Este artigo não cita fontes confiáveis.';
    message = 'Ajude a inserir referências verificáveis. Conteúdo não verificável pode ser questionado ou removido.';
  } else if (kind === 'mais fontes' || kind === 'mais-fontes') {
    style = stylesByType.conteudo;
    icon = '🔎';
    title = 'Este artigo precisa de fontes adicionais para verificação.';
    message = 'Por favor, melhore este verbete adicionando citações de fontes confiáveis e independentes.';
  } else if (kind === 'em construção' || kind === 'em construcao' || kind === 'em edição' || kind === 'em edicao') {
    style = stylesByType.noticia;
    icon = '🚧';
    title = 'Este artigo encontra-se em construção.';
    message = 'Um colaborador está expandindo ou reestruturando este texto. Evite conflitos de edição enquanto a reforma estiver em andamento.';
  } else if (kind === 'revisão' || kind === 'revisao' || kind === 'reciclagem') {
    style = stylesByType.estilo;
    icon = '🧹';
    title = 'Este artigo necessita de revisão editorial.';
    message = 'O conteúdo pode precisar de ajustes de formatação, ortografia, clareza ou adequação ao livro de estilo.';
  } else if (kind === 'parcial' || kind === 'controverso') {
    style = stylesByType.estilo;
    icon = '⚖️';
    title = 'A imparcialidade deste artigo é contestada.';
    message = 'A redação pode não refletir um ponto de vista neutro. Consulte a discussão e contribua com fontes equilibradas.';
  } else if (kind === 'desatualizado') {
    style = stylesByType.estilo;
    icon = '🕰️';
    title = 'Este artigo contém informações possivelmente desatualizadas.';
    message = 'Alguns dados ou acontecimentos recentes podem ainda não estar refletidos no texto.';
  } else if (kind === 'fusão' || kind === 'fusao') {
    style = stylesByType.fusao;
    icon = '🔀';
    const target = named.alvo || named.destino || positional[0] || '';
    title = 'Proposta de fusão de artigos.';
    message = target
      ? `Foi sugerido que este artigo seja fundido com [[${target}]].`
      : 'Foi sugerido que este artigo seja fundido com outro verbete de escopo semelhante.';
  } else if (kind === 'evento atual') {
    style = stylesByType.noticia;
    icon = '📰';
    title = 'Este artigo refere-se a um evento atual ou recente.';
    message = 'As informações podem mudar rapidamente conforme novos fatos verificáveis são divulgados.';
  } else if (kind === 'spoiler') {
    style = stylesByType.exclusao;
    icon = '🎬';
    title = 'Aviso sobre revelações do enredo (Spoiler).';
    message = 'O texto a seguir pode revelar detalhes importantes da trama ou do desfecho da obra.';
  } else if (kind === 'sem-categoria' || kind === 'sem categoria' || kind === 'categorizar') {
    style = stylesByType.estilo;
    icon = '🏷️';
    const sugestao = named.sugestao || named.categoria || positional[0] || '';
    title = 'Este artigo necessita de categorização adequada.';
    message = sugestao
      ? `Ajude a organizar este verbete aplicando uma categoria específica (sugestão automática: '''${sugestao}''').`
      : 'Este verbete ainda não possui uma categoria temática definida ou está classificado apenas como Geral.';
  } else if (
    kind === 'links-quebrados' ||
    kind === 'links quebrados' ||
    kind === 'link quebrado' ||
    kind === 'link-quebrado'
  ) {
    style = stylesByType.estilo;
    icon = '🔗';
    title = 'Este artigo contém links externos com irregularidades.';
    message = 'Foram identificados endereços HTTP não criptografados, sintaxe malformada ou pontuação anexada em URLs externas.';
  } else if (kind === 'alerta-lgpd' || kind === 'alerta lgpd') {
    style = stylesByType.protecao;
    icon = '🔐';
    title = 'Alerta de Conformidade LGPD (Lei nº 13.709/2018).';
    message = 'Este verbete foi sinalizado por possível exposição de dados pessoais ou sensíveis e requer verificação editorial imediata.';
  } else if (
    kind === 'aviso-vandalismo' ||
    kind === 'aviso vandalismo' ||
    kind === 'revisao-vandalismo' ||
    kind === 'revisão-vandalismo'
  ) {
    style = stylesByType.exclusao;
    icon = '🛡️';
    title = 'Alerta de Integridade & Verificação Anti-Vandalismo.';
    message = 'Foram detectados padrões compatíveis com esvaziamento de conteúdo, texto de teste ou repetição anômala.';
  } else {
    // Generic {{Ambox|tipo=...|título=...|texto=...}}
    const tipoNorm = (named.tipo || named.type || 'conteudo')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    if (tipoNorm === 'noticia' || tipoNorm === 'info' || tipoNorm === 'notice') style = stylesByType.noticia;
    else if (tipoNorm === 'estilo' || tipoNorm === 'style') style = stylesByType.estilo;
    else if (tipoNorm === 'fusao' || tipoNorm === 'move' || tipoNorm === 'merge') style = stylesByType.fusao;
    else if (tipoNorm === 'exclusao' || tipoNorm === 'delete' || tipoNorm === 'speedy') style = stylesByType.exclusao;
    else if (tipoNorm === 'protecao' || tipoNorm === 'protection') style = stylesByType.protecao;
    else if (tipoNorm === 'aviso' || tipoNorm === 'warning' || tipoNorm === 'alerta') style = stylesByType.aviso;
    else if (tipoNorm === 'bot' || tipoNorm === 'automacao') style = stylesByType.bot;
    else style = stylesByType.conteudo;

    icon = named.icone || named.icon || style.icon;
    title = named.titulo || named.title || positional[0] || 'Aviso de Manutenção';
    message = named.texto || named.text || named.mensagem || positional[1] || '';
  }

  const extraMotivo = motivoParam
    ? `<div class="mt-1 text-[11px] opacity-90"><strong>Motivo:</strong> ${formatInline(motivoParam, inlineMap)}</div>`
    : '';
  const extraDate = dataParam
    ? `<span class="ml-1.5 text-[10px] font-mono opacity-75">(${escapeHtml(dataParam)})</span>`
    : '';
  const formattedMessage = message ? formatInline(message, inlineMap).replace(/\n+/g, '<br />') : '';

  return `
    <div role="note" class="wiki-ambox my-3.5 p-3 sm:p-3.5 rounded-lg border border-l-4 ${style.border} ${style.bg} text-xs flex items-start gap-2.5 sm:gap-3 shadow-xs not-prose font-sans">
      <span class="text-lg leading-none flex-shrink-0 mt-0.5 select-none" aria-hidden="true">${escapeHtml(icon)}</span>
      <div class="flex-1 min-w-0 leading-relaxed text-slate-700 dark:text-slate-300 break-words">
        <div class="font-bold ${style.titleColor}">${formatInline(title, inlineMap)}${extraDate}</div>
        ${formattedMessage ? `<div class="mt-0.5 text-justify">${formattedMessage}</div>` : ''}
        ${extraMotivo}
      </div>
    </div>
  `;
}

function renderNavbox(body: string, inlineMap?: Map<string, string>): string {
  const { named } = splitTemplateParams(body);
  const title = named.titulo || named.title || named.nome || 'Navegação';
  const above = named.acima || named.above || '';
  const below = named.abaixo || named.below || '';

  const rows: { group: string; list: string }[] = [];
  for (let n = 1; n <= 12; n++) {
    const group = named[`grupo${n}`] || named[`group${n}`] || '';
    const list = named[`lista${n}`] || named[`list${n}`] || '';
    if (group || list) {
      rows.push({ group, list });
    }
  }

  const rowsHtml = rows
    .map(
      (row, idx) => `
      <div class="flex flex-col sm:flex-row border-t border-slate-200 dark:border-slate-800 ${idx % 2 === 1 ? 'bg-slate-50/70 dark:bg-slate-800/30' : 'bg-white dark:bg-slate-900'}">
        ${
          row.group
            ? `<div class="sm:w-36 md:w-44 flex-shrink-0 px-3 py-1.5 sm:py-2 bg-slate-100/90 dark:bg-slate-800/80 font-semibold text-[11px] text-slate-800 dark:text-slate-200 sm:text-right border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-slate-700">${formatInline(row.group, inlineMap)}</div>`
            : ''
        }
        <div class="flex-1 px-3 py-1.5 sm:py-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed break-words">
          ${formatInline(row.list, inlineMap)}
        </div>
      </div>
    `
    )
    .join('');

  return `
    <details open class="wiki-navbox my-5 border border-slate-300 dark:border-slate-700 rounded-lg overflow-hidden not-prose bg-white dark:bg-slate-900 shadow-xs font-sans">
      <summary class="px-3.5 py-2 bg-blue-50 dark:bg-slate-800 hover:bg-blue-100/70 dark:hover:bg-slate-700/80 cursor-pointer flex items-center justify-between gap-2 select-none transition">
        <span class="text-[10px] font-mono uppercase tracking-wider text-blue-700 dark:text-blue-400">Navbox</span>
        <span class="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 text-center flex-1 truncate">${formatInline(title, inlineMap)}</span>
        <span class="text-[10px] text-slate-500 dark:text-slate-400 font-mono">[ocultar]</span>
      </summary>
      ${above ? `<div class="px-3 py-1.5 text-[11px] text-center bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">${formatInline(above, inlineMap)}</div>` : ''}
      <div>${rowsHtml || '<div class="px-3 py-2 text-xs text-slate-500 text-center">Nenhum grupo definido (use grupo1 e lista1).</div>'}</div>
      ${below ? `<div class="px-3 py-1.5 text-[11px] text-center bg-blue-50/50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">${formatInline(below, inlineMap)}</div>` : ''}
    </details>
  `;
}

function renderPortalBox(targets: string[]): string {
  const cleanTargets = targets.filter((t) => t && !t.includes('='));
  if (cleanTargets.length === 0) return '';

  const itemsHtml = cleanTargets
    .map(
      (portal) => `
      <a href="#wiki:${encodeURIComponent(`Portal:${portal}`)}" data-wiki-target="${escapeHtml(`Portal:${portal}`)}" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-700 transition">
        <span aria-hidden="true">🚪</span>
        <span>Portal de ${escapeHtml(portal)}</span>
      </a>
    `
    )
    .join('');

  return `
    <aside class="wiki-portal my-3.5 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 not-prose shadow-xs font-sans">
      <div class="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 font-bold">Portais Relacionados</div>
      <div class="flex flex-wrap gap-2">${itemsHtml}</div>
    </aside>
  `;
}

function renderHatnote(body: string, inlineMap?: Map<string, string>): string {
  const clean = body.trim();
  if (!clean) return '';
  return `
    <div role="note" class="wiki-hatnote my-2 pl-4 pr-2 py-1 text-xs italic text-slate-600 dark:text-slate-400 border-l-2 border-slate-300 dark:border-slate-700 not-prose font-sans leading-relaxed">
      ${formatInline(clean, inlineMap)}
    </div>
  `;
}

function renderColumns(body: string, inlineMap?: Map<string, string>): string {
  const { named, positional } = splitTemplateParams(body);
  let colCount = 2;
  let content = named.conteudo || named.content || '';

  if (!content) {
    if (positional.length >= 2 && /^[23]$/.test(positional[0].trim())) {
      colCount = parseInt(positional[0].trim(), 10);
      content = positional.slice(1).join('\n');
    } else {
      content = positional.join('\n');
    }
  }
  if (named.colunas && /^[23]$/.test(named.colunas.trim())) {
    colCount = parseInt(named.colunas.trim(), 10);
  }

  const colClass = colCount === 3 ? 'columns-1 sm:columns-2 md:columns-3' : 'columns-1 sm:columns-2';
  const lines = content
    .split(/\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => `<div class="break-inside-avoid py-0.5">${formatInline(l, inlineMap)}</div>`)
    .join('');

  return `
    <div class="wiki-columns my-3.5 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 ${colClass} gap-5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed not-prose">
      ${lines}
    </div>
  `;
}

function renderCollapsibleTemplate(content: string, inlineMap?: Map<string, string>): string {
  const { named, positional } = splitTemplateParams(content);
  let title = named.titulo || named.title || 'Detalhes Adicionais';
  let innerContent = named.conteudo || named.content || named.texto || '';

  if (!innerContent) {
    if (positional.length >= 2) {
      title = positional[0];
      innerContent = positional.slice(1).join('\n');
    } else {
      innerContent = content.trim();
    }
  }

  return `
    <details class="wiki-collapsible my-3 border border-slate-300 dark:border-slate-800 rounded-lg overflow-hidden not-prose group bg-white dark:bg-slate-900 shadow-xs">
      <summary class="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700/80 cursor-pointer font-semibold text-xs text-slate-800 dark:text-slate-200 flex items-center justify-between transition select-none">
        <span>${formatInline(title, inlineMap)}</span>
        <span class="text-[10px] text-slate-400 font-mono group-open:rotate-180 transition-transform">▼</span>
      </summary>
      <div class="p-3.5 text-xs border-t border-slate-200 dark:border-slate-800 leading-relaxed text-slate-700 dark:text-slate-300 text-justify">
        ${formatInline(innerContent.trim(), inlineMap)}
      </div>
    </details>
  `;
}

function renderGenericBadge(name: string, params: string[]): string {
  const label = params.length > 0 ? `${name}: ${params.join(', ')}` : name;
  return `<span class="inline-block px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-mono border border-slate-200 dark:border-slate-700 uppercase">${escapeHtml(label)}</span>`;
}

function renderReferencesSection(refs: string[], inlineMap?: Map<string, string>): string {
  if (refs.length === 0) return '';

  const items = refs
    .map(
      (ref, idx) => `
      <li id="cite_note-${idx + 1}" class="text-xs text-slate-600 dark:text-slate-400 leading-normal flex items-start gap-2 py-0.5">
        <a href="#cite_ref-${idx + 1}" class="text-blue-600 dark:text-blue-400 font-mono hover:underline flex-shrink-0 font-bold" title="Voltar ao texto">^</a>
        <span class="font-mono text-slate-400 text-[10px]">[${idx + 1}]</span>
        <div class="flex-1 font-sans">${formatInline(ref, inlineMap)}</div>
      </li>
    `
    )
    .join('');

  return `
    <div class="references-section not-prose mt-8 pt-4 border-t border-slate-200 dark:border-slate-800">
      <h3 class="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono mb-2 flex items-center gap-1.5">
        <span>📚 Fontes e Referências</span>
        <span class="text-[10px] text-slate-400 font-normal">(${refs.length})</span>
      </h3>
      <ol class="space-y-1 list-none pl-0">
        ${items}
      </ol>
    </div>
  `;
}

export function escapeHtml(text: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export function getCleanExcerpt(wikitext: string, maxLength: number = 120): string {
  if (!wikitext) return '';
  let clean = wikitext
    .replace(/<ref[\s\S]*?<\/ref>/gi, '')
    .replace(/<ref[\s\S]*?\/>/gi, '')
    .replace(/\{\{[\s\S]*?\}\}/g, '')
    .replace(/\[\[(?:Ficheiro|Arquivo|Imagem|File|Image):[\s\S]*?\]\]/gi, '')
    .replace(/\[\[(.*?)(?:\|(.*?))?\]\]/g, (_m, p1, p2) => p2 || p1)
    .replace(/\[https?:\/\/[^\s\]]+\s*([^\]]*)\]/g, '$1')
    .replace(/^[=\#\*>\-\|\+\!\;:]+/gm, '')
    .replace(/['`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (clean.length <= maxLength) return clean;
  return clean.slice(0, maxLength).trim() + '...';
}

/**
 * Renders an inline MediaWiki-style Table of Contents box when __TOC__ is present
 */
export function renderInlineTableOfContents(toc: TocItem[]): string {
  if (!toc || toc.length === 0) return '';
  const items = toc
    .map((item) => {
      const indentClass =
        item.level === 1
          ? 'font-bold text-slate-800 dark:text-slate-100'
          : item.level === 2
          ? 'ml-3.5 text-slate-700 dark:text-slate-300'
          : 'ml-7 text-slate-500 dark:text-slate-400';
      return `
        <li class="${indentClass} leading-snug py-0.5">
          <a href="#${item.id}" class="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-baseline gap-1.5">
            <span class="font-mono text-[11px] text-slate-400 dark:text-slate-500 font-normal select-none">${item.number}</span>
            <span>${escapeHtml(item.text)}</span>
          </a>
        </li>
      `;
    })
    .join('');

  return `
    <nav class="wiki-toc-inline my-4 p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-lg max-w-md not-prose shadow-xs">
      <div class="flex items-center justify-between pb-1.5 mb-2 border-b border-slate-200 dark:border-slate-800">
        <h4 class="font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200 font-serif-heading flex items-center gap-1.5">
          <span>📋</span>
          <span>Índice / Conteúdo</span>
        </h4>
        <span class="text-[10px] text-slate-400 font-mono select-none">(${toc.length} tópicos)</span>
      </div>
      <ol class="space-y-0.5 text-xs list-none pl-0 max-h-96 overflow-y-auto">
        ${items}
      </ol>
    </nav>
  `;
}

function compactMultilineHtmlBlocks(text: string): string {
  if (!text || !text.includes('\n')) return text;
  const blockTagStartRegex = /^<(div|aside|table|blockquote|details|section|ul|ol|dl|nav|figure|footer|header)\b/i;
  const lines = text.split('\n');
  const out: string[] = [];

  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();
    const startMatch = trimmed.match(blockTagStartRegex);
    if (!startMatch) {
      out.push(lines[i]);
      i++;
      continue;
    }

    const tagName = startMatch[1].toLowerCase();
    const openRegex = new RegExp(`<${tagName}\\b(?![^>]*\\/>)`, 'gi');
    const closeRegex = new RegExp(`</${tagName}>`, 'gi');

    const countDelta = (s: string) => {
      const opens = (s.match(openRegex) || []).length;
      const closes = (s.match(closeRegex) || []).length;
      return opens - closes;
    };

    let depth = countDelta(trimmed);
    if (depth <= 0) {
      out.push(lines[i]);
      i++;
      continue;
    }

    const buf: string[] = [trimmed];
    let j = i + 1;
    while (j < lines.length && depth > 0) {
      const nextTrimmed = lines[j].trim();
      buf.push(nextTrimmed);
      depth += countDelta(nextTrimmed);
      j++;
    }

    out.push(buf.filter(Boolean).join(' '));
    i = j;
  }

  return out.join('\n');
}

