import Link from 'next/link';
import { Suspense } from 'react';
import { AlertCircle, ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Authentication Issue',
  robots: { index: false, follow: false },
};

async function ErrorReason({ searchParams }) {
  const params = await searchParams;
  const reason = params?.reason;
  if (!reason) return null;
  return (
    <p className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400">
      {reason}
    </p>
  );
}

export default function AuthCodeErrorPage({ searchParams }) {
  return (
    <main className="relative flex min-h-dvh overflow-x-clip items-center justify-center overflow-hidden bg-[var(--bg-canvas)] px-4 py-12">
      <div aria-hidden="true" className="bg-mentor-backdrop pointer-events-none absolute inset-x-0 top-0 z-0 h-[540px]" />
      <div className="glass-panel relative z-10 w-full max-w-md rounded-2xl p-8 text-center shadow-2xl">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/15 text-red-400">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">Sign-in could not be completed</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Your authentication request expired, was cancelled, or needs updated OAuth redirect configuration.
        </p>
        <Suspense fallback={null}>
          <ErrorReason searchParams={searchParams} />
        </Suspense>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-medium text-slate-950 transition hover:bg-teal-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Try signing in again
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-elevated)]"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}