import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isUuid, sanitizeText } from '@/lib/security/validation';
import { getSessionWithMessages } from '@/services/sessionService';

const ALLOWED_STATUSES = ['connecting', 'active', 'completed', 'interrupted', 'failed'];

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    if (!isUuid(id)) {
      return NextResponse.json({ error: 'Invalid session ID.' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await getSessionWithMessages(supabase, user.id, id);
    if (!payload) {
      return NextResponse.json({ error: 'Session not found.' }, { status: 404 });
    }

    return NextResponse.json(payload);
  } catch {
    return NextResponse.json({ error: 'Failed to load session.' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    if (!isUuid(id)) {
      return NextResponse.json({ error: 'Invalid session ID.' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const patch = {};

    if (body?.status) {
      if (!ALLOWED_STATUSES.includes(body.status)) {
        return NextResponse.json({ error: 'Invalid session status.' }, { status: 400 });
      }
      patch.status = body.status;
      if (['completed', 'interrupted', 'failed'].includes(body.status)) {
        patch.ended_at = new Date().toISOString();
      }
    }

    if (typeof body?.elevenlabs_conversation_id === 'string') {
      const convId = sanitizeText(body.elevenlabs_conversation_id, 128);
      if (convId) {
        patch.elevenlabs_conversation_id = convId;
      }
    }

    if (body?.duration_seconds !== undefined) {
      const dur = Math.max(0, Math.min(3600, Math.round(Number(body.duration_seconds) || 0)));
      patch.duration_seconds = dur;
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: 'No valid session fields provided.' }, { status: 400 });
    }

    const { data: updated, error } = await supabase
      .from('learning_sessions')
      .update(patch)
      .eq('id', id)
      .eq('user_id', user.id)
      .select('*')
      .maybeSingle();

    if (error) throw error;
    if (!updated) {
      return NextResponse.json({ error: 'Session not found.' }, { status: 404 });
    }

    return NextResponse.json({ session: updated });
  } catch {
    return NextResponse.json({ error: 'Failed to update session.' }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    if (!isUuid(id)) {
      return NextResponse.json({ error: 'Invalid session ID.' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { error } = await supabase
      .from('learning_sessions')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) throw error;
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete session.' }, { status: 500 });
  }
}