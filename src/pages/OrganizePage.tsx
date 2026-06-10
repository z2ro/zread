import { useMemo, useState } from 'react';
import { Button } from '../components/Button';
import type { Chapter } from '../types/reading';
import { countWords, createChapter, detectChapters, splitChaptersBySeparator } from '../utils/chapters';

interface OrganizePageProps {
  title: string;
  content: string;
  onCancel: () => void;
  onSave: (chapters: Chapter[]) => void;
}

export function OrganizePage({ title, content, onCancel, onSave }: OrganizePageProps) {
  const [chapters, setChapters] = useState<Chapter[]>(() => detectChapters(content));
  const [separator, setSeparator] = useState('---');
  const [selectedExcerpt, setSelectedExcerpt] = useState('');
  const totalWords = useMemo(() => chapters.reduce((total, chapter) => total + chapter.wordCount, 0), [chapters]);

  const updateChapter = (id: string, patch: Partial<Pick<Chapter, 'title' | 'content'>>) => {
    setChapters((current) =>
      current.map((chapter) => {
        if (chapter.id !== id) return chapter;
        const nextContent = patch.content ?? chapter.content;
        return {
          ...chapter,
          ...patch,
          content: nextContent,
          wordCount: countWords(nextContent),
          updatedAt: new Date().toISOString(),
        };
      }),
    );
  };

  const addChapter = () => {
    setChapters((current) => [...current, createChapter(`Capítulo ${current.length + 1}`, '')]);
  };

  const addSelectedExcerpt = () => {
    const excerpt = selectedExcerpt.trim();
    if (!excerpt) return;
    setChapters((current) => [...current, createChapter(`Trecho selecionado ${current.length + 1}`, excerpt)]);
    setSelectedExcerpt('');
  };

  const removeChapter = (id: string) => {
    setChapters((current) => current.filter((chapter) => chapter.id !== id));
  };

  const canSave = chapters.some((chapter) => chapter.wordCount > 0);

  return (
    <main className="app-shell organize-page">
      <section className="card hero compact-hero">
        <p className="eyebrow">Organizar texto</p>
        <h1>{title || 'Texto sem título'}</h1>
        <p className="hero-copy">
          Divida o material em capítulos antes de estudar. Você pode aceitar a detecção automática, separar por marcador ou ajustar
          manualmente títulos e conteúdos.
        </p>
      </section>

      <section className="card organizer-tools">
        <div>
          <p className="eyebrow">Divisão</p>
          <h2>{chapters.length} capítulos · {totalWords} palavras</h2>
        </div>
        <div className="tool-actions">
          <Button type="button" onClick={() => setChapters(detectChapters(content))}>Detectar automaticamente</Button>
          <label className="inline-field">
            Separador
            <input value={separator} onChange={(event) => setSeparator(event.target.value)} placeholder="---" />
          </label>
          <Button type="button" onClick={() => setChapters(splitChaptersBySeparator(content, separator))}>Usar separador</Button>
          <Button type="button" onClick={addChapter}>Adicionar capítulo</Button>
        </div>
      </section>

      <section className="card selection-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Criação manual</p>
            <h2>Criar capítulo selecionando um trecho</h2>
          </div>
          <Button type="button" disabled={!selectedExcerpt.trim()} onClick={addSelectedExcerpt}>Adicionar seleção</Button>
        </div>
        <label className="field-label">
          Texto original selecionável
          <textarea
            value={content}
            readOnly
            onSelect={(event) => {
              const target = event.currentTarget;
              setSelectedExcerpt(target.value.slice(target.selectionStart, target.selectionEnd));
            }}
          />
        </label>
        <p className="muted">Selecione um trecho no texto acima e clique em “Adicionar seleção” para criar um capítulo manualmente.</p>
      </section>

      <section className="chapter-editor-list">
        {chapters.map((chapter, index) => (
          <article className="card chapter-editor" key={chapter.id}>
            <div className="section-heading">
              <div>
                <p className="eyebrow">Capítulo {index + 1}</p>
                <h2>{chapter.wordCount} palavras</h2>
              </div>
              <Button type="button" variant="danger" onClick={() => removeChapter(chapter.id)}>Remover</Button>
            </div>
            <label className="field-label">
              Título do capítulo
              <input value={chapter.title} onChange={(event) => updateChapter(chapter.id, { title: event.target.value })} />
            </label>
            <label className="field-label">
              Conteúdo do capítulo
              <textarea
                value={chapter.content}
                onChange={(event) => updateChapter(chapter.id, { content: event.target.value })}
                placeholder="Cole ou ajuste o trecho deste capítulo..."
              />
            </label>
          </article>
        ))}
      </section>

      <section className="sticky-actions card">
        <Button type="button" variant="ghost" onClick={onCancel}>Voltar</Button>
        <Button type="button" variant="primary" disabled={!canSave} onClick={() => onSave(chapters.filter((chapter) => chapter.wordCount > 0))}>
          Salvar material e abrir dashboard
        </Button>
      </section>
    </main>
  );
}
