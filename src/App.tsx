import { useEffect, useMemo, useState } from 'react';
import { HomePage } from './pages/HomePage';
import { ReaderPage } from './pages/ReaderPage';
import { StatsPage } from './pages/StatsPage';
import type { ReadingSettings, ReadingStats, SavedText } from './types/reading';
import { estimateReadingMinutes, tokenizeText } from './utils/reading';
import { DEFAULT_SETTINGS, loadLibrary, loadSettings, saveSettings, updateSavedSummary, upsertSavedText } from './utils/storage';

type AppView = 'home' | 'reader' | 'stats';

interface CurrentText {
  id: string;
  title: string;
  content: string;
}

function createTitle(title: string, content: string): string {
  const trimmedTitle = title.trim();
  if (trimmedTitle) {
    return trimmedTitle;
  }

  return content.trim().split(/\s+/u).slice(0, 6).join(' ') || 'Texto sem título';
}

function createSavedText(current: CurrentText, wordCount: number, summary?: string): SavedText {
  const now = new Date().toISOString();

  return {
    id: current.id,
    title: current.title,
    content: current.content,
    wordCount,
    createdAt: now,
    lastReadAt: now,
    summary,
  };
}

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [settings, setSettings] = useState<ReadingSettings>(() => (typeof window === 'undefined' ? DEFAULT_SETTINGS : loadSettings()));
  const [library, setLibrary] = useState<SavedText[]>(() => (typeof window === 'undefined' ? [] : loadLibrary()));
  const [currentText, setCurrentText] = useState<CurrentText | null>(null);
  const [stats, setStats] = useState<ReadingStats | null>(null);
  const [summary, setSummary] = useState('');

  useEffect(() => {
    saveSettings(settings);
    document.documentElement.dataset.theme = settings.theme;
  }, [settings]);

  const wordCount = useMemo(() => (currentText ? tokenizeText(currentText.content).length : 0), [currentText]);

  const startReading = (title: string, content: string) => {
    const nextText = {
      id: crypto.randomUUID(),
      title: createTitle(title, content),
      content: content.trim(),
    };
    setCurrentText(nextText);
    setSummary('');
    setStats(null);
    setView('reader');
  };

  const openSaved = (item: SavedText) => {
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

  return <HomePage settings={settings} library={library} onSettingsChange={setSettings} onStart={startReading} onOpenSaved={openSaved} />;
}
