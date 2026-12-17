'use client';

import { useState } from 'react';
import { AuthProvider } from '@/contexts/AuthContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { TopBar } from '@/components/layout/TopBar';

export function AppShell({ children, initialUser, initialProfile, initialUsage }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <AuthProvider initialUser={initialUser} initialProfile={initialProfile}>
      <div className="relative flex min-h-screen w-full overflow-x-hidden bg-[var(--bg-canvas)]">
        {/* Atmospheric reference-inspired background grid + soft radial teal glow */}
        <div
          aria-hidden="true"
          className="bg-mentor-grid grid-fade-mask pointer-events-none fixed inset-0 z-0 opacity-75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-1/2 top-0 z-0 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-teal-500/10 blur-[130px] dark:bg-teal-500/14"
        />

        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        />
        <MobileNav open={mobileOpen} onOpenChange={setMobileOpen} />

        <div className="relative z-10 flex min-w-0 flex-1 flex-col">
          <TopBar onOpenMobileNav={() => setMobileOpen(true)} usage={initialUsage} />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-14 pt-2 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </AuthProvider>
  );
}