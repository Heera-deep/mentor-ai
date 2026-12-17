'use client';

import { useAudioLevels } from '@/hooks/useAudioLevels';
import { VoiceOrbVisual } from '@/components/conversation/VoiceOrbVisual';

export function LiveVoiceOrb({ hasError = false }) {
  const { status, isSpeaking, level, bars } = useAudioLevels();

  let orbState = 'idle';
  if (hasError || status === 'error') {
    orbState = 'error';
  } else if (status === 'connecting') {
    orbState = 'connecting';
  } else if (status === 'connected') {
    orbState = isSpeaking ? 'speaking' : 'listening';
  }

  return <VoiceOrbVisual state={orbState} audioLevel={level} bars={bars} size="lg" />;
}