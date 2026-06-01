import { Button } from '../components/Button';
import { SettingsPanel } from '../components/SettingsPanel';
import { useReader } from '../hooks/useReader';
import type { ReadingSettings } from '../types/reading';
import { formatDuration } from '../utils/reading';

interface ReaderPageProps {
  title: string;
  content: string;
  settings: ReadingSettings;
  onSettingsChange: (settings: ReadingSettings) => void;
  onExit: () => void;
  onFinish: (elapsedMs: number) => void;
}

export function ReaderPage({ title, content, settings, onSettingsChange, onExit, onFinish }: ReaderPageProps) {
  const reader = useReader({ text: content, settings, onFinish });
  const currentPosition = Math.min(reader.currentIndex + 1, reader.tokens.length);

  return (
    <main className="reader-shell">
      <header className="reader-header">
        <Button type="button" variant="ghost" onClick={onExit}>
          ← Sair
        </Button>
        <div>
          <p className="eyebrow">Leitura em andamento</p>
          <h1>{title || 'Texto sem título'}</h1>
        </div>
        <span className="pill">{settings.wpm} WPM</span>
      </header>

      <section className="reader-focus card" aria-live="polite">
        <div className="progress-row">
          <span>{reader.progress}%</span>
          <span>
            {currentPosition}/{reader.tokens.length} palavras
          </span>
        </div>
        <div className="progress-bar" aria-label={`Progresso ${reader.progress}%`}>
          <span style={{ width: `${reader.progress}%` }} />
        </div>
        <div className="word-stage" style={{ fontSize: `${settings.fontSize}px` }}>
          {reader.currentWord || 'Pronto'}
        </div>
        <p className="muted">Tempo gasto: {formatDuration(reader.elapsedMs)}</p>
      </section>

      <section className="reader-controls card">
        <div className="primary-controls">
          {reader.isPlaying ? (
            <Button type="button" variant="primary" onClick={reader.pause}>
              Pausar
            </Button>
          ) : (
            <Button type="button" variant="primary" onClick={reader.play}>
              Play
            </Button>
          )}
          <Button type="button" onClick={() => reader.back(10)}>
            Voltar 10
          </Button>
          <Button type="button" onClick={reader.reset}>
            Reiniciar
          </Button>
        </div>

        <div className="speed-controls">
          <Button type="button" onClick={() => onSettingsChange({ ...settings, wpm: Math.max(80, settings.wpm - 25) })}>
            − 25 WPM
          </Button>
          <strong>{settings.wpm} WPM</strong>
          <Button type="button" onClick={() => onSettingsChange({ ...settings, wpm: Math.min(1200, settings.wpm + 25) })}>
            + 25 WPM
          </Button>
        </div>
      </section>

      <SettingsPanel settings={settings} onChange={onSettingsChange} compact />
    </main>
  );
}
