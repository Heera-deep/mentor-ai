'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, History, Loader2, Mic, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useDebounce } from '@/hooks/useDebounce';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatDateTime, formatDuration } from '@/utils/formatters';

export function HistoryListClient({ initialSessions, tutors }) {
  const [filteredResults, setFilteredResults] = useState(null);
  const [deletedIds, setDeletedIds] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [tutorId, setTutorId] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedQuery = useDebounce(query, 280);
  const hasFilters = Boolean(debouncedQuery || category !== 'All' || tutorId !== 'All' || fromDate || toDate);

  const uniqueCategories = Array.from(
    new Set((initialSessions || []).map((s) => s.category_snapshot).filter(Boolean))
  );

  useEffect(() => {
    if (!hasFilters) return;
    const controller = new AbortController();

    async function runSearch() {
      setLoading(true);
      try {
        const sp = new URLSearchParams();
        if (debouncedQuery) sp.set('q', debouncedQuery);
        if (category !== 'All') sp.set('category', category);
        if (tutorId !== 'All') sp.set('tutorId', tutorId);
        if (fromDate) sp.set('from', fromDate);
        if (toDate) sp.set('to', toDate);

        const res = await fetch(`/api/history?${sp.toString()}`, { signal: controller.signal });
        if (!res.ok) throw new Error('Search failed');
        const data = await res.json();
        setFilteredResults(data.sessions || []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          toast.error('Unable to filter conversation history.');
        }
      } finally {
        setLoading(false);
      }
    }

    runSearch();
    return () => controller.abort();
  }, [hasFilters, debouncedQuery, category, tutorId, fromDate, toDate]);

  const sessions = (hasFilters ? (filteredResults ?? initialSessions ?? []) : (initialSessions || [])).filter(
    (s) => !deletedIds.includes(s.id)
  );

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/sessions/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete session.');
      setDeletedIds((prev) => [...prev, deleteTarget.id]);
      toast.success('Session removed from history');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err?.message || 'Unable to delete session.');
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setTutorId('All');
    setFromDate('');
    setToDate('');
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-500">
            Session Archive
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Learning History</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Search conversation transcripts, review session durations, or pick up where you paused.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 space-y-3">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search inside transcripts, tutors, or topics..."
              aria-label="Search learning history"
              className="pl-10"
            />
          </div>

          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger aria-label="Filter by category">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Categories</SelectItem>
              {uniqueCategories.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={tutorId} onValueChange={setTutorId}>
            <SelectTrigger aria-label="Filter by tutor">
              <SelectValue placeholder="All Tutors" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Tutors</SelectItem>
              {(tutors || []).map((t) => (
                <SelectItem key={t.id} value={t.id}>{t.tutor_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="grid w-full gap-2 text-xs text-[var(--text-secondary)] sm:flex sm:w-auto sm:flex-wrap sm:items-center">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
              <label htmlFor="from-date" className="w-9 shrink-0 sm:w-auto">From</label>
              <Input
                id="from-date"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="h-9 flex-1 text-xs sm:w-36 sm:flex-initial"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 shrink-0 sm:hidden" aria-hidden="true" />
              <label htmlFor="to-date" className="w-9 shrink-0 sm:w-auto">To</label>
              <Input
                id="to-date"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="h-9 flex-1 text-xs sm:w-36 sm:flex-initial"
              />
            </div>
          </div>

          {(query || category !== 'All' || tutorId !== 'All' || fromDate || toDate) ? (
            <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
              Clear filters
            </Button>
          ) : null}

          {loading ? <Loader2 className="h-4 w-4 animate-spin text-teal-500 ml-auto" /> : null}
        </div>
      </div>

      {/* Results List */}
      {sessions.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center">
          <History className="mx-auto h-7 w-7 text-[var(--text-muted)]" />
          <h2 className="mt-3 text-lg font-semibold">
            {initialSessions?.length ? 'No sessions match your filters' : 'No learning sessions recorded yet'}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--text-secondary)]">
            {initialSessions?.length
              ? 'Try clearing your search term or expanding the date range.'
              : 'Complete a voice conversation with one of your tutors and it will appear here.'}
          </p>
          {!initialSessions?.length ? (
            <Button asChild className="mt-5">
              <Link href="/tutors">Browse Your Tutors</Link>
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => (
            <div
              key={session.id}
              className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center"
            >
              <Link href={`/history/${session.id}`} className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="min-w-0 max-w-full truncate text-base font-semibold hover:text-teal-500 transition">
                    {session.tutor_name_snapshot || 'AI Tutor'}
                  </h2>
                  <Badge variant="secondary" className="max-w-full shrink-0">
                    <span className="truncate">{session.category_snapshot || 'General'}</span>
                  </Badge>
                  <Badge variant={session.status === 'completed' ? 'default' : 'outline'} className="shrink-0 whitespace-nowrap capitalize">
                    {session.status}
                  </Badge>
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  {formatDateTime(session.started_at)} • Duration: {formatDuration(session.duration_seconds)}
                  {session.summary_status === 'available' ? ' • Summary available' : ''}
                </p>
              </Link>

              <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                {session.tutor_id ? (
                  <Button asChild size="sm" variant="outline" className="rounded-xl">
                    <Link href={`/session/${session.tutor_id}`}>
                      <Mic className="h-3.5 w-3.5" />
                      Resume
                    </Link>
                  </Button>
                ) : null}
                <Button asChild size="sm" variant="secondary" className="rounded-xl">
                  <Link href={`/history/${session.id}`}>Transcript</Link>
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label="Delete session"
                  onClick={() => setDeleteTarget(session)}
                  className="h-9 w-9 rounded-xl text-red-500 hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this learning session?</DialogTitle>
            <DialogDescription>
              This permanently removes the session metadata and saved transcript messages from your history.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete} disabled={deleting}>
              {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Delete Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}