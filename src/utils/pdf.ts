import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const MIN_EXTRACTED_TEXT_LENGTH = 20;

function isPdfFile(file: File): boolean {
  const hasPdfExtension = file.name.toLowerCase().endsWith('.pdf');
  const hasPdfMimeType = file.type === 'application/pdf' || file.type === '';

  return hasPdfExtension && hasPdfMimeType;
}

function hasTextString(item: unknown): item is { str: string } {
  return typeof item === 'object' && item !== null && 'str' in item && typeof (item as { str: unknown }).str === 'string';
}

export async function extractTextFromPdf(file: File): Promise<string> {
  if (!isPdfFile(file)) {
    throw new Error('Selecione um arquivo PDF válido.');
  }

  const buffer = await file.arrayBuffer();
  const pdf = await getDocument({ data: buffer }).promise;
  const pages: string[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item) => (hasTextString(item) ? item.str.trim() : ''))
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    page.cleanup();

    if (pageText) {
      pages.push(pageText);
    }
  }

  const finalText = pages.join('\n\n').trim();
  await pdf.destroy();

  if (finalText.length < MIN_EXTRACTED_TEXT_LENGTH) {
    throw new Error('Não foi possível extrair texto deste PDF. Ele pode ser um PDF escaneado ou baseado em imagem.');
  }

  return finalText;
}
