import type { SavedText } from '../types/reading';
import { Button } from './Button';

interface LibraryProps {
  items: SavedText[];
  onOpen: (item: SavedText) => void;
}

export function Library({ items, onOpen }: LibraryProps) {
  if (items.length === 0) {
    return (
      <section className="card library-card">
        <div>
          <p className="eyebrow">Biblioteca local</p>
          <h2>Seus textos lidos aparecerão aqui</h2>
        </div>
        <p className="muted">A biblioteca fica salva somente neste navegador usando localStorage.</p>
      </section>
    );
  }

  return (
    <section className="card library-card">
      <div>
        <p className="eyebrow">Biblioteca local</p>
        <h2>Textos recentes</h2>
      </div>
      <div className="library-list">
        {items.map((item) => (
          <article key={item.id} className="library-item">
            <div>
              <h3>{item.title}</h3>
              <p>{item.wordCount} palavras · lido em {new Date(item.lastReadAt).toLocaleDateString('pt-BR')}</p>
              {item.summary ? <p className="summary-preview">Resumo: {item.summary}</p> : null}
            </div>
            <Button type="button" onClick={() => onOpen(item)}>
              Abrir
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}
