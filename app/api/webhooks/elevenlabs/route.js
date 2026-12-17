import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyElevenLabsWebhookSignature } from '@/lib/elevenlabs/server';
import { sanitizeText } from '@/lib/security/validation';

export async function POST(request) {
  try {
    const secret = process.env.ELEVENLABS_WEBHOOK_SECRET;
    if (!secret) {
      return NextResponse.json(
        { error: 'Webhook verification secret not configured.' },
        { status: 503 }
      );
    }

    const rawBody = await request.text();
    const signatureHeader = request.headers.get('elevenlabs-signature');
    const check = verifyElevenLabsWebhookSignature({
      rawBody,
      signatureHeader,
      secret,
    });

    if (!check.valid) {
      return NextResponse.json({ error: check.reason || 'Invalid webhook signature.' }, { status: 401 });
    }

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: 'Malformed webhook JSON.' }, { status: 400 });
    }

    if (payload?.type !== 'post_call_transcription') {
      return NextResponse.json({ received: true, ignored: payload?.type || 'unknown' });
    }

    const data = payload?.data || {};
    const conversationId = data.conversation_id;
    if (!conversationId) {
      return NextResponse.json({ error: 'Missing conversation_id in webhook payload.' }, { status: 400 });
    }

    const admin = createAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: 'Server Supabase admin client unavailable for webhook reconciliation.' },
        { status: 503 }
      );
    }

    const { data: session, error: findErr } = await admin
      .from('learning_sessions')
      .select('id, user_id, transcript_saved, status, duration_seconds')
      .eq('elevenlabs_conversation_id', conversationId)
      .maybeSingle();

    if (findErr) throw findErr;
    if (!session) {
      return NextResponse.json({ received: true, unmatched: true });
    }

    const rawSummary =
      data.analysis?.transcript_summary ||
      data.transcript_summary ||
      null;
    const cleanSummary = rawSummary ? sanitizeText(String(rawSummary), 2000) : null;

    const callDurationSecs = Number(data.metadata?.call_duration_secs);
    const updatedDuration =
      Number.isFinite(callDurationSecs) && callDurationSecs > 0
        ? Math.round(callDurationSecs)
        : session.duration_seconds;

    const sessionUpdate = {
      status: session.status === 'connecting' || session.status === 'active' ? 'completed' : session.status,
      ended_at: new Date().toISOString(),
      duration_seconds: updatedDuration,
      summary: cleanSummary,
      summary_status: cleanSummary ? 'available' : 'unavailable',
      metadata: {
        ...(data.metadata || {}),
        call_summary_title: data.analysis?.call_summary_title || null,
        call_successful: data.analysis?.call_successful ?? null,
      },
    };

    await admin
      .from('learning_sessions')
      .update(sessionUpdate)
      .eq('id', session.id);

    const transcript = Array.isArray(data.transcript) ? data.transcript : [];
    if (session.transcript_saved && transcript.length > 0) {
      const rows = transcript
        .map((turn, idx) => {
          const role = turn.role === 'agent' || turn.role === 'assistant' ? 'assistant' : 'user';
          const content = sanitizeText(String(turn.message || turn.text || ''), 8000);
          if (!content) return null;
          return {
            session_id: session.id,
            user_id: session.user_id,
            role,
            content,
            sequence_index: idx,
            time_in_call_secs:
              typeof turn.time_in_call_secs === 'number' ? turn.time_in_call_secs : null,
            source: 'webhook',
          };
        })
        .filter(Boolean);

      if (rows.length > 0) {
        await admin.from('messages').upsert(rows, {
          onConflict: 'session_id,sequence_index',
          ignoreDuplicates: true,
        });
      }
    }

    return NextResponse.json({ received: true, reconciled: true });
  } catch {
    return NextResponse.json({ error: 'Webhook processing failed.' }, { status: 500 });
  }
}