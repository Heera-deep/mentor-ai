import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isUuid, validateTutorPayload } from '@/lib/security/validation';
import { deleteTutor, getTutorById, updateTutor } from '@/services/tutorService';

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    if (!isUuid(id)) {
      return NextResponse.json({ error: 'Invalid tutor identifier.' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const tutor = await getTutorById(supabase, user.id, id);
    if (!tutor) {
      return NextResponse.json({ error: 'Tutor not found.' }, { status: 404 });
    }

    return NextResponse.json({ tutor });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch tutor.' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    if (!isUuid(id)) {
      return NextResponse.json({ error: 'Invalid tutor identifier.' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const validated = validateTutorPayload(body, true);
    if (validated.error) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const tutor = await updateTutor(supabase, user.id, id, validated.data);
    if (!tutor) {
      return NextResponse.json({ error: 'Tutor not found.' }, { status: 404 });
    }

    return NextResponse.json({ tutor });
  } catch {
    return NextResponse.json({ error: 'Failed to update tutor.' }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    if (!isUuid(id)) {
      return NextResponse.json({ error: 'Invalid tutor identifier.' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await deleteTutor(supabase, user.id, id);
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete tutor.' }, { status: 500 });
  }
}