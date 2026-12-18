'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, Mic, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  getCategoryByName,
  getGroupBadgeClass,
  getPersonalizationFieldsForCategory,
} from '@/config/categories';
import { SKILL_LEVELS, SUPPORTED_LANGUAGES, TEACHING_STYLES } from '@/config/limits';
import { formatDateTime, formatDuration } from '@/utils/formatters';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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

export function TutorDetailClient({ tutor, recentSessions }) {
  const router = useRouter();
  const matchedCategory = useMemo(
    () => getCategoryByName(tutor.category) || { slug: 'custom-tutor', name: tutor.category, group: tutor.category_group },
    [tutor.category, tutor.category_group]
  );
  const dynamicFields = useMemo(
    () => getPersonalizationFieldsForCategory(matchedCategory),
    [matchedCategory]
  );

  const [tutorName, setTutorName] = useState(tutor.tutor_name);
  const [skillLevel, setSkillLevel] = useState(tutor.skill_level);
  const [preferredLanguage, setPreferredLanguage] = useState(tutor.preferred_language);
  const [teachingStyle, setTeachingStyle] = useState(tutor.teaching_style);
  const [learningGoal, setLearningGoal] = useState(tutor.learning_goal);
  const [focusAreas, setFocusAreas] = useState(tutor.focus_areas || '');
  const [sessionDuration, setSessionDuration] = useState(tutor.session_duration || 15);
  const [personalizationData, setPersonalizationData] = useState(tutor.personalization_data || {});
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/tutors/${tutor.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tutor_name: tutorName.trim(),
          skill_level: skillLevel,
          preferred_language: preferredLanguage,
          teaching_style: teachingStyle,
          learning_goal: learningGoal.trim(),
          focus_areas: focusAreas.trim(),
          session_duration: sessionDuration,
          personalization_data: personalizationData,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to update tutor.');
      toast.success('Tutor configuration updated');
      router.refresh();
    } catch (err) {
      toast.error(err?.message || 'Unable to save updates.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/tutors/${tutor.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete tutor.');
      toast.success('Tutor deleted');
      router.push('/tutors');
      router.refresh();
    } catch (err) {
      toast.error(err?.message || 'Unable to delete tutor.');
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0 space-y-2">
          <Link href="/tutors" className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Saved Tutors
          </Link>
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <h1 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">{tutorName}</h1>
            <span className={`max-w-full truncate rounded-lg border px-2.5 py-0.5 text-xs font-medium ${getGroupBadgeClass(tutor.category_group)}`}>
              {tutor.category}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button variant="outline" onClick={() => setDeleteOpen(true)} className="text-red-500 hover:text-red-400">
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
          <Button asChild size="lg" className="rounded-xl">
            <Link href={`/session/${tutor.id}`}>
              <Mic className="h-4 w-4" />
              Start Voice Session
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleSave} className="min-w-0 space-y-6 lg:col-span-2">
          <Card className="glass-panel">
            <CardHeader>
              <CardTitle>Tutor Configuration</CardTitle>
              <CardDescription>
                Changes apply immediately to your next live voice session.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="detail-name">Tutor Name</Label>
                <Input id="detail-name" value={tutorName} onChange={(e) => setTutorName(e.target.value)} required />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Skill Level</Label>
                  <Select value={skillLevel} onValueChange={setSkillLevel}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {SKILL_LEVELS.map((lvl) => <SelectItem key={lvl} value={lvl}>{lvl}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Preferred Language</Label>
                  <Select value={preferredLanguage} onValueChange={setPreferredLanguage}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {SUPPORTED_LANGUAGES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Teaching Style</Label>
                  <Select value={teachingStyle} onValueChange={setTeachingStyle}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {TEACHING_STYLES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="detail-duration">Session Length (minutes)</Label>
                  <Input
                    id="detail-duration"
                    type="number"
                    min={5}
                    max={30}
                    value={sessionDuration}
                    onChange={(e) => setSessionDuration(Math.min(30, Math.max(5, Number(e.target.value) || 5)))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="detail-goal">Learning Goal</Label>
                <Textarea id="detail-goal" value={learningGoal} onChange={(e) => setLearningGoal(e.target.value)} rows={3} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="detail-focus">Focus Areas</Label>
                <Input id="detail-focus" value={focusAreas} onChange={(e) => setFocusAreas(e.target.value)} />
              </div>

              {dynamicFields.map((field) => {
                const value = personalizationData[field.key] || '';
                if (field.type === 'select') {
                  return (
                    <div key={field.key} className="space-y-2">
                      <Label>{field.label}</Label>
                      <Select
                        value={value}
                        onValueChange={(v) => setPersonalizationData((p) => ({ ...p, [field.key]: v }))}
                      >
                        <SelectTrigger><SelectValue placeholder="Choose..." /></SelectTrigger>
                        <SelectContent>
                          {field.options.map((opt) => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  );
                }
                return (
                  <div key={field.key} className="space-y-2">
                    <Label htmlFor={`dyn-${field.key}`}>{field.label}</Label>
                    <Input
                      id={`dyn-${field.key}`}
                      value={value}
                      placeholder={field.placeholder}
                      onChange={(e) => setPersonalizationData((p) => ({ ...p, [field.key]: e.target.value }))}
                    />
                  </div>
                );
              })}

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>

        <Card className="glass-panel h-fit">
          <CardHeader>
            <CardTitle className="text-base">Recent Sessions</CardTitle>
            <CardDescription>Conversations recorded with {tutorName}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {!recentSessions?.length ? (
              <p className="text-sm text-[var(--text-muted)]">
                No sessions yet with this tutor. Click &ldquo;Start Voice Session&rdquo; to begin.
              </p>
            ) : (
              recentSessions.map((sess) => (
                <Link
                  key={sess.id}
                  href={`/history/${sess.id}`}
                  className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/45 p-3 transition hover:border-teal-500/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-xs font-medium">{formatDateTime(sess.started_at)}</span>
                    <Badge variant="secondary" className="shrink-0 whitespace-nowrap text-[11px] capitalize">{sess.status}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Duration: {formatDuration(sess.duration_seconds)}
                  </p>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {tutorName}?</DialogTitle>
            <DialogDescription>
              This permanently removes this personalized tutor profile. Existing history transcripts remain preserved.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Delete Tutor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}