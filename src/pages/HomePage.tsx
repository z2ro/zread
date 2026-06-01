import { useMemo, useState } from 'react';
import { Button } from '../components/Button';
import { Library } from '../components/Library';
import { PdfImporter } from '../components/PdfImporter';
import { SettingsPanel } from '../components/SettingsPanel';
import type { ReadingSettings, SavedText } from '../types/reading';
import { tokenizeText } from '../utils/reading';

interface HomePageProps {
  settings: ReadingSettings;
  library: SavedText[];
  onSettingsChange: (settings: ReadingSettings) => void;
  onStart: (title: string, content: string) => void;
  onOpenSaved: (item: SavedText) => void;
}

export function HomePage({ settings, library, onSettingsChange, onStart, onOpenSaved }: HomePageProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [pdfError, setPdfError] = useState('');
  const wordCount = useMemo(() => tokenizeText(content).length, [content]);
  const canStart = wordCount > 0;

  const handlePdfTextExtracted = (text: string, extractedTitle?: string) => {
    setContent(text);
    setPdfError('');
    if (extractedTitle) {
      setTitle(extractedTitle);
    }
  };

  return (
    <main className="app-shell home-page">
      <section className="hero card">
        <p className="eyebrow">zread · MVP de leitura dinâmica</p>
        <h1>Cole um texto e treine leitura em RSVP.</h1>
        <p className="hero-copy">
          Leia uma palavra por vez, ajuste a velocidade durante a sessão e salve automaticamente seus textos no navegador.
        </p>
      </section>

      <section className="card editor-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Novo texto</p>
            <h2>Preparar leitura</h2>
          </div>
          <span className="pill">{wordCount} palavras</span>
        </div>

        <label className="field-label">
          Título opcional
          <input
            type="text"
            placeholder="Ex.: Artigo sobre produtividade"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>

        <PdfImporter onTextExtracted={handlePdfTextExtracted} onError={setPdfError} />
        {pdfError ? <p className="form-error" role="alert">{pdfError}</p> : null}

        <label className="field-label">
          Texto
          <textarea
            placeholder="Cole aqui o texto que você quer ler..."
            value={content}
            onChange={(event) => setContent(event.target.value)}
          />
        </label>

        <div className="form-actions">
          <Button type="button" variant="primary" disabled={!canStart} onClick={() => onStart(title, content)}>
            Começar leitura
          </Button>
          <p className="muted">Configuração inicial: {settings.wpm} WPM.</p>
        </div>
      </section>

      <SettingsPanel settings={settings} onChange={onSettingsChange} />
      <Library items={library} onOpen={onOpenSaved} />
    </main>
  );
}
