'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  Clock,
  Compass,
  History,
  Mic,
  Play,
  Plus,
  Sparkles,
} from 'lucide-react';
import { VoiceOrbVisual } from '@/components/conversation/VoiceOrbVisual';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDuration, formatRelativeDate } from '@/utils/formatters';
import { getCategoryBySlug, getGroupBadgeClass, QUICK_SUGGESTION_SLUGS } from '@/config/categories';

export function DashboardClient({ firstName, dashboardData, usage }) {
  const router = useRouter();
  const [quickPrompt, setQuickPrompt] = useState('');

  const { recentTutors, recentSessions, stats, continueTutor } = dashboardData;
  const quickSuggestions = QUICK_SUGGESTION_SLUGS.map((slug) => getCategoryBySlug(slug));
  const maxDaySeconds = Math.max(60, ...(stats.activity7d || []).map((d) => d.seconds || 0));
  const hasCompletedActivity = stats.totalSessions > 0 || stats.totalSeconds > 0;

  const handleQuickLaunch = (e) => {
    e.preventDefault();
    const cleaned = quickPrompt.trim();
    if (cleaned) {
      router.push(`/tutors/new?goal=${encodeURIComponent(cleaned)}`);
    } else {
      router.push('/tutors/new');
    }
  };

  return (
    <div className="space-y-10 pb-8">
      {/* Hero inspired directly by visual reference: orb + greeting + 3 suggestion cards + launcher */}
      <section className="mx-auto flex max-w-3xl flex-col items-center pt-1 sm:pt-4">
        <VoiceOrbVisual state="preview" size="md" className="mb-2" />

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full space-y-6"
        >
          <div className="space-y-1 text-left">
            <p className="text-2xl font-medium tracking-tight text-[var(--text-secondary)] sm:text-3xl">
              Hey! {firstName}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              What would you like to learn today?
            </h1>
          </div>

          {/* Three compact pill-tagged category quick suggestions */}
          <div className="grid gap-3 sm:grid-cols-3">
            {quickSuggestions.map((cat) => (
              <Link
                key={cat.slug}
                href={`/tutors/new?category=${cat.slug}`}
                className="glass-panel group rounded-2xl p-4 transition duration-150 hover:border-teal-500/40 hover:bg-[var(--bg-surface)]"
              >
                <span className={`inline-block rounded-lg border px-2.5 py-0.5 text-xs font-medium ${getGroupBadgeClass(cat.group)}`}>
                  {cat.name}
                </span>
                <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                  {cat.description}
                </p>
              </Link>
            ))}
          </div>

          {/* Quick Tutor Launcher Box (mirroring reference input bar) */}
          <form onSubmit={handleQuickLaunch} className="glass-panel rounded-2xl p-4 shadow-lg">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-1 h-4 w-4 shrink-0 text-teal-500" />
              <textarea
                rows={2}
                value={quickPrompt}
                onChange={(e) => setQuickPrompt(e.target.value)}
                placeholder="Describe a skill, topic, or learning goal to build a personalized AI voice tutor..."
                aria-label="Describe what you want to learn"
                className="w-full resize-none bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
              <div className="flex flex-wrap items-center gap-2">
                <Button asChild type="button" variant="secondary" size="sm" className="rounded-xl">
                  <Link href="/tutors/new">
                    <Plus className="h-3.5 w-3.5" />
                    New AI Tutor
                  </Link>
                </Button>
                <Button asChild type="button" variant="ghost" size="sm" className="rounded-xl">
                  <Link href="/explore">
                    <Compass className="h-3.5 w-3.5" />
                    Browse Categories
                  </Link>
                </Button>
              </div>

              <Button
                type="submit"
                size="icon"
                aria-label="Build tutor from goal"
                className="h-9 w-9 rounded-xl"
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </motion.div>
      </section>

      {/* Real Stats Overview + Continue Learning */}
      <section className="grid gap-4 lg:grid-cols-3">
        {/* Continue Learning Spotlight */}
        <Card className="glass-panel lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
            <div>
              <CardDescription>Continue Learning</CardDescription>
              <CardTitle className="mt-1">
                {continueTutor ? continueTutor.tutor_name : 'Create your first personalized AI tutor'}
              </CardTitle>
            </div>
            {continueTutor ? (
              <Badge>{continueTutor.category}</Badge>
            ) : (
              <Badge variant="secondary">Getting Started</Badge>
            )}
          </CardHeader>
          <CardContent>
            {continueTutor ? (
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="space-y-2">
                  <p className="text-sm text-[var(--text-secondary)]">{continueTutor.learning_goal}</p>
                  <div className="flex flex-wrap gap-2 text-xs text-[var(--text-muted)]">
                    <span>Level: {continueTutor.skill_level}</span>
                    <span>•</span>
                    <span>Language: {continueTutor.preferred_language}</span>
                    <span>•</span>
                    <span>{continueTutor.session_duration}m session</span>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/tutors/${continueTutor.id}`}>Configure</Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link href={`/session/${continueTutor.id}`}>
                      <Mic className="h-3.5 w-3.5" />
                      Start Session
                    </Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <p className="max-w-lg text-sm text-[var(--text-secondary)]">
                  Pick any category — from Spoken English and Interview Prep to React or Fitness — answer a few tailored questions, and launch a live voice session in under a minute.
                </p>
                <Button asChild className="shrink-0">
                  <Link href="/tutors/new">
                    <Plus className="h-4 w-4" />
                    Create AI Tutor
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Real Calculated Totals */}
        <Card className="glass-panel flex flex-col justify-between">
          <CardHeader className="pb-2">
            <CardDescription>Your Learning Progress</CardDescription>
            <CardTitle>Real Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-3">
                <p className="text-xs text-[var(--text-muted)]">Sessions</p>
                <p className="mt-1 text-2xl font-semibold">{stats.totalSessions}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-3">
                <p className="text-xs text-[var(--text-muted)]">Total Time</p>
                <p className="mt-1 text-2xl font-semibold">{formatDuration(stats.totalSeconds)}</p>
              </div>
            </div>
            {usage ? (
              <p className="text-xs text-[var(--text-muted)]">
                Daily quota: {usage.sessionsToday}/{usage.dailyMaxSessions} sessions • {usage.minutesToday}/{usage.dailyMaxMinutes}m used today
              </p>
            ) : null}
          </CardContent>
        </Card>
      </section>

      {/* 7-Day Activity Overview Chart (real data / clean empty onboarding state) */}
      <Card className="glass-panel">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base">7-Day Learning Activity</CardTitle>
            <CardDescription>Voice practice minutes recorded over the past 7 UTC days</CardDescription>
          </div>
          <Clock className="h-4 w-4 text-[var(--text-muted)]" />
        </CardHeader>
        <CardContent>
          {hasCompletedActivity ? (
            <div className="mt-3 grid grid-cols-7 items-end gap-2 sm:gap-4 h-36">
              {(stats.activity7d || []).map((day) => {
                const pct = day.seconds > 0 ? Math.max(12, Math.round((day.seconds / maxDaySeconds) * 100)) : 4;
                return (
                  <div key={day.date} className="flex h-full flex-col items-center justify-end gap-2">
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {day.seconds > 0 ? `${Math.round(day.seconds / 60)}m` : ''}
                    </span>
                    <div className="flex w-full max-w-[38px] flex-1 items-end rounded-lg bg-[var(--bg-elevated)]/60 p-1">
                      <div
                        className={`w-full rounded-md transition-all ${
                          day.seconds > 0 ? 'bg-teal-500' : 'bg-[var(--border-subtle)]'
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-[var(--text-secondary)]">{day.label}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] py-8 text-center">
              <Sparkles className="h-5 w-5 text-teal-500" />
              <p className="mt-2 text-sm font-medium">No voice activity logged yet</p>
              <p className="mt-1 max-w-md text-xs text-[var(--text-muted)]">
                Your real session minutes and completed practice days will appear here once you finish your first conversation.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recently Used Tutors + Recent Learning Sessions */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="glass-panel">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Recently Used Tutors</CardTitle>
              <CardDescription>Jump right back into personalized practice</CardDescription>
            </div>
            <Link href="/tutors" className="inline-flex items-center gap-1 text-xs font-medium text-teal-600 hover:underline dark:text-teal-400">
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentTutors.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-6 text-center">
                <BookOpen className="mx-auto h-5 w-5 text-[var(--text-muted)]" />
                <p className="mt-2 text-sm font-medium">No tutors created yet</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Build one in seconds with our guided setup.</p>
                <Button asChild size="sm" variant="outline" className="mt-4">
                  <Link href="/tutors/new">Create Tutor</Link>
                </Button>
              </div>
            ) : (
              recentTutors.map((tutor) => (
                <div
                  key={tutor.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/45 p-3.5 transition hover:border-teal-500/35"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Link href={`/tutors/${tutor.id}`} className="truncate text-sm font-semibold hover:underline">
                        {tutor.tutor_name}
                      </Link>
                      <Badge variant="secondary" className="text-[11px]">{tutor.category}</Badge>
                    </div>
                    <p className="mt-1 truncate text-xs text-[var(--text-muted)]">
                      {tutor.skill_level} • {formatRelativeDate(tutor.last_used_at || tutor.updated_at)}
                    </p>
                  </div>
                  <Button asChild size="sm" variant="default" className="shrink-0 rounded-lg">
                    <Link href={`/session/${tutor.id}`}>
                      <Play className="h-3.5 w-3.5" />
                      Learn
                    </Link>
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="glass-panel">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Recent Learning Sessions</CardTitle>
              <CardDescription>Review transcripts and conversation timelines</CardDescription>
            </div>
            <Link href="/history" className="inline-flex items-center gap-1 text-xs font-medium text-teal-600 hover:underline dark:text-teal-400">
              All history
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentSessions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-6 text-center">
                <History className="mx-auto h-5 w-5 text-[var(--text-muted)]" />
                <p className="mt-2 text-sm font-medium">No learning sessions yet</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Completed voice conversations and transcripts appear here automatically.
                </p>
              </div>
            ) : (
              recentSessions.map((session) => (
                <Link
                  key={session.id}
                  href={`/history/${session.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/45 p-3.5 transition hover:border-teal-500/35"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold">
                        {session.tutor_name_snapshot || 'AI Tutor'}
                      </span>
                      <Badge variant="secondary" className="text-[11px]">{session.category_snapshot}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {formatRelativeDate(session.started_at)} • {formatDuration(session.duration_seconds)}
                    </p>
                  </div>
                  <Badge variant={session.status === 'completed' ? 'default' : 'outline'} className="shrink-0 capitalize">
                    {session.status}
                  </Badge>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}