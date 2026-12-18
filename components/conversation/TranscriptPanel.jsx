'use client';

import { useEffect, useRef, useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatClock } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export function TranscriptPanel({
  open,
  onClose,
  messages,
  tutorName,
  isConnected,
  onSendText,
}) {
  const [draft, setDraft] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !isConnected) return;
    onSendText(text);
    setDraft('');
  };

  if (!open) return null;

  return (
    <aside
      aria-label="Live conversation transcript"
      className="fixed inset-x-0 bottom-0 z-40 flex h-[70dvh] max-h-[calc(100dvh-2rem)] flex-col rounded-t-3xl border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 shadow-2xl backdrop-blur-xl lg:static lg:h-[calc(100vh-11rem)] lg:w-96 lg:shrink-0 lg:rounded-2xl lg:border"
    >
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3.5">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-teal-500" />
          <h2 className="text-sm font-semibold">Live Transcript</h2>
          <span className="rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]">
            {messages.length}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close transcript panel"
          className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center px-4">
            <p className="text-sm font-medium text-[var(--text-secondary)]">
              Transcript appears here in real time
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Start speaking or send a text message once connected.
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isAssistant = msg.role === 'assistant';
            return (
              <div
                key={`${msg.sequence_index ?? idx}-${msg.eventId || idx}`}
                className={cn(
                  'flex flex-col gap-1 max-w-[90%]',
                  isAssistant ? 'self-start items-start' : 'ml-auto items-end'
                )}
              >
                <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                  <span>{isAssistant ? tutorName : 'You'}</span>
                  {typeof msg.time_in_call_secs === 'number' ? (
                    <span>{formatClock(msg.time_in_call_secs)}</span>
                  ) : null}
                </div>
                <div
                  className={cn(
                    'break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                    isAssistant
                      ? 'rounded-tl-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                      : 'rounded-tr-sm bg-teal-500/20 text-[var(--text-primary)] border border-teal-500/30'
                  )}
                >
                  {msg.content}
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t border-[var(--border-subtle)] p-3 flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={!isConnected}
          placeholder={isConnected ? 'Type a message to your tutor...' : 'Connect voice session to chat'}
          aria-label="Send text message to tutor"
          className="h-10"
        />
        <Button type="submit" size="icon" disabled={!isConnected || !draft.trim()} aria-label="Send message" className="h-10 w-10 shrink-0">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </aside>
  );
}