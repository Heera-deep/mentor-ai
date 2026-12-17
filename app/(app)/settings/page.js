import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/services/profileService';
import { getUserDailyUsage } from '@/lib/security/rateLimit';
import { SettingsClient } from '@/components/settings/SettingsClient';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata = {
  title: 'Settings',
};

async function SettingsContent() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [profile, usage] = await Promise.all([
    getOrCreateProfile(supabase, user),
    getUserDailyUsage(supabase, user.id),
  ]);

  return <SettingsClient initialProfile={profile} usage={usage} />;
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-[520px] max-w-4xl rounded-2xl" />}>
      <SettingsContent />
    </Suspense>
  );
}