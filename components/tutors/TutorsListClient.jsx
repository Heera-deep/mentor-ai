'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Edit3, Loader2, Mic, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatRelativeDate } from '@/utils/formatters';
import { getGroupBadgeClass } from '@/config/categories';

export function TutorsListClient({ initialTutors }) {
  const router = useRouter();
  const [tutors, setTutors] = useState(initialTutors || []);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tutors;
    return tutors.filter(
      (t) =>
        t.tutor_name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.learning_goal.toLowerCase().includes(q)
    );
  }, [tutors, search]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/tutors/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete tutor.');
      setTutors((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      toast.success(`Deleted ${deleteTarget.tutor_name}`);
      setDeleteTarget(null);
      router.refresh();
    } catch (err) {
      toast.error(err?.message || 'Unable to delete tutor.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-500">
            Personal Library
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Saved AI Tutors</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Launch a live voice session, refine learning parameters, or add another mentor.
          </p>
        </div>

        <Button asChild className="w-fit rounded-xl">
          <Link href="/tutors/new">
            <Plus className="h-4 w-4" />
            Create AI Tutor
          </Link>
        </Button>
      </div>

      {tutors.length > 0 ? (
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter saved tutors..."
            aria-label="Filter saved tutors"
            className="pl-10"
          />
        </div>
      ) : null}

      {tutors.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center">
          <Sparkles className="mx-auto h-7 w-7 text-teal-500" />
          <h2 className="mt-3 text-lg font-semibold">No saved tutors yet</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--text-secondary)]">
            Create multiple personalized tutors under your account — each configured with your exact level, teaching style, and goal.
          </p>
          <Button asChild className="mt-5">
            <Link href="/tutors/new">
              <Plus className="h-4 w-4" />
              Create Your First Tutor
            </Link>
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center">
          <p className="text-sm text-[var(--text-secondary)]">No saved tutors match &ldquo;{search}&rdquo;.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tutor) => (
            <Card key={tutor.id} className="glass-panel flex flex-col justify-between transition hover:border-teal-500/35">
              <CardHeader className="pb-3">
                <div className="flex min-w-0 items-start justify-between gap-2">
                  <span className={`min-w-0 max-w-full truncate rounded-lg border px-2.5 py-0.5 text-[11px] font-medium ${getGroupBadgeClass(tutor.category_group)}`}>
                    {tutor.category}
                  </span>
                  <Badge variant="secondary" className="shrink-0 whitespace-nowrap">{tutor.session_duration}m</Badge>
                </div>
                <CardTitle className="mt-2.5 truncate text-lg">
                  <Link href={`/tutors/${tutor.id}`} className="hover:text-teal-500 transition">
                    {tutor.tutor_name}
                  </Link>
                </CardTitle>
                <CardDescription className="line-clamp-2">{tutor.learning_goal}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
                  <span>{tutor.skill_level}</span>
                  <span>•</span>
                  <span>{tutor.preferred_language}</span>
                  <span>•</span>
                  <span>{formatRelativeDate(tutor.last_used_at || tutor.updated_at)}</span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Button asChild size="sm" className="flex-1 rounded-xl">
                    <Link href={`/session/${tutor.id}`}>
                      <Mic className="h-3.5 w-3.5" />
                      Start Learning
                    </Link>
                  </Button>
                  <Button asChild size="icon" variant="outline" aria-label={`Edit ${tutor.tutor_name}`} className="h-9 w-9 shrink-0 rounded-xl">
                    <Link href={`/tutors/${tutor.id}`}>
                      <Edit3 className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={`Delete ${tutor.tutor_name}`}
                    onClick={() => setDeleteTarget(tutor)}
                    className="h-9 w-9 shrink-0 rounded-xl text-red-500 hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {deleteTarget?.tutor_name}?</DialogTitle>
            <DialogDescription>
              This removes the tutor configuration permanently. Past conversation transcripts remain in your learning history unless deleted separately.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete} disabled={deleting}>
              {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Delete Tutor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}