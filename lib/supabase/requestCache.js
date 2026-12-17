import { cache } from 'react';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/services/profileService';
import { getUserDailyUsage } from '@/lib/security/rateLimit';

export const getRequestAuthContext = cache(async () => {
  await connection();
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    return { supabase, user: null, profile: null, usage: null };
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

  return { supabase, user, profile, usage };
});