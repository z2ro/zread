import type { ReadingToken } from '../types/reading';

const WORD_PATTERN = /\S+/g;
const COMMA_ENDING = /[,;:]$/u;
const STRONG_ENDING = /[.!?…]$/u;

export function tokenizeText(text: string): ReadingToken[] {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return [];
  }

  const blocks = normalized.split(/\n\s*\n/u);

  return blocks.flatMap((block, blockIndex) => {
    const words = block.match(WORD_PATTERN) ?? [];

    return words.map((word, wordIndex) => ({
      id: 0,
      text: word,
      paragraphBreakAfter: blockIndex < blocks.length - 1 && wordIndex === words.length - 1,
    }));
  }).map((token, index) => ({ ...token, id: index }));
}


export function getTokenDelay(token: ReadingToken | undefined, wpm: number, punctuationPauses: boolean): number {
  const safeWpm = Math.max(80, wpm);
  const baseDelay = 60_000 / safeWpm;

  if (!token || !punctuationPauses) {
    return baseDelay;
  }

  if (token.paragraphBreakAfter) {
    return baseDelay * 2.4;
  }

  if (STRONG_ENDING.test(token.text)) {
    return baseDelay * 2;
  }

  if (COMMA_ENDING.test(token.text)) {
    return baseDelay * 1.45;
  }

  return baseDelay;
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes === 0) {
    return `${seconds}s`;
  }

  return `${minutes}min ${seconds.toString().padStart(2, '0')}s`;
}

export function estimateReadingMinutes(wordCount: number, wpm: number): number {
  if (wordCount === 0) {
    return 0;
  }

  return wordCount / Math.max(1, wpm);
}

export interface ReadingBlock {
  id: number;
  text: string;
  wordCount: number;
}

export function createMeaningBlocks(text: string): ReadingBlock[] {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return [];
  }

  const sentences = normalized
    .split(/(?<=[.!?…])\s+|\n{2,}/u)
    .map((sentence) => sentence.replace(/\s+/gu, ' ').trim())
    .filter(Boolean);

  const blocks: string[] = [];
  let buffer = '';
  let bufferWords = 0;

  sentences.forEach((sentence) => {
    const words = sentence.match(WORD_PATTERN)?.length ?? 0;
    if (buffer && bufferWords + words > 32) {
      blocks.push(buffer);
      buffer = sentence;
      bufferWords = words;
      return;
    }
    buffer = buffer ? `${buffer} ${sentence}` : sentence;
    bufferWords += words;
  });

  if (buffer) {
    blocks.push(buffer);
  }

  return blocks.map((block, index) => ({
    id: index,
    text: block,
    wordCount: block.match(WORD_PATTERN)?.length ?? 0,
  }));
}
