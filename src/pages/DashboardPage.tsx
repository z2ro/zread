import { Button } from '../components/Button';
import type { Chapter, StudyMaterial, StudyMode } from '../types/reading';
import { getStatusLabel } from '../utils/chapters';

interface DashboardPageProps {
  material: StudyMaterial;
  onBack: () => void;
  onOpenMode: (chapter: Chapter, mode: StudyMode) => void;
}

const modeCards: Array<{ mode: StudyMode; title: string; wpm: string; description: string }> = [
  { mode: 'explore', title: 'Explorar', wpm: '300–500 WPM · padrão 400', description: 'Primeira passada rápida para visão geral, sem promessa de compreensão profunda.' },
  { mode: 'study', title: 'Estudar', wpm: '180–300 WPM · padrão 250', description: 'Leitura cuidadosa em frases/blocos de sentido, com pausas, notas e marcações.' },
  { mode: 'review', title: 'Revisar', wpm: '450–650 WPM · padrão 500', description: 'Repassar o capítulo já estudado e checar o que ainda precisa voltar.' },
];

export function DashboardPage({ material, onBack, onOpenMode }: DashboardPageProps) {
  const reviewed = material.chapters.filter((chapter) => chapter.status === 'reviewed').length;
  const touched = material.chapters.filter((chapter) => chapter.status !== 'not-started').length;

  return (
    <main className="app-shell dashboard-page">
      <section className="card hero compact-hero">
        <Button type="button" variant="ghost" onClick={onBack}>← Biblioteca</Button>
        <p className="eyebrow">Dashboard do material</p>
        <h1>{material.title}</h1>
        <p className="hero-copy">
          {material.chapters.length} capítulos · {material.wordCount} palavras · {touched} iniciados · {reviewed} revisados.
        </p>
      </section>

      <section className="mode-guide">
        {modeCards.map((card) => (
          <article className="card mode-card" key={card.mode}>
            <p className="eyebrow">Modo</p>
            <h2>{card.title}</h2>
            <strong>{card.wpm}</strong>
            <p className="muted">{card.description}</p>
          </article>
        ))}
      </section>

      <section className="chapter-list card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Capítulos</p>
            <h2>Progresso salvo localmente</h2>
          </div>
          <span className="pill">localStorage</span>
        </div>
        <div className="chapter-dashboard-list">
          {material.chapters.map((chapter, index) => (
            <article className="chapter-row" key={chapter.id}>
              <div>
                <p className="eyebrow">Capítulo {index + 1}</p>
                <h3>{chapter.title}</h3>
                <p className="muted">{chapter.wordCount} palavras · status: {getStatusLabel(chapter.status)}</p>
              </div>
              <div className="chapter-actions">
                <Button type="button" onClick={() => onOpenMode(chapter, 'explore')}>Explorar</Button>
                <Button type="button" onClick={() => onOpenMode(chapter, 'study')}>Estudar</Button>
                <Button type="button" onClick={() => onOpenMode(chapter, 'review')}>Revisar</Button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
