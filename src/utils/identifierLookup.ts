export type IdentifierMode = 'auto' | 'isbn' | 'issn' | 'doi' | 'cid';

export type ResolvedIdentifierKind =
  | 'isbn'
  | 'issn'
  | 'doi'
  | 'cid-pubchem'
  | 'cid-icd10'
  | 'cid-ipfs';

export interface ParsedIdentifier {
  raw: string;
  kind: ResolvedIdentifierKind;
  label: string;
  normalized: string;
  isbn10?: string;
  isbn13?: string;
  isChecksumValid?: boolean;
  hint: string;
}

export interface ExternalSourceStatus {
  id: string;
  label: string;
  url: string;
  status: 'found' | 'not_found' | 'error';
  count: number;
  latencyMs: number;
  error?: string;
}

export interface ExternalLinkItem {
  label: string;
  url: string;
  description?: string;
}

export interface Icd10MatchItem {
  code: string;
  name: string;
}

export interface IdentifierLookupResult {
  kind: ResolvedIdentifierKind;
  identifier: string;
  secondaryIdentifier?: string;
  title: string;
  subtitle?: string;
  authors?: string[];
  publisher?: string;
  venue?: string;
  year?: number | string;
  volume?: string;
  issue?: string;
  pages?: string;
  language?: string;
  country?: string;
  edition?: string;
  abstract?: string;
  subjects?: string[];
  citedByCount?: number;
  worksCount?: number;
  isOpenAccess?: boolean;
  coverUrl?: string;
  landingUrl?: string;
  pdfUrl?: string;
  doi?: string;
  isbn?: string;
  issn?: string[];
  cid?: string;
  // PubChem specific
  molecularFormula?: string;
  molecularWeight?: string;
  iupacName?: string;
  canonicalSmiles?: string;
  inChIKey?: string;
  // CID-10 / ICD-10 specific
  icdMatches?: Icd10MatchItem[];
  // IPFS specific
  ipfsVersion?: string;
  matchedBy: string[];
  type?: 'article' | 'book' | 'journal' | 'dataset' | 'compound' | 'disease' | 'content';
}

export interface IdentifierLookupResponse {
  query: string;
  kind: ResolvedIdentifierKind;
  label: string;
  normalized: string;
  isbn10?: string;
  isbn13?: string;
  isChecksumValid?: boolean;
  found: boolean;
  primaryResult: IdentifierLookupResult | null;
  secondaryResults: IdentifierLookupResult[];
  sources: ExternalSourceStatus[];
  externalLinks: ExternalLinkItem[];
  searchedAt: string;
}

export const IDENTIFIER_KIND_LABELS: Record<ResolvedIdentifierKind, string> = {
  isbn: 'ISBN (Livro)',
  issn: 'ISSN (Periódico)',
  doi: 'DOI (Artigo / Obra)',
  'cid-pubchem': 'CID (PubChem · Composto)',
  'cid-icd10': 'CID-10 / ICD-10 (Saúde)',
  'cid-ipfs': 'CID (IPFS · Conteúdo)',
};

export function isSafeHttpUrl(rawUrl: string | undefined | null): rawUrl is string {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function cleanDoi(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '')
    .replace(/^doi:\s*/i, '')
    .replace(/[.,;)\]]+$/, '')
    .trim();
}

export function isValidDoiFormat(raw: string): boolean {
  const cleaned = cleanDoi(raw);
  return /^10\.\d{4,9}\/[^\s"<>]+$/i.test(cleaned);
}

function stripIsbnPrefix(raw: string): string {
  return raw
    .trim()
    .replace(/^isbn(?:-?1[03])?:\s*/i, '')
    .replace(/[\s-]/g, '')
    .toUpperCase();
}

export function validateIsbn10(digits: string): boolean {
  if (!/^\d{9}[\dX]$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const val = digits[i] === 'X' ? 10 : Number(digits[i]);
    sum += val * (10 - i);
  }
  return sum % 11 === 0;
}

export function validateIsbn13(digits: string): boolean {
  if (!/^\d{13}$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(digits[i]) * (i % 2 === 0 ? 1 : 3);
  }
  const check = (10 - (sum % 10)) % 10;
  return check === Number(digits[12]);
}

export function isbn10ToIsbn13(isbn10: string): string | undefined {
  if (!/^\d{9}[\dX]$/.test(isbn10)) return undefined;
  const body = `978${isbn10.slice(0, 9)}`;
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(body[i]) * (i % 2 === 0 ? 1 : 3);
  }
  const check = (10 - (sum % 10)) % 10;
  return `${body}${check}`;
}

export function isbn13ToIsbn10(isbn13: string): string | undefined {
  if (!/^978\d{10}$/.test(isbn13)) return undefined;
  const body = isbn13.slice(3, 12);
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += Number(body[i]) * (10 - i);
  }
  const rem = (11 - (sum % 11)) % 11;
  const check = rem === 10 ? 'X' : String(rem);
  return `${body}${check}`;
}

export function normalizeIssn(raw: string): string {
  return raw
    .trim()
    .replace(/^issn:\s*/i, '')
    .replace(/[\s-]/g, '')
    .toUpperCase();
}

export function validateIssn(digits: string): boolean {
  if (!/^\d{7}[\dX]$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < 7; i++) {
    sum += Number(digits[i]) * (8 - i);
  }
  const rem = (11 - (sum % 11)) % 11;
  const expected = rem === 10 ? 'X' : String(rem);
  return expected === digits[7];
}

export function formatIssn(digits: string): string {
  const clean = normalizeIssn(digits);
  if (clean.length === 8) return `${clean.slice(0, 4)}-${clean.slice(4)}`;
  return clean;
}

export function parseIdentifier(
  rawInput: string,
  mode: IdentifierMode = 'auto'
): ParsedIdentifier | null {
  const raw = rawInput.trim();
  if (!raw || raw.length > 256) return null;

  // Explicit or auto DOI
  if (mode === 'doi' || (mode === 'auto' && isValidDoiFormat(raw))) {
    const doi = cleanDoi(raw);
    if (isValidDoiFormat(doi)) {
      return {
        raw,
        kind: 'doi',
        label: IDENTIFIER_KIND_LABELS.doi,
        normalized: doi,
        isChecksumValid: true,
        hint: 'Consultará Crossref, OpenAlex, DataCite e Europe PMC.',
      };
    }
    if (mode === 'doi') return null;
  }

  // Explicit or auto ISBN
  if (mode === 'isbn' || mode === 'auto') {
    const cleanedIsbn = stripIsbnPrefix(raw);
    const hasIsbnPrefix = /^isbn(?:-?1[03])?:/i.test(raw);
    if (/^\d{13}$/.test(cleanedIsbn) && (mode === 'isbn' || cleanedIsbn.startsWith('978') || cleanedIsbn.startsWith('979') || hasIsbnPrefix)) {
      const valid = validateIsbn13(cleanedIsbn);
      return {
        raw,
        kind: 'isbn',
        label: 'ISBN-13 (Livro)',
        normalized: cleanedIsbn,
        isbn13: cleanedIsbn,
        isbn10: isbn13ToIsbn10(cleanedIsbn),
        isChecksumValid: valid,
        hint: valid
          ? 'ISBN-13 válido. Consultará BrasilAPI, Open Library e Google Books.'
          : 'Dígito verificador ISBN-13 divergente, mas a busca ainda pode ser tentada.',
      };
    }
    if (/^\d{9}[\dX]$/.test(cleanedIsbn) && (mode === 'isbn' || hasIsbnPrefix || validateIsbn10(cleanedIsbn))) {
      const valid = validateIsbn10(cleanedIsbn);
      return {
        raw,
        kind: 'isbn',
        label: 'ISBN-10 (Livro)',
        normalized: cleanedIsbn,
        isbn10: cleanedIsbn,
        isbn13: isbn10ToIsbn13(cleanedIsbn),
        isChecksumValid: valid,
        hint: valid
          ? 'ISBN-10 válido. Consultará BrasilAPI, Open Library e Google Books.'
          : 'Dígito verificador ISBN-10 divergente, mas a busca ainda pode ser tentada.',
      };
    }
    if (mode === 'isbn') return null;
  }

  // Explicit or auto ISSN
  if (mode === 'issn' || mode === 'auto') {
    const hasIssnPrefix = /^issn:/i.test(raw);
    const hasIssnHyphen = /^\d{4}-\d{3}[\dX]$/i.test(raw.trim());
    const cleanedIssn = normalizeIssn(raw);
    if (
      /^\d{7}[\dX]$/.test(cleanedIssn) &&
      (mode === 'issn' || hasIssnPrefix || hasIssnHyphen)
    ) {
      const valid = validateIssn(cleanedIssn);
      const formatted = formatIssn(cleanedIssn);
      return {
        raw,
        kind: 'issn',
        label: IDENTIFIER_KIND_LABELS.issn,
        normalized: formatted,
        isChecksumValid: valid,
        hint: valid
          ? 'ISSN válido. Consultará OpenAlex Sources, Crossref Journals e DOAJ.'
          : 'Dígito verificador ISSN divergente, mas a busca ainda pode ser tentada.',
      };
    }
    if (mode === 'issn') return null;
  }

  // Explicit or auto CID (PubChem numeric, CID-10/ICD-10 medical code, or IPFS CID)
  if (mode === 'cid' || mode === 'auto') {
    const strippedCid = raw
      .replace(/^(?:pubchem[\s-]*)?cid(?:-?10)?:\s*/i, '')
      .replace(/^icd(?:-?10)?:\s*/i, '')
      .replace(/^ipfs:\/\//i, '')
      .trim();

    // IPFS CIDv0 (Qm...) or CIDv1 (bafy/bafk/bafz/bafb)
    if (/^Qm[1-9A-HJ-NP-Za-km-z]{44}$/.test(strippedCid) || /^baf[a-z2-7]{50,120}$/i.test(strippedCid)) {
      return {
        raw,
        kind: 'cid-ipfs',
        label: IDENTIFIER_KIND_LABELS['cid-ipfs'],
        normalized: strippedCid,
        isChecksumValid: true,
        hint: 'Identificador IPFS detectado. Gerará links de inspeção em gateways públicos.',
      };
    }

    // CID-10 / ICD-10 (e.g. A09, E11, J45.9, U07.1)
    if (/^[A-TV-Z]\d{2}(?:\.[0-9A-Z]{1,4})?$/i.test(strippedCid)) {
      return {
        raw,
        kind: 'cid-icd10',
        label: IDENTIFIER_KIND_LABELS['cid-icd10'],
        normalized: strippedCid.toUpperCase(),
        isChecksumValid: true,
        hint: 'Código CID-10 / ICD-10 detectado. Consultará NLM ClinicalTables e OMS.',
      };
    }

    // PubChem CID (numeric compound identifier)
    const hasCidPrefix = /^(?:pubchem[\s-]*)?cid:\s*/i.test(raw);
    if (/^\d{1,10}$/.test(strippedCid) && Number(strippedCid) > 0 && (mode === 'cid' || hasCidPrefix)) {
      return {
        raw,
        kind: 'cid-pubchem',
        label: IDENTIFIER_KIND_LABELS['cid-pubchem'],
        normalized: String(Number(strippedCid)),
        isChecksumValid: true,
        hint: 'Consultará o repositório químico NCBI PubChem.',
      };
    }
  }

  return null;
}

export const IDENTIFIER_EXAMPLES: Array<{
  mode: IdentifierMode;
  badge: string;
  value: string;
  description: string;
}> = [
  {
    mode: 'isbn',
    badge: 'ISBN',
    value: '978-0-13-468599-1',
    description: 'Effective Java (livro)',
  },
  {
    mode: 'isbn',
    badge: 'ISBN-BR',
    value: '978-85-359-0277-8',
    description: 'Grande Sertão: Veredas (CBL/BrasilAPI)',
  },
  {
    mode: 'issn',
    badge: 'ISSN',
    value: '0028-0836',
    description: 'Revista Nature',
  },
  {
    mode: 'doi',
    badge: 'DOI',
    value: '10.1038/nature12373',
    description: 'Artigo científico (Crossref/OpenAlex)',
  },
  {
    mode: 'cid',
    badge: 'CID PubChem',
    value: '2244',
    description: 'Ácido acetilsalicílico (Aspirina)',
  },
  {
    mode: 'cid',
    badge: 'CID-10',
    value: 'E11',
    description: 'Diabetes mellitus tipo 2 (ICD-10)',
  },
];
