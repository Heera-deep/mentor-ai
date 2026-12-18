import Link from 'next/link';
import { ArrowRight, History, Mic, ShieldCheck, Sliders, Sparkles } from 'lucide-react';
import { VoiceOrbVisual } from '@/components/conversation/VoiceOrbVisual';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CATEGORY_GROUPS } from '@/config/categories';

const FEATURES = [
  {
    icon: Sliders,
    title: 'Dynamic Tutor Personalization',
    description:
      'Step-by-step configuration tailored to each domain — from Spoken English weak areas to React architecture drills or Cooking constraints.',
  },
  {
    icon: Mic,
    title: 'Real-Time Voice Conversations',
    description:
      'Speak naturally with audio-reactive visual feedback, low-latency AI voice synthesis, mute controls, and optional text input.',
  },
  {
    icon: History,
    title: 'Searchable Session Transcripts',
    description:
      'Every turn saves cleanly with consent so you can filter sessions by tutor, date, or keyword and resume right where you stopped.',
  },
  {
    icon: ShieldCheck,
    title: 'Privacy & Quota Safeguards',
    description:
      'Server-authorized credentials, Row Level Security per account, no raw audio archiving by default, and transparent daily minutes tracking.',
  },
];

export function LandingHero() {
  return (
    <div className="relative z-10">
      <section className="mx-auto flex max-w-5xl flex-col items-center px-4 pb-16 pt-10 text-center sm:px-6 sm:pt-16">
        <div className="flex flex-col items-center">
          <VoiceOrbVisual state="preview" size="md" className="mb-4" />

          <Badge className="mb-5 px-3.5 py-1 text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            Real-Time Conversational AI Learning
          </Badge>

          <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
            Personal AI Voice Tutors Built Around{' '}
            <span className="bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
              Your Goals
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Design custom AI mentors across languages, programming, academics, and career skills. Practice in real time with natural voice and keep complete, searchable transcripts.
          </p>

          <div className="mt-8 flex w-full max-w-xs flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row">
            <Button asChild size="lg" className="rounded-xl px-7">
              <Link href="/login">
                Start Learning Free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-xl px-7">
              <Link href="/#categories">Explore Categories</Link>
            </Button>
          </div>
        </div>

        <div className="mt-14 grid w-full max-w-3xl gap-3 text-left sm:grid-cols-3">
          <div className="glass-panel min-w-0 rounded-2xl p-4">
            <span className="inline-block rounded-lg bg-teal-500/15 px-2.5 py-0.5 text-xs font-medium text-teal-600 dark:text-teal-300">
              Spoken English
            </span>
            <p className="mt-2.5 text-sm text-[var(--text-secondary)]">
              Daily fluency practice with gentle pronunciation feedback
            </p>
          </div>
          <div className="glass-panel min-w-0 rounded-2xl p-4">
            <span className="inline-block rounded-lg bg-cyan-500/15 px-2.5 py-0.5 text-xs font-medium text-cyan-600 dark:text-cyan-300">
              React &amp; JS
            </span>
            <p className="mt-2.5 text-sm text-[var(--text-secondary)]">
              Hands-on conceptual voice coaching &amp; architecture reviews
            </p>
          </div>
          <div className="glass-panel min-w-0 rounded-2xl p-4">
            <span className="inline-block rounded-lg bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-300">
              Interview Prep
            </span>
            <p className="mt-2.5 text-sm text-[var(--text-secondary)]">
              Realistic voice mock interviews with structured debriefs
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="glass-panel rounded-2xl p-6 transition hover:border-teal-500/35"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/15 text-teal-500">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">{feat.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-500">
              28+ Guided Domains
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
              Learn Across Every Discipline
            </h2>
          </div>
          <Button asChild variant="outline" className="w-fit rounded-xl">
            <Link href="/login">
              Create your first tutor
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_GROUPS.map((group) => (
            <div
              key={group.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
            >
              <span className={`inline-block rounded-lg border px-2.5 py-0.5 text-xs font-medium ${group.badgeClass}`}>
                {group.label}
              </span>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                {group.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}