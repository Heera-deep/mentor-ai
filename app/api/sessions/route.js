import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUsageLimits } from '@/config/limits';
import { isUuid } from '@/lib/security/validation';
import { checkBurstRateLimit, checkSessionStartAllowance } from '@/lib/security/rateLimit';
import { buildElevenLabsDynamicVariables } from '@/lib/elevenlabs/variables';
import { getSignedConversationUrl } from '@/lib/elevenlabs/server';
import { getOrCreateProfile } from '@/services/profileService';
import { getTutorById } from '@/services/tutorService';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: sessions, error } = await supabase
      .from('learning_sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('started_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return NextResponse.json({ sessions: sessions || [] });
  } catch {
    return NextResponse.json({ error: 'Failed to load sessions.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const limits = getUsageLimits();
    const burst = checkBurstRateLimit(
      `session_start:${user.id}`,
      limits.maxStartRequestsPerWindow,
      limits.rateLimitWindowMs
    );
    if (!burst.allowed) {
      return NextResponse.json(
        { error: `Too many connection attempts. Please wait ${burst.retryAfterSeconds}s and try again.` },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const tutorId = body?.tutorId;
    if (!isUuid(tutorId)) {
      return NextResponse.json({ error: 'A valid tutorId is required.' }, { status: 400 });
    }

    const [profile, tutor] = await Promise.all([
      getOrCreateProfile(supabase, user),
      getTutorById(supabase, user.id, tutorId),
    ]);

    if (!tutor) {
      return NextResponse.json({ error: 'Tutor not found.' }, { status: 404 });
    }

    // Require explicit consent when user elects to store transcripts; allow ephemeral sessions only if specified
    const saveTranscript =
      typeof body?.saveTranscript === 'boolean'
        ? body.saveTranscript && Boolean(profile?.transcript_consent)
        : Boolean(profile?.transcript_consent);

    if (body?.acceptConsent === true && !profile?.transcript_consent) {
      await supabase
        .from('profiles')
        .update({ transcript_consent: true, transcript_consent_at: new Date().toISOString() })
        .eq('id', user.id);
    }

    const allowance = await checkSessionStartAllowance(supabase, user.id);
    if (!allowance.allowed) {
      return NextResponse.json(
        {
          error: allowance.error,
          code: allowance.code,
          activeSessionId: allowance.activeSessionId || null,
          usage: allowance.usage || null,
        },
        { status: allowance.statusCode }
      );
    }

    // Mint server-side ElevenLabs signed URL before inserting session row
    let signedUrl;
    try {
      signedUrl = await getSignedConversationUrl();
    } catch (elError) {
      return NextResponse.json(
        { error: elError.message, code: elError.code || 'ELEVENLABS_ERROR' },
        { status: elError.statusCode || 502 }
      );
    }

    const maxMinutes = Math.min(
      limits.maxSessionDurationMinutes,
      Math.max(limits.minSessionDurationMinutes, Number(tutor.session_duration || profile?.default_session_duration || 15))
    );
    const maxDurationSeconds = maxMinutes * 60;

    const { data: session, error: insertErr } = await supabase
      .from('learning_sessions')
      .insert({
        user_id: user.id,
        tutor_id: tutor.id,
        tutor_name_snapshot: tutor.tutor_name,
        category_snapshot: tutor.category,
        status: 'connecting',
        max_duration_seconds: maxDurationSeconds,
        summary_status: 'unavailable',
        transcript_saved: Boolean(body?.acceptConsent || saveTranscript),
        metadata: {
          category_group: tutor.category_group,
          skill_level: tutor.skill_level,
          preferred_language: tutor.preferred_language,
        },
      })
      .select('*')
      .single();

    if (insertErr) {
      if (insertErr.code === '23505') {
        return NextResponse.json(
          { error: 'Another voice session is already active.', code: 'ACTIVE_SESSION_EXISTS' },
          { status: 409 }
        );
      }
      throw insertErr;
    }

    await supabase
      .from('tutors')
      .update({ last_used_at: new Date().toISOString() })
      .eq('id', tutor.id)
      .eq('user_id', user.id);

    const dynamicVariables = buildElevenLabsDynamicVariables({
      userName: profile?.full_name,
      tutor,
      profile,
    });

    return NextResponse.json(
      {
        session,
        signedUrl,
        dynamicVariables,
        maxDurationSeconds,
        usage: allowance.usage,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Unable to start voice session.' }, { status: 500 });
  }
}