'use client';

import { useEffect, useRef, useState } from 'react';
import {
  useConversationControls,
  useConversationMode,
  useConversationStatus,
} from '@elevenlabs/react';

const BAR_COUNT = 24;
const ZERO_BARS = Array.from({ length: BAR_COUNT }, () => 0);
const ZERO_AUDIO = {
  level: 0,
  inputLevel: 0,
  outputLevel: 0,
  bars: ZERO_BARS,
};

export function useAudioLevels() {
  const { status } = useConversationStatus();
  const { isSpeaking, isListening, mode } = useConversationMode();
  const {
    getInputVolume,
    getOutputVolume,
    getInputByteFrequencyData,
    getOutputByteFrequencyData,
  } = useConversationControls();

  const [audioData, setAudioData] = useState(ZERO_AUDIO);
  const frameRef = useRef(null);
  const lastSampleRef = useRef(0);

  useEffect(() => {
    if (status !== 'connected') {
      return;
    }

    const tick = (now) => {
      frameRef.current = requestAnimationFrame(tick);
      if (now - lastSampleRef.current < 45) return;
      lastSampleRef.current = now;

      let inputVol = 0;
      let outputVol = 0;
      let freqData = null;

      try {
        inputVol = Math.min(1, Math.max(0, Number(getInputVolume?.() || 0)));
        outputVol = Math.min(1, Math.max(0, Number(getOutputVolume?.() || 0)));
        freqData = isSpeaking
          ? getOutputByteFrequencyData?.()
          : getInputByteFrequencyData?.();
      } catch {
        // Audio nodes attach right after WebSocket audio pipeline initializes
      }

      const combinedLevel = isSpeaking
        ? Math.max(outputVol, inputVol * 0.35)
        : Math.max(inputVol, outputVol * 0.35);

      const bars = new Array(BAR_COUNT).fill(0);
      if (freqData && freqData.length > 0) {
        const usableBins = Math.min(freqData.length, 64);
        const step = Math.max(1, Math.floor(usableBins / BAR_COUNT));
        for (let i = 0; i < BAR_COUNT; i += 1) {
          let sum = 0;
          for (let j = 0; j < step; j += 1) {
            sum += freqData[i * step + j] || 0;
          }
          bars[i] = Math.min(1, sum / (step * 255));
        }
      } else if (combinedLevel > 0.01) {
        for (let i = 0; i < BAR_COUNT; i += 1) {
          const distanceFromCenter = Math.abs(i - (BAR_COUNT - 1) / 2) / (BAR_COUNT / 2);
          bars[i] = Math.max(0, combinedLevel * (1 - distanceFromCenter * 0.6));
        }
      }

      setAudioData({
        level: combinedLevel,
        inputLevel: inputVol,
        outputLevel: outputVol,
        bars,
      });
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [
    status,
    isSpeaking,
    getInputVolume,
    getOutputVolume,
    getInputByteFrequencyData,
    getOutputByteFrequencyData,
  ]);

  const activeData = status === 'connected' ? audioData : ZERO_AUDIO;

  return {
    status,
    mode,
    isSpeaking,
    isListening,
    ...activeData,
  };
}