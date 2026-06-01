import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../components/Button';
import type { Chapter, ReadingSettings, ReadingToken, StudyMode } from '../types/reading';
import { createMeaningBlocks, formatDuration, getTokenDelay, tokenizeText } from '../utils/reading';

interface StudyItem extends ReadingToken {
  wordCount: number;
}

interface StudyReaderPageProps {
  materialTitle: string;
  chapter: Chapter;
  mode: StudyMode;
  settings: ReadingSettings;
  onSettingsChange: (settings: ReadingSettings) => void;
  onExit: () => void;
  onSaveChapter: (chapter: Chapter, mode: StudyMode) => void;
}

const modeCopy = {
  explore: {
    title: 'Explorar',
    defaultWpm: 400,
    range: '300–500 WPM',
    unit: 'palavras',
    warning: 'Este modo serve para visão geral. Para aprender profundamente, faça a leitura de estudo depois.',
  },
  study: {
    title: 'Estudar',
    defaultWpm: 250,
    range: '180–300 WPM',
    unit: 'blocos',
    warning: 'Este modo prioriza compreensão: avance com calma, pause, volte e registre anotações.',
  },
  review: {
    title: 'Revisar',
    defaultWpm: 500,
    range: '450–650 WPM',
    unit: 'palavras',
    warning: 'Use a revisão para recuperar ideias já estudadas e identificar o que precisa voltar.',
  },
} as const;

export function StudyReaderPage({ materialTitle, chapter, mode, settings, onSettingsChange, onExit, onSaveChapter }: StudyReaderPageProps) {
  const copy = modeCopy[mode];
  const words = useMemo(() => tokenizeText(chapter.content), [chapter.content]);
  const blocks = useMemo(() => createMeaningBlocks(chapter.content), [chapter.content]);
  const items = useMemo<StudyItem[]>(() => (mode === 'study'
    ? blocks.map((block) => ({ ...block, paragraphBreakAfter: false }))
    : words.map((word) => ({ id: word.id, text: word.text, wordCount: 1, paragraphBreakAfter: word.paragraphBreakAfter }))), [blocks, mode, words]);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [notes, setNotes] = useState(chapter.notes);
  const [importantSnippets, setImportantSnippets] = useState<string[]>(chapter.importantSnippets);
  const [exploreSummary, setExploreSummary] = useState(chapter.reflection.exploreSummary ?? '');
  const [exploreConcepts, setExploreConcepts] = useState(chapter.reflection.exploreConcepts ?? '');
  const [exploreConfusions, setExploreConfusions] = useState(chapter.reflection.exploreConfusions ?? '');
  const [reviewCentralIdea, setReviewCentralIdea] = useState(chapter.reflection.reviewCentralIdea ?? '');
  const [reviewConcepts, setReviewConcepts] = useState(chapter.reflection.reviewConcepts ?? '');
  const [reviewAgain, setReviewAgain] = useState(chapter.reflection.reviewAgain ?? '');
  const startedAtRef = useRef<number | null>(null);
  const accumulatedMsRef = useRef(0);

  useEffect(() => {
    onSettingsChange({ ...settings, wpm: copy.defaultWpm });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => {
    if (!isPlaying) return;
    if (index >= items.length) {
      setIsPlaying(false);
      if (startedAtRef.current !== null) {
        accumulatedMsRef.current += performance.now() - startedAtRef.current;
        startedAtRef.current = null;
        setElapsedMs(accumulatedMsRef.current);
      }
      return;
    }

    const item = items[index];
    const delay = mode === 'study'
      ? Math.max(900, (60_000 / Math.max(80, settings.wpm)) * item.wordCount)
      : getTokenDelay(item, settings.wpm, settings.punctuationPauses);

    const timer = window.setTimeout(() => {
      setIndex((current) => current + 1);
      if (startedAtRef.current !== null) {
        setElapsedMs(accumulatedMsRef.current + (performance.now() - startedAtRef.current));
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [index, isPlaying, items, mode, settings.punctuationPauses, settings.wpm]);

  const play = () => {
    if (items.length === 0) return;
    startedAtRef.current = performance.now();
    setIsPlaying(true);
  };

  const pause = () => {
    if (startedAtRef.current !== null) {
      accumulatedMsRef.current += performance.now() - startedAtRef.current;
      startedAtRef.current = null;
      setElapsedMs(accumulatedMsRef.current);
    }
    setIsPlaying(false);
  };

  const finish = () => setIndex(items.length);
  const completed = index >= items.length && items.length > 0;
  const current = items[Math.min(index, Math.max(0, items.length - 1))];
  const progress = items.length === 0 ? 0 : Math.min(100, Math.round((index / items.length) * 100));

  const markImportant = () => {
    if (!current?.text) return;
    setImportantSnippets((snippets) => snippets.includes(current.text) ? snippets : [...snippets, current.text]);
  };

  const saveAndExit = () => {
    onSaveChapter({
      ...chapter,
      notes,
      importantSnippets,
      reflection: {
        ...chapter.reflection,
        exploreSummary,
        exploreConcepts,
        exploreConfusions,
        reviewCentralIdea,
        reviewConcepts,
        reviewAgain,
      },
      updatedAt: new Date().toISOString(),
    }, mode);
  };

  return (
    <main className="reader-shell study-reader-shell">
      <header className="reader-header">
        <Button type="button" variant="ghost" onClick={onExit}>← Dashboard</Button>
        <div>
          <p className="eyebrow">{materialTitle} · modo {copy.title}</p>
          <h1>{chapter.title}</h1>
        </div>
        <span className="pill">{settings.wpm} WPM</span>
      </header>

      <section className="card mode-warning">
        <strong>{copy.title}: recomendado {copy.range}</strong>
        <p>{copy.warning}</p>
      </section>

      <section className={`reader-focus card ${mode === 'study' ? 'block-focus' : ''}`} aria-live="polite">
        <div className="progress-row">
          <span>{progress}%</span>
          <span>{Math.min(index + 1, items.length)}/{items.length} {copy.unit}</span>
        </div>
        <div className="progress-bar" aria-label={`Progresso ${progress}%`}><span style={{ width: `${progress}%` }} /></div>
        <div className="word-stage" style={{ fontSize: mode === 'study' ? `${Math.max(28, settings.fontSize * 0.52)}px` : `${settings.fontSize}px` }}>
          {completed ? 'Leitura concluída' : current?.text || 'Pronto'}
        </div>
        <p className="muted">Tempo gasto: {formatDuration(elapsedMs)}</p>
      </section>

      <section className="reader-controls card">
        <div className="primary-controls study-controls">
          {isPlaying ? <Button type="button" variant="primary" onClick={pause}>Pausar</Button> : <Button type="button" variant="primary" onClick={play}>Play</Button>}
          <Button type="button" onClick={() => setIndex((currentIndex) => Math.max(0, currentIndex - (mode === 'study' ? 1 : 10)))}>Voltar</Button>
          <Button type="button" onClick={() => setIndex((currentIndex) => Math.min(items.length, currentIndex + (mode === 'study' ? 1 : 10)))}>Avançar</Button>
          <Button type="button" onClick={finish}>Finalizar</Button>
        </div>
        <div className="speed-controls">
          <Button type="button" onClick={() => onSettingsChange({ ...settings, wpm: Math.max(80, settings.wpm - 25) })}>− 25 WPM</Button>
          <strong>{settings.wpm} WPM · recomendado {copy.range}</strong>
          <Button type="button" onClick={() => onSettingsChange({ ...settings, wpm: Math.min(1200, settings.wpm + 25) })}>+ 25 WPM</Button>
        </div>
      </section>

      {mode === 'study' ? (
        <section className="study-notes-grid">
          <article className="card summary-card">
            <label className="field-label">Anotações do capítulo<textarea value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
            <Button type="button" onClick={markImportant}>Marcar bloco atual como importante</Button>
          </article>
          <article className="card summary-card">
            <p className="eyebrow">Trechos importantes</p>
            {importantSnippets.length === 0 ? <p className="muted">Nenhum trecho marcado ainda.</p> : importantSnippets.map((snippet) => <blockquote key={snippet}>{snippet}</blockquote>)}
          </article>
        </section>
      ) : null}

      {completed ? (
        <section className="card summary-card completion-card">
          <p className="eyebrow">Registro de {copy.title}</p>
          {mode === 'explore' ? (
            <>
              <label className="field-label">Resumo livre do capítulo<textarea value={exploreSummary} onChange={(event) => setExploreSummary(event.target.value)} /></label>
              <label className="field-label">3 conceitos percebidos<textarea value={exploreConcepts} onChange={(event) => setExploreConcepts(event.target.value)} placeholder="1. ...\n2. ...\n3. ..." /></label>
              <label className="field-label">Trechos ou ideias confusas<textarea value={exploreConfusions} onChange={(event) => setExploreConfusions(event.target.value)} /></label>
            </>
          ) : mode === 'review' ? (
            <>
              <label className="field-label">Qual era a ideia central?<textarea value={reviewCentralIdea} onChange={(event) => setReviewCentralIdea(event.target.value)} /></label>
              <label className="field-label">Quais conceitos você lembra?<textarea value={reviewConcepts} onChange={(event) => setReviewConcepts(event.target.value)} /></label>
              <label className="field-label">O que precisa revisar de novo?<textarea value={reviewAgain} onChange={(event) => setReviewAgain(event.target.value)} /></label>
            </>
          ) : (
            <p className="muted">Revise suas anotações e trechos importantes antes de salvar o estudo.</p>
          )}
          <div className="form-actions"><Button type="button" variant="primary" onClick={saveAndExit}>Salvar progresso</Button></div>
        </section>
      ) : null}
    </main>
  );
}
