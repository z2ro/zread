import { useState } from 'react';
import { Button } from '../components/Button';
import type { ReadingStats } from '../types/reading';
import { formatDuration } from '../utils/reading';

interface StatsPageProps {
  title: string;
  stats: ReadingStats;
  initialSummary: string;
  onSummaryChange: (summary: string) => void;
  onReread: () => void;
  onNewText: () => void;
}

export function StatsPage({ title, stats, initialSummary, onSummaryChange, onReread, onNewText }: StatsPageProps) {
  const [summary, setSummary] = useState(initialSummary);

  const handleSummaryChange = (value: string) => {
    setSummary(value);
    onSummaryChange(value);
  };

  return (
    <main className="app-shell stats-page">
      <section className="card hero">
        <p className="eyebrow">Leitura concluída</p>
        <h1>{title || 'Texto sem título'}</h1>
        <p className="hero-copy">Registre um resumo rápido para reforçar a compreensão e acompanhe suas métricas básicas.</p>
      </section>

      <section className="stats-grid">
        <article className="stat-card">
          <span>Total de palavras</span>
          <strong>{stats.totalWords}</strong>
        </article>
        <article className="stat-card">
          <span>Tempo estimado</span>
          <strong>{stats.estimatedMinutes.toFixed(1)} min</strong>
        </article>
        <article className="stat-card">
          <span>Velocidade média</span>
          <strong>{stats.averageWpm} WPM</strong>
        </article>
        <article className="stat-card">
          <span>Tempo gasto</span>
          <strong>{formatDuration(stats.elapsedMs)}</strong>
        </article>
      </section>

      <section className="card summary-card">
        <label className="field-label">
          Resumo do que entendi
          <textarea
            placeholder="Escreva com suas palavras os pontos principais do texto..."
            value={summary}
            onChange={(event) => handleSummaryChange(event.target.value)}
          />
        </label>
        <div className="form-actions">
          <Button type="button" variant="primary" onClick={onReread}>
            Reler
          </Button>
          <Button type="button" onClick={onNewText}>
            Novo texto
          </Button>
        </div>
      </section>
    </main>
  );
}
