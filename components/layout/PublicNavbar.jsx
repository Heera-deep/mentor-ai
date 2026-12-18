import Link from 'next/link';
import { Logo } from '@/components/layout/Logo';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Button } from '@/components/ui/button';

export function PublicNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 md:bg-[var(--bg-canvas)]/85 md:backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo href="/" className="shrink-0" />
        <nav aria-label="Primary" className="flex items-center gap-1.5 sm:gap-5">
          <Link
            href="/#categories"
            className="hidden whitespace-nowrap text-sm font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] sm:inline-block"
          >
            Categories
          </Link>
          <Link
            href="/privacy"
            className="whitespace-nowrap px-1 text-sm font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            Privacy
          </Link>
          <ThemeToggle className="shrink-0" />
          <Button asChild size="sm" variant="default" className="shrink-0 rounded-xl px-3 sm:px-4">
            <Link href="/login">Get Started</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}