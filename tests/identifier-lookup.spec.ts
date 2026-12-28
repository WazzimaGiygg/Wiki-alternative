import { describe, expect, it } from 'vitest';
import {
  cleanDoi,
  formatIssn,
  isbn10ToIsbn13,
  isbn13ToIsbn10,
  isSafeHttpUrl,
  parseIdentifier,
  validateIsbn10,
  validateIsbn13,
  validateIssn,
} from '../src/utils/identifierLookup';

describe('identifierLookup', () => {
  it('validates and converts ISBN-10 and ISBN-13', () => {
    expect(validateIsbn13('9780134685991')).toBe(true);
    expect(validateIsbn13('9780134685992')).toBe(false);
    expect(validateIsbn10('0134685997')).toBe(true);
    expect(validateIsbn10('0306406152')).toBe(true);
    expect(isbn13ToIsbn10('9780134685991')).toBe('0134685997');
    expect(isbn10ToIsbn13('0134685997')).toBe('9780134685991');

    const parsed = parseIdentifier('978-85-359-0277-8', 'auto');
    expect(parsed?.kind).toBe('isbn');
    expect(parsed?.isbn13).toBe('9788535902778');
    expect(parsed?.isChecksumValid).toBe(true);
  });

  it('validates and formats ISSN with Mod-11 check digit', () => {
    expect(validateIssn('00280836')).toBe(true); // Nature
    expect(validateIssn('03178471')).toBe(true);
    expect(validateIssn('2434561X')).toBe(true);
    expect(validateIssn('00280837')).toBe(false);
    expect(formatIssn('00280836')).toBe('0028-0836');

    const parsed = parseIdentifier('0028-0836', 'auto');
    expect(parsed?.kind).toBe('issn');
    expect(parsed?.normalized).toBe('0028-0836');
    expect(parsed?.isChecksumValid).toBe(true);
  });

  it('cleans and detects DOI URLs and prefixes', () => {
    expect(cleanDoi('https://doi.org/10.1038/nature12373')).toBe('10.1038/nature12373');
    expect(cleanDoi('DOI: 10.1145/123456.789012.')).toBe('10.1145/123456.789012');

    const parsed = parseIdentifier('https://dx.doi.org/10.1038/nature12373', 'auto');
    expect(parsed?.kind).toBe('doi');
    expect(parsed?.normalized).toBe('10.1038/nature12373');
  });

  it('detects PubChem CID, CID-10/ICD-10, and IPFS CID', () => {
    const pubchemExplicit = parseIdentifier('2244', 'cid');
    expect(pubchemExplicit?.kind).toBe('cid-pubchem');
    expect(pubchemExplicit?.normalized).toBe('2244');

    const pubchemPrefixed = parseIdentifier('CID:2244', 'auto');
    expect(pubchemPrefixed?.kind).toBe('cid-pubchem');
    expect(pubchemPrefixed?.normalized).toBe('2244');

    const icd10 = parseIdentifier('E11.9', 'auto');
    expect(icd10?.kind).toBe('cid-icd10');
    expect(icd10?.normalized).toBe('E11.9');

    const ipfsV0 = parseIdentifier('QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG', 'auto');
    expect(ipfsV0?.kind).toBe('cid-ipfs');
  });

  it('rejects non-HTTP(S) URLs and oversized/invalid inputs', () => {
    expect(isSafeHttpUrl('https://doi.org/10.1038/nature12373')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(parseIdentifier('not-a-valid-doi', 'doi')).toBeNull();
    expect(parseIdentifier('a'.repeat(300), 'auto')).toBeNull();
  });
});
