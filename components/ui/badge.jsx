import { cva } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-teal-500/30 bg-teal-500/15 text-teal-600 dark:text-teal-300',
        secondary: 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]',
        outline: 'border-[var(--border-strong)] text-[var(--text-primary)]',
        destructive: 'border-red-500/30 bg-red-500/15 text-red-500 dark:text-red-300',
        warning: 'border-amber-500/30 bg-amber-500/15 text-amber-600 dark:text-amber-300',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };