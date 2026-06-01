export type ThemeMode = 'light' | 'dark';

export interface ReadingSettings {
  wpm: number;
  fontSize: number;
  theme: ThemeMode;
  punctuationPauses: boolean;
}

export interface ReadingToken {
  id: number;
  text: string;
  paragraphBreakAfter: boolean;
}

export interface SavedText {
  id: string;
  title: string;
  content: string;
  wordCount: number;
  createdAt: string;
  lastReadAt: string;
  summary?: string;
}

export interface ReadingStats {
  totalWords: number;
  estimatedMinutes: number;
  averageWpm: number;
  elapsedMs: number;
}
