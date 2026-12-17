import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/utils/cn';

export function Logo({ href = '/', showText = true, compact = false, className }) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500',
        className
      )}
    >
      <span
        className={cn(
          'flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-slate-950 shadow-md shadow-teal-500/20',
          compact ? 'h-9 w-9' : 'h-9 w-9'
        )}
      >
        <ArrowUpRight className="h-5 w-5 stroke-[2.4]" />
      </span>
      {showText ? (
        <span className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
          Mentor<span className="text-teal-500">AI</span>
        </span>
      ) : null}
    </Link>
  );
}