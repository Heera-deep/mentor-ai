import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/services/profileService';
import { getUserDailyUsage } from '@/lib/security/rateLimit';
import { AppShell } from '@/components/layout/AppShell';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

function AppLayoutSkeleton() {
  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] p-4 sm:p-8">
      <div className="hidden md:block w-[68px] shrink-0" />
      <div className="mx-auto w-full max-w-5xl space-y-6 pt-12">
        <Skeleton className="mx-auto h-40 w-40 rounded-full" />
        <Skeleton className="mx-auto h-10 w-80" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

async function AuthenticatedGuard({ children }) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    redirect('/login');
  }

  let profile = null;
  let usage = null;
  try {
    [profile, usage] = await Promise.all([
      getOrCreateProfile(supabase, user),
      getUserDailyUsage(supabase, user.id),
    ]);
  } catch {
    profile = {
      id: user.id,
      full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Learner',
      email: user.email || '',
      avatar_url: user.user_metadata?.avatar_url || '',
    };
  }

  const safeUser = {
    id: user.id,
    email: user.email,
    user_metadata: user.user_metadata,
  };

  return (
    <AppShell initialUser={safeUser} initialProfile={profile} initialUsage={usage}>
      {children}
    </AppShell>
  );
}

export default function ProtectedAppLayout({ children }) {
  return (
    <Suspense fallback={<AppLayoutSkeleton />}>
      <AuthenticatedGuard>{children}</AuthenticatedGuard>
    </Suspense>
  );
}