import { Suspense } from 'react';
import { getRequestAuthContext } from '@/lib/supabase/requestCache';
import { SettingsClient } from '@/components/settings/SettingsClient';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata = {
  title: 'Settings',
};

async function SettingsContent() {
  const { user, profile, usage } = await getRequestAuthContext();
  if (!user) return null;
  return <SettingsClient initialProfile={profile} usage={usage} />;
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-[520px] max-w-4xl rounded-2xl" />}>
      <SettingsContent />
    </Suspense>
  );
}