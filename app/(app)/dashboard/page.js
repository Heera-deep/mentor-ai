import { Suspense } from 'react';
import { getRequestAuthContext } from '@/lib/supabase/requestCache';
import { getDashboardData } from '@/services/sessionService';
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
      <Skeleton className="mx-auto h-10 w-full max-w-96" />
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
  const { supabase, user, profile, usage } = await getRequestAuthContext();
  if (!user) return null;

  const dashboardData = await getDashboardData(supabase, user.id);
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