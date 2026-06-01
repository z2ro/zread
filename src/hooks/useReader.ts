import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReadingSettings } from '../types/reading';
import { getTokenDelay, tokenizeText } from '../utils/reading';

interface UseReaderOptions {
  text: string;
  settings: ReadingSettings;
  onFinish: (elapsedMs: number) => void;
}

export function useReader({ text, settings, onFinish }: UseReaderOptions) {
  const tokens = useMemo(() => tokenizeText(text), [text]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const timeoutRef = useRef<number | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const accumulatedMsRef = useRef(0);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const snapshotElapsed = useCallback(() => {
    if (startedAtRef.current === null) {
      return accumulatedMsRef.current;
    }

    return accumulatedMsRef.current + (performance.now() - startedAtRef.current);
  }, []);

  const pause = useCallback(() => {
    clearTimer();
    if (startedAtRef.current !== null) {
      accumulatedMsRef.current += performance.now() - startedAtRef.current;
      startedAtRef.current = null;
      setElapsedMs(accumulatedMsRef.current);
    }
    setIsPlaying(false);
  }, [clearTimer]);

  const play = useCallback(() => {
    if (tokens.length === 0) {
      return;
    }

    startedAtRef.current = performance.now();
    setIsPlaying(true);
  }, [tokens.length]);

  const reset = useCallback(() => {
    clearTimer();
    accumulatedMsRef.current = 0;
    startedAtRef.current = null;
    setElapsedMs(0);
    setCurrentIndex(0);
    setIsPlaying(false);
  }, [clearTimer]);

  const back = useCallback((amount = 10) => {
    setCurrentIndex((index) => Math.max(0, index - amount));
  }, []);

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    if (currentIndex >= tokens.length) {
      setIsPlaying(false);
      const totalElapsed = snapshotElapsed();
      accumulatedMsRef.current = totalElapsed;
      startedAtRef.current = null;
      setElapsedMs(totalElapsed);
      onFinishRef.current(totalElapsed);
      return;
    }

    const delay = getTokenDelay(tokens[currentIndex], settings.wpm, settings.punctuationPauses);
    timeoutRef.current = window.setTimeout(() => {
      setCurrentIndex((index) => index + 1);
      setElapsedMs(snapshotElapsed());
    }, delay);

    return clearTimer;
  }, [clearTimer, currentIndex, isPlaying, settings.punctuationPauses, settings.wpm, snapshotElapsed, tokens]);

  useEffect(() => clearTimer, [clearTimer]);

  const progress = tokens.length === 0 ? 0 : Math.min(100, Math.round((currentIndex / tokens.length) * 100));
  const currentWord = tokens[Math.min(currentIndex, Math.max(0, tokens.length - 1))]?.text ?? '';

  return {
    tokens,
    currentIndex,
    currentWord,
    isPlaying,
    elapsedMs,
    progress,
    play,
    pause,
    reset,
    back,
  };
}
