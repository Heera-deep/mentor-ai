'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Download, Loader2, Mic, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { downloadTranscriptFile } from '@/utils/exportTranscript';
import { formatClock, formatDateTime, formatDuration } from '@/utils/formatters';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/utils/cn';

export function HistoryDetailClient({ session, messages }) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/sessions/${session.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete session.');
      toast.success('Session deleted');
      router.push('/history');
      router.refresh();
    } catch (err) {
      toast.error(err?.message || 'Unable to delete session.');
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 pb-14">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0 space-y-2">
          <Link href="/history" className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Learning History
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">
              {session.tutor_name_snapshot || 'AI Tutor'}
            </h1>
            <Badge variant="secondary" className="max-w-full shrink-0">
              <span className="truncate">{session.category_snapshot || 'General'}</span>
            </Badge>
            <Badge variant={session.status === 'completed' ? 'default' : 'outline'} className="shrink-0 whitespace-nowrap capitalize">
              {session.status}
            </Badge>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Started {formatDateTime(session.started_at)} • Duration: {formatDuration(session.duration_seconds)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => downloadTranscriptFile(session, messages)}
          >
            <Download className="h-4 w-4" />
            Export .txt
          </Button>
          {session.tutor_id ? (
            <Button asChild size="sm">
              <Link href={`/session/${session.tutor_id}`}>
                <Mic className="h-4 w-4" />
                Resume Learning
              </Link>
            </Button>
          ) : null}
          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label="Delete session"
            onClick={() => setDeleteOpen(true)}
            className="h-8 w-8 text-red-500 hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Real Session Summary (strictly real webhook status; never fabricated) */}
      <Card className="glass-panel">
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base">Session Summary</CardTitle>
            <Badge variant={session.summary_status === 'available' ? 'default' : 'secondary'} className="shrink-0 whitespace-nowrap capitalize">
              {session.summary_status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {session.summary_status === 'available' && session.summary ? (
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{session.summary}</p>
          ) : (
            <p className="text-sm text-[var(--text-muted)]">
              No AI summary is available for this session yet. Post-call summaries populate automatically when ElevenLabs transcription analysis webhooks are active for your agent.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Complete Transcript */}
      <Card className="glass-panel">
        <CardHeader>
          <CardTitle className="text-base">Conversation Transcript</CardTitle>
          <CardDescription>
            {session.transcript_saved
              ? `${messages.length} recorded turn${messages.length === 1 ? '' : 's'}`
              : 'Transcript saving was disabled for this session.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {messages.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--border-subtle)] p-6 text-center text-sm text-[var(--text-muted)]">
              No transcript messages were recorded for this session.
            </p>
          ) : (
            <div className="space-y-3">
              {messages.map((msg) => {
                const isAssistant = msg.role === 'assistant';
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex flex-col gap-1 max-w-[85%]',
                      isAssistant ? 'items-start' : 'ml-auto items-end'
                    )}
                  >
                    <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                      <span>{isAssistant ? (session.tutor_name_snapshot || 'MentorAI') : 'You'}</span>
                      {typeof msg.time_in_call_secs === 'number' ? (
                        <span>{formatClock(msg.time_in_call_secs)}</span>
                      ) : null}
                    </div>
                    <div
                      className={cn(
                        'break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                        isAssistant
                          ? 'rounded-tl-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                          : 'rounded-tr-sm border border-teal-500/30 bg-teal-500/15 text-[var(--text-primary)]'
                      )}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete session transcript?</DialogTitle>
            <DialogDescription>
              This permanently removes this session and all associated transcript messages.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Delete Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}