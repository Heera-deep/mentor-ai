import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh overflow-x-clip items-center justify-center bg-[var(--bg-canvas)] px-4">
      <div aria-hidden="true" className="bg-mentor-backdrop pointer-events-none absolute inset-x-0 top-0 z-0 h-[540px]" />
      <div className="glass-panel relative z-10 w-full max-w-md rounded-3xl p-8 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500/15 text-teal-500">
          <Compass className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Page not found</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          This tutor, session, or route could not be found or is no longer available.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}