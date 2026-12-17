import Link from 'next/link';
import { Logo } from '@/components/layout/Logo';

export function PublicFooter() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
        <div className="space-y-2">
          <Logo href="/" />
          <p className="text-xs text-[var(--text-muted)]">
            Real-time personalized AI voice tutors built for deliberate learning.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-sm text-[var(--text-secondary)]">
          <Link href="/login" className="transition hover:text-[var(--text-primary)]">
            Sign in
          </Link>
          <Link href="/privacy" className="transition hover:text-[var(--text-primary)]">
            Privacy &amp; Data
          </Link>
        </div>
      </div>
    </footer>
  );
}