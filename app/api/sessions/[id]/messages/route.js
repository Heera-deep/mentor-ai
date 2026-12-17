import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isUuid, validateMessagesBatch } from '@/lib/security/validation';

export async function POST(request, { params }) {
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

    const rawText = await request.text().catch(() => '');
    let parsed = null;
    try {
      parsed = rawText ? JSON.parse(rawText) : null;
    } catch {
      return NextResponse.json({ error: 'Malformed JSON body.' }, { status: 400 });
    }

    const validated = validateMessagesBatch(parsed);
    if (validated.error) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    if (validated.data.length === 0) {
      return NextResponse.json({ saved: 0 });
    }

    const { data: session, error: sessionErr } = await supabase
      .from('learning_sessions')
      .select('id, user_id, transcript_saved')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (sessionErr) throw sessionErr;
    if (!session) {
      return NextResponse.json({ error: 'Session not found.' }, { status: 404 });
    }

    if (!session.transcript_saved) {
      return NextResponse.json({ saved: 0, skipped: true });
    }

    const rows = validated.data.map((m) => ({
      ...m,
      session_id: session.id,
      user_id: user.id,
    }));

    const { error: upsertErr } = await supabase
      .from('messages')
      .upsert(rows, {
        onConflict: 'session_id,sequence_index',
        ignoreDuplicates: true,
      });

    if (upsertErr) throw upsertErr;
    return NextResponse.json({ saved: rows.length });
  } catch {
    return NextResponse.json({ error: 'Failed to persist transcript messages.' }, { status: 500 });
  }
}