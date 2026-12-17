'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Compass,
  History,
  Home,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  Settings,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { APP_BOTTOM_NAV_ITEMS, APP_NAV_ITEMS } from '@/config/navigation';
import { Logo } from '@/components/layout/Logo';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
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

function NavItem({ item, active, collapsed }) {
  const Icon = ICONS[item.icon] || Home;
  const link = (
    <Link
      href={item.href}
      aria-label={item.label}
      className={cn(
        'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500',
        collapsed ? 'justify-center px-0 w-10 h-10 mx-auto' : 'w-full',
        active
          ? 'bg-teal-500/15 text-teal-600 dark:text-teal-300 shadow-[inset_0_0_0_1px_rgba(20,184,166,0.28)]'
          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
      )}
    >
      <Icon className={cn('h-4 w-4 shrink-0', active && 'text-teal-500')} />
      {!collapsed ? <span className="truncate">{item.label}</span> : null}
    </Link>
  );

  if (!collapsed) return link;
  return (
    <Tooltip delayDuration={120}>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  );
}

export function Sidebar({ collapsed, onToggleCollapse }) {
  const pathname = usePathname();

  const isRouteActive = (href) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    if (href === '/tutors') return pathname === '/tutors' || (pathname.startsWith('/tutors/') && pathname !== '/tutors/new');
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <TooltipProvider>
      <aside
        aria-label="Workspace navigation"
        className={cn(
          'hidden md:flex shrink-0 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 py-4 transition-all duration-200 backdrop-blur-xl z-30',
          collapsed ? 'w-[68px] px-2' : 'w-60 px-3.5'
        )}
      >
        <div className="space-y-6">
          <div className={cn('flex items-center', collapsed ? 'justify-center' : 'justify-between px-1')}>
            <Logo href="/dashboard" showText={!collapsed} compact />
            {!collapsed ? (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                className="rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <nav className="space-y-1.5">
            {APP_NAV_ITEMS.map((item) => (
              <NavItem key={item.href} item={item} active={isRouteActive(item.href)} collapsed={collapsed} />
            ))}
          </nav>
        </div>

        <div className="space-y-1.5">
          {collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-muted)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          ) : null}
          {APP_BOTTOM_NAV_ITEMS.map((item) => (
            <NavItem key={item.href} item={item} active={isRouteActive(item.href)} collapsed={collapsed} />
          ))}
        </div>
      </aside>
    </TooltipProvider>
  );
}