export async function searchLearningHistory(supabase, userId, { q = '', category = 'All', tutorId = 'All', from = '', to = '' } = {}) {
  const trimmedQ = String(q || '').trim();
  let matchingSessionIds = null;

  if (trimmedQ) {
    const { data: msgMatches, error: msgErr } = await supabase
      .from('messages')
      .select('session_id')
      .eq('user_id', userId)
      .ilike('content', `%${trimmedQ}%`)
      .limit(200);

    if (msgErr) throw msgErr;
    matchingSessionIds = new Set((msgMatches || []).map((m) => m.session_id));
  }

  let query = supabase
    .from('learning_sessions')
    .select('id, tutor_id, tutor_name_snapshot, category_snapshot, status, started_at, ended_at, duration_seconds, summary, summary_status, transcript_saved')
    .eq('user_id', userId)
    .order('started_at', { ascending: false })
    .limit(200);

  if (category && category !== 'All') {
    query = query.eq('category_snapshot', category);
  }
  if (tutorId && tutorId !== 'All') {
    query = query.eq('tutor_id', tutorId);
  }
  if (from) {
    query = query.gte('started_at', new Date(from).toISOString());
  }
  if (to) {
    const toDate = new Date(to);
    toDate.setUTCHours(23, 59, 59, 999);
    query = query.lte('started_at', toDate.toISOString());
  }

  const { data: sessions, error } = await query;
  if (error) throw error;

  let filtered = sessions || [];
  if (trimmedQ) {
    const qLower = trimmedQ.toLowerCase();
    filtered = filtered.filter(
      (s) =>
        s.tutor_name_snapshot?.toLowerCase().includes(qLower) ||
        s.category_snapshot?.toLowerCase().includes(qLower) ||
        s.summary?.toLowerCase().includes(qLower) ||
        matchingSessionIds?.has(s.id)
    );
  }

  return filtered;
}