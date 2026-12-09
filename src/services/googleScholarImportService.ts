import type { AcademicPublication, AcademicPublicationType } from '../types/academic';
import { stripHtmlTags } from '../utils/scholarQuery';
import {
  deduplicatePublicationBatch,
  normalizeTitleForDedupe,
  searchCrossrefWorks,
  searchDoajArticles,
  searchEuropePmc,
  searchOpenAlexWorks,
} from './academicRepoService';

export type DetectedInputKind =
  | 'scholar-url'
  | 'article-url'
  | 'bibtex'
  | 'ris'
  | 'csv'
  | 'doi'
  | 'arxiv'
  | 'citation-text';

export interface ScholarDetectionResult {
  kind: DetectedInputKind;
  summary: string;
  items: AcademicPublication[];
}

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  reason?: string;
}

export interface DuplicatePublicationIndex {
  dois: Set<string>;
  titles: Set<string>;
}

const DOI_REGEX = /\b(10\.\d{4,9}\/[-._;()/:A-Z0-9]+)\b/i;
const ARXIV_REGEX = /\b(?:arxiv:|arxiv\.org\/(?:abs|pdf)\/)(\d{4}\.\d{4,5}(?:v\d+)?)/i;

function normalizeDetectedLang(raw?: string): 'pt-BR' | 'en-US' | 'es-ES' {
  const lower = (raw || '').trim().toLowerCase();
  if (lower.startsWith('pt') || lower.includes('portug')) return 'pt-BR';
  if (lower.startsWith('es') || lower.includes('span')) return 'es-ES';
  return 'en-US';
}

function parseYear(raw?: string): number {
  const m = /\b(18\d{2}|19\d{2}|20\d{2})\b/.exec(raw || '');
  return m ? Number(m[1]) : new Date().getFullYear();
}

function makeImportId(prefix: string, seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const slug = normalizeTitleForDedupe(seed).slice(0, 32) || 'work';
  return `${prefix}-${slug}-${h.toString(36)}`;
}

export function buildDuplicatePublicationIndex(
  existing: AcademicPublication[]
): DuplicatePublicationIndex {
  const dois = new Set<string>();
  const titles = new Set<string>();
  for (const pub of existing) {
    if (pub.doi) dois.add(pub.doi.toLowerCase().trim());
    if (pub.titulo) titles.add(normalizeTitleForDedupe(pub.titulo));
  }
  return { dois, titles };
}

export function findDuplicatePublication(
  candidate: AcademicPublication,
  index: DuplicatePublicationIndex
): DuplicateCheckResult {
  if (candidate.doi && index.dois.has(candidate.doi.toLowerCase().trim())) {
    return { isDuplicate: true, reason: 'Mesmo DOI' };
  }
  const norm = normalizeTitleForDedupe(candidate.titulo);
  if (norm && index.titles.has(norm)) {
    return { isDuplicate: true, reason: 'Título idêntico' };
  }
  return { isDuplicate: false };
}

export function classifyScholarInput(rawInput: string): DetectedInputKind {
  const trimmed = rawInput.trim();
  if (!trimmed) return 'citation-text';

  if (/^@\w+\s*[{(]/m.test(trimmed)) return 'bibtex';
  if (/^TY\s{1,3}-\s/m.test(trimmed) && /^(?:TI|T1|AU|ER)\s{1,3}-/m.test(trimmed)) return 'ris';
  if (/^"?Authors"?\s*,\s*"?Title"?/im.test(trimmed)) return 'csv';
  if (/^https?:\/\/[^\s]*scholar\.google\.[^/\s]+/i.test(trimmed)) return 'scholar-url';
  if (/^https?:\/\//i.test(trimmed)) return 'article-url';
  if (/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)?10\.\d{4,9}\//i.test(trimmed)) return 'doi';
  if (ARXIV_REGEX.test(trimmed)) return 'arxiv';
  return 'citation-text';
}

function stripOuterBracesAndQuotes(val: string): string {
  let out = val.trim();
  if ((out.startsWith('{') && out.endsWith('}')) || (out.startsWith('"') && out.endsWith('"'))) {
    out = out.slice(1, -1).trim();
  }
  return out
    .replace(/\\&/g, '&')
    .replace(/\\_/g, '_')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseBibtexEntries(raw: string): AcademicPublication[] {
  const entries: AcademicPublication[] = [];
  const parts = raw.split(/(?=@[a-zA-Z]+\s*[{(])/g);

  for (const part of parts) {
    const headerMatch = /^@([a-zA-Z]+)\s*[{(]\s*([^,]*),([\s\S]*)[})]\s*$/.exec(part.trim());
    if (!headerMatch) continue;

    const entryType = headerMatch[1].toLowerCase();
    const body = headerMatch[3];
    const fields: Record<string, string> = {};
    const fieldRegex = /([a-zA-Z0-9_-]+)\s*=\s*/g;
    let match: RegExpExecArray | null;

    while ((match = fieldRegex.exec(body)) !== null) {
      const key = match[1].toLowerCase();
      let idx = fieldRegex.lastIndex;
      while (idx < body.length && /\s/.test(body[idx])) idx += 1;
      if (idx >= body.length) break;

      let value = '';
      if (body[idx] === '{') {
        let depth = 0;
        const start = idx;
        while (idx < body.length) {
          if (body[idx] === '{') depth += 1;
          else if (body[idx] === '}') {
            depth -= 1;
            if (depth === 0) {
              idx += 1;
              break;
            }
          }
          idx += 1;
        }
        value = body.slice(start, idx);
      } else if (body[idx] === '"') {
        const start = idx;
        idx += 1;
        while (idx < body.length) {
          if (body[idx] === '"' && body[idx - 1] !== '\\') {
            idx += 1;
            break;
          }
          idx += 1;
        }
        value = body.slice(start, idx);
      } else {
        const start = idx;
        while (idx < body.length && body[idx] !== ',' && body[idx] !== '\n') idx += 1;
        value = body.slice(start, idx);
      }

      fields[key] = stripOuterBracesAndQuotes(value);
      fieldRegex.lastIndex = idx;
    }

    const title = fields.title;
    if (!title) continue;

    const autores = fields.author
      ? fields.author
          .split(/\s+and\s+/i)
          .map((a) => {
            const clean = a.trim();
            if (clean.includes(',')) {
              const [last, first] = clean.split(',').map((p) => p.trim());
              return { nome: first ? `${first} ${last}` : last };
            }
            return { nome: clean };
          })
          .filter((a) => Boolean(a.nome))
      : [{ nome: 'Autor não informado' }];

    const year = parseYear(fields.year);
    const cleanDoi = fields.doi?.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').trim() || undefined;
    const url = fields.url || (cleanDoi ? `https://doi.org/${cleanDoi}` : undefined);
    const mappedType: AcademicPublicationType =
      entryType === 'phdthesis'
        ? 'tese_doutorado'
        : entryType === 'mastersthesis'
          ? 'dissertacao_mestrado'
          : entryType === 'book'
            ? 'livro_academico'
            : entryType === 'inproceedings' || entryType === 'conference'
              ? 'conferencia'
              : 'artigo_periodico';

    const abstractText = fields.abstract || `Referência importada via BibTeX (${fields.journal || year}).`;
    const journal = fields.journal || fields.booktitle || fields.publisher || 'Google Acadêmico';

    entries.push({
      id: makeImportId('gs-bib', cleanDoi || title),
      tipo: mappedType,
      titulo: title,
      autores,
      universidadeOuInstituicao: fields.school || fields.publisher || journal,
      periodicoOuEvento: journal,
      volume: fields.volume,
      fasciculo: fields.number,
      paginas: fields.pages?.replace(/--/g, '-'),
      anoPublicacao: year,
      dataPublicacao: `${year}-01-01`,
      doi: cleanDoi,
      resumo: abstractText,
      palavrasChave: fields.keywords
        ? fields.keywords
            .split(/[,;]/)
            .map((k) => k.trim())
            .filter(Boolean)
            .slice(0, 8)
        : [],
      areaConhecimentoCnpq: 'Multidisciplinar',
      statusAcesso: url?.toLowerCase().includes('.pdf') ? 'open_access' : 'restricted',
      pdfUrl: url?.toLowerCase().includes('.pdf') ? url : undefined,
      repositorioUrl: url,
      totalCitacoes: 0,
      statusRevisao: 'peer_reviewed',
      fonteRepositorio: 'Google Acadêmico (BibTeX)',
      idioma: normalizeDetectedLang(fields.language),
      conteudoCompletoHtml: `<p>${abstractText}</p>`,
      dataCriacao: new Date().toISOString(),
    });
  }

  return entries;
}

export function parseRisEntries(raw: string): AcademicPublication[] {
  const blocks = raw.split(/^ER\s{1,3}-.*$/m);
  const items: AcademicPublication[] = [];

  for (const block of blocks) {
    if (!block.trim()) continue;
    const lines = block.split(/\r?\n/);
    let title = '';
    const autores: Array<{ nome: string }> = [];
    let journal = '';
    let yearStr = '';
    let volume = '';
    let issue = '';
    let startPage = '';
    let endPage = '';
    let doi = '';
    let url = '';
    let abstractText = '';
    const keywords: string[] = [];
    let risType = 'JOUR';

    for (const line of lines) {
      const m = /^([A-Z0-9]{2})\s{1,3}-\s*(.*)$/.exec(line.trim());
      if (!m) continue;
      const tag = m[1];
      const val = m[2].trim();
      if (!val) continue;

      if (tag === 'TY') risType = val.toUpperCase();
      else if ((tag === 'TI' || tag === 'T1') && !title) title = val;
      else if (tag === 'AU' || tag === 'A1') autores.push({ nome: val });
      else if ((tag === 'JO' || tag === 'JF' || tag === 'T2') && !journal) journal = val;
      else if ((tag === 'PY' || tag === 'Y1') && !yearStr) yearStr = val;
      else if (tag === 'VL') volume = val;
      else if (tag === 'IS') issue = val;
      else if (tag === 'SP') startPage = val;
      else if (tag === 'EP') endPage = val;
      else if (tag === 'DO') doi = val.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
      else if (tag === 'UR' && !url) url = val;
      else if ((tag === 'AB' || tag === 'N2') && !abstractText) abstractText = val;
      else if (tag === 'KW') keywords.push(val);
    }

    if (!title) continue;
    const year = parseYear(yearStr);
    const pages = startPage && endPage ? `${startPage}-${endPage}` : startPage || undefined;
    const resumo = abstractText || `Registro importado via RIS (${journal || year}).`;

    items.push({
      id: makeImportId('gs-ris', doi || title),
      tipo: risType === 'THES' ? 'tese_doutorado' : risType === 'BOOK' ? 'livro_academico' : 'artigo_periodico',
      titulo: title,
      autores: autores.length > 0 ? autores : [{ nome: 'Autor não informado' }],
      universidadeOuInstituicao: journal || 'Google Acadêmico (RIS)',
      periodicoOuEvento: journal || 'Google Acadêmico (RIS)',
      volume: volume || undefined,
      fasciculo: issue || undefined,
      paginas: pages,
      anoPublicacao: year,
      doi: doi || undefined,
      resumo,
      palavrasChave: keywords.slice(0, 8),
      areaConhecimentoCnpq: 'Multidisciplinar',
      statusAcesso: url.toLowerCase().includes('.pdf') ? 'open_access' : 'restricted',
      pdfUrl: url.toLowerCase().includes('.pdf') ? url : undefined,
      repositorioUrl: url || (doi ? `https://doi.org/${doi}` : undefined),
      totalCitacoes: 0,
      statusRevisao: 'peer_reviewed',
      fonteRepositorio: 'Google Acadêmico (RIS)',
      idioma: 'pt-BR',
      conteudoCompletoHtml: `<p>${resumo}</p>`,
      dataCriacao: new Date().toISOString(),
    });
  }

  return items;
}

function splitCsvLine(line: string): string[] {
  const cols: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cols.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cols.push(cur.trim());
  return cols;
}

export function parseScholarCsvEntries(raw: string): AcademicPublication[] {
  const lines = raw.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return [];

  const header = splitCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const idxTitle = header.indexOf('title');
  const idxAuthors = header.indexOf('authors');
  const idxPub = header.indexOf('publication');
  const idxVol = header.indexOf('volume');
  const idxNum = header.indexOf('number');
  const idxPages = header.indexOf('pages');
  const idxYear = header.indexOf('year');
  const idxPublisher = header.indexOf('publisher');

  if (idxTitle === -1) return [];
  const items: AcademicPublication[] = [];

  for (let r = 1; r < lines.length; r += 1) {
    const cols = splitCsvLine(lines[r]);
    const title = cols[idxTitle];
    if (!title) continue;
    const autores =
      idxAuthors >= 0 && cols[idxAuthors]
        ? cols[idxAuthors].split(/;\s*|,\s*(?=[A-ZÁÉÍÓÚ])/).map((s) => ({ nome: s.trim() })).filter((a) => Boolean(a.nome))
        : [{ nome: 'Autor Google Acadêmico' }];
    const year = parseYear(idxYear >= 0 ? cols[idxYear] : '');
    const journal =
      (idxPub >= 0 ? cols[idxPub] : '') || (idxPublisher >= 0 ? cols[idxPublisher] : '') || 'Google Acadêmico';

    items.push({
      id: makeImportId('gs-csv', title),
      tipo: 'artigo_periodico',
      titulo: title,
      autores,
      universidadeOuInstituicao: journal,
      periodicoOuEvento: journal,
      volume: idxVol >= 0 ? cols[idxVol] || undefined : undefined,
      fasciculo: idxNum >= 0 ? cols[idxNum] || undefined : undefined,
      paginas: idxPages >= 0 ? cols[idxPages] || undefined : undefined,
      anoPublicacao: year,
      resumo: `Publicação importada da planilha CSV do Google Acadêmico (${journal}, ${year}).`,
      palavrasChave: [],
      areaConhecimentoCnpq: 'Multidisciplinar',
      statusAcesso: 'restricted',
      totalCitacoes: 0,
      statusRevisao: 'peer_reviewed',
      fonteRepositorio: 'Google Acadêmico (CSV)',
      idioma: 'pt-BR',
      dataCriacao: new Date().toISOString(),
    });
  }

  return items;
}

export async function resolvePublicationByDoi(rawDoi: string): Promise<AcademicPublication | null> {
  const cleanDoi = rawDoi
    .replace(/^https?:\/\/(dx\.)?doi\.org\//i, '')
    .replace(/^doi:\s*/i, '')
    .trim();
  if (!cleanDoi) return null;

  const [crossrefRes, openAlexRes] = await Promise.allSettled([
    fetch(`https://api.crossref.org/works/${encodeURIComponent(cleanDoi)}?mailto=academico@wikiworldweb.org`).then((r) =>
      r.ok ? r.json() : null
    ),
    fetch(
      `https://api.openalex.org/works/https://doi.org/${encodeURIComponent(cleanDoi)}?mailto=academico@wikiworldweb.org`
    ).then((r) => (r.ok ? r.json() : null)),
  ]);

  const oaData = openAlexRes.status === 'fulfilled' ? (openAlexRes.value as Record<string, any> | null) : null;
  const crMsg =
    crossrefRes.status === 'fulfilled'
      ? ((crossrefRes.value as { message?: Record<string, any> } | null)?.message ?? null)
      : null;

  const title = stripHtmlTags(
    String(oaData?.display_name || (Array.isArray(crMsg?.title) ? crMsg.title[0] : '') || '')
  );
  if (!title) return null;

  let abstractText = '';
  const invIndex = oaData?.abstract_inverted_index as Record<string, number[]> | undefined;
  if (invIndex && typeof invIndex === 'object') {
    const words: string[] = [];
    for (const [w, positions] of Object.entries(invIndex)) {
      if (Array.isArray(positions)) {
        for (const pos of positions) words[pos] = w;
      }
    }
    abstractText = words.filter(Boolean).join(' ');
  } else if (typeof crMsg?.abstract === 'string') {
    abstractText = stripHtmlTags(crMsg.abstract);
  }

  const oaAuthors: Array<{ nome: string; filiacao?: string }> = Array.isArray(oaData?.authorships)
    ? oaData.authorships
        .map((a: any) => ({
          nome: a.author?.display_name?.trim() || '',
          filiacao: a.institutions?.[0]?.display_name || undefined,
        }))
        .filter((a: any) => Boolean(a.nome))
    : [];

  const crAuthors: Array<{ nome: string }> = Array.isArray(crMsg?.author)
    ? crMsg.author
        .map((a: any) => ({ nome: [a.given, a.family].filter(Boolean).join(' ').trim() }))
        .filter((a: any) => Boolean(a.nome))
    : [];

  const autores = oaAuthors.length > 0 ? oaAuthors : crAuthors.length > 0 ? crAuthors : [{ nome: 'Autor(a) DOI' }];
  const pubYear = Number(oaData?.publication_year) || crMsg?.published?.['date-parts']?.[0]?.[0] || new Date().getFullYear();
  const oaPdfUrl = oaData?.open_access?.oa_url || oaData?.best_oa_location?.pdf_url || undefined;
  const crVenue = Array.isArray(crMsg?.['container-title']) ? crMsg['container-title'][0] : undefined;
  const oaVenue = oaData?.primary_location?.source?.display_name;
  const resumo = abstractText || `Obra científica verificada pelo DOI ${cleanDoi}.`;

  return {
    id: makeImportId('gs-doi', cleanDoi),
    tipo: 'artigo_periodico',
    titulo: title,
    autores,
    universidadeOuInstituicao: oaVenue || crVenue || 'Crossref / Google Acadêmico',
    periodicoOuEvento: oaVenue || crVenue || 'Crossref / Google Acadêmico',
    volume: typeof crMsg?.volume === 'string' ? crMsg.volume : undefined,
    fasciculo: typeof crMsg?.issue === 'string' ? crMsg.issue : undefined,
    paginas: typeof crMsg?.page === 'string' ? crMsg.page : undefined,
    anoPublicacao: pubYear,
    dataPublicacao: `${pubYear}-01-01`,
    doi: cleanDoi,
    resumo,
    palavrasChave: Array.isArray(crMsg?.subject) ? crMsg.subject.slice(0, 6) : [],
    areaConhecimentoCnpq: 'Multidisciplinar',
    statusAcesso: oaPdfUrl ? 'open_access' : 'restricted',
    pdfUrl: typeof oaPdfUrl === 'string' ? oaPdfUrl : undefined,
    repositorioUrl: `https://doi.org/${cleanDoi}`,
    totalCitacoes:
      typeof oaData?.cited_by_count === 'number'
        ? oaData.cited_by_count
        : typeof crMsg?.['is-referenced-by-count'] === 'number'
          ? crMsg['is-referenced-by-count']
          : 0,
    statusRevisao: 'peer_reviewed',
    fonteRepositorio: 'Google Acadêmico (DOI Verificado)',
    openAlexId: typeof oaData?.id === 'string' ? oaData.id.replace(/^https?:\/\/openalex\.org\//i, '') : undefined,
    idioma: normalizeDetectedLang(typeof oaData?.language === 'string' ? oaData.language : undefined),
    conteudoCompletoHtml: `<p>${resumo}</p>`,
    dataCriacao: new Date().toISOString(),
  };
}

export async function enrichDetectedPublication(
  pub: AcademicPublication
): Promise<AcademicPublication> {
  if (pub.doi) {
    const resolved = await resolvePublicationByDoi(pub.doi).catch(() => null);
    if (resolved) {
      return {
        ...pub,
        resumo: pub.resumo.length > 80 ? pub.resumo : resolved.resumo,
        pdfUrl: pub.pdfUrl || resolved.pdfUrl,
        totalCitacoes: Math.max(pub.totalCitacoes || 0, resolved.totalCitacoes || 0),
        openAlexId: pub.openAlexId || resolved.openAlexId,
        periodicoOuEvento: pub.periodicoOuEvento || resolved.periodicoOuEvento,
        volume: pub.volume || resolved.volume,
        fasciculo: pub.fasciculo || resolved.fasciculo,
        paginas: pub.paginas || resolved.paginas,
        conteudoCompletoHtml: pub.conteudoCompletoHtml || resolved.conteudoCompletoHtml,
      };
    }
  }

  const res = await searchOpenAlexWorks({
    queryText: pub.titulo,
    scope: 'title',
    page: 1,
    perPage: 1,
  }).catch(() => null);

  const match = res?.items?.[0];
  if (!match) return pub;

  return {
    ...pub,
    resumo: pub.resumo.length > 80 ? pub.resumo : match.resumo,
    doi: pub.doi || match.doi,
    pdfUrl: pub.pdfUrl || match.pdfUrl,
    repositorioUrl: pub.repositorioUrl || match.repositorioUrl,
    totalCitacoes: Math.max(pub.totalCitacoes || 0, match.totalCitacoes || 0),
    openAlexId: pub.openAlexId || match.openAlexId,
    periodicoOuEvento: pub.periodicoOuEvento || match.periodicoOuEvento,
    palavrasChave: pub.palavrasChave.length ? pub.palavrasChave : match.palavrasChave,
    conteudoCompletoHtml: pub.conteudoCompletoHtml || match.conteudoCompletoHtml,
  };
}

export async function detectGoogleScholarInput(
  rawInput: string
): Promise<ScholarDetectionResult> {
  const trimmed = rawInput.trim();
  const kind = classifyScholarInput(trimmed);

  if (kind === 'bibtex') {
    const rawItems = parseBibtexEntries(trimmed);
    const { uniqueItems, removedCount } = deduplicatePublicationBatch(rawItems);
    return {
      kind,
      summary:
        removedCount > 0
          ? `${uniqueItems.length} artigo(s) único(s) via BibTeX (${removedCount} duplicata interna filtrada).`
          : `${uniqueItems.length} artigo(s) detectado(s) via BibTeX do Google Acadêmico.`,
      items: uniqueItems,
    };
  }

  if (kind === 'ris') {
    const rawItems = parseRisEntries(trimmed);
    const { uniqueItems, removedCount } = deduplicatePublicationBatch(rawItems);
    return {
      kind,
      summary:
        removedCount > 0
          ? `${uniqueItems.length} artigo(s) via RIS (${removedCount} duplicata interna filtrada).`
          : `${uniqueItems.length} artigo(s) detectado(s) via arquivo RIS / EndNote.`,
      items: uniqueItems,
    };
  }

  if (kind === 'csv') {
    const rawItems = parseScholarCsvEntries(trimmed);
    const { uniqueItems } = deduplicatePublicationBatch(rawItems);
    return {
      kind,
      summary: `${uniqueItems.length} artigo(s) detectado(s) via CSV do Google Acadêmico.`,
      items: uniqueItems,
    };
  }

  if (kind === 'doi') {
    const resolved = await resolvePublicationByDoi(trimmed);
    return {
      kind,
      summary: resolved
        ? `Artigo detectado e enriquecido pelo DOI "${resolved.doi}".`
        : 'Não foi possível localizar metadados abertos para este DOI.',
      items: resolved ? [resolved] : [],
    };
  }

  if (kind === 'arxiv') {
    const m = ARXIV_REGEX.exec(trimmed);
    const arxivId = m?.[1] || trimmed;
    const res = await searchOpenAlexWorks({ queryText: arxivId, scope: 'all', page: 1, perPage: 5 });
    return {
      kind,
      summary: `${res.items.length} pre-print(s) arXiv detectado(s).`,
      items: res.items.map((it) => ({ ...it, tipo: 'preprint', fonteRepositorio: 'Google Acadêmico / arXiv' })),
    };
  }

  if (kind === 'scholar-url' || kind === 'article-url') {
    const embeddedDoi = DOI_REGEX.exec(decodeURIComponent(trimmed));
    if (embeddedDoi && kind === 'article-url') {
      const resolvedDoi = await resolvePublicationByDoi(embeddedDoi[1]).catch(() => null);
      if (resolvedDoi) {
        return {
          kind,
          summary: `Artigo detectado via DOI extraído da URL (${resolvedDoi.doi}).`,
          items: [resolvedDoi],
        };
      }
    }

    let serverRes: {
      extractedParams?: { query?: string; author?: string; yearStart?: string; yearEnd?: string };
      items?: Array<{
        title: string;
        description: string;
        authors: string[];
        journal?: string;
        doi?: string;
        pdfUrl?: string;
        originalUrl: string;
        year?: string;
        volume?: string;
        issue?: string;
        pages?: string;
        language?: string;
        keywords?: string[];
        citedByCount?: number;
        sourceKind: string;
      }>;
    } | null = null;

    try {
      const resp = await fetch('/api/academic/scholar/detect-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      });
      if (resp.ok) serverRes = await resp.json();
    } catch {
      serverRes = null;
    }

    if (serverRes?.items && serverRes.items.length > 0) {
      const converted: AcademicPublication[] = serverRes.items.map((item) => {
        const year = parseYear(item.year);
        const resumo = item.description || `Publicação extraída de ${item.journal || item.originalUrl}.`;
        return {
          id: makeImportId('gs-url', item.doi || item.title),
          tipo: 'artigo_periodico',
          titulo: item.title,
          autores: item.authors.length > 0 ? item.authors.map((nome) => ({ nome })) : [{ nome: 'Autor(a) Detectado(a)' }],
          universidadeOuInstituicao: item.journal || item.sourceKind,
          periodicoOuEvento: item.journal || item.sourceKind,
          volume: item.volume,
          fasciculo: item.issue,
          paginas: item.pages,
          anoPublicacao: year,
          doi: item.doi,
          resumo,
          palavrasChave: item.keywords || [],
          areaConhecimentoCnpq: 'Multidisciplinar',
          statusAcesso: item.pdfUrl ? 'open_access' : 'restricted',
          pdfUrl: item.pdfUrl,
          repositorioUrl: item.originalUrl,
          totalCitacoes: item.citedByCount || 0,
          statusRevisao: 'peer_reviewed',
          fonteRepositorio: item.sourceKind,
          idioma: normalizeDetectedLang(item.language),
          conteudoCompletoHtml: `<p>${resumo}</p>`,
          dataCriacao: new Date().toISOString(),
        };
      });

      return {
        kind,
        summary: `${converted.length} artigo(s) detectado(s) diretamente pela URL.`,
        items: converted,
      };
    }

    const fallbackQ =
      [serverRes?.extractedParams?.query, serverRes?.extractedParams?.author]
        .filter(Boolean)
        .join(' ')
        .trim() || trimmed;

    const oa = await searchOpenAlexWorks({
      queryText: fallbackQ,
      scope: 'all',
      yearStart: serverRes?.extractedParams?.yearStart || '',
      yearEnd: serverRes?.extractedParams?.yearEnd || '',
      page: 1,
      perPage: 10,
    });

    return {
      kind,
      summary: `${oa.items.length} artigo(s) localizados a partir dos parâmetros da URL.`,
      items: oa.items.map((it) => ({ ...it, fonteRepositorio: 'Google Acadêmico · OpenAlex' })),
    };
  }

  const inlineDoi = DOI_REGEX.exec(trimmed);
  if (inlineDoi) {
    const resolved = await resolvePublicationByDoi(inlineDoi[1]).catch(() => null);
    if (resolved) {
      return {
        kind: 'doi',
        summary: `DOI ${resolved.doi} identificado dentro da citação.`,
        items: [resolved],
      };
    }
  }

  const cleanSearch = trimmed
    .replace(/\[[^\]]+\]/g, ' ')
    .replace(/\bDisponível em:.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 180);

  const [oaRes, crRes, epRes, doajRes] = await Promise.allSettled([
    searchOpenAlexWorks({ queryText: cleanSearch, scope: 'all', page: 1, perPage: 6 }),
    searchCrossrefWorks({ queryText: cleanSearch, scope: 'all', page: 1, perPage: 5 }),
    searchEuropePmc({ queryText: cleanSearch, scope: 'all', page: 1, perPage: 4 }),
    searchDoajArticles({ queryText: cleanSearch, scope: 'all', page: 1, perPage: 4 }),
  ]);

  const rawMerged: AcademicPublication[] = [];
  for (const outcome of [oaRes, crRes, epRes, doajRes]) {
    if (outcome.status === 'fulfilled') {
      for (const it of outcome.value.items) {
        rawMerged.push({
          ...it,
          fonteRepositorio: `Google Acadêmico · ${it.fonteRepositorio || 'Indexado'}`,
        });
      }
    }
  }

  const { uniqueItems } = deduplicatePublicationBatch(rawMerged);
  return {
    kind,
    summary:
      uniqueItems.length > 0
        ? `${uniqueItems.length} artigo(s) correspondente(s) detectado(s) para "${cleanSearch}".`
        : `Nenhum artigo localizado para "${cleanSearch}". Tente informar o DOI ou importar em BibTeX.`,
    items: uniqueItems,
  };
}
