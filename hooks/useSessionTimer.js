'use client';

import { useEffect, useRef, useState } from 'react';

export function useSessionTimer({ isRunning, maxDurationSeconds, onMaxDurationReached }) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const triggeredMaxRef = useRef(false);
  const callbackRef = useRef(onMaxDurationReached);

  useEffect(() => {
    callbackRef.current = onMaxDurationReached;
  }, [onMaxDurationReached]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (
          maxDurationSeconds > 0 &&
          next >= maxDurationSeconds &&
          !triggeredMaxRef.current
        ) {
          triggeredMaxRef.current = true;
          setTimeout(() => callbackRef.current?.(), 0);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, maxDurationSeconds]);

  const remainingSeconds = Math.max(0, (maxDurationSeconds || 0) - elapsedSeconds);
  return {
    elapsedSeconds,
    remainingSeconds,
    resetTimer: () => {
      triggeredMaxRef.current = false;
      setElapsedSeconds(0);
    },
  };
}