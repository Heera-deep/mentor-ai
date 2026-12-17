'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/utils/cn';

export function ThemeToggle({ syncToProfile = false, className }) {
  const { theme, resolvedTheme, setTheme } = useTheme();

  const handleSelect = async (nextTheme) => {
    setTheme(nextTheme);
    if (syncToProfile) {
      fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme: nextTheme }),
      }).catch(() => {});
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle theme"
          className={cn('h-9 w-9 rounded-xl border border-transparent hover:border-[var(--border-subtle)]', className)}
        >
          {resolvedTheme === 'dark' ? (
            <Moon className="h-4 w-4 text-teal-400" />
          ) : (
            <Sun className="h-4 w-4 text-teal-600" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem onSelect={() => handleSelect('light')} className={theme === 'light' ? 'bg-teal-500/10 text-teal-600 dark:text-teal-300' : ''}>
          <Sun className="h-4 w-4" />
          <span>Light</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => handleSelect('dark')} className={theme === 'dark' ? 'bg-teal-500/10 text-teal-600 dark:text-teal-300' : ''}>
          <Moon className="h-4 w-4" />
          <span>Dark</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => handleSelect('system')} className={theme === 'system' ? 'bg-teal-500/10 text-teal-600 dark:text-teal-300' : ''}>
          <Monitor className="h-4 w-4" />
          <span>System</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}