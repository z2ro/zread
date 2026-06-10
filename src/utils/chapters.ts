import type { Chapter, ChapterStatus, StudyMaterial } from '../types/reading';
import { tokenizeText } from './reading';

const CHAPTER_HEADING = /^(?:cap[ií]tulo|chapter)\s+([\divxlcdm]+|\d+)(?:[\s:–—.-]+(.+))?$/iu;
const SHORT_TITLE = /^[\p{Lu}\p{N}][\p{L}\p{N}\s:'’“”\-–—,.!?()]{2,90}$/u;

function makeId(prefix = 'chapter'): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function countWords(text: string): number {
  return tokenizeText(text).length;
}

export function createChapter(title: string, content: string, status: ChapterStatus = 'not-started'): Chapter {
  const trimmedContent = content.trim();
  return {
    id: makeId(),
    title: title.trim() || 'Capítulo sem título',
    content: trimmedContent,
    wordCount: countWords(trimmedContent),
    status,
    notes: '',
    importantSnippets: [],
    reflection: {},
    updatedAt: new Date().toISOString(),
  };
}

function isLikelyHeading(line: string, nextLine: string | undefined): boolean {
  const trimmed = line.trim();
  if (!trimmed) {
    return false;
  }

  if (CHAPTER_HEADING.test(trimmed)) {
    return true;
  }

  const wordCount = trimmed.split(/\s+/u).length;
  const hasSentenceEnding = /[.!?…]$/u.test(trimmed);
  const nextHasText = Boolean(nextLine?.trim());

  return wordCount <= 9 && !hasSentenceEnding && nextHasText && SHORT_TITLE.test(trimmed);
}

export function detectChapters(text: string): Chapter[] {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return [];
  }

  const lines = normalized.split('\n');
  const starts: Array<{ index: number; title: string }> = [];

  lines.forEach((line, index) => {
    if (isLikelyHeading(line, lines[index + 1])) {
      starts.push({ index, title: line.trim() });
    }
  });

  if (starts.length === 0) {
    return [createChapter('Capítulo 1', normalized)];
  }

  const chapters = starts.map((start, chapterIndex) => {
    const end = starts[chapterIndex + 1]?.index ?? lines.length;
    const body = lines.slice(start.index + 1, end).join('\n').trim();
    const content = body || start.title;
    return createChapter(start.title, content);
  });

  return chapters.filter((chapter) => chapter.wordCount > 0);
}

export function splitChaptersBySeparator(text: string, separator: string): Chapter[] {
  const marker = separator.trim();
  if (!marker) {
    return detectChapters(text);
  }

  return text
    .split(marker)
    .map((part, index) => part.trim())
    .filter(Boolean)
    .map((part, index) => {
      const [firstLine, ...rest] = part.split('\n');
      const hasTitle = firstLine.trim().length <= 90 && rest.join('\n').trim().length > 0;
      return createChapter(hasTitle ? firstLine : `Capítulo ${index + 1}`, hasTitle ? rest.join('\n') : part);
    });
}

export function createMaterial(title: string, content: string, chapters = detectChapters(content)): StudyMaterial {
  const now = new Date().toISOString();
  const trimmedContent = content.trim();
  return {
    id: makeId('material'),
    title: title.trim() || trimmedContent.split(/\s+/u).slice(0, 6).join(' ') || 'Texto sem título',
    content: trimmedContent,
    wordCount: countWords(trimmedContent),
    chapters,
    createdAt: now,
    lastReadAt: now,
  };
}

export function getStatusLabel(status: ChapterStatus): string {
  return {
    'not-started': 'não iniciado',
    explored: 'explorado',
    studied: 'estudado',
    reviewed: 'revisado',
  }[status];
}

export function nextStatus(current: ChapterStatus, mode: 'explore' | 'study' | 'review'): ChapterStatus {
  if (mode === 'review') return 'reviewed';
  if (mode === 'study') return current === 'reviewed' ? 'reviewed' : 'studied';
  return current === 'not-started' ? 'explored' : current;
}
