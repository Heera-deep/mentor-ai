import { getUsageLimits } from '@/config/limits';

const rateLimitStore = new Map();

export function checkBurstRateLimit(key, maxRequests = 8, windowMs = 60_000) {
  const now = Date.now();
  const entry = rateLimitStore.get(key);

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export async function getUserDailyUsage(supabase, userId) {
  const limits = getUsageLimits();
  const utcDayStart = new Date();
  utcDayStart.setUTCHours(0, 0, 0, 0);

  const { data: rows, error } = await supabase
    .from('learning_sessions')
    .select('id, status, duration_seconds, started_at, updated_at')
    .eq('user_id', userId)
    .gte('started_at', utcDayStart.toISOString());

  if (error) {
    throw error;
  }

  const sessions = rows || [];
  const totalSeconds = sessions.reduce((acc, s) => acc + (s.duration_seconds || 0), 0);
  const minutesToday = Math.round((totalSeconds / 60) * 10) / 10;

  return {
    sessionsToday: sessions.length,
    minutesToday,
    secondsToday: totalSeconds,
    dailyMaxSessions: limits.dailyMaxSessions,
    dailyMaxMinutes: limits.dailyMaxMinutes,
    maxSessionDurationMinutes: limits.maxSessionDurationMinutes,
  };
}

export async function checkSessionStartAllowance(supabase, userId) {
  const limits = getUsageLimits();

  // Auto-expire abandoned connecting sessions older than stale threshold so users are not locked out on crash/refresh
  const staleCutoff = new Date(Date.now() - limits.staleSessionSeconds * 1000).toISOString();
  await supabase
    .from('learning_sessions')
    .update({ status: 'interrupted', ended_at: new Date().toISOString() })
    .eq('user_id', userId)
    .eq('status', 'connecting')
    .lt('started_at', staleCutoff);

  // Reject duplicate concurrent active sessions
  const { data: activeRows, error: activeErr } = await supabase
    .from('learning_sessions')
    .select('id, status, tutor_name_snapshot, started_at')
    .eq('user_id', userId)
    .in('status', ['connecting', 'active'])
    .limit(1);

  if (activeErr) throw activeErr;

  if (activeRows && activeRows.length > 0) {
    return {
      allowed: false,
      statusCode: 409,
      code: 'ACTIVE_SESSION_EXISTS',
      error: `You already have an active session (${activeRows[0].tutor_name_snapshot || 'AI Tutor'}). End it before starting a new one.`,
      activeSessionId: activeRows[0].id,
    };
  }

  const usage = await getUserDailyUsage(supabase, userId);

  if (usage.sessionsToday >= limits.dailyMaxSessions) {
    return {
      allowed: false,
      statusCode: 429,
      code: 'DAILY_SESSION_LIMIT',
      error: `Daily limit reached (${limits.dailyMaxSessions} voice sessions per UTC day). Your quota resets tomorrow.`,
      usage,
    };
  }

  if (usage.secondsToday >= limits.dailyMaxMinutes * 60) {
    return {
      allowed: false,
      statusCode: 429,
      code: 'DAILY_MINUTES_LIMIT',
      error: `Daily voice time allowance reached (${limits.dailyMaxMinutes} minutes per UTC day).`,
      usage,
    };
  }

  return { allowed: true, statusCode: 200, usage };
}