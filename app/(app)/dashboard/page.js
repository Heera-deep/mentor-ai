import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/services/profileService';
import { getDashboardData } from '@/services/sessionService';
import { getUserDailyUsage } from '@/lib/security/rateLimit';
import { getFirstName } from '@/utils/formatters';
import { DashboardClient } from '@/components/dashboard/DashboardClient';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata = {
  title: 'Dashboard',
};

function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 pt-6">
      <Skeleton className="mx-auto h-48 w-48 rounded-full" />
      <Skeleton className="mx-auto h-10 w-96" />
      <div className="grid gap-3 sm:grid-cols-3">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
      </div>
      <Skeleton className="h-28 rounded-2xl" />
    </div>
  );
}

async function DashboardContent() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [profile, dashboardData, usage] = await Promise.all([
    getOrCreateProfile(supabase, user),
    getDashboardData(supabase, user.id),
    getUserDailyUsage(supabase, user.id),
  ]);

  const firstName = getFirstName(profile?.full_name || user.user_metadata?.full_name, user.email);

  return (
    <DashboardClient
      firstName={firstName}
      dashboardData={dashboardData}
      usage={usage}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}