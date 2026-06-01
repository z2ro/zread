import type { SavedText } from '../types/reading';
import { Button } from './Button';

interface LibraryProps {
  items: SavedText[];
  onOpen: (item: SavedText) => void;
  onOpenLegacyReader: (item: SavedText) => void;
}

export function Library({ items, onOpen, onOpenLegacyReader }: LibraryProps) {
  if (items.length === 0) {
    return (
      <section className="card library-card">
        <div>
          <p className="eyebrow">Biblioteca local</p>
          <h2>Seus materiais de estudo aparecerão aqui</h2>
        </div>
        <p className="muted">A biblioteca fica salva somente neste navegador usando localStorage.</p>
      </section>
    );
  }

  return (
    <section className="card library-card">
      <div>
        <p className="eyebrow">Biblioteca local</p>
        <h2>Materiais recentes</h2>
      </div>
      <div className="library-list">
        {items.map((item) => (
          <article key={item.id} className="library-item">
            <div>
              <h3>{item.title}</h3>
              <p>{item.wordCount} palavras · {item.chapters.length} capítulos · atualizado em {new Date(item.lastReadAt).toLocaleDateString('pt-BR')}</p>
              {item.summary ? <p className="summary-preview">Resumo: {item.summary}</p> : null}
            </div>
            <div className="library-actions">
              <Button type="button" variant="primary" onClick={() => onOpen(item)}>
                Dashboard
              </Button>
              <Button type="button" onClick={() => onOpenLegacyReader(item)}>
                RSVP texto todo
              </Button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
