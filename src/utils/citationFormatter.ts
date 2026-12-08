import { AcademicPublication } from '../types/academic';

/**
 * Formatador oficial de referências acadêmicas e wiki (WZ5.07.MH.00):
 * ABNT NBR 6023, APA 7ª ed., BibTeX, Vancouver, IEEE, MLA 9ª ed., Chicago, Harvard, RIS e Wiki Markup.
 */

export interface ReferenceSourceInput {
  title: string;
  subtitle?: string;
  authors?: string[];
  venue?: string;
  journal?: string;
  publisher?: string;
  repository?: string;
  institution?: string;
  year?: number | string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  arxivId?: string;
  url?: string;
  abstract?: string;
  language?: string;
  type?:
    | 'article'
    | 'wiki'
    | 'book'
    | 'thesis'
    | 'conference'
    | 'preprint'
    | 'web'
    | AcademicPublication['tipo'];
  accessDateIso?: string;
  accessDate?: string;
}

export interface AllReferenceFormats {
  abnt: string;
  apa: string;
  vancouver: string;
  ieee: string;
  mla: string;
  chicago: string;
  harvard: string;
  bibtex: string;
  ris: string;
  wikiMarkup: string;
}

export type ReferenceFormatKey = keyof AllReferenceFormats;

export const REFERENCE_FORMAT_LABELS: Record<ReferenceFormatKey, { label: string; hint: string }> = {
  abnt: { label: 'ABNT NBR 6023', hint: 'Padrão brasileiro' },
  apa: { label: 'APA 7ª Ed.', hint: 'Psicologia & Sociais' },
  vancouver: { label: 'Vancouver', hint: 'Biomédica / SciELO Saúde' },
  ieee: { label: 'IEEE', hint: 'Engenharias & Computação' },
  mla: { label: 'MLA 9ª Ed.', hint: 'Humanidades & Letras' },
  chicago: { label: 'Chicago', hint: 'História & Editoração' },
  harvard: { label: 'Harvard', hint: 'Autor-data internacional' },
  bibtex: { label: 'BibTeX', hint: 'LaTeX / Overleaf' },
  ris: { label: 'RIS', hint: 'Zotero / Mendeley / EndNote' },
  wikiMarkup: { label: 'Wiki Markup', hint: 'Predefinição WikiWorldWeb' },
};

const PT_MONTHS_SHORT = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function isAcademicPublication(input: ReferenceSourceInput | AcademicPublication): input is AcademicPublication {
  return 'titulo' in input && 'autores' in input;
}

function normalizeToSource(input: ReferenceSourceInput | AcademicPublication): Required<Pick<ReferenceSourceInput, 'title' | 'authors'>> & ReferenceSourceInput {
  if (isAcademicPublication(input)) {
    const authors = (input.autores || []).map((a) => a.nome).filter(Boolean);
    return {
      title: input.titulo,
      subtitle: input.subtitulo,
      authors: authors.length > 0 ? authors : ['WikiWorldWeb'],
      venue: input.periodicoOuEvento || input.universidadeOuInstituicao || 'WikiWorldWeb Acadêmico',
      institution: input.universidadeOuInstituicao,
      year: input.anoPublicacao,
      volume: input.volume,
      issue: input.fasciculo,
      pages: input.paginas,
      doi: input.doi,
      arxivId: input.arxivId,
      url: input.pdfUrl || input.repositorioUrl || (input.doi ? `https://doi.org/${input.doi}` : undefined),
      abstract: input.resumo,
      type: input.tipo,
    };
  }
  return {
    ...input,
    title: (input.title || 'Artigo sem título').trim(),
    authors: Array.isArray(input.authors) && input.authors.filter(Boolean).length > 0
      ? input.authors.filter(Boolean)
      : [input.venue || input.journal || input.repository || input.publisher || 'WikiWorldWeb'],
    venue: input.venue || input.journal || input.repository || input.publisher || input.institution || 'WikiWorldWeb',
    year: input.year || new Date().getFullYear(),
    accessDateIso: input.accessDateIso || input.accessDate,
  };
}

function splitNameParts(raw: string): { firstNames: string[]; lastName: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { firstNames: [], lastName: 'AUTOR' };
  if (trimmed.includes(',')) {
    const [last, rest] = trimmed.split(',').map((s) => s.trim());
    return {
      lastName: last || 'AUTOR',
      firstNames: rest ? rest.split(/\s+/).filter(Boolean) : [],
    };
  }
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return { firstNames: [], lastName: parts[0] };
  return {
    lastName: parts[parts.length - 1],
    firstNames: parts.slice(0, -1),
  };
}

function formatAuthorAbnt(authorName: string): string {
  const { firstNames, lastName } = splitNameParts(authorName);
  if (firstNames.length === 0) return lastName.toUpperCase();
  const initials = firstNames.map((p) => `${p.charAt(0).toUpperCase()}.`).join(' ');
  return `${lastName.toUpperCase()}, ${initials}`;
}

function formatAuthorApa(authorName: string): string {
  const { firstNames, lastName } = splitNameParts(authorName);
  if (firstNames.length === 0) return lastName;
  const initials = firstNames.map((p) => `${p.charAt(0).toUpperCase()}.`).join(' ');
  return `${lastName}, ${initials}`;
}

function formatAuthorVancouver(authorName: string): string {
  const { firstNames, lastName } = splitNameParts(authorName);
  if (firstNames.length === 0) return lastName;
  const initials = firstNames.map((p) => p.charAt(0).toUpperCase()).join('');
  return `${lastName} ${initials}`;
}

function formatAuthorInvertedFull(authorName: string): string {
  const { firstNames, lastName } = splitNameParts(authorName);
  if (firstNames.length === 0) return lastName;
  return `${lastName}, ${firstNames.join(' ')}`;
}

function formatAuthorIeee(authorName: string): string {
  const { firstNames, lastName } = splitNameParts(authorName);
  if (firstNames.length === 0) return lastName;
  const initials = firstNames.map((p) => `${p.charAt(0).toUpperCase()}.`).join(' ');
  return `${initials} ${lastName}`;
}

function getAccessDates(accessDateIso?: string) {
  const d = accessDateIso ? new Date(accessDateIso) : new Date();
  const safeDate = Number.isNaN(d.getTime()) ? new Date() : d;
  const ptDate = `${safeDate.getDate()} ${PT_MONTHS_SHORT[safeDate.getMonth()]} ${safeDate.getFullYear()}`;
  const enDate = `${EN_MONTHS[safeDate.getMonth()]} ${safeDate.getDate()}, ${safeDate.getFullYear()}`;
  const isoDate = safeDate.toISOString().slice(0, 10);
  return { ptDate, enDate, isoDate };
}

function formatAbntFromSource(src: ReferenceSourceInput): string {
  const norm = normalizeToSource(src);
  const authorList =
    norm.authors.length > 3
      ? `${formatAuthorAbnt(norm.authors[0])} et al.`
      : norm.authors.map(formatAuthorAbnt).join('; ');
  const fullTitle = `${norm.title}${norm.subtitle ? `: ${norm.subtitle}` : ''}`;
  const year = norm.year || new Date().getFullYear();
  const { ptDate } = getAccessDates(norm.accessDateIso);
  const cleanDoi = (norm.doi || '').replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').trim();
  const accessUrl = norm.url || (cleanDoi ? `https://doi.org/${cleanDoi}` : '');
  const doiPart = cleanDoi ? ` DOI: https://doi.org/${cleanDoi}.` : '';
  const urlPart = accessUrl ? ` Disponível em: ${accessUrl}. Acesso em: ${ptDate}.` : '';

  if (norm.type === 'tese_doutorado' || norm.type === 'dissertacao_mestrado' || norm.type === 'tcc_monografia' || norm.type === 'thesis') {
    const grau =
      norm.type === 'tese_doutorado'
        ? 'Tese (Doutorado)'
        : norm.type === 'dissertacao_mestrado'
        ? 'Dissertação (Mestrado)'
        : 'Trabalho Acadêmico';
    const inst = norm.institution || norm.venue || 'Instituição de Ensino Superior';
    return `${authorList}. ${fullTitle.toUpperCase()}. ${year}. ${grau} – ${inst}, ${year}.${doiPart}${urlPart}`;
  }

  if (norm.type === 'conferencia' || norm.type === 'conference') {
    const event = norm.venue || 'Anais do Congresso';
    const pages = norm.pages ? `, p. ${norm.pages}` : '';
    return `${authorList}. ${fullTitle}. In: ${event.toUpperCase()}, ${year}. Anais [...]. ${year}${pages}.${doiPart}${urlPart}`;
  }

  const venue = norm.venue || 'WikiWorldWeb / Repositório Científico';
  const vol = norm.volume ? `, v. ${norm.volume}` : '';
  const num = norm.issue ? `, n. ${norm.issue}` : '';
  const pag = norm.pages ? `, p. ${norm.pages}` : '';
  return `${authorList}. ${fullTitle}. **${venue}**${vol}${num}${pag}, ${year}.${doiPart}${urlPart}`;
}

export function formatToAbnt(pub: AcademicPublication | ReferenceSourceInput): string {
  if (isAcademicPublication(pub)) {
    const authorList = pub.autores.map((a) => formatAuthorAbnt(a.nome)).join('; ');
    const title = pub.titulo.toUpperCase();
    const subtitle = pub.subtitulo ? `: ${pub.subtitulo}` : '';
    const year = pub.anoPublicacao;
    const doi = pub.doi ? ` DOI: https://doi.org/${pub.doi}.` : '';

    if (pub.tipo === 'tese_doutorado' || pub.tipo === 'dissertacao_mestrado' || pub.tipo === 'tcc_monografia') {
      const grau =
        pub.tipo === 'tese_doutorado'
          ? 'Tese (Doutorado)'
          : pub.tipo === 'dissertacao_mestrado'
          ? 'Dissertação (Mestrado)'
          : 'Trabalho de Conclusão de Curso (Graduação)';
      const inst = pub.universidadeOuInstituicao || 'Instituição de Ensino Superior';
      const ppg = pub.programaPosGraduacao ? ` – ${pub.programaPosGraduacao}` : '';
      return `${authorList}. ${title}${subtitle}. ${year}. ${grau} – ${inst}${ppg}, ${year}.${doi}`;
    }

    if (pub.tipo === 'conferencia') {
      const event = pub.periodicoOuEvento || 'Anais do Congresso';
      const pages = pub.paginas ? `, p. ${pub.paginas}` : '';
      return `${authorList}. ${title}${subtitle}. In: ${event}, ${year}. Anais [...]. ${year}${pages}.${doi}`;
    }

    if (pub.tipo === 'preprint') {
      const venue = pub.periodicoOuEvento || (pub.arxivId ? `arXiv:${pub.arxivId}` : 'Preprint');
      return `${authorList}. ${title}${subtitle}. ${venue}, ${year}. Pré-publicação (Preprint).${doi}`;
    }

    const journal = pub.periodicoOuEvento || 'Periódico Científico';
    const vol = pub.volume ? `, v. ${pub.volume}` : '';
    const num = pub.fasciculo ? `, n. ${pub.fasciculo}` : '';
    const pag = pub.paginas ? `, p. ${pub.paginas}` : '';
    return `${authorList}. ${title}${subtitle}. ${journal}${vol}${num}${pag}, ${year}.${doi}`;
  }
  return formatAbntFromSource(pub);
}

export function formatToBibtex(pub: AcademicPublication | ReferenceSourceInput): string {
  const norm = normalizeToSource(pub);
  const lastRaw = norm.authors[0] ? splitNameParts(norm.authors[0]).lastName : 'wiki';
  const lastSlug = lastRaw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '') || 'ref';
  const year = norm.year || new Date().getFullYear();
  const citeKey = `${lastSlug}${year}${norm.title.slice(0, 8).replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}`;
  const authorsBib = norm.authors.join(' and ');

  let entryType = 'article';
  if (norm.type === 'tese_doutorado') entryType = 'phdthesis';
  else if (norm.type === 'dissertacao_mestrado') entryType = 'mastersthesis';
  else if (norm.type === 'conferencia' || norm.type === 'conference') entryType = 'inproceedings';
  else if (norm.type === 'capitulo_livro') entryType = 'incollection';
  else if (norm.type === 'relatorio_tecnico') entryType = 'techreport';
  else if (norm.type === 'wiki' || norm.type === 'web') entryType = 'misc';
  else if (norm.type === 'livro_academico' || norm.type === 'book') entryType = 'book';

  const lines = [
    `@${entryType}{${citeKey},`,
    `  title   = {${norm.title}${norm.subtitle ? ': ' + norm.subtitle : ''}},`,
    `  author  = {${authorsBib}},`,
    `  year    = {${year}},`,
  ];

  if (norm.venue) {
    if (entryType === 'article') lines.push(`  journal = {${norm.venue}},`);
    else if (entryType === 'inproceedings') lines.push(`  booktitle = {${norm.venue}},`);
    else if (entryType === 'misc') lines.push(`  howpublished = {${norm.venue}},`);
    else lines.push(`  publisher = {${norm.venue}},`);
  }
  if (norm.institution && (entryType === 'phdthesis' || entryType === 'mastersthesis')) {
    lines.push(`  school  = {${norm.institution}},`);
  }
  if (norm.volume) lines.push(`  volume  = {${norm.volume}},`);
  if (norm.issue) lines.push(`  number  = {${norm.issue}},`);
  if (norm.pages) lines.push(`  pages   = {${norm.pages}},`);
  if (norm.doi) lines.push(`  doi     = {${norm.doi}},`);
  if (norm.url) lines.push(`  url     = {${norm.url}},`);
  lines.push(`  urldate = {${getAccessDates(norm.accessDateIso).isoDate}},`);
  lines.push('}');
  return lines.join('\n');
}

export function formatToApa(pub: AcademicPublication | ReferenceSourceInput): string {
  const norm = normalizeToSource(pub);
  const formattedAuthors = norm.authors.map(formatAuthorApa);
  const authorList =
    formattedAuthors.length === 1
      ? formattedAuthors[0]
      : `${formattedAuthors.slice(0, -1).join(', ')}, & ${formattedAuthors[formattedAuthors.length - 1]}`;
  const title = `${norm.title}${norm.subtitle ? ': ' + norm.subtitle : ''}`;
  const year = norm.year || new Date().getFullYear();
  const cleanDoi = (norm.doi || '').replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').trim();
  const locator = cleanDoi ? ` https://doi.org/${cleanDoi}` : norm.url ? ` ${norm.url}` : '';

  if (norm.type === 'tese_doutorado' || norm.type === 'dissertacao_mestrado') {
    const degree = norm.type === 'tese_doutorado' ? 'Doctoral dissertation' : "Master's thesis";
    const inst = norm.institution || 'University';
    return `${authorList} (${year}). ${title} [${degree}, ${inst}].${locator}`;
  }

  const venue = norm.venue ? `*${norm.venue}*` : '';
  const vol = norm.volume ? `, *${norm.volume}*` : '';
  const num = norm.issue ? `(${norm.issue})` : '';
  const pages = norm.pages ? `, ${norm.pages}` : '';
  return `${authorList} (${year}). ${title}. ${venue}${vol}${num}${pages}.${locator}`;
}

export function formatToIeee(pub: AcademicPublication | ReferenceSourceInput): string {
  const norm = normalizeToSource(pub);
  const authorList = norm.authors.map(formatAuthorIeee).join(', ');
  const title = `"${norm.title}${norm.subtitle ? ': ' + norm.subtitle : ''}"`;
  const venue = norm.venue ? `*${norm.venue}*` : '';
  const vol = norm.volume ? `, vol. ${norm.volume}` : '';
  const no = norm.issue ? `, no. ${norm.issue}` : '';
  const pp = norm.pages ? `, pp. ${norm.pages}` : '';
  const year = `, ${norm.year || new Date().getFullYear()}`;
  const cleanDoi = (norm.doi || '').replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').trim();
  const doi = cleanDoi ? `, doi: ${cleanDoi}.` : '.';
  const online = norm.url ? ` [Online]. Available: ${norm.url}` : '';
  return `${authorList}, ${title}, ${venue}${vol}${no}${pp}${year}${doi}${online}`;
}

export function formatToVancouver(pub: AcademicPublication | ReferenceSourceInput): string {
  const norm = normalizeToSource(pub);
  const authorsVan =
    norm.authors.length > 6
      ? `${norm.authors.slice(0, 6).map(formatAuthorVancouver).join(', ')}, et al.`
      : norm.authors.map(formatAuthorVancouver).join(', ');
  const title = `${norm.title}${norm.subtitle ? ': ' + norm.subtitle : ''}`;
  const venue = norm.venue || 'WikiWorldWeb';
  const year = norm.year || new Date().getFullYear();
  const volPart = norm.volume
    ? `;${norm.volume}${norm.issue ? `(${norm.issue})` : ''}${norm.pages ? `:${norm.pages}` : ''}`
    : '';
  const { ptDate } = getAccessDates(norm.accessDateIso);
  const link = norm.url || (norm.doi ? `https://doi.org/${norm.doi}` : '');
  const linkStr = link ? ` [citado em ${ptDate}]. Disponível em: ${link}` : '.';
  return `${authorsVan}. ${title}. ${venue} [Internet]. ${year}${volPart}${linkStr}`;
}

export function formatToMla(pub: AcademicPublication | ReferenceSourceInput): string {
  const norm = normalizeToSource(pub);
  let authorStr = formatAuthorInvertedFull(norm.authors[0]);
  if (norm.authors.length === 2) {
    authorStr = `${formatAuthorInvertedFull(norm.authors[0])}, and ${norm.authors[1]}`;
  } else if (norm.authors.length > 2) {
    authorStr = `${formatAuthorInvertedFull(norm.authors[0])}, et al.`;
  }
  const title = `"${norm.title}${norm.subtitle ? ': ' + norm.subtitle : ''}."`;
  const parts = [
    norm.venue ? `*${norm.venue}*` : '',
    norm.volume ? `vol. ${norm.volume}` : '',
    norm.issue ? `no. ${norm.issue}` : '',
    String(norm.year || new Date().getFullYear()),
    norm.pages ? `pp. ${norm.pages}` : '',
    norm.url || (norm.doi ? `https://doi.org/${norm.doi}` : ''),
  ]
    .filter(Boolean)
    .join(', ');
  return `${authorStr}. ${title} ${parts}.`;
}

export function formatToChicago(pub: AcademicPublication | ReferenceSourceInput): string {
  const norm = normalizeToSource(pub);
  let authorStr = formatAuthorInvertedFull(norm.authors[0]);
  if (norm.authors.length === 2) {
    authorStr = `${formatAuthorInvertedFull(norm.authors[0])}, and ${norm.authors[1]}`;
  } else if (norm.authors.length === 3) {
    authorStr = `${formatAuthorInvertedFull(norm.authors[0])}, ${norm.authors[1]}, and ${norm.authors[2]}`;
  } else if (norm.authors.length > 3) {
    authorStr = `${formatAuthorInvertedFull(norm.authors[0])}, et al.`;
  }
  const title = `"${norm.title}${norm.subtitle ? ': ' + norm.subtitle : ''}."`;
  const venue = norm.venue ? `*${norm.venue}*` : '';
  const vol = norm.volume ? ` ${norm.volume}` : '';
  const no = norm.issue ? `, no. ${norm.issue}` : '';
  const year = norm.year || new Date().getFullYear();
  const pages = norm.pages ? `: ${norm.pages}` : '';
  const link = norm.url || (norm.doi ? `https://doi.org/${norm.doi}` : '');
  return `${authorStr}. ${title} ${venue}${vol}${no} (${year})${pages}.${link ? ` ${link}.` : ''}`;
}

export function formatToHarvard(pub: AcademicPublication | ReferenceSourceInput): string {
  const norm = normalizeToSource(pub);
  const formattedAuthors = norm.authors.map(formatAuthorApa);
  const authorList =
    formattedAuthors.length > 3
      ? `${formattedAuthors[0]} et al.`
      : formattedAuthors.join(', ');
  const year = norm.year || new Date().getFullYear();
  const { ptDate } = getAccessDates(norm.accessDateIso);
  const title = `${norm.title}${norm.subtitle ? ': ' + norm.subtitle : ''}`;
  const venue = norm.venue || 'WikiWorldWeb';
  const volPart = norm.volume ? `, ${norm.volume}${norm.issue ? `(${norm.issue})` : ''}` : '';
  const link = norm.url || (norm.doi ? `https://doi.org/${norm.doi}` : '');
  const avail = link ? ` Disponível em: ${link} (Acesso em: ${ptDate}).` : '';
  return `${authorList} (${year}) '${title}', *${venue}*${volPart}.${avail}`;
}

export function formatToRis(pub: AcademicPublication | ReferenceSourceInput): string {
  const norm = normalizeToSource(pub);
  const year = norm.year || new Date().getFullYear();
  const ty = norm.type === 'wiki' || norm.type === 'web' ? 'ELEC' : 'JOUR';
  const pages = norm.pages ? norm.pages.split('-') : [];
  const { isoDate } = getAccessDates(norm.accessDateIso);
  return [
    `TY  - ${ty}`,
    ...norm.authors.map((a) => `AU  - ${a}`),
    `TI  - ${norm.title}${norm.subtitle ? ': ' + norm.subtitle : ''}`,
    `T2  - ${norm.venue || 'WikiWorldWeb'}`,
    `PY  - ${year}`,
    norm.volume ? `VL  - ${norm.volume}` : null,
    norm.issue ? `IS  - ${norm.issue}` : null,
    pages[0] ? `SP  - ${pages[0].trim()}` : null,
    pages[1] ? `EP  - ${pages[1].trim()}` : null,
    norm.doi ? `DO  - ${norm.doi}` : null,
    norm.url ? `UR  - ${norm.url}` : null,
    `Y2  - ${isoDate.replace(/-/g, '/')}`,
    norm.abstract ? `AB  - ${norm.abstract.slice(0, 600).replace(/\r?\n/g, ' ')}` : null,
    'ER  - ',
  ]
    .filter(Boolean)
    .join('\n');
}

export function formatToWikiMarkup(pub: AcademicPublication | ReferenceSourceInput): string {
  const norm = normalizeToSource(pub);
  const { isoDate } = getAccessDates(norm.accessDateIso);
  const year = norm.year || new Date().getFullYear();
  const isJournal = Boolean(norm.doi || norm.volume || norm.type === 'article' || norm.type === 'artigo_periodico');
  const cleanUrl = norm.url || (norm.doi ? `https://doi.org/${norm.doi}` : '');
  if (isJournal) {
    return [
      `{{Citar periódico`,
      `|título=${norm.title}${norm.subtitle ? ': ' + norm.subtitle : ''}`,
      `|autor=${norm.authors.join('; ')}`,
      `|periódico=${norm.venue || 'Periódico Científico'}`,
      `|ano=${year}`,
      norm.volume ? `|volume=${norm.volume}` : null,
      norm.issue ? `|número=${norm.issue}` : null,
      norm.pages ? `|páginas=${norm.pages}` : null,
      norm.doi ? `|doi=${norm.doi}` : null,
      cleanUrl ? `|url=${cleanUrl}` : null,
      `|acessodata=${isoDate}`,
      `}}`,
    ]
      .filter(Boolean)
      .join(' ');
  }
  return [
    `{{Citar web`,
    `|título=${norm.title}`,
    `|autor=${norm.authors.join('; ')}`,
    `|publicado=${norm.venue || 'Wiki Externa'}`,
    `|ano=${year}`,
    cleanUrl ? `|url=${cleanUrl}` : null,
    `|acessodata=${isoDate}`,
    `}}`,
  ]
    .filter(Boolean)
    .join(' ');
}

export function generateAllReferenceFormats(
  input: ReferenceSourceInput | AcademicPublication
): AllReferenceFormats {
  return {
    abnt: formatToAbnt(input),
    apa: formatToApa(input),
    vancouver: formatToVancouver(input),
    ieee: formatToIeee(input),
    mla: formatToMla(input),
    chicago: formatToChicago(input),
    harvard: formatToHarvard(input),
    bibtex: formatToBibtex(input),
    ris: formatToRis(input),
    wikiMarkup: formatToWikiMarkup(input),
  };
}

