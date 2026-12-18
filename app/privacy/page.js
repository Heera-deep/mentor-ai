import Link from 'next/link';
import { Database, Lock, MicOff, ShieldCheck, Trash2 } from 'lucide-react';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata = {
  title: 'Privacy & Data Protection',
  description: 'Learn what conversation data MentorAI stores, how transcripts are protected, and how you control deletion.',
};

const PILLARS = [
  {
    icon: MicOff,
    title: 'No Raw Audio Stored by Default',
    body: 'Voice streams run directly during your live session to power real-time conversational responses. MentorAI does not archive raw microphone audio files in your learning history.',
  },
  {
    icon: ShieldCheck,
    title: 'Explicit Consent Before Saving Transcripts',
    body: 'Before a voice session records text transcripts into your personal history, MentorAI asks for your explicit consent. You can toggle transcript saving off or on anytime in Settings.',
  },
  {
    icon: Database,
    title: 'Strict User Isolation with Row Level Security',
    body: 'Every tutor configuration, learning session, and transcript turn is scoped strictly to your authenticated Supabase user ID and protected at the database level via Row Level Security policies.',
  },
  {
    icon: Lock,
    title: 'Server-Authorized Voice Credentials',
    body: 'All ElevenLabs API keys remain strictly on the server. Browser sessions receive short-lived signed authorization URLs subject to daily usage quotas and session limits.',
  },
  {
    icon: Trash2,
    title: 'Complete Deletion Controls',
    body: 'Delete individual conversation logs, wipe your entire session history, or permanently delete your MentorAI account directly from the Settings page.',
  },
];

export default function PrivacyPage() {
  return (
    <div className="relative flex min-h-dvh overflow-x-clip flex-col bg-[var(--bg-canvas)]">
      <div aria-hidden="true" className="bg-mentor-backdrop pointer-events-none absolute inset-x-0 top-0 z-0 h-[540px]" />
      <PublicNavbar />

      <main className="relative z-10 mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-400">
            Trust &amp; Transparency
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Privacy &amp; Data Handling
          </h1>
          <p className="mt-3 text-base text-[var(--text-secondary)]">
            MentorAI is engineered so you own your personalized AI tutors, conversation transcripts, and deletion controls.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="glass-panel">
                <CardHeader className="pb-2">
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/15 text-teal-500">
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.body}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-6 text-sm text-[var(--text-secondary)]">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Educational Safety Boundary
          </h2>
          <p className="mt-2 leading-relaxed">
            Tutors in Lifestyle and Fitness domains provide general educational concepts and study coaching only. They do not replace licensed medical, legal, or therapeutic guidance.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/login" className="font-medium text-teal-600 hover:underline dark:text-teal-400">
              Sign in to manage preferences
            </Link>
            <span className="text-[var(--text-muted)]">•</span>
            <Link href="/settings" className="font-medium text-teal-600 hover:underline dark:text-teal-400">
              Open Account Settings
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}