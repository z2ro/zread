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
  onOpenLegacyReader: (item: SavedText) => void;
}

export function HomePage({ settings, library, onSettingsChange, onStart, onOpenSaved, onOpenLegacyReader }: HomePageProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const wordCount = useMemo(() => tokenizeText(content).length, [content]);
  const canStart = wordCount > 0;

  const handlePdfTextExtracted = (text: string, extractedTitle?: string) => {
    setContent(text);
    if (extractedTitle) {
      setTitle(extractedTitle);
    }
  };

  const handlePdfError = (message: string) => {
    console.warn('[zread:pdf] Import error shown to user:', message);
  };

  return (
    <main className="app-shell home-page">
      <section className="hero card">
        <p className="eyebrow">zread · estudo por capítulos</p>
        <h1>Transforme textos em capítulos para explorar, estudar e revisar.</h1>
        <p className="hero-copy">
          Cole texto ou importe PDF, organize em capítulos e escolha o modo adequado: visão geral, compreensão profunda ou revisão.
        </p>
      </section>

      <section className="card editor-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Novo texto</p>
            <h2>Preparar material</h2>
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

        <PdfImporter onTextExtracted={handlePdfTextExtracted} onError={handlePdfError} />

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
            Organizar capítulos
          </Button>
          <p className="muted">Depois você escolherá entre Explorar, Estudar e Revisar. Configuração atual: {settings.wpm} WPM.</p>
        </div>
      </section>

      <SettingsPanel settings={settings} onChange={onSettingsChange} />
      <Library items={library} onOpen={onOpenSaved} onOpenLegacyReader={onOpenLegacyReader} />
    </main>
  );
}
