import { describe, expect, it } from 'vitest';
import {
  colIndexToLabel,
  csvToCells,
  evaluateSheet,
  labelToColIndex,
  sheetToCsv,
  sheetToWikitext,
} from '../src/utils/calcFormulaEngine';
import { resolveToLatex, starMathToLatex, toWikitextMath } from '../src/utils/starMathConverter';
import {
  computeWriterStats,
  extractNavigatorData,
  transformTextCase,
  wikitextToMarkdown,
  wikitextToPlainText,
  wikitextToWordDocHtml,
} from '../src/utils/writerHelpers';
import {
  baseTableToCsv,
  baseTableToWikitext,
  createDefaultBaseData,
  createDefaultImpressData,
  impressToWikitext,
  runBaseQuery,
} from '../src/services/libreOfficeService';
import type { CalcSheet } from '../src/types/libreoffice';

describe('LibreOffice Calc formula engine', () => {
  it('converts column labels and indices bijectively', () => {
    expect(colIndexToLabel(0)).toBe('A');
    expect(colIndexToLabel(25)).toBe('Z');
    expect(colIndexToLabel(26)).toBe('AA');
    expect(labelToColIndex('A')).toBe(0);
    expect(labelToColIndex('Z')).toBe(25);
    expect(labelToColIndex('AA')).toBe(26);
  });

  it('evaluates Portuguese and English formulas safely without eval', () => {
    const sheet: CalcSheet = {
      id: 's1',
      name: 'Teste',
      rowCount: 10,
      colCount: 6,
      cells: {
        A1: { raw: 'Item' },
        B1: { raw: 'Valor' },
        A2: { raw: 'A' },
        B2: { raw: '10' },
        A3: { raw: 'B' },
        B3: { raw: '20' },
        A4: { raw: 'C' },
        B4: { raw: '30' },
        B5: { raw: '=SOMA(B2:B4)' },
        B6: { raw: '=MEDIA(B2:B4)' },
        B7: { raw: '=SE(B5>50,"Alto","Baixo")' },
        B8: { raw: '=B2/0' },
        C1: { raw: '=D1' },
        D1: { raw: '=C1' },
      },
    };
    const res = evaluateSheet(sheet);
    expect(res.B5.value).toBe(60);
    expect(res.B6.value).toBe(20);
    expect(res.B7.value).toBe('Alto');
    expect(res.B8.error).toBe('#DIV/0!');
    expect(res.C1.error).toBe('#CYCLE!');
  });

  it('exports CSV and Wikitext and re-imports CSV', () => {
    const sheet: CalcSheet = {
      id: 's1',
      name: 'Vendas',
      rowCount: 5,
      colCount: 4,
      cells: {
        A1: { raw: 'Mês' },
        B1: { raw: 'Total' },
        A2: { raw: 'Jan' },
        B2: { raw: '100' },
        A3: { raw: 'Fev' },
        B3: { raw: '=B2+50' },
      },
    };
    const csv = sheetToCsv(sheet);
    expect(csv).toContain('Fev,150');
    const reimported = csvToCells(csv);
    expect(reimported.cells.B3.raw).toBe('150');
    const wiki = sheetToWikitext(sheet);
    expect(wiki).toContain('{| class="wikitable"');
    expect(wiki).toContain('150');
  });
});

describe('LibreOffice Math StarMath converter', () => {
  it('converts StarMath expressions to LaTeX', () => {
    expect(starMathToLatex('{a + b} over {c - d}')).toBe('\\frac{a + b}{c - d}');
    expect(starMathToLatex('sum from{i=1} to{n} i')).toContain('\\sum_{i=1}^{n}');
    expect(starMathToLatex('matrix{1 # 2 ## 3 # 4}')).toBe(
      '\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}'
    );
    expect(starMathToLatex('alpha + beta <= infty')).toBe('\\alpha + \\beta \\leq \\infty');
  });

  it('formats Wikitext math tags', () => {
    expect(resolveToLatex('E = m c^2', 'latex')).toBe('E = m c^2');
    expect(toWikitextMath('{1} over {2}', 'starmath', true)).toBe(
      '<math display="block">\\frac{1}{2}</math>'
    );
  });
});

describe('LibreOffice Writer helpers', () => {
  const sample = `= Título Principal =
Primeiro parágrafo com [[Artigo A]] e @EditorTeste.

== Subtítulo ==
Texto com '''negrito''' e <ref name="fonte1">Fonte citada</ref>.

{| class="wikitable"
|+ Quadro 1
|-
| Dado
|}`;

  it('computes detailed statistics and Navigator entries', () => {
    const stats = computeWriterStats(sample);
    expect(stats.words).toBeGreaterThan(10);
    expect(stats.paragraphs).toBe(3);
    expect(stats.estimatedPagesA4).toBe(1);

    const nav = extractNavigatorData(sample);
    expect(nav.headings.length).toBe(2);
    expect(nav.tables.length).toBe(1);
    expect(nav.links[0].label).toBe('Artigo A');
    expect(nav.refs[0].label).toBe('Ref: fonte1');
    expect(nav.mentions[0].label).toBe('@EditorTeste');
  });

  it('transforms case and exports .doc/.md/.txt', () => {
    expect(transformTextCase('olá mundo da wiki', 'title')).toBe('Olá Mundo da Wiki');
    expect(transformTextCase('teste', 'upper')).toBe('TESTE');
    expect(wikitextToMarkdown('== Seção ==\n\'\'\'Ok\'\'\'')).toContain('## Seção');
    expect(wikitextToPlainText('== Seção ==\n\'\'\'Ok\'\'\'')).toBe('Seção\nOk');
    expect(wikitextToWordDocHtml('Meu Doc', '== Seção ==')).toContain('<h2>Seção</h2>');
  });
});

describe('LibreOffice Base & Impress services', () => {
  it('runs safe SQL-like queries against Base tables', () => {
    const db = createDefaultBaseData();
    const res = runBaseQuery(
      db,
      'SELECT titulo, palavras FROM Artigos WHERE revisado = true ORDER BY palavras DESC LIMIT 2'
    );
    expect(res.error).toBeUndefined();
    expect(res.rows.length).toBe(2);
    expect(Number(res.rows[0].palavras)).toBeGreaterThanOrEqual(Number(res.rows[1].palavras));

    const bad = runBaseQuery(db, 'DROP TABLE Artigos');
    expect(bad.error).toBeTruthy();

    expect(baseTableToCsv(db.tables[0])).toContain('História da Computação');
    expect(baseTableToWikitext(db.tables[0])).toContain('{| class="wikitable"');
  });

  it('exports Impress presentation to Wikitext', () => {
    const deck = createDefaultImpressData();
    const wiki = impressToWikitext('Guia', deck);
    expect(wiki).toContain('== Guia ==');
    expect(wiki).toContain('=== Slide 1:');
  });
});
