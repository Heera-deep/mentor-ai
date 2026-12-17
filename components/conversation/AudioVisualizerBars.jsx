'use client';

import { useAudioLevels } from '@/hooks/useAudioLevels';
import { cn } from '@/utils/cn';

export function AudioVisualizerBars({ className }) {
  const { status, isSpeaking, bars } = useAudioLevels();
  const isConnected = status === 'connected';

  return (
    <div
      aria-hidden="true"
      className={cn('flex h-8 items-center justify-center gap-1', className)}
    >
      {bars.map((val, idx) => {
        const heightPct = isConnected ? Math.max(14, Math.min(100, Math.round(14 + val * 86))) : 12;
        return (
          <span
            key={idx}
            className={cn(
              'w-1 rounded-full transition-all duration-75',
              !isConnected
                ? 'bg-[var(--border-subtle)]'
                : isSpeaking
                  ? 'bg-teal-400'
                  : 'bg-sky-400'
            )}
            style={{ height: `${heightPct}%` }}
          />
        );
      })}
    </div>
  );
}