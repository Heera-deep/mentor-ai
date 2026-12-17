function parseIntEnv(key, fallback, min, max) {
  const raw = Number.parseInt(process.env[key] || '', 10);
  if (Number.isNaN(raw)) return fallback;
  return Math.min(max, Math.max(min, raw));
}

export function getUsageLimits() {
  return {
    dailyMaxSessions: parseIntEnv('MENTORAI_DAILY_MAX_SESSIONS', 10, 1, 100),
    dailyMaxMinutes: parseIntEnv('MENTORAI_DAILY_MAX_MINUTES', 60, 5, 600),
    maxSessionDurationMinutes: parseIntEnv('MENTORAI_MAX_SESSION_DURATION_MINUTES', 30, 5, 30),
    minSessionDurationMinutes: 5,
    staleSessionSeconds: 90,
    rateLimitWindowMs: 60_000,
    maxStartRequestsPerWindow: 6,
  };
}

export const SUPPORTED_LANGUAGES = [
  'English',
  'Spanish',
  'French',
  'German',
  'Hindi',
  'Punjabi',
  'Mandarin',
  'Japanese',
  'Portuguese',
  'Arabic',
];

export const TEACHING_STYLES = [
  'Encouraging & Interactive',
  'Structured & Step-by-Step',
  'Socratic Questioning',
  'Hands-On Practical Drills',
  'Fast-Paced Exam Prep',
  'Calm & Patient Coaching',
];

export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Upper-Intermediate', 'Advanced'];