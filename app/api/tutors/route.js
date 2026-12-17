import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { validateTutorPayload } from '@/lib/security/validation';
import { getOrCreateProfile } from '@/services/profileService';
import { createTutor, listUserTutors } from '@/services/tutorService';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const tutors = await listUserTutors(supabase, user.id);
    return NextResponse.json({ tutors });
  } catch {
    return NextResponse.json({ error: 'Failed to load tutors.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const validated = validateTutorPayload(body, false);
    if (validated.error) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    await getOrCreateProfile(supabase, user);
    const tutor = await createTutor(supabase, user.id, validated.data);
    return NextResponse.json({ tutor }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create tutor.' }, { status: 500 });
  }
}