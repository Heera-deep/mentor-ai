'use client';

import Link from 'next/link';
import { ChevronDown, History, LogOut, Menu, PlusCircle, Settings, Sparkles } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getFirstName } from '@/utils/formatters';

export function TopBar({ onOpenMobileNav, usage }) {
  const { user, profile, signOut } = useAuth();
  const displayName = profile?.full_name || user?.user_metadata?.full_name || getFirstName('', user?.email);
  const email = profile?.email || user?.email || '';
  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url || '';
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'U';

  return (
    <header className="relative z-20 flex h-16 shrink-0 items-center justify-between px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="md:hidden h-9 w-9 rounded-xl border border-[var(--border-subtle)]"
        >
          <Menu className="h-4 w-4" />
        </Button>

        {usage ? (
          <div className="hidden sm:flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 px-3 py-1 text-xs text-[var(--text-secondary)] backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
            <span>
              Today: {usage.sessionsToday}/{usage.dailyMaxSessions} sessions
            </span>
          </div>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle syncToProfile />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2.5 rounded-xl border border-transparent px-2 py-1.5 text-left transition hover:border-[var(--border-subtle)] hover:bg-[var(--bg-surface)]/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 cursor-pointer"
            >
              <Avatar src={avatarUrl} alt={displayName} fallback={initials} className="h-8 w-8" />
              <span className="hidden sm:block max-w-[130px] truncate text-sm font-medium text-[var(--text-primary)]">
                {displayName}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <p className="truncate text-sm font-medium text-[var(--text-primary)]">{displayName}</p>
              <p className="truncate text-xs text-[var(--text-muted)]">{email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/tutors/new">
                <PlusCircle className="h-4 w-4 text-teal-500" />
                <span>Create New Tutor</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/tutors">
                <Sparkles className="h-4 w-4" />
                <span>My Saved Tutors</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/history">
                <History className="h-4 w-4" />
                <span>Learning History</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Settings className="h-4 w-4" />
                <span>Account &amp; Settings</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={signOut}
              className="text-red-500 focus:text-red-500 dark:text-red-400"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}