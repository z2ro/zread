import * as pdfjsLib from 'pdfjs-dist';
// pdfjs-dist 5.x publishes the browser worker as an ESM `.mjs` file; Vite turns `?url` into a served asset URL.
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const MIN_EXTRACTED_TEXT_LENGTH = 20;
const PDF_ERROR_CODES = new Set(['INVALID_FILE_TYPE', 'NO_EXTRACTABLE_TEXT', 'PDF_EXTRACTION_FAILED']);

function isPdfFile(file: File | undefined): file is File {
  return Boolean(file && file.type === 'application/pdf' && file.name.toLowerCase().endsWith('.pdf'));
}

function hasTextString(item: unknown): item is { str: string } {
  return typeof item === 'object' && item !== null && 'str' in item && typeof (item as { str: unknown }).str === 'string';
}

function isKnownPdfError(error: unknown): error is Error {
  return error instanceof Error && PDF_ERROR_CODES.has(error.message);
}

function logPdfSetup(): void {
  console.info('[zread:pdf] PDF.js setup', {
    version: pdfjsLib.version,
    workerSrc: pdfjsLib.GlobalWorkerOptions.workerSrc,
  });
}

logPdfSetup();

export async function extractTextFromPdf(file: File): Promise<string> {
  if (!isPdfFile(file)) {
    console.warn('[zread:pdf] Invalid PDF file selected', {
      name: file?.name,
      type: file?.type,
      size: file?.size,
    });
    throw new Error('INVALID_FILE_TYPE');
  }

  console.info('[zread:pdf] Starting PDF extraction', {
    name: file.name,
    size: file.size,
    type: file.type,
  });

  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      useWorkerFetch: false,
      isEvalSupported: false,
      useSystemFonts: true,
    });

    const pdf = await loadingTask.promise;
    const pages: string[] = [];

    console.info('[zread:pdf] PDF loaded', {
      name: file.name,
      pages: pdf.numPages,
      workerSrc: pdfjsLib.GlobalWorkerOptions.workerSrc,
    });

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => (hasTextString(item) ? item.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

      console.debug('[zread:pdf] Page extracted', {
        name: file.name,
        pageNumber,
        characters: pageText.length,
      });

      page.cleanup();

      if (pageText) {
        pages.push(pageText);
      }
    }

    const finalText = pages.join('\n\n').trim();
    await pdf.destroy();

    console.info('[zread:pdf] PDF extraction finished', {
      name: file.name,
      pages: pages.length,
      characters: finalText.length,
    });

    if (!finalText || finalText.length < MIN_EXTRACTED_TEXT_LENGTH) {
      throw new Error('NO_EXTRACTABLE_TEXT');
    }

    return finalText;
  } catch (error) {
    console.error('[zread:pdf] PDF extraction failed', {
      name: file.name,
      size: file.size,
      workerSrc: pdfjsLib.GlobalWorkerOptions.workerSrc,
      error,
    });

    if (isKnownPdfError(error)) {
      throw error;
    }

    throw new Error('PDF_EXTRACTION_FAILED', { cause: error });
  }
}
