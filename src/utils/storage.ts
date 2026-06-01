import type { ReadingSettings, SavedText } from '../types/reading';

export const DEFAULT_SETTINGS: ReadingSettings = {
  wpm: 300,
  fontSize: 64,
  theme: 'dark',
  punctuationPauses: true,
};

const SETTINGS_KEY = 'zread:settings';
const LIBRARY_KEY = 'zread:library';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function loadSettings(): ReadingSettings {
  const stored = readJson<Partial<ReadingSettings>>(SETTINGS_KEY, {});

  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    wpm: Number(stored.wpm ?? DEFAULT_SETTINGS.wpm),
    fontSize: Number(stored.fontSize ?? DEFAULT_SETTINGS.fontSize),
    theme: stored.theme === 'light' ? 'light' : 'dark',
    punctuationPauses: stored.punctuationPauses ?? DEFAULT_SETTINGS.punctuationPauses,
  };
}

export function saveSettings(settings: ReadingSettings): void {
  writeJson(SETTINGS_KEY, settings);
}

export function loadLibrary(): SavedText[] {
  return readJson<SavedText[]>(LIBRARY_KEY, []);
}

export function saveLibrary(texts: SavedText[]): void {
  writeJson(LIBRARY_KEY, texts);
}

export function upsertSavedText(item: SavedText): SavedText[] {
  const existing = loadLibrary();
  const withoutCurrent = existing.filter((entry) => entry.id !== item.id);
  const next = [item, ...withoutCurrent].slice(0, 25);
  saveLibrary(next);
  return next;
}

export function updateSavedSummary(id: string, summary: string): SavedText[] {
  const next = loadLibrary().map((item) => (item.id === id ? { ...item, summary } : item));
  saveLibrary(next);
  return next;
}
