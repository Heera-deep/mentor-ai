export async function getDashboardData(supabase, userId) {
  const [tutorsRes, sessionsRes] = await Promise.all([
    supabase
      .from('tutors')
      .select('*')
      .eq('user_id', userId)
      .order('last_used_at', { ascending: false, nullsFirst: false })
      .order('updated_at', { ascending: false })
      .limit(8),
    supabase
      .from('learning_sessions')
      .select('id, tutor_id, tutor_name_snapshot, category_snapshot, status, started_at, ended_at, duration_seconds, summary, summary_status')
      .eq('user_id', userId)
      .order('started_at', { ascending: false })
      .limit(100),
  ]);

  if (tutorsRes.error) throw tutorsRes.error;
  if (sessionsRes.error) throw sessionsRes.error;

  const tutors = tutorsRes.data || [];
  const allSessions = sessionsRes.data || [];
  const completedSessions = allSessions.filter((s) => s.status === 'completed' || s.duration_seconds > 0);
  const totalSeconds = allSessions.reduce((sum, s) => sum + (s.duration_seconds || 0), 0);

  // Build real 7-day learning activity buckets (UTC dates)
  const dayBuckets = [];
  const now = new Date();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    const key = d.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(d);
    dayBuckets.push({ date: key, label, seconds: 0, sessions: 0 });
  }
  const bucketMap = new Map(dayBuckets.map((b) => [b.date, b]));
  for (const session of allSessions) {
    const dayKey = String(session.started_at || '').slice(0, 10);
    const bucket = bucketMap.get(dayKey);
    if (bucket) {
      bucket.seconds += session.duration_seconds || 0;
      bucket.sessions += 1;
    }
  }

  return {
    recentTutors: tutors.slice(0, 4),
    totalTutors: tutors.length,
    recentSessions: allSessions.slice(0, 5),
    stats: {
      totalSessions: completedSessions.length,
      totalSeconds,
      activity7d: dayBuckets,
    },
    continueTutor: tutors[0] || null,
  };
}

export async function getSessionWithMessages(supabase, userId, sessionId) {
  const [sessionRes, messagesRes] = await Promise.all([
    supabase
      .from('learning_sessions')
      .select('*, tutors(*)')
      .eq('id', sessionId)
      .eq('user_id', userId)
      .maybeSingle(),
    supabase
      .from('messages')
      .select('*')
      .eq('session_id', sessionId)
      .eq('user_id', userId)
      .order('sequence_index', { ascending: true }),
  ]);

  if (sessionRes.error) throw sessionRes.error;
  if (messagesRes.error) throw messagesRes.error;
  if (!sessionRes.data) return null;

  return {
    session: sessionRes.data,
    messages: messagesRes.data || [],
  };
}