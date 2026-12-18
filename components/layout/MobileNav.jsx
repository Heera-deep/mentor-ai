'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dialog as DialogPrimitive } from 'radix-ui';
import {
  Compass,
  History,
  Home,
  PlusCircle,
  Settings,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { APP_BOTTOM_NAV_ITEMS, APP_NAV_ITEMS } from '@/config/navigation';
import { Logo } from '@/components/layout/Logo';
import { cn } from '@/utils/cn';

const ICONS = {
  Home,
  Compass,
  Sparkles,
  PlusCircle,
  History,
  Settings,
  ShieldCheck,
};

export function MobileNav({ open, onOpenChange }) {
  const pathname = usePathname();

  const isRouteActive = (href) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    if (href === '/tutors') return pathname === '/tutors' || (pathname.startsWith('/tutors/') && pathname !== '/tutors/new');
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm md:hidden" />
        <DialogPrimitive.Content
          className="fixed inset-y-0 left-0 z-50 flex w-[min(18rem,calc(100vw-2rem))] flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-2xl focus:outline-none md:hidden"
        >
          <DialogPrimitive.Title className="sr-only">Navigation menu</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            Access MentorAI workspace pages.
          </DialogPrimitive.Description>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <Logo href="/dashboard" />
              <DialogPrimitive.Close
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </DialogPrimitive.Close>
            </div>

            <nav className="space-y-1">
              {APP_NAV_ITEMS.map((item) => {
                const Icon = ICONS[item.icon] || Home;
                const active = isRouteActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => onOpenChange(false)}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                      active
                        ? 'bg-teal-500/15 text-teal-600 dark:text-teal-300'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="space-y-1 border-t border-[var(--border-subtle)] pt-4">
            {APP_BOTTOM_NAV_ITEMS.map((item) => {
              const Icon = ICONS[item.icon] || Settings;
              const active = isRouteActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => onOpenChange(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                    active
                      ? 'bg-teal-500/15 text-teal-600 dark:text-teal-300'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}