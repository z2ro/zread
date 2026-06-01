import { useRef, useState, type ChangeEvent } from 'react';
import { extractTextFromPdf } from '../utils/pdf';
import { Button } from './Button';

type ImportStatus = 'idle' | 'loading' | 'success' | 'error';
type PdfErrorKind = 'invalid' | 'empty' | 'technical' | 'unknown';

interface PdfImporterProps {
  onTextExtracted: (text: string, title?: string) => void;
  onError: (message: string) => void;
}

interface PdfErrorMessage {
  kind: PdfErrorKind;
  title: string;
  description: string;
}

const PDF_ERROR_MESSAGES: Record<string, PdfErrorMessage> = {
  INVALID_FILE_TYPE: {
    kind: 'invalid',
    title: 'PDF inválido',
    description: 'Selecione um arquivo PDF válido.',
  },
  NO_EXTRACTABLE_TEXT: {
    kind: 'empty',
    title: 'PDF sem texto extraível',
    description: 'Não foi possível extrair texto deste PDF. Ele pode ser escaneado, protegido ou baseado em imagem.',
  },
  PDF_EXTRACTION_FAILED: {
    kind: 'technical',
    title: 'Falha técnica na leitura',
    description: 'Não foi possível ler este PDF. Tente outro arquivo ou cole o texto manualmente.',
  },
};

function titleFromPdfName(fileName: string): string {
  return fileName.replace(/\.pdf$/i, '').trim();
}

function getPdfErrorMessage(error: unknown): PdfErrorMessage {
  if (error instanceof Error && PDF_ERROR_MESSAGES[error.message]) {
    return PDF_ERROR_MESSAGES[error.message];
  }

  return {
    kind: 'unknown',
    title: 'Erro inesperado',
    description: 'Erro inesperado ao importar PDF.',
  };
}

export function PdfImporter({ onTextExtracted, onError }: PdfImporterProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<ImportStatus>('idle');
  const [fileName, setFileName] = useState('');
  const [errorMessage, setErrorMessage] = useState<PdfErrorMessage | null>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    setFileName(file.name);
    setErrorMessage(null);
    setStatus('loading');

    try {
      const text = await extractTextFromPdf(file);
      setStatus('success');
      onTextExtracted(text, titleFromPdfName(file.name));
    } catch (error) {
      const nextErrorMessage = getPdfErrorMessage(error);
      setStatus('error');
      setErrorMessage(nextErrorMessage);
      onError(nextErrorMessage.description);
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
        {status === 'error' && errorMessage ? (
          <div className={`pdf-error pdf-error-${errorMessage.kind}`} role="alert">
            <strong>{errorMessage.title}</strong>
            <p>{errorMessage.description}</p>
          </div>
        ) : null}
      </div>

      <input ref={inputRef} className="visually-hidden" type="file" accept="application/pdf,.pdf" onChange={handleFileChange} />
      <Button type="button" onClick={() => inputRef.current?.click()} disabled={status === 'loading'}>
        {status === 'loading' ? 'Importando...' : 'Selecionar PDF'}
      </Button>
    </section>
  );
}
