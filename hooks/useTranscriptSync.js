'use client';

import { useCallback, useEffect, useRef } from 'react';

export function useTranscriptSync({ sessionId, enabled = true }) {
  const pendingRef = useRef([]);
  const flushingRef = useRef(false);

  const enqueueMessages = useCallback(
    (items) => {
      if (!enabled || !sessionId || !items?.length) return;
      pendingRef.current.push(...items);
    },
    [enabled, sessionId]
  );

  const flushNow = useCallback(async () => {
    if (!enabled || !sessionId || flushingRef.current || pendingRef.current.length === 0) {
      return;
    }
    const batch = pendingRef.current.splice(0, 100);
    flushingRef.current = true;
    try {
      const res = await fetch(`/api/sessions/${sessionId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: batch }),
      });
      if (!res.ok) {
        pendingRef.current.unshift(...batch);
      }
    } catch {
      pendingRef.current.unshift(...batch);
    } finally {
      flushingRef.current = false;
    }
  }, [enabled, sessionId]);

  useEffect(() => {
    if (!enabled || !sessionId) return;

    const interval = setInterval(() => {
      if (pendingRef.current.length > 0) {
        flushNow();
      }
    }, 2500);

    const handlePageHide = () => {
      if (pendingRef.current.length === 0) return;
      const payload = JSON.stringify({
        messages: pendingRef.current.splice(0, 100),
      });
      try {
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon(`/api/sessions/${sessionId}/messages`, blob);
      } catch {
        // Best-effort flush on unexpected close
      }
    };

    window.addEventListener('pagehide', handlePageHide);
    return () => {
      clearInterval(interval);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [enabled, sessionId, flushNow]);

  return { enqueueMessages, flushNow };
}