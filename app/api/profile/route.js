import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { validateProfilePatch } from '@/lib/security/validation';
import { getOrCreateProfile, updateProfile } from '@/services/profileService';
import { getUserDailyUsage } from '@/lib/security/rateLimit';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [profile, usage] = await Promise.all([
      getOrCreateProfile(supabase, user),
      getUserDailyUsage(supabase, user.id),
    ]);

    return NextResponse.json({ profile, usage });
  } catch {
    return NextResponse.json({ error: 'Failed to load profile.' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const validated = validateProfilePatch(body);
    if (validated.error) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    await getOrCreateProfile(supabase, user);
    const profile = await updateProfile(supabase, user.id, validated.data);
    return NextResponse.json({ profile });
  } catch {
    return NextResponse.json({ error: 'Failed to update profile.' }, { status: 500 });
  }
}