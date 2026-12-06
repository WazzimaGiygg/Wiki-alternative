/**
 * @file src/services/antiplagiarismService.ts
 * @description Serviço Front-End para Análise Antiplágio e Avaliação de TCC (4.1.1.8P.5 & 4.1.1.RW.5)
 * com Camada de OCR Tesseract.js (4.1.1.2I5.6), Suporte a .doc OLE Legado (4.1.1.23Q.6),
 * Sanitização Canônica (4.1.1.20Z.6) e Code Splitting sob demanda (4.1.1.222.6).
 */

import {
  AntiplagiarismReport,
  ParagraphAnalysisItem,
  ParagraphStatus,
  PlagiarismRiskLevel,
  MatchedWebSource,
  ReferenceComparisonSummary,
  SourceStatusReport,
} from '../types/antiplagiarism';
import { cleanExtractedText } from '../utils/textSanitizer';
import {
  detectLegitimateAbntCitation,
  extractCharacteristicPhrases,
  detectInternalSelfDuplication,
  auditAbntCitationsAndReferences,
  prepareSourceDocument,
  analyzeParagraphDeterministically,
  classifyPreTextualOrReferencesParagraph,
  analyzeStylometryAndConsistency,
  calculateWeightedOverallSimilarity,
  normalizeText,
  tokenizeWords,
  buildRankedSourcesFromParagraphs,
  extractSearchQueriesFromDocument,
  filterSourcesByIgnoredDomains,
  fetchWikipediaPtSources,
  fetchWikipediaEnSources,
  fetchCrossrefSources,
  fetchOpenAlexSources,
  fetchDoajSources,
  extractSourceDomainLabel,
  SourceQueryResult,
  PreparedSourceDocument,
} from './similarityEngine';
import {
  getDbSafe,
  getAuthSafe,
  OperationType,
  handleFirestoreError,
} from './firebase';
import {
  doc,
  setDoc,
  updateDoc,
  getDocs,
  collection,
  query,
  where,
  deleteDoc,
  limit,
} from 'firebase/firestore';

export interface DocumentExtractionProgress {
  message: string;
  percent?: number;
  stage?: 'loading' | 'reading' | 'ocr' | 'cleaning' | 'complete';
  isOcr?: boolean;
  currentPage?: number;
  totalPages?: number;
}

export class AntiplagiarismService {
  /**
   * Reexporta a função de sanitização centralizada para compatibilidade com o módulo.
   */
  static cleanExtractedText(rawText: string): string {
    return cleanExtractedText(rawText);
  }

  /**
   * 4.1.1.222.6: Carregador dinâmico assíncrono para PDF.js do Mozilla.
   * Evita inchar o bundle inicial da aplicação web.
   */
  private static async getPdfJs() {
    const [pdfjsLib, workerModule] = await Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ]);

    if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
      try {
        pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;
      } catch {
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
      }
    }

    return pdfjsLib;
  }

  /**
   * 4.1.1.222.6: Carregador dinâmico assíncrono para Mammoth.js.
   */
  private static async getMammoth() {
    const mammothModule = await import('mammoth');
    return mammothModule.default || mammothModule;
  }

  /**
   * Mapeia cada parágrafo extraído (split em `\n\s*\n` com comprimento > 20)
   * à página real do PDF em que ele se inicia.
   */
  private static mapParagraphsToPdfPages(
    combinedCleanText: string,
    pageEntries: Array<{ pageNum: number; text: string }>,
    totalPages: number
  ): number[] {
    const rawParagraphs = combinedCleanText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 20);

    if (rawParagraphs.length === 0 || pageEntries.length === 0) {
      return [];
    }

    let cursorIdx = 0;
    return rawParagraphs.map((para, pIdx) => {
      const seedA = normalizeText(para.slice(0, 80)).slice(0, 48);
      const seedB = normalizeText(para.slice(0, 40)).slice(0, 24);
      let matchedPage = 0;

      if (seedA.length >= 12) {
        for (let i = cursorIdx; i < pageEntries.length; i++) {
          const normPage = normalizeText(pageEntries[i].text);
          if (normPage.includes(seedA) || (seedB.length >= 12 && normPage.includes(seedB))) {
            matchedPage = pageEntries[i].pageNum;
            cursorIdx = i;
            break;
          }
        }
      }

      if (!matchedPage) {
        matchedPage = Math.min(
          totalPages,
          Math.max(1, Math.ceil(((pIdx + 1) / rawParagraphs.length) * totalPages))
        );
      }
      return matchedPage;
    });
  }

  /**
   * 4.1.1.2I5.6: Executa OCR diretamente no navegador utilizando Tesseract.js
   * para páginas de PDF que consistem exclusivamente em imagens digitalizadas/escaneadas.
   * Suporta até 25 páginas com mapeamento página-a-parágrafo estilo Plagius.
   */
  private static async runClientOcrOnPdf(
    pdfDoc: any,
    totalPages: number,
    onProgress?: (progress: DocumentExtractionProgress) => void
  ): Promise<{ text: string; pagesProcessed: number; paragraphPages: number[] }> {
    onProgress?.({
      message: 'Iniciando camada de OCR (Tesseract.js) para leitura de documento digitalizado...',
      percent: 5,
      stage: 'ocr',
      isOcr: true,
      totalPages,
    });

    try {
      const { createWorker } = await import('tesseract.js');
      const worker = await createWorker(['por', 'eng'], 1, {
        logger: (m: any) => {
          if (m && m.status === 'recognizing text' && typeof m.progress === 'number') {
            const pagePct = Math.round(m.progress * 100);
            onProgress?.({
              message: `Reconhecendo caracteres (OCR): ${pagePct}%`,
              percent: Math.min(95, Math.round(10 + pagePct * 0.85)),
              stage: 'ocr',
              isOcr: true,
            });
          }
        },
      });

      const ocrPageEntries: Array<{ pageNum: number; text: string }> = [];
      const maxOcrPages = Math.min(totalPages, 25);

      for (let pageNum = 1; pageNum <= maxOcrPages; pageNum++) {
        onProgress?.({
          message: `Processando OCR página ${pageNum} de ${maxOcrPages}...`,
          percent: Math.round(10 + ((pageNum - 1) / maxOcrPages) * 80),
          stage: 'ocr',
          isOcr: true,
          currentPage: pageNum,
          totalPages: maxOcrPages,
        });

        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.5 });

        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');

        if (ctx) {
          await page.render({
            canvasContext: ctx,
            viewport,
          }).promise;

          const { data } = await worker.recognize(canvas);
          if (data && data.text && data.text.trim()) {
            const cleanedPage = cleanExtractedText(data.text.trim());
            if (cleanedPage) {
              ocrPageEntries.push({ pageNum, text: cleanedPage });
            }
          }
        }
      }

      await worker.terminate();

      const combinedText = ocrPageEntries.map((e) => e.text).join('\n\n');
      const cleanText = cleanExtractedText(combinedText);
      const paragraphPages = this.mapParagraphsToPdfPages(cleanText, ocrPageEntries, maxOcrPages);

      onProgress?.({
        message: 'OCR concluído e texto sanitizado com sucesso.',
        percent: 100,
        stage: 'complete',
        isOcr: true,
      });

      return {
        text: cleanText,
        pagesProcessed: maxOcrPages,
        paragraphPages,
      };
    } catch (ocrErr: any) {
      console.warn('[AntiplagiarismService] Falha na camada de OCR no cliente:', ocrErr);
      throw new Error(`Falha no OCR do documento escaneado: ${ocrErr?.message || ocrErr}`);
    }
  }

  /**
   * 1. Extrai texto limpo de todas as páginas de um arquivo PDF utilizando
   * a biblioteca oficial pdfjs-dist sob demanda, removendo cabeçalhos/rodapés repetitivos
   * (estilo Plagius), preservando numeração de página por parágrafo e com fallback OCR.
   */
  static async extractTextFromPdfFile(
    file: File,
    onProgress?: (progress: DocumentExtractionProgress) => void
  ): Promise<{
    text: string;
    pagesEstimate: number;
    isOcr?: boolean;
    removedHeadersFootersCount?: number;
    paragraphPages?: number[];
  }> {
    try {
      onProgress?.({
        message: 'Carregando biblioteca PDF.js (Mozilla) e analisando estrutura...',
        percent: 10,
        stage: 'loading',
      });

      const pdfjsLib = await this.getPdfJs();
      const arrayBuffer = await file.arrayBuffer();

      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(arrayBuffer),
        useSystemFonts: true,
      });

      const pdfDoc = await loadingTask.promise;
      const numPages = pdfDoc.numPages;
      const rawPageEntries: Array<{ pageNum: number; rawStr: string }> = [];

      onProgress?.({
        message: `Lendo ${numPages} página(s) de texto digital...`,
        percent: 25,
        stage: 'reading',
        totalPages: numPages,
      });

      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        const page = await pdfDoc.getPage(pageNum);
        const textContent = await page.getTextContent();

        let pageStr = '';
        let lastY: number | undefined;

        for (const item of textContent.items as any[]) {
          if (!item || typeof item.str !== 'string') continue;
          const str = item.str;

          const currentY = item.transform ? item.transform[5] : undefined;
          if (lastY !== undefined && currentY !== undefined && Math.abs(currentY - lastY) > 5) {
            if (Math.abs(currentY - lastY) > 14) {
              pageStr += '\n\n';
            } else {
              pageStr += '\n';
            }
          } else if (pageStr.length > 0 && !pageStr.endsWith(' ') && !pageStr.endsWith('\n')) {
            pageStr += ' ';
          }

          pageStr += str;
          if (currentY !== undefined) {
            lastY = currentY;
          }
        }

        if (pageStr.trim()) {
          rawPageEntries.push({ pageNum, rawStr: pageStr.trim() });
        }
      }

      // Detecção e remoção estilo Plagius de cabeçalhos/rodapés repetitivos entre páginas (>= 3 páginas)
      let removedHeadersFootersCount = 0;
      const normalizeEdgeKey = (line: string): string =>
        line.trim().replace(/\s+/g, ' ').replace(/\b\d+\b/g, '#').toLowerCase();

      const recurringEdgeKeys = new Set<string>();
      if (numPages >= 3 && rawPageEntries.length >= 3) {
        const edgePageHits = new Map<string, Set<number>>();
        for (const entry of rawPageEntries) {
          const lines = entry.rawStr
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean);
          const candidateIndices = new Set<number>();
          if (lines.length > 0) candidateIndices.add(0);
          if (lines.length > 1) candidateIndices.add(1);
          if (lines.length > 2) candidateIndices.add(lines.length - 1);
          if (lines.length > 3) candidateIndices.add(lines.length - 2);

          for (const idx of candidateIndices) {
            const line = lines[idx];
            if (line.length <= 110 && line.length >= 1) {
              const key = normalizeEdgeKey(line);
              if (key) {
                if (!edgePageHits.has(key)) edgePageHits.set(key, new Set());
                edgePageHits.get(key)!.add(entry.pageNum);
              }
            }
          }
        }

        const minPagesThreshold = Math.max(2, Math.ceil(numPages * 0.45));
        for (const [key, pageSet] of edgePageHits.entries()) {
          if (pageSet.size >= minPagesThreshold) {
            recurringEdgeKeys.add(key);
          }
        }
      }

      const cleanedPageEntries: Array<{ pageNum: number; text: string }> = [];
      for (const entry of rawPageEntries) {
        let pageText = entry.rawStr;
        if (recurringEdgeKeys.size > 0) {
          const lines = entry.rawStr.split(/\r?\n/);
          const filteredLines = lines.filter((rawLine, idx) => {
            const trimmed = rawLine.trim();
            if (!trimmed) return true;
            const isNearEdge = idx <= 2 || idx >= lines.length - 3;
            if (isNearEdge && trimmed.length <= 110 && recurringEdgeKeys.has(normalizeEdgeKey(trimmed))) {
              removedHeadersFootersCount++;
              return false;
            }
            return true;
          });
          pageText = filteredLines.join('\n');
        }
        const cleanedPage = cleanExtractedText(pageText);
        if (cleanedPage) {
          cleanedPageEntries.push({ pageNum: entry.pageNum, text: cleanedPage });
        }
      }

      const rawJoined = cleanedPageEntries.map((e) => e.text).join('\n\n');
      const cleanText = cleanExtractedText(rawJoined);

      // 4.1.1.2I5.6: Se o PDF possui menos de 45 caracteres legíveis, trata-se de documento escaneado
      if (cleanText.length < 45) {
        console.info('[AntiplagiarismService] PDF sem camada de texto selecionável. Ativando fallback OCR Tesseract.js...');
        try {
          const ocrResult = await this.runClientOcrOnPdf(pdfDoc, numPages, onProgress);
          if (ocrResult.text && ocrResult.text.length >= 30) {
            return {
              text: ocrResult.text,
              pagesEstimate: ocrResult.pagesProcessed,
              isOcr: true,
              removedHeadersFootersCount: 0,
              paragraphPages: ocrResult.paragraphPages,
            };
          }
        } catch (ocrErr) {
          console.warn('[AntiplagiarismService] Erro no fallback de OCR:', ocrErr);
        }

        return {
          text: 'O arquivo PDF foi carregado com sucesso. No entanto, o arquivo aparenta ser composto por páginas digitalizadas ou imagens escaneadas sem camada de texto selecionável legível. Por favor, cole o texto do TCC diretamente no campo de texto para prosseguir com a análise.',
          pagesEstimate: numPages,
          isOcr: false,
          removedHeadersFootersCount: 0,
          paragraphPages: [],
        };
      }

      const paragraphPages = this.mapParagraphsToPdfPages(cleanText, cleanedPageEntries, numPages);

      onProgress?.({
        message: 'Texto extraído, cabeçalhos filtrados e páginas mapeadas com sucesso.',
        percent: 100,
        stage: 'complete',
      });

      return {
        text: cleanText,
        pagesEstimate: numPages,
        isOcr: false,
        removedHeadersFootersCount,
        paragraphPages,
      };
    } catch (err: any) {
      console.error('[AntiplagiarismService] Erro ao extrair PDF:', err);
      throw new Error(`Falha ao ler o PDF com PDF.js: ${err?.message || err}`);
    }
  }

  /**
   * 2. Extrai texto puro e limpo de arquivos do Word (.docx) utilizando a biblioteca mammoth.js
   * sob demanda (code splitting).
   */
  static async extractTextFromDocxFile(
    file: File,
    onProgress?: (progress: DocumentExtractionProgress) => void
  ): Promise<{ text: string; pagesEstimate: number }> {
    try {
      onProgress?.({
        message: 'Carregando conversor Mammoth.js para documentos Word OpenXML (.docx)...',
        percent: 20,
        stage: 'loading',
      });

      const mammoth = await this.getMammoth();
      const arrayBuffer = await file.arrayBuffer();

      onProgress?.({
        message: 'Convertendo estruturas do Word em texto puro...',
        percent: 60,
        stage: 'reading',
      });

      const result = await mammoth.extractRawText({ arrayBuffer });
      const cleanText = cleanExtractedText(result.value || '');

      const wordsCount = cleanText.split(/\s+/).filter(Boolean).length;
      const pagesEstimate = Math.max(1, Math.ceil(wordsCount / 280));

      onProgress?.({
        message: 'Documento Word .docx processado com sucesso.',
        percent: 100,
        stage: 'complete',
      });

      if (cleanText.length > 0) {
        return {
          text: cleanText,
          pagesEstimate,
        };
      }

      return {
        text: 'O arquivo .docx foi processado com mammoth.js, mas não continha texto legível.',
        pagesEstimate: 1,
      };
    } catch (err: any) {
      console.error('[AntiplagiarismService] Erro ao extrair DOCX com mammoth.js:', err);
      throw new Error(`Falha ao converter o documento Word .docx com mammoth.js: ${err?.message || err}`);
    }
  }

  /**
   * 4.1.1.23Q.6: Suporte a Formatos Binários Legados (.doc Word 97-2003 OLE/CFBF).
   * Extrai texto limpo de arquivos .doc binários através de decodificação de streams OLE
   * UTF-16LE e CP1252, evitando exceções no Mammoth e alertando o usuário de forma amigável.
   */
  static async extractTextFromDocFile(
    file: File,
    onProgress?: (progress: DocumentExtractionProgress) => void
  ): Promise<{ text: string; pagesEstimate: number; formatNotice: string }> {
    onProgress?.({
      message: 'Identificado formato binário legado Word 97-2003 (.doc). Analisando OLE Compound File...',
      percent: 30,
      stage: 'reading',
    });

    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);

      // Verifica se possui o cabeçalho mágico de arquivo composto OLE CFBF: D0 CF 11 E0 A1 B1 1A E1
      const isOle =
        bytes.length >= 8 &&
        bytes[0] === 0xd0 &&
        bytes[1] === 0xcf &&
        bytes[2] === 0x11 &&
        bytes[3] === 0xe0 &&
        bytes[4] === 0xa1 &&
        bytes[5] === 0xb1 &&
        bytes[6] === 0x1a &&
        bytes[7] === 0xe1;

      let extractedStrings: string[] = [];

      if (isOle) {
        // 1. Extração de trechos em UTF-16LE (2 bytes por caractere)
        const utf16Chars: string[] = [];
        for (let i = 512; i < bytes.length - 1; i += 2) {
          const code = bytes[i] | (bytes[i + 1] << 8);
          // Intervalo de caracteres imprimíveis normais em língua portuguesa/latina
          if ((code >= 0x0020 && code <= 0x024f) || code === 0x000a || code === 0x000d) {
            utf16Chars.push(String.fromCharCode(code));
          } else {
            if (utf16Chars.length >= 6) {
              const run = utf16Chars.join('').trim();
              if (
                run.length >= 8 &&
                !run.includes('Normal.dot') &&
                !run.includes('Microsoft Word') &&
                !run.includes('Times New Roman') &&
                !run.includes('Calibri') &&
                !run.includes('Arial')
              ) {
                extractedStrings.push(run);
              }
            }
            utf16Chars.length = 0;
          }
        }

        // 2. Extração de trechos em ASCII / Windows-1252 (1 byte por caractere)
        const asciiChars: string[] = [];
        for (let i = 512; i < bytes.length; i++) {
          const b = bytes[i];
          if ((b >= 32 && b <= 126) || (b >= 192 && b <= 255) || b === 10 || b === 13) {
            asciiChars.push(String.fromCharCode(b));
          } else {
            if (asciiChars.length >= 10) {
              const run = asciiChars.join('').trim();
              if (
                run.length >= 12 &&
                !run.includes('CompObj') &&
                !run.includes('WordDocument') &&
                !run.includes('SummaryInformation') &&
                !run.includes('DocumentSummaryInformation')
              ) {
                extractedStrings.push(run);
              }
            }
            asciiChars.length = 0;
          }
        }
      } else {
        // Se não for OLE canônico, tenta extração de texto genérica
        const text = new TextDecoder('iso-8859-1').decode(bytes);
        const matches = text.match(/[A-ZÀ-Úa-zà-ú0-9\s.,;:\-()"'!?]{15,}/g);
        if (matches) {
          extractedStrings = matches;
        }
      }

      const joinedText = extractedStrings.join('\n\n');
      const cleanText = cleanExtractedText(joinedText);
      const wordsCount = cleanText.split(/\s+/).filter(Boolean).length;
      const pagesEstimate = Math.max(1, Math.ceil(wordsCount / 280));

      const formatNotice =
        'Arquivo processado a partir do formato binário legado Word 97-2003 (.doc). O texto foi recuperado com sucesso pelo parser OLE da WikiWorldWeb. Para total fidelidade de diagramação e equações, recomendamos salvar o documento no formato moderno .docx (Word 2007+).';

      onProgress?.({
        message: 'Arquivo legado .doc lido com sucesso.',
        percent: 100,
        stage: 'complete',
      });

      return {
        text: cleanText,
        pagesEstimate,
        formatNotice,
      };
    } catch (err: any) {
      console.warn('[AntiplagiarismService] Falha na extração de arquivo .doc legado:', err);
      throw new Error(
        `O arquivo enviado está no formato binário antigo do Word (.doc). Não foi possível converter todas as tabelas e estilos legados. Por favor, abra o arquivo no Word/LibreOffice e clique em "Salvar Como" no formato moderno .docx ou .pdf.`
      );
    }
  }

  /**
   * 3. Roteador inteligente de documentos com suporte a PDF (PDF.js + OCR),
   * DOCX (Mammoth.js), DOC legado (OLE parser) e TXT.
   */
  static async extractTextFromDocument(
    file: File,
    onProgress?: (progress: DocumentExtractionProgress) => void
  ): Promise<{
    text: string;
    pagesEstimate: number;
    format: 'pdf' | 'docx' | 'doc' | 'txt';
    isOcr?: boolean;
    formatNotice?: string;
    removedHeadersFootersCount?: number;
    paragraphPages?: number[];
  }> {
    const name = file.name.toLowerCase();
    const mime = file.type.toLowerCase();

    // 1. Arquivos PDF (.pdf)
    if (name.endsWith('.pdf') || mime.includes('pdf')) {
      const res = await this.extractTextFromPdfFile(file, onProgress);
      return { ...res, format: 'pdf' };
    }

    // 2. Arquivos Word Modernos (.docx)
    if (name.endsWith('.docx') || mime.includes('wordprocessingml')) {
      const res = await this.extractTextFromDocxFile(file, onProgress);
      return { ...res, format: 'docx' };
    }

    // 3. Arquivos Word Legados (.doc)
    if (name.endsWith('.doc') || mime.includes('msword')) {
      const res = await this.extractTextFromDocFile(file, onProgress);
      return { ...res, format: 'doc' };
    }

    // 4. Arquivos de Texto Puro (.txt)
    if (name.endsWith('.txt') || mime.includes('text/plain')) {
      onProgress?.({ message: 'Lendo arquivo de texto puro (.txt)...', percent: 50, stage: 'reading' });
      const raw = await file.text();
      const clean = cleanExtractedText(raw);
      const wordsCount = clean.split(/\s+/).filter(Boolean).length;
      onProgress?.({ message: 'Arquivo de texto lido.', percent: 100, stage: 'complete' });
      return {
        text: clean,
        pagesEstimate: Math.max(1, Math.ceil(wordsCount / 280)),
        format: 'txt',
      };
    }

    // Heurística por cabeçalho binário
    try {
      const sliceBuffer = await file.slice(0, 8).arrayBuffer();
      const header = new Uint8Array(sliceBuffer);
      // PDF: %PDF
      if (header[0] === 0x25 && header[1] === 0x50 && header[2] === 0x44 && header[3] === 0x46) {
        const res = await this.extractTextFromPdfFile(file, onProgress);
        return { ...res, format: 'pdf' };
      }
      // OLE .doc: D0 CF 11 E0
      if (header[0] === 0xd0 && header[1] === 0xcf && header[2] === 0x11 && header[3] === 0xe0) {
        const res = await this.extractTextFromDocFile(file, onProgress);
        return { ...res, format: 'doc' };
      }
      // ZIP .docx: PK..
      if (header[0] === 0x50 && header[1] === 0x4b) {
        const res = await this.extractTextFromDocxFile(file, onProgress);
        return { ...res, format: 'docx' };
      }
    } catch {
      // Ignora
    }

    // Fallback padrão para mammoth
    try {
      const res = await this.extractTextFromDocxFile(file, onProgress);
      return { ...res, format: 'docx' };
    } catch {
      throw new Error(`Formato de arquivo não suportado. Por favor envie um documento no formato PDF (.pdf), Word (.docx) ou Word Legado (.doc).`);
    }
  }

  /**
   * Executa a análise do TCC chamando o backend Node.js (/api/antiplagiarism/analyze)
   * de forma gratuita (autenticação Firebase Auth opcional), com fallback inteligente
   * para consulta pública direta no cliente e engine heurística local.
   */
  static async analyzeTcc(params: {
    text: string;
    title?: string;
    studentName?: string;
    advisorName?: string;
    advisorEmail?: string;
    advisorUid?: string;
    course?: string;
    referenceText?: string;
    referenceTitle?: string;
    referenceDocuments?: Array<{ title: string; text: string }>;
    paragraphPages?: number[];
    pdfPagesCount?: number;
    removedHeadersFootersCount?: number;
    options?: {
      similarityAlertThreshold?: number;
      abntStrictMode?: boolean;
      geminiDeepSemantic?: boolean;
      enableParaphraseDetection?: boolean;
      checkSelfPlagiarism?: boolean;
      checkReferencesNbr6023?: boolean;
      excludeReferencesFromScore?: boolean;
      checkStylometryAndConsistency?: boolean;
      ignoredDomains?: string[];
    };
  }): Promise<AntiplagiarismReport> {
    const {
      text,
      title = 'Trabalho de Conclusão de Curso (TCC)',
      studentName,
      advisorName,
      advisorEmail,
      advisorUid,
      course,
      referenceText,
      referenceTitle,
      referenceDocuments,
      paragraphPages,
      pdfPagesCount,
      removedHeadersFootersCount,
      options,
    } = params;

    const auth = getAuthSafe();
    let idToken: string | null = null;
    if (auth?.currentUser) {
      try {
        idToken = await auth.currentUser.getIdToken();
      } catch (tokErr) {
        console.warn('[AntiplagiarismService] Não foi possível obter idToken:', tokErr);
      }
    }

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (idToken) {
        headers['Authorization'] = `Bearer ${idToken}`;
      }

      const response = await fetch('/api/antiplagiarism/analyze', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          text,
          title,
          studentName,
          advisorName,
          advisorEmail,
          advisorUid,
          course,
          referenceText,
          referenceTitle,
          referenceDocuments,
          paragraphPages,
          pdfPagesCount,
          removedHeadersFootersCount,
          options,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data && data.report) {
          return data.report as AntiplagiarismReport;
        }
      } else {
        const errJson = await response.json().catch(() => null);
        const errMsg = errJson?.error || `Falha do servidor (HTTP ${response.status})`;
        console.warn(`[AntiplagiarismService] Erro retornado pela API (${response.status}):`, errMsg);
        if (response.status === 429 || response.status === 413) {
          throw new Error(errMsg);
        }
      }
    } catch (e: any) {
      if (
        e?.message &&
        (e.message.includes('Limite') || e.message.includes('extenso'))
      ) {
        throw e;
      }
      console.warn('[AntiplagiarismService] Backend indisponível; ativando verificação pública gratuita direta no navegador:', e);
    }

    // Fallback gratuito direto contra bases acadêmicas públicas CORS-compatíveis (Wikipédia, Crossref, OpenAlex, DOAJ)
    return this.runFreePublicClientAnalysis(params, !idToken);
  }

  /**
   * Salva o relatório de auditoria antiplágio no Firestore (coleção antiplagiarism_reports).
   * Campos obrigatórios: userUid, título, data, motor usado, fontes consultadas, score e parágrafos.
   */
  static async saveReportToFirestore(
    report: AntiplagiarismReport,
    meta?: {
      userUid?: string;
      userEmail?: string;
      advisorEmail?: string;
      advisorUid?: string;
    }
  ): Promise<string> {
    const db = getDbSafe();
    if (!db) {
      throw new Error('Banco de dados Firestore não inicializado.');
    }
    const auth = getAuthSafe();
    const currentUid = meta?.userUid || auth?.currentUser?.uid || report.userUid;
    if (!currentUid) {
      throw new Error('Usuário não autenticado. Faça login para salvar o relatório no Firestore.');
    }

    const reportId = report.id || `report-${Date.now()}`;
    const reportRef = doc(db, 'antiplagiarism_reports', reportId);

    const stripUndefined = (val: any): any => {
      if (val === undefined) return null;
      if (val === null || typeof val !== 'object') return val;
      if (Array.isArray(val)) return val.map(stripUndefined);
      const out: Record<string, any> = {};
      for (const [k, v] of Object.entries(val)) {
        if (v !== undefined) {
          out[k] = stripUndefined(v);
        }
      }
      return out;
    };

    const docPayload = stripUndefined({
      id: reportId,
      userUid: currentUid,
      userEmail: meta?.userEmail || auth?.currentUser?.email || report.userEmail || '',
      advisorEmail: meta?.advisorEmail || report.advisorEmail || '',
      advisorUid: meta?.advisorUid || report.advisorUid || '',
      título: report.tccTitle || 'Trabalho de Conclusão de Curso (TCC)',
      title: report.tccTitle || 'Trabalho de Conclusão de Curso (TCC)',
      data: report.analyzedAt || new Date().toISOString(),
      analyzedAt: report.analyzedAt || new Date().toISOString(),
      motorUsado: report.engineLabel || report.usedEngine || 'deterministic_shingles_sources',
      usedEngine: report.usedEngine || 'deterministic_shingles_sources',
      fontesConsultadas: report.groundingWebSources || [],
      fontesConsultadasCount: report.webGroundingSourcesCount || (report.groundingWebSources?.length ?? 0),
      queriedSourcesStatus: report.queriedSourcesStatus || [],
      score: report.overallSimilarityScore ?? null,
      weightedSimilarityScore: report.weightedSimilarityScore ?? null,
      originalityScore: report.originalityScore ?? null,
      averageLexicalOverlapScore: report.averageLexicalOverlapScore ?? null,
      riskLevel: report.riskLevel,
      advisorAttentionCount: report.advisorAttentionCount,
      abntIssuesCount: report.abntIssuesCount,
      parágrafos: report.paragraphs,
      paragraphs: report.paragraphs,
      abntCrossReferenceAudit: report.abntCrossReferenceAudit || null,
      abntCaseConsistency: report.abntCaseConsistency || null,
      stylometry: report.stylometry || null,
      referenceComparisonSummary: report.referenceComparisonSummary || null,
      ignoredDomains: report.ignoredDomains || [],
      selfDuplicationPairs: report.selfDuplicationPairs || [],
      studentName: report.studentName || '',
      advisorName: report.advisorName || '',
      course: report.course || '',
      totalWords: report.totalWords,
      totalParagraphs: report.totalParagraphs,
      pdfPagesCount: report.pdfPagesCount ?? null,
      removedHeadersFootersCount: report.removedHeadersFootersCount ?? null,
      rankedSources: report.rankedSources || [],
      isFreeGuestMode: Boolean(report.isFreeGuestMode),
      executiveSummary: report.executiveSummary,
      generalRecommendations: report.generalRecommendations,
      optionsUsed: report.optionsUsed || null,
      updatedAt: new Date().toISOString(),
    });

    try {
      await setDoc(reportRef, docPayload, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `antiplagiarism_reports/${reportId}`);
    }
    return reportId;
  }

  /**
   * Atualiza o fluxo de revisão interativa do orientador (status e comentário por parágrafo)
   * em um relatório existente no Firestore, respeitando as regras de segurança para autor,
   * orientador verificado ou administrador.
   */
  static async updateReportParagraphReview(
    reportId: string,
    paragraphs: ParagraphAnalysisItem[]
  ): Promise<void> {
    const db = getDbSafe();
    if (!db || !reportId) {
      throw new Error('Firestore não inicializado ou ID de relatório ausente.');
    }

    const stripUndefined = (val: any): any => {
      if (val === undefined) return null;
      if (val === null || typeof val !== 'object') return val;
      if (Array.isArray(val)) return val.map(stripUndefined);
      const out: Record<string, any> = {};
      for (const [k, v] of Object.entries(val)) {
        if (v !== undefined) {
          out[k] = stripUndefined(v);
        }
      }
      return out;
    };

    const cleanParagraphs = stripUndefined(paragraphs);
    const reportRef = doc(db, 'antiplagiarism_reports', reportId);

    try {
      await updateDoc(reportRef, {
        paragraphs: cleanParagraphs,
        parágrafos: cleanParagraphs,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `antiplagiarism_reports/${reportId}`);
    }
  }

  /**
   * Busca histórico de relatórios no Firestore para o usuário atual,
   * orientador indicado (e-mail verificado / advisorUid) ou administradores.
   */
  static async fetchUserReports(
    userUid: string,
    userEmail?: string,
    isAdmin = false
  ): Promise<AntiplagiarismReport[]> {
    const db = getDbSafe();
    if (!db || !userUid) return [];

    try {
      const reportsCol = collection(db, 'antiplagiarism_reports');
      const queries = isAdmin
        ? [query(reportsCol, limit(50))]
        : [
            query(reportsCol, where('userUid', '==', userUid), limit(50)),
            query(reportsCol, where('advisorUid', '==', userUid), limit(50)),
            ...(userEmail && userEmail.trim()
              ? [query(reportsCol, where('advisorEmail', '==', userEmail.trim()), limit(50))]
              : []),
          ];

      const snapshots = await Promise.all(
        queries.map((q) =>
          getDocs(q).catch((qErr) => {
            console.warn('[AntiplagiarismService] Consulta parcial de histórico ignorada:', qErr?.message || qErr);
            return null;
          })
        )
      );

      const seenIds = new Set<string>();
      const reports: AntiplagiarismReport[] = [];

      for (const snap of snapshots) {
        if (!snap) continue;
        snap.forEach((d) => {
          if (seenIds.has(d.id)) return;
          seenIds.add(d.id);
          const data = d.data() as any;
          reports.push({
            id: d.id,
            analyzedAt: data.data || data.analyzedAt || new Date().toISOString(),
            tccTitle: data.título || data.title || 'TCC sem título',
            studentName: data.studentName,
            advisorName: data.advisorName,
            advisorEmail: data.advisorEmail,
            advisorUid: data.advisorUid,
            course: data.course,
            userUid: data.userUid,
            userEmail: data.userEmail,
            totalWords: data.totalWords || 0,
            totalParagraphs: data.totalParagraphs || (Array.isArray(data.parágrafos) ? data.parágrafos.length : 0),
            pdfPagesCount: data.pdfPagesCount ?? undefined,
            removedHeadersFootersCount: data.removedHeadersFootersCount ?? undefined,
            rankedSources: Array.isArray(data.rankedSources) ? data.rankedSources : undefined,
            isFreeGuestMode: Boolean(data.isFreeGuestMode),
            overallSimilarityScore: typeof data.score === 'number' ? data.score : (data.overallSimilarityScore ?? null),
            weightedSimilarityScore: data.weightedSimilarityScore ?? data.score ?? null,
            originalityScore: data.originalityScore ?? null,
            averageLexicalOverlapScore: data.averageLexicalOverlapScore ?? null,
            riskLevel: data.riskLevel || 'baixo',
            advisorAttentionCount: data.advisorAttentionCount || 0,
            abntIssuesCount: data.abntIssuesCount || 0,
            paragraphs: data.parágrafos || data.paragraphs || [],
            executiveSummary: data.executiveSummary || '',
            generalRecommendations: data.generalRecommendations || [],
            usedEngine: data.usedEngine || 'deterministic_shingles_sources',
            engineLabel: data.motorUsado || data.engineLabel,
            groundingWebSources: data.fontesConsultadas || data.groundingWebSources || [],
            webGroundingSourcesCount: data.fontesConsultadasCount || 0,
            queriedSourcesStatus: data.queriedSourcesStatus || [],
            abntCrossReferenceAudit: data.abntCrossReferenceAudit || undefined,
            abntCaseConsistency: data.abntCaseConsistency || undefined,
            stylometry: data.stylometry || undefined,
            referenceComparisonSummary: data.referenceComparisonSummary || undefined,
            ignoredDomains: Array.isArray(data.ignoredDomains) ? data.ignoredDomains : [],
            selfDuplicationPairs: data.selfDuplicationPairs || [],
            optionsUsed: data.optionsUsed,
          });
        });
      }

      return reports.sort((a, b) => new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime());
    } catch (err) {
      console.warn('[AntiplagiarismService] Erro ao recuperar histórico no Firestore:', err);
      return [];
    }
  }

  /**
   * Exclui um relatório do histórico no Firestore.
   */
  static async deleteReport(reportId: string): Promise<void> {
    const db = getDbSafe();
    if (!db || !reportId) return;
    const reportRef = doc(db, 'antiplagiarism_reports', reportId);
    try {
      await deleteDoc(reportRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `antiplagiarism_reports/${reportId}`);
    }
  }

  /**
   * Verificação gratuita direta no navegador contra bases científicas/web abertas (Wikipédia PT/EN, Crossref, OpenAlex, DOAJ)
   * + comparação multi-PDF quando o servidor backend não estiver disponível.
   */
  static async runFreePublicClientAnalysis(
    params: {
      text: string;
      title?: string;
      studentName?: string;
      advisorName?: string;
      course?: string;
      referenceText?: string;
      referenceTitle?: string;
      referenceDocuments?: Array<{ title: string; text: string }>;
      paragraphPages?: number[];
      pdfPagesCount?: number;
      removedHeadersFootersCount?: number;
      options?: {
        similarityAlertThreshold?: number;
        abntStrictMode?: boolean;
        geminiDeepSemantic?: boolean;
        enableParaphraseDetection?: boolean;
        checkSelfPlagiarism?: boolean;
        checkReferencesNbr6023?: boolean;
        excludeReferencesFromScore?: boolean;
        checkStylometryAndConsistency?: boolean;
        ignoredDomains?: string[];
      };
    },
    isFreeGuestMode = true
  ): Promise<AntiplagiarismReport> {
    const {
      text,
      title = 'Trabalho de Conclusão de Curso (TCC)',
      studentName,
      advisorName,
      course,
      referenceText,
      referenceTitle = 'Documento-Base de Comparação',
      referenceDocuments = [],
      paragraphPages = [],
      pdfPagesCount,
      removedHeadersFootersCount,
      options = {},
    } = params;

    const abntStrictMode = options.abntStrictMode !== false;
    const enableParaphraseDetection = options.enableParaphraseDetection !== false;
    const checkSelfPlagiarism = options.checkSelfPlagiarism !== false;
    const checkReferencesNbr6023 = options.checkReferencesNbr6023 !== false;
    const excludeReferencesFromScore = options.excludeReferencesFromScore !== false;
    const checkStylometryAndConsistency = options.checkStylometryAndConsistency !== false;
    const similarityAlertThreshold =
      typeof options.similarityAlertThreshold === 'number' ? options.similarityAlertThreshold : 15;
    const ignoredDomains = Array.isArray(options.ignoredDomains) ? options.ignoredDomains : [];

    const rawParagraphs = text
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 20);

    if (rawParagraphs.length === 0) {
      return this.runLocalHeuristicAnalysis(params);
    }

    let searchOffset = 0;
    const taggedParagraphs = rawParagraphs.map((pText, idx) => {
      const foundPos = text.indexOf(pText, searchOffset);
      if (foundPos !== -1) searchOffset = foundPos + pText.length;
      const secClass = excludeReferencesFromScore
        ? classifyPreTextualOrReferencesParagraph(pText, text, foundPos)
        : { excluded: false };
      const mappedPage =
        paragraphPages[idx] && paragraphPages[idx] >= 1
          ? paragraphPages[idx]
          : typeof pdfPagesCount === 'number' && pdfPagesCount > 1
          ? Math.min(pdfPagesCount, Math.max(1, Math.ceil(((idx + 1) / rawParagraphs.length) * pdfPagesCount)))
          : undefined;
      return {
        id: `p-${idx + 1}`,
        paragraphNumber: idx + 1,
        pageNumber: mappedPage,
        text: pText,
        isExcludedSection: secClass.excluded,
        excludedSectionReason: secClass.reason,
      };
    });

    const queries = extractSearchQueriesFromDocument(title, taggedParagraphs);
    const activeQueries = queries.length > 0 ? queries.slice(0, 3) : [title];

    const dedup = (items: SourceQueryResult[]): SourceQueryResult[] => {
      const seen = new Set<string>();
      const out: SourceQueryResult[] = [];
      for (const item of items) {
        const key = (item.url || item.title || '').trim().toLowerCase();
        if (!key || seen.has(key)) continue;
        seen.add(key);
        out.push(item);
      }
      return out;
    };

    const runMulti = async (
      fn: (q: string) => Promise<{ sources: SourceQueryResult[]; error?: string; latencyMs: number }>
    ) => {
      const s = Date.now();
      const responses = await Promise.all(activeQueries.map((q) => fn(q)));
      const combined = dedup(responses.flatMap((r) => r.sources));
      const errs = responses.map((r) => r.error).filter(Boolean);
      return {
        sources: combined,
        error: combined.length === 0 && errs.length > 0 ? errs[0] : undefined,
        latencyMs: Date.now() - s,
      };
    };

    const [wikiPtRes, wikiEnRes, crossrefRes, openalexRes, doajRes] = await Promise.all([
      runMulti((q) => fetchWikipediaPtSources(q, 3)),
      runMulti((q) => fetchWikipediaEnSources(q, 3)),
      runMulti((q) => fetchCrossrefSources(q, 3)),
      runMulti((q) => fetchOpenAlexSources(q, 3)),
      runMulti((q) => fetchDoajSources(q, 3)),
    ]);

    const sourceStatusList: SourceStatusReport[] = [
      {
        source: 'wikipedia',
        displayName: 'Wikipédia Lusófona (MediaWiki pt.wikipedia.org)',
        status: wikiPtRes.error ? 'failed' : wikiPtRes.sources.length > 0 ? 'success' : 'no_matches',
        itemsCount: wikiPtRes.sources.length,
        error: wikiPtRes.error,
        latencyMs: wikiPtRes.latencyMs,
      },
      {
        source: 'wikipedia_en',
        displayName: 'Wikipedia English (MediaWiki en.wikipedia.org)',
        status: wikiEnRes.error ? 'failed' : wikiEnRes.sources.length > 0 ? 'success' : 'no_matches',
        itemsCount: wikiEnRes.sources.length,
        error: wikiEnRes.error,
        latencyMs: wikiEnRes.latencyMs,
      },
      {
        source: 'crossref',
        displayName: 'Crossref (DOIs, Títulos e Resumos Acadêmicos)',
        status: crossrefRes.error ? 'failed' : crossrefRes.sources.length > 0 ? 'success' : 'no_matches',
        itemsCount: crossrefRes.sources.length,
        error: crossrefRes.error,
        latencyMs: crossrefRes.latencyMs,
      },
      {
        source: 'openalex',
        displayName: 'OpenAlex (Base Global de Artigos Científicos)',
        status: openalexRes.error ? 'failed' : openalexRes.sources.length > 0 ? 'success' : 'no_matches',
        itemsCount: openalexRes.sources.length,
        error: openalexRes.error,
        latencyMs: openalexRes.latencyMs,
      },
      {
        source: 'doaj',
        displayName: 'DOAJ (Periódicos Científicos de Acesso Aberto)',
        status: doajRes.error ? 'failed' : doajRes.sources.length > 0 ? 'success' : 'no_matches',
        itemsCount: doajRes.sources.length,
        error: doajRes.error,
        latencyMs: doajRes.latencyMs,
      },
    ];

    const customRefs: Array<{ title: string; text: string }> = [
      ...(typeof referenceText === 'string' && referenceText.trim().length >= 25
        ? [{ title: referenceTitle.trim() || 'Documento-Base de Comparação', text: referenceText.slice(0, 150000).trim() }]
        : []),
      ...referenceDocuments
        .filter((d) => d && typeof d.text === 'string' && d.text.trim().length >= 25)
        .slice(0, 4)
        .map((d, idx) => ({
          title: (d.title || `Documento-Base PDF #${idx + 1}`).trim().slice(0, 180),
          text: d.text.slice(0, 150000).trim(),
        })),
    ];

    const aggregatedSources: SourceQueryResult[] = [
      ...wikiPtRes.sources,
      ...wikiEnRes.sources,
      ...crossrefRes.sources,
      ...openalexRes.sources,
      ...doajRes.sources,
    ];

    if (customRefs.length > 0) {
      for (const refItem of [...customRefs].reverse()) {
        aggregatedSources.unshift({
          sourceName: 'Documento-Base de Referência Fornecido',
          sourceType: 'custom_reference',
          title: refItem.title,
          content: refItem.text,
        });
      }
      sourceStatusList.push({
        source: 'custom_reference',
        displayName: `Comparação Direta (${customRefs.map((r) => r.title.slice(0, 24)).join(', ')})`,
        status: 'success',
        itemsCount: customRefs.length,
        latencyMs: 1,
      });
    }

    const filteredSources = filterSourcesByIgnoredDomains(dedup(aggregatedSources), ignoredDomains);
    if (filteredSources.length === 0) {
      return this.runLocalHeuristicAnalysis(params);
    }

    const preparedSources: PreparedSourceDocument[] = filteredSources.map((src) =>
      prepareSourceDocument(src.title, src.content, src.url, src.sourceType, 5, 4, {
        doi: src.doi,
        publishedYear: src.publishedYear,
        authors: src.authors,
      })
    );

    const deterministicAnalyses = taggedParagraphs.map((p) => {
      if (p.isExcludedSection) {
        const words = tokenizeWords(normalizeText(p.text));
        return {
          paragraphId: p.id,
          paragraphNumber: p.paragraphNumber,
          originalText: p.text,
          normalizedText: normalizeText(p.text),
          wordCount: words.length,
          shingleCount: 0,
          containmentPercent: 0,
          jaccardPercent: 0,
          lexicalOverlapPercent: 0,
          shingle3Percent: 0,
          isLegitimateCitation: false,
          isExcludedSection: true,
          excludedSectionReason: p.excludedSectionReason,
          citationType: 'none' as const,
          matchingExcerpts: [],
          matchedSources: [],
          characteristicPhrases: [],
          sentences: [],
        };
      }
      return analyzeParagraphDeterministically(p.id, p.paragraphNumber, p.text, preparedSources, 5, 4);
    });

    const pageMap = new Map<number, number>();
    taggedParagraphs.forEach((tp) => {
      if (tp.pageNumber) pageMap.set(tp.paragraphNumber, tp.pageNumber);
    });

    const bodyForDup = taggedParagraphs.filter((p) => !p.isExcludedSection);
    const selfDupResult = checkSelfPlagiarism
      ? detectInternalSelfDuplication(bodyForDup, 45)
      : { pairs: [], byParagraphNumber: new Map() };

    const abntCrossReferenceAudit = checkReferencesNbr6023
      ? auditAbntCitationsAndReferences(text)
      : undefined;

    const stylometryAudit = checkStylometryAndConsistency
      ? analyzeStylometryAndConsistency(text, taggedParagraphs)
      : undefined;
    const shiftMap = new Map(
      (stylometryAudit?.stylometry.stylisticShiftParagraphs || []).map((s) => [s.paragraphNumber, s])
    );

    const { overallSimilarityScore, totalWords } = calculateWeightedOverallSimilarity(
      deterministicAnalyses,
      excludeReferencesFromScore
    );
    const originalityScore = Math.max(0, 100 - overallSimilarityScore);

    let lexSum = 0;
    let lexWords = 0;
    for (const d of deterministicAnalyses) {
      if (!d.isLegitimateCitation && !d.isExcludedSection) {
        lexSum += (d.lexicalOverlapPercent || 0) * d.wordCount;
        lexWords += d.wordCount;
      }
    }
    const averageLexicalOverlapScore = lexWords > 0 ? Math.round(lexSum / lexWords) : 0;

    let advisorAttentionCount = 0;
    let abntIssuesCount = 0;
    let criticalCount = 0;
    const criticalThreshold = Math.max(30, similarityAlertThreshold * 1.8);
    const warningThreshold = similarityAlertThreshold;

    const finalParagraphs: ParagraphAnalysisItem[] = deterministicAnalyses.map((d) => {
      const hasQuotes = /["“][^"”]{5,}["”]/.test(d.originalText);
      const hasPage = /p\.\s*\d+|pp\.\s*\d+-\d+/i.test(d.originalText);
      const hasAnyCitation = d.citationType !== 'none';
      const selfDup = selfDupResult.byParagraphNumber.get(d.paragraphNumber) || null;
      const effectiveLex = enableParaphraseDetection ? d.lexicalOverlapPercent : 0;
      const effectiveShingle3 = enableParaphraseDetection ? d.shingle3Percent : 0;
      const shiftItem = shiftMap.get(d.paragraphNumber);

      let status: ParagraphStatus = 'regular';
      let issueType: ParagraphAnalysisItem['issueType'] = 'nenhum';
      let description = 'Parágrafo com redação autoral e conformidade textual.';
      let advisorNote = 'Redação satisfatória para leitura do orientador.';
      let suggestedCorrection = d.originalText;
      let abntRule = 'ABNT NBR 10520 / NBR 6023';

      if (d.isExcludedSection) {
        description = d.excludedSectionReason || 'Elemento pré-textual ou referência bibliográfica excluída do cálculo.';
        advisorNote = 'Trecho preservado para auditoria formal NBR 6023 e desconsiderado do score.';
        abntRule = 'ABNT NBR 6023';
      } else if (d.isLegitimateCitation) {
        description = `Citação textual direta legítima (${d.citationDetails?.author}, ${d.citationDetails?.year}, p. ${d.citationDetails?.page}). Isenta de plágio segundo a NBR 10520.`;
        advisorNote = 'Citação regular conforme ABNT NBR 10520.';
        abntRule = 'ABNT NBR 10520 - Citações diretas com autoria, ano e página';
      } else if (d.containmentPercent >= criticalThreshold) {
        status = 'risco_plagio_critico';
        issueType = 'copia_literal_suspeita';
        description = `Elevada contenção textual (${d.containmentPercent}% >= limite ${criticalThreshold}%) detectada sem citação formal entre aspas.`;
        advisorNote = 'Exigir inclusão de aspas e indicação da publicação de origem com página.';
        suggestedCorrection = `"${d.originalText}" (AUTOR, ano, p. xx).`;
        abntRule = 'ABNT NBR 10520 - Item 5.1 / Código de Ética Acadêmica';
        criticalCount++;
      } else if (abntStrictMode && hasQuotes && !hasPage) {
        status = 'inconformidade_abnt';
        issueType = 'citacao_direta_sem_pagina';
        description = 'Citação textual direta sem indicação da página de origem (NBR 10520 item 5.1).';
        advisorNote = 'Solicitar ao aluno a página exata da publicação consultada.';
        suggestedCorrection = d.originalText.replace(/(\((?:[A-ZÀ-Ú\s;&.\-]+),\s*(?:19|20)\d{2}[a-z]?)(\))/g, '$1, p. xx$2');
        abntRule = 'ABNT NBR 10520 - Item 5.1';
        abntIssuesCount++;
      } else if (abntStrictMode && hasQuotes && d.wordCount > 45) {
        status = 'inconformidade_abnt';
        issueType = 'citacao_longa_sem_recuo';
        description = 'Citação direta longa (> 3 linhas) mantida com aspas no corpo do texto.';
        advisorNote = 'Formatar em bloco isolado com recuo de 4 cm, fonte reduzida e sem aspas.';
        suggestedCorrection = `[Recuo 4cm, fonte 10, espaçamento simples, sem aspas]:\n${d.originalText.replace(/["“”]/g, '')}`;
        abntRule = 'ABNT NBR 10520 - Item 5.3';
        abntIssuesCount++;
      } else if (d.containmentPercent >= warningThreshold) {
        status = 'atencao_orientador';
        issueType = 'possivel_parafrase_nao_atribuida';
        description = `Contenção de ${d.containmentPercent}% detectada frente às fontes consultadas.`;
        advisorNote = 'Verificar se houve paráfrase ou aproveitamento de fonte externa sem atribuição.';
        suggestedCorrection = `${d.originalText} (AUTOR, ano).`;
        abntRule = 'ABNT NBR 10520 - Item 5.2';
        advisorAttentionCount++;
      } else if (enableParaphraseDetection && !hasAnyCitation && (effectiveLex >= 48 || effectiveShingle3 >= 25)) {
        status = 'atencao_orientador';
        issueType = 'possivel_parafrase_nao_atribuida';
        description = `Indício de paráfrase em mosaico sem atribuição de fonte (radicais: ${effectiveLex}%, k=3: ${effectiveShingle3}%).`;
        advisorNote = 'Avaliar se o trecho reescreve ideias de fonte consultada sem citar o autor.';
        suggestedCorrection = `Segundo Autor (ano), ${d.originalText.charAt(0).toLowerCase() + d.originalText.slice(1)}`;
        abntRule = 'ABNT NBR 10520 - Item 5.2';
        advisorAttentionCount++;
      } else if (checkSelfPlagiarism && selfDup && selfDup.similarityPercent >= 55) {
        status = 'atencao_orientador';
        issueType = 'autoplagio_duplicacao_interna';
        description = `Duplicação interna detectada (${selfDup.similarityPercent}% com § ${selfDup.otherParagraphNumber}).`;
        advisorNote = `Revisar redundância textual em relação ao parágrafo § ${selfDup.otherParagraphNumber}.`;
        abntRule = 'Coesão e Originalidade Acadêmica';
        advisorAttentionCount++;
      }

      return {
        id: d.paragraphId,
        paragraphNumber: d.paragraphNumber,
        pageNumber: pageMap.get(d.paragraphNumber),
        excerpt: d.originalText,
        wordCount: d.wordCount,
        status,
        issueType,
        description,
        advisorNote,
        suggestedCorrection,
        abntRule,
        similarityPercentage: d.containmentPercent,
        containmentPercent: d.containmentPercent,
        jaccardPercent: d.jaccardPercent,
        lexicalOverlapPercent: effectiveLex,
        shingle3Percent: effectiveShingle3,
        selfDuplicationMatch: selfDup,
        citationType: d.citationType,
        isLegitimateCitation: d.isLegitimateCitation,
        isExcludedSection: d.isExcludedSection || false,
        excludedSectionReason: d.excludedSectionReason,
        stylometryAnomaly: Boolean(shiftItem),
        stylometryNote: shiftItem?.reason,
        reviewStatus: 'pending' as const,
        citationDetails: d.citationDetails,
        matchingExcerpts: d.matchingExcerpts,
        characteristicPhrases: d.characteristicPhrases,
        matchedSourceHint: d.matchedSources.length > 0 ? d.matchedSources[0].title : undefined,
        matchedSources: d.matchedSources.map((ms) => ({
          title: ms.title,
          url: ms.url || '',
          similarityPercent: ms.containmentPercent,
          similarity: ms.containmentPercent,
          domain: extractSourceDomainLabel(ms.url, ms.title),
          sourceType: ms.sourceType,
          doi: ms.doi,
          publishedYear: ms.publishedYear,
          authors: ms.authors,
        })),
        sentences: d.sentences,
      };
    });

    const rankedSources = buildRankedSourcesFromParagraphs(finalParagraphs);

    let referenceComparisonSummary: ReferenceComparisonSummary | undefined;
    if (customRefs.length > 0) {
      const refMatches = deterministicAnalyses
        .map((d) => d.matchedSources.find((m) => m.sourceType === 'custom_reference'))
        .filter((m): m is NonNullable<typeof m> => Boolean(m));
      const maxC = refMatches.reduce((mx, m) => Math.max(mx, m.containmentPercent), 0);
      const avgC =
        refMatches.length > 0
          ? Math.round(refMatches.reduce((sum, m) => sum + m.containmentPercent, 0) / refMatches.length)
          : 0;
      const totalRefWords = customRefs.reduce((sum, d) => sum + d.text.split(/\s+/).filter(Boolean).length, 0);
      referenceComparisonSummary = {
        referenceTitle:
          customRefs.length === 1 ? customRefs[0].title : `${customRefs.length} documentos-base comparados`,
        referenceWordCount: totalRefWords,
        matchedParagraphsCount: refMatches.length,
        maxContainmentPercent: maxC,
        avgContainmentPercent: avgC,
      };
    }

    let riskLevel: PlagiarismRiskLevel = 'baixo';
    if (criticalCount > 0 || overallSimilarityScore >= criticalThreshold) {
      riskLevel = 'critico';
    } else if (abntIssuesCount > 3 || overallSimilarityScore >= similarityAlertThreshold) {
      riskLevel = 'alto';
    } else if (
      advisorAttentionCount > 2 ||
      overallSimilarityScore >= Math.max(5, similarityAlertThreshold * 0.5) ||
      averageLexicalOverlapScore >= 45
    ) {
      riskLevel = 'moderado';
    }

    const groundingWebSources: MatchedWebSource[] = filteredSources
      .filter((s) => s.url)
      .map((s) => ({
        title: s.title,
        url: s.url!,
        snippet: s.content.slice(0, 180),
        domain: extractSourceDomainLabel(s.url, s.sourceName),
        sourceType: s.sourceType,
        publishedYear: s.publishedYear,
        doi: s.doi,
        authors: s.authors,
      }));

    return {
      id: `report-free-${Date.now()}`,
      analyzedAt: new Date().toISOString(),
      tccTitle: title,
      studentName,
      advisorName,
      course,
      isFreeGuestMode,
      totalWords,
      totalParagraphs: finalParagraphs.length,
      pdfPagesCount,
      removedHeadersFootersCount,
      overallSimilarityScore,
      weightedSimilarityScore: overallSimilarityScore,
      originalityScore,
      averageLexicalOverlapScore,
      riskLevel,
      advisorAttentionCount,
      abntIssuesCount,
      paragraphs: finalParagraphs,
      rankedSources,
      executiveSummary: `Verificação gratuita estilo Plagius concluída diretamente no navegador (${finalParagraphs.length} parágrafos${pdfPagesCount ? `, ${pdfPagesCount} páginas PDF` : ''}, ${totalWords} palavras). Similaridade global ponderada (k=5): ${overallSimilarityScore}%, originalidade autoral de ${originalityScore}% e sobreposição por radicais de ${averageLexicalOverlapScore}%. Fontes públicas consultadas: Wikipédia PT/EN, Crossref, OpenAlex e DOAJ.`,
      generalRecommendations: [
        'Conferir paginação em todas as citações diretas curtas (ABNT NBR 10520).',
        'Formatar citações diretas longas (> 3 linhas) com recuo de 4 cm e sem aspas.',
        ...(abntCrossReferenceAudit && abntCrossReferenceAudit.missingInReferences.length > 0
          ? [`Incluir nas Referências (NBR 6023) ${abntCrossReferenceAudit.missingInReferences.length} obra(s) citada(s) no texto.`]
          : []),
      ],
      usedEngine: 'deterministic_shingles_sources',
      engineLabel: 'Verificação Gratuita Plagius-Style (Cliente Web + 5 Bases Abertas)',
      isFallback: false,
      webGroundingSourcesCount: groundingWebSources.length,
      groundingWebSources,
      queriedSourcesStatus: sourceStatusList,
      abntCrossReferenceAudit,
      abntCaseConsistency: stylometryAudit?.abntCaseConsistency,
      stylometry: stylometryAudit?.stylometry,
      referenceComparisonSummary,
      ignoredDomains,
      selfDuplicationPairs: selfDupResult.pairs,
      optionsUsed: {
        similarityAlertThreshold,
        abntStrictMode,
        geminiDeepSemantic: options.geminiDeepSemantic !== false,
        enableParaphraseDetection,
        checkSelfPlagiarism,
        checkReferencesNbr6023,
        excludeReferencesFromScore,
        checkStylometryAndConsistency,
        ignoredDomains,
        hasCustomReference: customRefs.length > 0,
      },
    };
  }

  /**
   * Engine heurística local de conformidade ABNT, estilometria, comparação direta com
   * documento-base (quando fornecido), autoplágio interno e auditoria NBR 10520 <-> NBR 6023.
   */
  static runLocalHeuristicAnalysis(params: {
    text: string;
    title?: string;
    studentName?: string;
    advisorName?: string;
    course?: string;
    referenceText?: string;
    referenceTitle?: string;
    referenceDocuments?: Array<{ title: string; text: string }>;
    paragraphPages?: number[];
    pdfPagesCount?: number;
    removedHeadersFootersCount?: number;
    options?: {
      similarityAlertThreshold?: number;
      abntStrictMode?: boolean;
      geminiDeepSemantic?: boolean;
      enableParaphraseDetection?: boolean;
      checkSelfPlagiarism?: boolean;
      checkReferencesNbr6023?: boolean;
      excludeReferencesFromScore?: boolean;
      checkStylometryAndConsistency?: boolean;
      ignoredDomains?: string[];
    };
  }): AntiplagiarismReport {
    const {
      text,
      title = 'Trabalho de Conclusão de Curso (TCC)',
      studentName,
      advisorName,
      course,
      referenceText,
      referenceTitle = 'Documento-Base de Comparação',
      referenceDocuments = [],
      paragraphPages = [],
      pdfPagesCount,
      removedHeadersFootersCount,
      options = {},
    } = params;

    const abntStrictMode = options.abntStrictMode !== false;
    const enableParaphraseDetection = options.enableParaphraseDetection !== false;
    const checkSelfPlagiarism = options.checkSelfPlagiarism !== false;
    const checkReferencesNbr6023 = options.checkReferencesNbr6023 !== false;
    const excludeReferencesFromScore = options.excludeReferencesFromScore !== false;
    const checkStylometryAndConsistency = options.checkStylometryAndConsistency !== false;
    const similarityAlertThreshold = typeof options.similarityAlertThreshold === 'number' ? options.similarityAlertThreshold : 15;

    const safeReferenceText =
      typeof referenceText === 'string' && referenceText.trim().length >= 25
        ? referenceText.slice(0, 150000).trim()
        : '';
    const safeReferenceTitle =
      typeof referenceTitle === 'string' && referenceTitle.trim()
        ? referenceTitle.trim().slice(0, 180)
        : 'Documento-Base de Comparação';

    const extraCustomRefs = (referenceDocuments || [])
      .filter((d) => d && typeof d.text === 'string' && d.text.trim().length >= 25)
      .slice(0, 4)
      .map((d, idx) =>
        prepareSourceDocument(
          (d.title || `Documento-Base PDF #${idx + 1}`).trim().slice(0, 180),
          d.text.slice(0, 150000).trim(),
          undefined,
          'custom_reference',
          5,
          4
        )
      );

    const customRefPrepared = safeReferenceText
      ? prepareSourceDocument(safeReferenceTitle, safeReferenceText, undefined, 'custom_reference', 5, 4)
      : null;

    const allCustomRefSources = [
      ...(customRefPrepared ? [customRefPrepared] : []),
      ...extraCustomRefs,
    ];

    const rawParagraphs = text
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 25);

    let searchOffset = 0;
    const tagged = rawParagraphs.map((p, idx) => {
      const foundPos = text.indexOf(p, searchOffset);
      if (foundPos !== -1) searchOffset = foundPos + p.length;
      const secClass = excludeReferencesFromScore
        ? classifyPreTextualOrReferencesParagraph(p, text, foundPos)
        : { excluded: false };
      const mappedPage =
        paragraphPages[idx] && paragraphPages[idx] >= 1
          ? paragraphPages[idx]
          : typeof pdfPagesCount === 'number' && pdfPagesCount > 1
          ? Math.min(pdfPagesCount, Math.max(1, Math.ceil(((idx + 1) / rawParagraphs.length) * pdfPagesCount)))
          : undefined;
      return {
        id: `p-${idx + 1}-${Date.now().toString(36)}`,
        paragraphNumber: idx + 1,
        pageNumber: mappedPage,
        text: p,
        isExcludedSection: secClass.excluded,
        excludedSectionReason: secClass.reason,
      };
    });

    const bodyForDup = tagged.filter((p) => !p.isExcludedSection);
    const selfDupResult = checkSelfPlagiarism
      ? detectInternalSelfDuplication(bodyForDup, 45)
      : { pairs: [], byParagraphNumber: new Map() };

    const abntCrossReferenceAudit = checkReferencesNbr6023
      ? auditAbntCitationsAndReferences(text)
      : undefined;

    const stylometryAudit = checkStylometryAndConsistency
      ? analyzeStylometryAndConsistency(text, tagged)
      : undefined;
    const shiftMap = new Map(
      (stylometryAudit?.stylometry.stylisticShiftParagraphs || []).map((s) => [s.paragraphNumber, s])
    );

    const paragraphs: ParagraphAnalysisItem[] = [];
    const customRefAnalysesForScore: ReturnType<typeof analyzeParagraphDeterministically>[] = [];
    const customRefMatchedContainments: number[] = [];
    let advisorAttentionCount = 0;
    let abntIssuesCount = 0;
    let criticalCount = 0;

    tagged.forEach((item, idx) => {
      const paragraph = item.text;
      const pNum = item.paragraphNumber;
      const words = paragraph.split(/\s+/).filter(Boolean).length;
      const shiftItem = shiftMap.get(pNum);

      if (item.isExcludedSection) {
        const norm = normalizeText(paragraph);
        paragraphs.push({
          id: item.id,
          paragraphNumber: pNum,
          pageNumber: item.pageNumber,
          excerpt: paragraph,
          wordCount: tokenizeWords(norm).length || words,
          status: 'regular',
          issueType: 'nenhum',
          description: item.excludedSectionReason || 'Elemento pré-textual ou referência bibliográfica excluída do cálculo.',
          advisorNote: 'Trecho preservado apenas para auditoria formal NBR 6023 e desconsiderado na taxa de plágio.',
          suggestedCorrection: paragraph,
          abntRule: 'ABNT NBR 6023 (Seção de Referências / Pré-textuais)',
          similarityPercentage: 0,
          containmentPercent: 0,
          lexicalOverlapPercent: 0,
          shingle3Percent: 0,
          selfDuplicationMatch: null,
          citationType: 'none',
          isLegitimateCitation: false,
          isExcludedSection: true,
          excludedSectionReason: item.excludedSectionReason,
          stylometryAnomaly: false,
          reviewStatus: 'pending',
          characteristicPhrases: [],
          matchingExcerpts: [],
          matchedSources: [],
          sentences: [],
        });
        return;
      }

      let status: ParagraphStatus = 'regular';
      let issueType: ParagraphAnalysisItem['issueType'] = 'nenhum';
      let description = 'Parágrafo com boa estrutura dissertativa e conformidade textual.';
      let advisorNote = 'Redação satisfatória para leitura do orientador.';
      let suggestedCorrection = paragraph;
      let abntRule = 'ABNT NBR 10520 & NBR 6023';

      const peerSources = tagged
        .filter((peer, pIdx) => pIdx !== idx && !peer.isExcludedSection)
        .map((peer) =>
          prepareSourceDocument(
            `Parágrafo interno § ${peer.paragraphNumber}`,
            peer.text,
            undefined,
            'self_duplication',
            5,
            4
          )
        );
      if (allCustomRefSources.length > 0) {
        peerSources.unshift(...allCustomRefSources);
      }

      const det = analyzeParagraphDeterministically(item.id, pNum, paragraph, peerSources, 5, 4);
      const customMatch = det.matchedSources.find((m) => m.sourceType === 'custom_reference');
      if (allCustomRefSources.length > 0) {
        customRefAnalysesForScore.push({
          ...det,
          containmentPercent: customMatch ? customMatch.containmentPercent : 0,
        });
        if (customMatch && customMatch.containmentPercent > 0) {
          customRefMatchedContainments.push(customMatch.containmentPercent);
        }
      }

      const legitCitation = detectLegitimateAbntCitation(paragraph);
      const characteristicPhrases = extractCharacteristicPhrases(paragraph);
      const selfDup = selfDupResult.byParagraphNumber.get(pNum) || null;

      const hasQuotes = /["“][^"”]{8,}["”]/.test(paragraph);
      const hasPage = /p\.\s*\d+|pp\.\s*\d+-\d+/i.test(paragraph);
      const hasCitation = det.citationType !== 'none';
      const isLongQuote = words > 45 && hasQuotes;
      const customContainment = customMatch ? customMatch.containmentPercent : 0;

      if (legitCitation.isLegitimate && det.isLegitimateCitation) {
        status = 'regular';
        issueType = 'nenhum';
        description = `Citação textual direta legítima (${legitCitation.author}, ${legitCitation.year}, p. ${legitCitation.page}). Isenta de plágio conforme NBR 10520.`;
        advisorNote = 'Citação devidamente referenciada com autor, ano e página conforme NBR 10520.';
        suggestedCorrection = paragraph;
        abntRule = 'ABNT NBR 10520 - Citações diretas com autoria, ano e página';
      } else if (customContainment >= Math.max(30, similarityAlertThreshold * 1.8)) {
        status = 'risco_plagio_critico';
        issueType = 'copia_literal_suspeita';
        description = `Elevada contenção literal (${customContainment}%) em relação ao documento-base "${customMatch?.title || safeReferenceTitle}" sem citação direta entre aspas.`;
        advisorNote = `Exigir atribuição formal ou reescrita integral frente ao documento-base "${customMatch?.title || safeReferenceTitle}".`;
        suggestedCorrection = `"${paragraph}" (AUTOR, ano, p. xx).`;
        abntRule = 'ABNT NBR 10520 - Item 5.1 / Código de Ética Acadêmica';
        criticalCount++;
      } else if (abntStrictMode && hasQuotes && !hasPage) {
        status = 'inconformidade_abnt';
        issueType = 'citacao_direta_sem_pagina';
        description = 'Citação textual direta sem indicação da página de origem (NBR 10520 item 5.1).';
        advisorNote = 'Solicitar ao aluno a página exata da publicação consultada para a citação literal.';
        suggestedCorrection = paragraph.replace(/(\((?:[A-ZÀ-Ú\s;&.\-]+),\s*(?:19|20)\d{2}[a-z]?)(\))/g, '$1, p. xx$2');
        abntRule = 'ABNT NBR 10520 - Item 5.1 (Obrigatoriedade de indicação da página em citações diretas)';
        abntIssuesCount++;
      } else if (isLongQuote) {
        status = 'inconformidade_abnt';
        issueType = 'citacao_longa_sem_recuo';
        description = 'Citação direta com mais de 3 linhas apresentada no corpo do texto.';
        advisorNote = 'Exigir a formatação em bloco separado com recuo de 4 cm da margem esquerda e fonte reduzida.';
        suggestedCorrection = `[Recuo 4cm, fonte 10, espaçamento simples, sem aspas]:\n${paragraph.replace(/["“”]/g, '')}`;
        abntRule = 'ABNT NBR 10520 - Item 5.3 (Citações com mais de 3 linhas destacadas)';
        abntIssuesCount++;
      } else if (customContainment >= similarityAlertThreshold) {
        status = 'atencao_orientador';
        issueType = 'possivel_parafrase_nao_atribuida';
        description = `Contenção de ${customContainment}% detectada frente ao documento-base "${customMatch?.title || safeReferenceTitle}".`;
        advisorNote = 'Verificar se houve aproveitamento de trechos do documento-base sem citação adequada.';
        suggestedCorrection = `${paragraph} (AUTOR, ano).`;
        abntRule = 'ABNT NBR 10520 - Item 5.2 (Citações indiretas)';
        advisorAttentionCount++;
      } else if (checkSelfPlagiarism && selfDup && selfDup.similarityPercent >= 50) {
        status = 'atencao_orientador';
        issueType = 'autoplagio_duplicacao_interna';
        description = `Duplicação interna detectada (${selfDup.similarityPercent}% de similaridade com o parágrafo § ${selfDup.otherParagraphNumber}).`;
        advisorNote = `Revisar redundância ou repetição de conteúdo em relação ao parágrafo § ${selfDup.otherParagraphNumber}.`;
        suggestedCorrection = paragraph;
        abntRule = 'Coesão e Originalidade Acadêmica (Redundância / Autoplágio Interno)';
        advisorAttentionCount++;
      } else if (
        !hasCitation &&
        words > 40 &&
        /(segundo|afirma|constatou-se|pesquisas demonstram|sabe-se que|teoria|dados comprovam|estudos indicam)/i.test(paragraph)
      ) {
        status = 'atencao_orientador';
        issueType = 'sem_citacao';
        description = 'Afirmação factual ou teórica categórica desprovida de atribuição de fonte ou autoria.';
        advisorNote = 'Verificar se o estudante coletou esse dado em pesquisa empírica ou se omitiu a citação do autor.';
        suggestedCorrection = `${paragraph} (AUTOR, ano, p. xx).`;
        abntRule = 'ABNT NBR 10520 - Item 4 (Regra geral de apresentação de citações em documentos)';
        advisorAttentionCount++;
      } else if (
        words > 55 &&
        !hasCitation &&
        /(inteligência artificial|aprendizado de máquina|redes neurais|transformação digital|algoritmo|processamento de linguagem)/i.test(paragraph)
      ) {
        status = 'atencao_orientador';
        issueType = 'possivel_parafrase_nao_atribuida';
        description = 'Paráfrase de literatura técnica especializada sem citação de autoria no parágrafo.';
        advisorNote = 'Recomendar citação indireta de autoridade no tema no início ou fim do parágrafo.';
        suggestedCorrection = `De acordo com Autor (ano), ${paragraph.charAt(0).toLowerCase() + paragraph.slice(1)}`;
        abntRule = 'ABNT NBR 10520 - Item 5.2 (Citações indiretas no texto acadêmico)';
        advisorAttentionCount++;
      }

      paragraphs.push({
        id: item.id,
        paragraphNumber: pNum,
        pageNumber: item.pageNumber,
        excerpt: paragraph,
        wordCount: words,
        status,
        issueType,
        description,
        advisorNote,
        suggestedCorrection,
        abntRule,
        similarityPercentage: det.isLegitimateCitation ? 0 : allCustomRefSources.length > 0 ? customContainment : null,
        containmentPercent: det.isLegitimateCitation ? 0 : allCustomRefSources.length > 0 ? customContainment : null,
        lexicalOverlapPercent: enableParaphraseDetection ? det.lexicalOverlapPercent : 0,
        shingle3Percent: enableParaphraseDetection ? det.shingle3Percent : 0,
        selfDuplicationMatch: selfDup,
        citationType: det.citationType,
        isLegitimateCitation: det.isLegitimateCitation,
        isExcludedSection: false,
        stylometryAnomaly: Boolean(shiftItem),
        stylometryNote: shiftItem?.reason,
        reviewStatus: 'pending',
        citationDetails: det.isLegitimateCitation
          ? {
              author: legitCitation.author,
              year: legitCitation.year,
              page: legitCitation.page,
              quotedText: legitCitation.quotedText,
            }
          : undefined,
        characteristicPhrases,
        matchingExcerpts: det.matchingExcerpts,
        matchedSourceHint: det.matchedSources.length > 0 ? det.matchedSources[0].title : undefined,
        matchedSources: det.matchedSources.map((ms) => ({
          title: ms.title,
          url: ms.url || '',
          similarityPercent: ms.containmentPercent,
          similarity: ms.containmentPercent,
          domain: ms.sourceType === 'custom_reference' ? 'Documento-Base' : ms.title,
          sourceType: ms.sourceType,
          doi: ms.doi,
          publishedYear: ms.publishedYear,
          authors: ms.authors,
        })),
        sentences: det.sentences,
      });
    });

    const rankedSources = buildRankedSourcesFromParagraphs(paragraphs);
    const totalWords = text.split(/\s+/).filter(Boolean).length;

    let referenceComparisonSummary: ReferenceComparisonSummary | undefined;
    let overallSimilarityScore: number | null = null;
    let originalityScore: number | null = null;

    if (allCustomRefSources.length > 0) {
      const weighted = calculateWeightedOverallSimilarity(customRefAnalysesForScore, excludeReferencesFromScore);
      overallSimilarityScore = weighted.overallSimilarityScore;
      originalityScore = Math.max(0, 100 - overallSimilarityScore);
      const maxC = customRefMatchedContainments.reduce((m, v) => Math.max(m, v), 0);
      const avgC =
        customRefMatchedContainments.length > 0
          ? Math.round(customRefMatchedContainments.reduce((a, b) => a + b, 0) / customRefMatchedContainments.length)
          : 0;
      const totalCustomWords =
        (safeReferenceText ? safeReferenceText.split(/\s+/).filter(Boolean).length : 0) +
        (referenceDocuments || []).reduce((acc, d) => acc + (d?.text ? d.text.split(/\s+/).filter(Boolean).length : 0), 0);
      referenceComparisonSummary = {
        referenceTitle: allCustomRefSources.length === 1 ? allCustomRefSources[0].title : `${allCustomRefSources.length} documentos-base comparados`,
        referenceWordCount: totalCustomWords,
        matchedParagraphsCount: customRefMatchedContainments.length,
        maxContainmentPercent: maxC,
        avgContainmentPercent: avgC,
      };
    }

    let riskLevel: PlagiarismRiskLevel = 'baixo';
    if (criticalCount > 0 || (overallSimilarityScore !== null && overallSimilarityScore >= Math.max(30, similarityAlertThreshold * 1.8))) {
      riskLevel = 'critico';
    } else if (abntIssuesCount > 5 || advisorAttentionCount > 4 || (overallSimilarityScore !== null && overallSimilarityScore >= similarityAlertThreshold)) {
      riskLevel = 'alto';
    } else if (abntIssuesCount > 2 || advisorAttentionCount > 2 || selfDupResult.pairs.length > 0) {
      riskLevel = 'moderado';
    }

    const recommendations: string[] = [
      'Adicionar paginação específica em todas as citações textuais diretas curtas (NBR 10520).',
      'Formatar citações diretas longas (> 3 linhas) em parágrafo recuado a 4 cm, tamanho 10, sem aspas.',
      'Inserir as fontes de dados nos parágrafos conceituais apontados na auditoria do orientador.',
    ];
    if (abntCrossReferenceAudit && abntCrossReferenceAudit.missingInReferences.length > 0) {
      recommendations.push(
        `Incluir na seção de Referências (NBR 6023) ${abntCrossReferenceAudit.missingInReferences.length} obra(s) citada(s) no texto sem entrada bibliográfica correspondente.`
      );
    }
    if (stylometryAudit?.abntCaseConsistency && !stylometryAudit.abntCaseConsistency.isConsistent) {
      recommendations.push(stylometryAudit.abntCaseConsistency.note);
    }
    if (selfDupResult.pairs.length > 0) {
      recommendations.push(
        `Revisar ${selfDupResult.pairs.length} par(es) de parágrafos com sobreposição interna detectada no documento.`
      );
    }

    return {
      id: `report-heuristic-${Date.now()}`,
      analyzedAt: new Date().toISOString(),
      tccTitle: title,
      studentName,
      advisorName,
      course,
      totalWords,
      totalParagraphs: paragraphs.length,
      pdfPagesCount,
      removedHeadersFootersCount,
      overallSimilarityScore,
      weightedSimilarityScore: overallSimilarityScore,
      originalityScore,
      averageLexicalOverlapScore: null,
      riskLevel,
      advisorAttentionCount,
      abntIssuesCount,
      paragraphs,
      rankedSources,
      executiveSummary: `O TCC "${title}" foi auditado pelo motor heurístico local de conformidade ABNT e estilometria (${paragraphs.length} parágrafos). Foram identificadas ${abntIssuesCount} inconformidades formais (NBR 10520) e ${advisorAttentionCount} trechos que requerem atenção direta do orientador.${selfDupResult.pairs.length > 0 ? ` Detectado(s) ${selfDupResult.pairs.length} par(es) com repetição interna.` : ''}${referenceComparisonSummary ? ` Comparação direta com "${referenceComparisonSummary.referenceTitle}": ${referenceComparisonSummary.matchedParagraphsCount} parágrafo(s) coincidente(s) (máx. ${referenceComparisonSummary.maxContainmentPercent}%).` : ' A similaridade textual externa web não foi verificada nesta modalidade offline.'}`,
      generalRecommendations: recommendations,
      usedEngine: 'heuristic_syntax',
      engineLabel: allCustomRefSources.length > 0
        ? 'Análise Heurística Local + Estilometria + Comparação Direta (Offline)'
        : 'Análise Heurística Local ABNT + Estilometria + Autoplágio Interno (Offline)',
      isFallback: true,
      fallbackReason:
        'Motor de IA e busca externa indisponíveis ou sem retorno de rede. A auditoria verificou regras sintáticas ABNT (NBR 10520/6023), estilometria e duplicação interna.',
      webGroundingSourcesCount: allCustomRefSources.length,
      groundingWebSources: allCustomRefSources.map((r) => ({
        title: r.title,
        url: '',
        snippet: r.words.slice(0, 32).join(' ').slice(0, 180),
        domain: 'Documento-Base Fornecido',
        sourceType: 'custom_reference',
      })),
      abntCrossReferenceAudit,
      abntCaseConsistency: stylometryAudit?.abntCaseConsistency,
      stylometry: stylometryAudit?.stylometry,
      referenceComparisonSummary,
      ignoredDomains: options.ignoredDomains || [],
      selfDuplicationPairs: selfDupResult.pairs,
      optionsUsed: {
        similarityAlertThreshold,
        abntStrictMode,
        geminiDeepSemantic: options.geminiDeepSemantic !== false,
        enableParaphraseDetection,
        checkSelfPlagiarism,
        checkReferencesNbr6023,
        excludeReferencesFromScore,
        checkStylometryAndConsistency,
        ignoredDomains: options.ignoredDomains || [],
        hasCustomReference: allCustomRefSources.length > 0,
      },
    };
  }

  /**
   * Retorna um exemplo de TCC acadêmico para testes imediatos.
   */
  static getSampleTccText(): {
    title: string;
    student: string;
    advisor: string;
    course: string;
    content: string;
  } {
    return {
      title: 'A Aplicação de Inteligência Artificial e Processamento de Linguagem Natural na Gestão de Conhecimento Universitário',
      student: 'Lucas Ribeiro dos Santos',
      advisor: 'Profa. Dra. Mariana Helena Vasconcelos',
      course: 'Ciência da Computação & Sistemas de Informação',
      content: `O avanço recente dos modelos de linguagem em grande escala (LLMs) provocou transformações profundas na maneira como organizações acadêmicas e bibliotecas universitárias gerenciam seu acervo. A capacidade de indexar dados não estruturados permite que pesquisadores recuperem conceitos complexos em frações de segundo.

Conforme preceitua a literatura contemporânea: "A inteligência artificial generativa não substitui o pensamento crítico humano, mas atua como um amplificador cognitivo sem precedentes na pesquisa acadêmica" (VASCONCELOS, 2024). Essa perspectiva evidencia a necessidade de integrar ferramentas de IA com rigor metodológico.

Pesquisas recentes comprovam que mais de setenta por cento dos pesquisadores utilizam assistentes virtuais para sumarização bibliográfica diária. Contudo, a ausência de diretrizes éticas institucionais eleva a probabilidade de alucinações e distorções conceituais no referencial teórico.

De acordo com a teoria da difusão de inovações, a aceitação de novas tecnologias em instituições de ensino depende substancialmente da facilidade de uso percebida e da compatibilidade com valores acadêmicos pré-existentes (ROGERS, 2003, p. 112). A capacitação contínua do corpo docente surge como pilar indispensável para uma transição sustentável.

"O conhecimento tácito, quando submetido a algoritmos de processamento de linguagem natural, passa por um processo de codificação que pode perder nuances contextuais cruciais caso não haja supervisão direta de especialistas humanos no domínio de estudo." (NONAKA; TAKEUCHI, 2021). Esse desafio demanda arquiteturas híbridas de aprendizagem contínua.

A adoção de repositórios abertos e enciclopédias colaborativas orientadas a princípios de transparência, como a WikiWorldWeb, ilustra perfeitamente como a descentralização do saber e a conformidade estrita com normas da ABNT fortalecem o ecossistema educacional brasileiro.`,
    };
  }
}
