'use client';

import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/utils/cn';

export function VoiceOrbVisual({
  state = 'idle',
  audioLevel = 0,
  bars = [],
  size = 'lg',
  className,
}) {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef(null);

  const clampedLevel = Math.min(1, Math.max(0, Number(audioLevel) || 0));
  const isAudioReactive = state === 'speaking' || state === 'listening';
  const dimensions =
    size === 'sm'
      ? 'h-32 w-32 sm:h-36 sm:w-36'
      : size === 'md'
        ? 'h-48 w-48 sm:h-56 sm:w-56'
        : 'h-56 w-56 sm:h-72 sm:w-72';

  useEffect(() => {
    if (!isAudioReactive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pxSize = canvas.clientWidth || 288;
    if (canvas.width !== pxSize * dpr) {
      canvas.width = pxSize * dpr;
      canvas.height = pxSize * dpr;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, pxSize, pxSize);

    const cx = pxSize / 2;
    const cy = pxSize / 2;
    const baseRadius = pxSize * 0.34;
    const barCount = bars.length || 24;
    const strokeColor =
      state === 'speaking'
        ? `rgba(45, 212, 191, ${0.35 + clampedLevel * 0.55})`
        : `rgba(56, 189, 248, ${0.28 + clampedLevel * 0.45})`;

    ctx.save();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    for (let i = 0; i < barCount; i += 1) {
      const angle = (i / barCount) * Math.PI * 2 - Math.PI / 2;
      const energy = bars[i] !== undefined ? bars[i] : clampedLevel * 0.6;
      const innerR = baseRadius + 8;
      const outerR = innerR + (prefersReducedMotion ? 4 : 4 + energy * (pxSize * 0.12));
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
      ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
      ctx.stroke();
    }
    ctx.restore();
  }, [isAudioReactive, state, clampedLevel, bars, prefersReducedMotion]);

  const activeScale =
    prefersReducedMotion
      ? 1
      : state === 'speaking'
        ? 1 + clampedLevel * 0.14
        : state === 'listening'
          ? 1 + clampedLevel * 0.08
          : state === 'connecting'
            ? 0.98
            : 1;

  const haloBackground =
    state === 'error'
      ? 'radial-gradient(circle, rgba(244,63,94,0.34) 0%, transparent 70%)'
      : state === 'speaking'
        ? 'radial-gradient(circle, rgba(45,212,191,0.42) 0%, transparent 70%)'
        : state === 'listening'
          ? 'radial-gradient(circle, rgba(56,189,248,0.36) 0%, transparent 70%)'
          : 'radial-gradient(circle, rgba(20,184,166,0.28) 0%, transparent 70%)';

  return (
    <div className={cn('relative flex items-center justify-center select-none', dimensions, className)}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-300"
        style={{ background: haloBackground }}
      />

      {isAudioReactive ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      ) : null}

      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : state === 'connecting'
              ? { scale: [0.96, 1.03, 0.96] }
              : isAudioReactive
                ? { scale: activeScale }
                : undefined
        }
        transition={
          state === 'connecting'
            ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }
            : { type: 'spring', stiffness: 220, damping: 20 }
        }
        className={cn(
          'relative flex h-[68%] w-[68%] items-center justify-center overflow-hidden rounded-full border shadow-2xl transition-colors duration-300',
          state === 'error'
            ? 'border-red-400/40 bg-slate-950 shadow-red-500/20'
            : state === 'speaking'
              ? 'border-teal-300/50 bg-[#041416] shadow-teal-400/30'
              : state === 'listening'
                ? 'border-sky-300/45 bg-[#061218] shadow-sky-400/25'
                : 'border-teal-500/30 bg-[#071113] shadow-teal-500/20'
        )}
      >
        <div
          className={cn(
            'pointer-events-none absolute -inset-4 rounded-full opacity-90',
            (state === 'preview' || state === 'speaking' || state === 'connecting') && !prefersReducedMotion
              ? 'animate-orb-idle'
              : ''
          )}
          style={{
            background:
              state === 'error'
                ? 'radial-gradient(circle at 30% 25%, rgba(248,113,113,0.42), transparent 55%), radial-gradient(circle at 75% 75%, rgba(225,29,72,0.35), transparent 60%)'
                : state === 'listening'
                  ? 'radial-gradient(circle at 32% 28%, rgba(56,189,248,0.45), transparent 56%), radial-gradient(circle at 72% 70%, rgba(20,184,166,0.4), transparent 58%)'
                  : 'radial-gradient(circle at 32% 26%, rgba(45,212,191,0.48), transparent 56%), radial-gradient(circle at 70% 72%, rgba(13,148,136,0.35), transparent 58%)',
          }}
        />
        <div className="pointer-events-none absolute inset-[2px] rounded-full border border-white/10" />
        <div
          className="pointer-events-none relative h-[52%] w-[52%] rounded-full transition-opacity duration-200"
          style={{
            opacity: state === 'idle' ? 0.35 : 0.5 + clampedLevel * 0.5,
            background:
              state === 'error'
                ? 'radial-gradient(circle, rgba(248,113,113,0.5) 0%, transparent 72%)'
                : 'radial-gradient(circle, rgba(45,212,191,0.58) 0%, transparent 72%)',
          }}
        />
      </motion.div>
    </div>
  );
}