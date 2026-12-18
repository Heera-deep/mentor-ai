'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ConversationProvider,
  useConversationControls,
  useConversationInput,
  useConversationMode,
  useConversationStatus,
} from '@elevenlabs/react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  RotateCcw,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { toast } from 'sonner';
import { LiveVoiceOrb } from '@/components/conversation/LiveVoiceOrb';
import { AudioVisualizerBars } from '@/components/conversation/AudioVisualizerBars';
import { TranscriptPanel } from '@/components/conversation/TranscriptPanel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatClock, formatDuration } from '@/utils/formatters';
import { useSessionTimer } from '@/hooks/useSessionTimer';
import { useTranscriptSync } from '@/hooks/useTranscriptSync';

function VoiceSessionInner({ tutor, initialConsent, userId }) {
  const controls = useConversationControls();
  const { status, message: statusMessage } = useConversationStatus();
  const { isSpeaking } = useConversationMode();
  const { isMuted, setMuted } = useConversationInput();

  const [sessionId, setSessionId] = useState(null);
  const [maxDurationSeconds, setMaxDurationSeconds] = useState((tutor.session_duration || 15) * 60);
  const [saveTranscript, setSaveTranscript] = useState(Boolean(initialConsent));
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [phase, setPhase] = useState('ready'); // 'ready' | 'starting' | 'live' | 'ended' | 'error'
  const [errorInfo, setErrorInfo] = useState(null);
  const [conflictingSessionId, setConflictingSessionId] = useState(null);
  const [finalDurationSeconds, setFinalDurationSeconds] = useState(0);

  const sequenceRef = useRef(0);
  const sessionIdRef = useRef(null);
  const elapsedRef = useRef(0);
  const intentionalStopRef = useRef(false);
  const preliminaryStreamRef = useRef(null);

  const { enqueueMessages, flushNow } = useTranscriptSync({
    sessionId,
    enabled: Boolean(sessionId && saveTranscript),
  });

  const finalizeSessionOnServer = useCallback(
    async (targetSessionId, finalStatus, durationSec) => {
      if (!targetSessionId) return;
      await flushNow();
      try {
        await fetch(`/api/sessions/${targetSessionId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            status: finalStatus,
            duration_seconds: durationSec,
          }),
        });
      } catch {
        // Server webhook or background stale check handles eventual reconciliation
      }
    },
    [flushNow]
  );

  const handleEndSession = useCallback(
    async (reason = 'completed') => {
      intentionalStopRef.current = true;
      const capturedElapsed = elapsedRef.current;
      const activeId = sessionIdRef.current;

      try {
        await controls.endSession();
      } catch {
        // Socket may already be closed
      }

      setFinalDurationSeconds(capturedElapsed);
      setPhase('ended');
      await finalizeSessionOnServer(activeId, reason, capturedElapsed);
      if (reason === 'completed') {
        toast.success('Voice session completed');
      }
    },
    [controls, finalizeSessionOnServer]
  );

  const { elapsedSeconds, remainingSeconds, resetTimer } = useSessionTimer({
    isRunning: status === 'connected',
    maxDurationSeconds,
    onMaxDurationReached: () => {
      toast.info('Session duration limit reached. Wrapping up smoothly.');
      handleEndSession('completed');
    },
  });

  useEffect(() => {
    elapsedRef.current = elapsedSeconds;
  }, [elapsedSeconds]);

  const appendMessage = useCallback(
    ({ role, content, eventId = null }) => {
      const text = String(content || '').trim();
      if (!text) return;
      const seq = sequenceRef.current;
      sequenceRef.current += 1;
      const item = {
        role,
        content: text,
        sequence_index: seq,
        time_in_call_secs: elapsedRef.current,
        eventId,
      };
      setMessages((prev) => [...prev, item]);
      enqueueMessages([item]);
    },
    [enqueueMessages]
  );

  const stopPreliminaryStream = useCallback(() => {
    if (preliminaryStreamRef.current) {
      preliminaryStreamRef.current.getTracks().forEach((track) => track.stop());
      preliminaryStreamRef.current = null;
    }
  }, []);

  const isPolicyBlocked = () => {
    if (typeof document === 'undefined') return false;
    const policy = document.featurePolicy || document.permissionsPolicy;
    if (policy && typeof policy.allowsFeature === 'function') {
      try {
        return policy.allowsFeature('microphone') === false;
      } catch {
        return false;
      }
    }
    return false;
  };

  const getMicPermissionState = async () => {
    try {
      if (typeof navigator === 'undefined' || !navigator.permissions?.query) return null;
      const result = await navigator.permissions.query({ name: 'microphone' });
      return result?.state || null;
    } catch {
      return null;
    }
  };

  const classifyMicrophoneError = async (err) => {
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      return 'Microphone access requires HTTPS (or localhost). Open MentorAI over HTTPS and retry.';
    }
    if (isPolicyBlocked()) {
      return 'Microphone access is blocked by browser Permissions-Policy or an embedded frame. Open this session directly in a top-level browser tab.';
    }
    const name = err?.name || '';
    const rawMsg = String(err?.message || '');

    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return 'No microphone device was detected. Connect a microphone and try again.';
    }
    if (name === 'NotReadableError' || name === 'TrackStartError') {
      return 'Your microphone could not be opened because another app or driver has locked the audio device.';
    }
    if (name === 'OverconstrainedError') {
      return 'Your selected microphone does not support the requested audio settings.';
    }
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || /notallowederror|permission denied|permission dismissed/i.test(rawMsg)) {
      const permState = await getMicPermissionState();
      if (/system/i.test(rawMsg) || permState === 'granted') {
        return 'Browser site permission is allowed, but microphone access was blocked by your OS privacy settings or audio hardware. Enable Microphone access for your browser in Windows/macOS Privacy settings and retry.';
      }
      if (/dismiss/i.test(rawMsg)) {
        return 'The microphone prompt was dismissed. Click Start Voice Conversation and choose Allow.';
      }
      return 'Microphone permission was denied. Please allow microphone access in your browser site settings and retry.';
    }
    return rawMsg || 'Unable to access your microphone.';
  };

  const ensureMicrophoneAccess = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      throw new Error('Your browser does not support live microphone capture.');
    }
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      throw new Error('Microphone access requires HTTPS (or localhost).');
    }
    if (isPolicyBlocked()) {
      throw new Error('Microphone access is blocked by browser Permissions-Policy or an embedded frame. Open this page directly in a top-level browser tab.');
    }

    const permState = await getMicPermissionState();
    if (permState === 'denied') {
      throw new Error('Microphone permission was denied. Please allow microphone access in your browser site settings and retry.');
    }

    // When permission is already granted, let ElevenLabs SDK acquire the live stream cleanly
    // without opening/closing a throwaway track before /api/sessions.
    if (permState === 'granted') {
      return;
    }

    try {
      stopPreliminaryStream();
      preliminaryStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      const friendly = await classifyMicrophoneError(err);
      throw new Error(friendly);
    }
  };

  const startVoiceSession = async ({ retryAfterClose = false } = {}) => {
    setErrorInfo(null);
    setConflictingSessionId(null);
    setPhase('starting');
    intentionalStopRef.current = false;

    try {
      if (retryAfterClose && conflictingSessionId) {
        await fetch(`/api/sessions/${conflictingSessionId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'interrupted' }),
        });
      }

      await ensureMicrophoneAccess();

      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tutorId: tutor.id,
          saveTranscript,
          acceptConsent: saveTranscript && !initialConsent,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data?.activeSessionId) {
          setConflictingSessionId(data.activeSessionId);
        }
        throw new Error(data?.error || 'Could not authorize voice session.');
      }

      const createdSessionId = data.session.id;
      sessionIdRef.current = createdSessionId;
      setSessionId(createdSessionId);
      setMaxDurationSeconds(data.maxDurationSeconds || (tutor.session_duration || 15) * 60);
      setMessages([]);
      sequenceRef.current = 0;
      resetTimer();

      await controls.startSession({
        signedUrl: data.signedUrl,
        connectionType: 'websocket',
        dynamicVariables: data.dynamicVariables,
        userId,
        stripAudioTags: true,
        onConnect: async ({ conversationId }) => {
          stopPreliminaryStream();
          setPhase('live');
          if (conversationId && createdSessionId) {
            fetch(`/api/sessions/${createdSessionId}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                status: 'active',
                elevenlabs_conversation_id: conversationId,
              }),
            }).catch(() => {});
          }
        },
        onMessage: (payload) => {
          const isAgent =
            payload?.role === 'assistant' ||
            payload?.role === 'agent' ||
            payload?.source === 'ai';
          appendMessage({
            role: isAgent ? 'assistant' : 'user',
            content: payload?.message || payload?.text || '',
            eventId: payload?.event_id ? String(payload.event_id) : null,
          });
        },
        onAgentResponseCorrection: ({ corrected_agent_response }) => {
          if (!corrected_agent_response) return;
          setMessages((prev) => {
            const copy = [...prev];
            for (let i = copy.length - 1; i >= 0; i -= 1) {
              if (copy[i].role === 'assistant') {
                copy[i] = { ...copy[i], content: corrected_agent_response };
                break;
              }
            }
            return copy;
          });
        },
        onError: async (msg, errObj) => {
          stopPreliminaryStream();
          let messageText = typeof msg === 'string' ? msg : 'Voice connection interrupted.';
          if (
            errObj &&
            (errObj?.name === 'NotAllowedError' ||
              errObj?.name === 'PermissionDeniedError' ||
              errObj?.name === 'NotFoundError' ||
              errObj?.name === 'NotReadableError' ||
              /permission|microphone|audio/i.test(messageText))
          ) {
            messageText = await classifyMicrophoneError(errObj);
          }
          setErrorInfo(messageText);
          setPhase('error');
          toast.error(messageText);
          if (sessionIdRef.current) {
            finalizeSessionOnServer(sessionIdRef.current, 'failed', elapsedRef.current);
          }
        },
        onDisconnect: (details) => {
          stopPreliminaryStream();
          if (intentionalStopRef.current) return;
          const dur = elapsedRef.current;
          setFinalDurationSeconds(dur);
          if (details?.reason === 'error') {
            setErrorInfo('The live voice connection dropped unexpectedly.');
            setPhase('error');
            finalizeSessionOnServer(sessionIdRef.current, 'interrupted', dur);
          } else {
            setPhase('ended');
            finalizeSessionOnServer(sessionIdRef.current, 'completed', dur);
          }
        },
      });
    } catch (err) {
      stopPreliminaryStream();
      const msg = err?.message || 'Unable to launch voice session.';
      setErrorInfo(msg);
      setPhase('error');
      toast.error(msg);
      if (sessionIdRef.current) {
        finalizeSessionOnServer(sessionIdRef.current, 'failed', elapsedRef.current);
      }
    }
  };

  useEffect(() => {
    return () => {
      stopPreliminaryStream();
      if (sessionIdRef.current && !intentionalStopRef.current) {
        controls.endSession?.().catch(() => {});
      }
    };
  }, [controls, stopPreliminaryStream]);

  const handleSendTextMessage = (text) => {
    if (status !== 'connected') return;
    try {
      controls.sendUserMessage(text);
      appendMessage({ role: 'user', content: text });
    } catch {
      toast.error('Failed to send text message.');
    }
  };

  const stateLabel =
    phase === 'starting' || status === 'connecting'
      ? 'Connecting...'
      : phase === 'error' || status === 'error'
        ? 'Connection Issue'
        : phase === 'ended'
          ? 'Session Complete'
          : status === 'connected'
            ? isSpeaking
              ? `${tutor.tutor_name} is speaking`
              : isMuted
                ? 'Microphone muted'
                : 'Listening to you'
            : 'Ready to begin';

  const showFitnessBanner = tutor.category?.toLowerCase() === 'fitness';

  return (
    <div className="flex flex-col gap-6 pb-8 lg:flex-row lg:items-start">
      {/* Main Distraction-Free Voice Stage */}
      <div className="flex min-w-0 flex-1 flex-col items-center">
        {/* Session Header Bar */}
        <div className="flex w-full flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 px-3 py-2.5 backdrop-blur-md sm:gap-3 sm:px-4 sm:py-3">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            <Button asChild variant="ghost" size="icon" className="h-9 w-9 shrink-0 rounded-xl">
              <Link href={`/tutors/${tutor.id}`} aria-label="Back to tutor settings">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-base font-semibold sm:text-lg">{tutor.tutor_name}</h1>
                <Badge variant="secondary" className="hidden shrink-0 whitespace-nowrap sm:inline-flex">{tutor.category}</Badge>
              </div>
              <p className="truncate text-xs text-[var(--text-muted)]">
                {tutor.skill_level} • {tutor.preferred_language}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="whitespace-nowrap rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 px-2.5 py-1.5 font-mono text-xs font-medium sm:px-3">
              {formatClock(elapsedSeconds)} / {formatClock(maxDurationSeconds)}
            </div>
            <Button
              type="button"
              variant={transcriptOpen ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTranscriptOpen((o) => !o)}
              className="shrink-0 whitespace-nowrap rounded-xl"
            >
              <MessageSquare className="h-4 w-4" />
              <span className="hidden sm:inline">Transcript</span>
              {messages.length > 0 ? <span className="ml-0.5">({messages.length})</span> : null}
            </Button>
          </div>
        </div>

        {showFitnessBanner ? (
          <div className="mt-4 flex w-full items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-300">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Fitness &amp; wellness coaching is strictly educational. Stop immediately if you feel pain and consult a qualified medical professional.
            </span>
          </div>
        ) : null}

        {/* Center Orb + Live Status */}
        <div className="my-6 flex w-full max-w-xl flex-col items-center justify-center rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/55 px-4 py-6 text-center backdrop-blur-md sm:px-6 sm:py-12">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 px-3.5 py-1 text-xs font-medium">
            <span
              className={`h-2 w-2 rounded-full ${
                status === 'connected'
                  ? isSpeaking
                    ? 'bg-teal-400 animate-pulse'
                    : 'bg-sky-400'
                  : phase === 'error'
                    ? 'bg-red-400'
                    : phase === 'starting'
                      ? 'bg-amber-400 animate-pulse'
                      : 'bg-slate-400'
              }`}
            />
            <span>{stateLabel}</span>
          </div>

          <LiveVoiceOrb hasError={phase === 'error'} />

          <AudioVisualizerBars className="mt-2" />

          {status === 'connected' && remainingSeconds <= 60 ? (
            <p className="mt-3 text-xs font-medium text-amber-500">
              {remainingSeconds}s remaining in this session
            </p>
          ) : null}

          {errorInfo || (status === 'error' && statusMessage) ? (
            <div role="alert" className="mt-5 w-full rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-left text-xs text-red-500 dark:text-red-300">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="space-y-2">
                  <p className="font-medium">{errorInfo || statusMessage}</p>
                  {conflictingSessionId ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => startVoiceSession({ retryAfterClose: true })}
                    >
                      Close previous session &amp; connect here
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {/* Controls by Phase */}
          {phase === 'ready' || phase === 'error' ? (
            <div className="mt-6 w-full max-w-md space-y-5">
              <label className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/45 p-3.5 text-left text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveTranscript}
                  onChange={(e) => setSaveTranscript(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-teal-500"
                />
                <span>
                  Save conversation transcript to my learning history. Raw audio recordings are never stored.
                </span>
              </label>

              <div className="flex flex-wrap justify-center gap-3">
                <Button
                  type="button"
                  size="lg"
                  onClick={() => startVoiceSession({ retryAfterClose: false })}
                  className="w-full rounded-2xl px-5 sm:w-auto sm:px-8"
                >
                  {phase === 'error' ? <RotateCcw className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  {phase === 'error' ? 'Reconnect Voice Session' : 'Start Voice Conversation'}
                </Button>
                <Button asChild type="button" size="lg" variant="outline" className="w-full rounded-2xl sm:w-auto">
                  <Link href={`/tutors/${tutor.id}`}>
                    <Sliders className="h-4 w-4" />
                    Configure
                  </Link>
                </Button>
              </div>
            </div>
          ) : null}

          {phase === 'starting' ? (
            <div className="mt-6 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <Loader2 className="h-4 w-4 animate-spin text-teal-500" />
              <span>Authorizing secure audio channel...</span>
            </div>
          ) : null}

          {phase === 'live' ? (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button
                type="button"
                size="lg"
                variant={isMuted ? 'secondary' : 'outline'}
                onClick={() => setMuted(!isMuted)}
                aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                className="rounded-2xl px-5"
              >
                {isMuted ? (
                  <>
                    <MicOff className="h-4 w-4 text-amber-500" />
                    Unmute Mic
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4 text-teal-500" />
                    Mute Mic
                  </>
                )}
              </Button>

              <Button
                type="button"
                size="lg"
                variant="destructive"
                onClick={() => handleEndSession('completed')}
                className="rounded-2xl px-6"
              >
                <PhoneOff className="h-4 w-4" />
                End Session
              </Button>
            </div>
          ) : null}

          {phase === 'ended' ? (
            <div className="mt-6 w-full max-w-md space-y-4 rounded-2xl border border-teal-500/25 bg-teal-500/8 p-5">
              <div className="flex items-center justify-center gap-2 text-sm font-semibold text-teal-600 dark:text-teal-300">
                <CheckCircle2 className="h-5 w-5" />
                Session finished ({formatDuration(finalDurationSeconds)})
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {saveTranscript
                  ? 'Your transcript turns have been saved cleanly to your learning history.'
                  : 'Transcript saving was disabled for this session.'}
              </p>
              <div className="flex flex-wrap justify-center gap-2.5">
                {sessionId && saveTranscript ? (
                  <Button asChild size="sm" variant="default">
                    <Link href={`/history/${sessionId}`}>View Full Transcript</Link>
                  </Button>
                ) : null}
                <Button type="button" size="sm" variant="outline" onClick={() => setPhase('ready')}>
                  Start Another Session
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Expandable Live Transcript + Text Input Panel */}
      <TranscriptPanel
        open={transcriptOpen}
        onClose={() => setTranscriptOpen(false)}
        messages={messages}
        tutorName={tutor.tutor_name}
        isConnected={status === 'connected'}
        onSendText={handleSendTextMessage}
      />
    </div>
  );
}

export function VoiceSessionClient({ tutor, initialConsent, userId }) {
  const [isMuted, setIsMuted] = useState(false);

  return (
    <ConversationProvider isMuted={isMuted} onMutedChange={setIsMuted}>
      <VoiceSessionInner
        tutor={tutor}
        initialConsent={initialConsent}
        userId={userId}
      />
    </ConversationProvider>
  );
}