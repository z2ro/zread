import { useEffect, useMemo, useState } from 'react';
import { DashboardPage } from './pages/DashboardPage';
import { HomePage } from './pages/HomePage';
import { OrganizePage } from './pages/OrganizePage';
import { ReaderPage } from './pages/ReaderPage';
import { StatsPage } from './pages/StatsPage';
import { StudyReaderPage } from './pages/StudyReaderPage';
import type { Chapter, ReadingSettings, ReadingStats, SavedText, StudyMode } from './types/reading';
import { createMaterial, nextStatus } from './utils/chapters';
import { estimateReadingMinutes, tokenizeText } from './utils/reading';
import { DEFAULT_SETTINGS, loadLibrary, loadSettings, saveLibrary, saveSettings, updateSavedSummary, upsertSavedText } from './utils/storage';

type AppView = 'home' | 'organize' | 'dashboard' | 'reader' | 'study-reader' | 'stats';

interface CurrentText {
  id: string;
  title: string;
  content: string;
}

interface DraftText {
  title: string;
  content: string;
}

interface ActiveStudy {
  materialId: string;
  chapterId: string;
  mode: StudyMode;
}

function createTitle(title: string, content: string): string {
  const trimmedTitle = title.trim();
  if (trimmedTitle) {
    return trimmedTitle;
  }

  return content.trim().split(/\s+/u).slice(0, 6).join(' ') || 'Texto sem título';
}

function createSavedText(current: CurrentText, wordCount: number, summary?: string): SavedText {
  const material = createMaterial(current.title, current.content);

  return {
    ...material,
    id: current.id,
    wordCount,
    summary,
  };
}

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [settings, setSettings] = useState<ReadingSettings>(() => (typeof window === 'undefined' ? DEFAULT_SETTINGS : loadSettings()));
  const [library, setLibrary] = useState<SavedText[]>(() => (typeof window === 'undefined' ? [] : loadLibrary()));
  const [currentText, setCurrentText] = useState<CurrentText | null>(null);
  const [draftText, setDraftText] = useState<DraftText | null>(null);
  const [activeMaterialId, setActiveMaterialId] = useState<string | null>(null);
  const [activeStudy, setActiveStudy] = useState<ActiveStudy | null>(null);
  const [stats, setStats] = useState<ReadingStats | null>(null);
  const [summary, setSummary] = useState('');

  useEffect(() => {
    saveSettings(settings);
    document.documentElement.dataset.theme = settings.theme;
  }, [settings]);

  const activeMaterial = useMemo(
    () => library.find((item) => item.id === activeMaterialId) ?? null,
    [activeMaterialId, library],
  );
  const activeChapter = useMemo(
    () => activeMaterial?.chapters.find((chapter) => chapter.id === activeStudy?.chapterId) ?? null,
    [activeMaterial, activeStudy],
  );
  const wordCount = useMemo(() => (currentText ? tokenizeText(currentText.content).length : 0), [currentText]);

  const startReading = (title: string, content: string) => {
    setDraftText({ title: createTitle(title, content), content: content.trim() });
    setView('organize');
  };

  const saveOrganizedMaterial = (chapters: Chapter[]) => {
    if (!draftText) return;
    const material = createMaterial(draftText.title, draftText.content, chapters);
    const nextLibrary = upsertSavedText(material);
    setLibrary(nextLibrary);
    setActiveMaterialId(material.id);
    setDraftText(null);
    setView('dashboard');
  };

  const openSaved = (item: SavedText) => {
    setActiveMaterialId(item.id);
    setStats(null);
    setView('dashboard');
  };

  const openLegacyReader = (item: SavedText) => {
    setCurrentText({ id: item.id, title: item.title, content: item.content });
    setSummary(item.summary ?? '');
    setStats(null);
    setView('reader');
  };

  const finishReading = (elapsedMs: number) => {
    if (!currentText) {
      return;
    }

    const elapsedMinutes = Math.max(elapsedMs / 60_000, 1 / 60);
    const nextStats: ReadingStats = {
      totalWords: wordCount,
      estimatedMinutes: estimateReadingMinutes(wordCount, settings.wpm),
      averageWpm: Math.round(wordCount / elapsedMinutes),
      elapsedMs,
    };

    setStats(nextStats);
    setLibrary(upsertSavedText(createSavedText(currentText, wordCount, summary)));
    setView('stats');
  };

  const saveSummary = (value: string) => {
    setSummary(value);
    if (currentText) {
      setLibrary(updateSavedSummary(currentText.id, value));
    }
  };

  const openStudyMode = (chapter: Chapter, mode: StudyMode) => {
    if (!activeMaterial) return;
    setActiveStudy({ materialId: activeMaterial.id, chapterId: chapter.id, mode });
    setView('study-reader');
  };

  const saveChapterProgress = (updatedChapter: Chapter, mode: StudyMode) => {
    if (!activeStudy) return;
    const now = new Date().toISOString();
    const nextLibrary = library.map((material) => {
      if (material.id !== activeStudy.materialId) return material;
      return {
        ...material,
        lastReadAt: now,
        chapters: material.chapters.map((chapter) => chapter.id === updatedChapter.id
          ? { ...updatedChapter, status: nextStatus(chapter.status, mode), updatedAt: now }
          : chapter),
      };
    });
    saveLibrary(nextLibrary);
    setLibrary(nextLibrary);
    setActiveStudy(null);
    setView('dashboard');
  };

  if (view === 'organize' && draftText) {
    return <OrganizePage title={draftText.title} content={draftText.content} onCancel={() => setView('home')} onSave={saveOrganizedMaterial} />;
  }

  if (view === 'dashboard' && activeMaterial) {
    return <DashboardPage material={activeMaterial} onBack={() => setView('home')} onOpenMode={openStudyMode} />;
  }

  if (view === 'study-reader' && activeMaterial && activeChapter && activeStudy) {
    return (
      <StudyReaderPage
        materialTitle={activeMaterial.title}
        chapter={activeChapter}
        mode={activeStudy.mode}
        settings={settings}
        onSettingsChange={setSettings}
        onExit={() => setView('dashboard')}
        onSaveChapter={saveChapterProgress}
      />
    );
  }

  if (view === 'reader' && currentText) {
    return (
      <ReaderPage
        title={currentText.title}
        content={currentText.content}
        settings={settings}
        onSettingsChange={setSettings}
        onExit={() => setView('home')}
        onFinish={finishReading}
      />
    );
  }

  if (view === 'stats' && currentText && stats) {
    return (
      <StatsPage
        title={currentText.title}
        stats={stats}
        initialSummary={summary}
        onSummaryChange={saveSummary}
        onReread={() => setView('reader')}
        onNewText={() => setView('home')}
      />
    );
  }

  return (
    <HomePage
      settings={settings}
      library={library}
      onSettingsChange={setSettings}
      onStart={startReading}
      onOpenSaved={openSaved}
      onOpenLegacyReader={openLegacyReader}
    />
  );
}
