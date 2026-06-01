import { useRef, useState, type ChangeEvent } from 'react';
import { extractTextFromPdf } from '../utils/pdf';
import { Button } from './Button';

type ImportStatus = 'idle' | 'loading' | 'success' | 'error';

interface PdfImporterProps {
  onTextExtracted: (text: string, title?: string) => void;
  onError: (message: string) => void;
}

function titleFromPdfName(fileName: string): string {
  return fileName.replace(/\.pdf$/i, '').trim();
}

function getFriendlyError(error: unknown): string {
  const fallback = 'Não foi possível ler este PDF. Tente outro arquivo ou cole o texto manualmente.';

  if (!(error instanceof Error) || !error.message) {
    return fallback;
  }

  if (error.message.startsWith('Selecione') || error.message.startsWith('Não foi possível extrair texto')) {
    return error.message;
  }

  return fallback;
}

export function PdfImporter({ onTextExtracted, onError }: PdfImporterProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<ImportStatus>('idle');
  const [fileName, setFileName] = useState('');

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    setFileName(file.name);
    setStatus('loading');

    try {
      const text = await extractTextFromPdf(file);
      setStatus('success');
      onTextExtracted(text, titleFromPdfName(file.name));
    } catch (error) {
      const message = getFriendlyError(error);
      setStatus('error');
      onError(message);
    }
  };

  return (
    <section className={`pdf-importer pdf-importer-${status}`} aria-label="Importar PDF">
      <div>
        <p className="eyebrow">Importar PDF</p>
        <h3>Use um PDF textual</h3>
        <p className="muted">O arquivo é processado localmente no navegador. Nenhum upload é feito.</p>
        {fileName ? <p className="file-name">Arquivo: {fileName}</p> : null}
        {status === 'loading' ? <p className="status-message">Extraindo texto do PDF...</p> : null}
        {status === 'success' ? <p className="status-message success-message">Texto extraído e inserido no editor.</p> : null}
        {status === 'error' ? <p className="status-message error-message">Não foi possível importar este PDF.</p> : null}
      </div>

      <input ref={inputRef} className="visually-hidden" type="file" accept="application/pdf,.pdf" onChange={handleFileChange} />
      <Button type="button" onClick={() => inputRef.current?.click()} disabled={status === 'loading'}>
        {status === 'loading' ? 'Importando...' : 'Selecionar PDF'}
      </Button>
    </section>
  );
}
