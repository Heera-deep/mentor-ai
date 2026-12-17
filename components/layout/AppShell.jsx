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
      <div className="relative flex min-h-dvh w-full overflow-x-clip bg-[var(--bg-canvas)]">
        <div
          aria-hidden="true"
          className="bg-mentor-backdrop pointer-events-none absolute inset-x-0 top-0 z-0 h-[580px]"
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