export type ThemeMode = 'light' | 'dark';

export type ChapterStatus = 'not-started' | 'explored' | 'studied' | 'reviewed';
export type StudyMode = 'explore' | 'study' | 'review';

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

export interface ChapterReflection {
  exploreSummary?: string;
  exploreConcepts?: string;
  exploreConfusions?: string;
  reviewCentralIdea?: string;
  reviewConcepts?: string;
  reviewAgain?: string;
}

export interface Chapter {
  id: string;
  title: string;
  content: string;
  wordCount: number;
  status: ChapterStatus;
  notes: string;
  importantSnippets: string[];
  reflection: ChapterReflection;
  updatedAt: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  content: string;
  wordCount: number;
  chapters: Chapter[];
  createdAt: string;
  lastReadAt: string;
  summary?: string;
}

export type SavedText = StudyMaterial;

export interface ReadingStats {
  totalWords: number;
  estimatedMinutes: number;
  averageWpm: number;
  elapsedMs: number;
}
