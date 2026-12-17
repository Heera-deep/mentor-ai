import { getUsageLimits } from '@/config/limits';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value) {
  return typeof value === 'string' && UUID_REGEX.test(value);
}

export function sanitizeText(value, maxLength = 500) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

export function getSafeNextPath(nextParam, fallback = '/dashboard') {
  if (typeof nextParam !== 'string') return fallback;
  const trimmed = nextParam.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }
  return trimmed;
}

export function validateProfilePatch(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Invalid profile update payload.' };
  }

  const limits = getUsageLimits();
  const patch = {};

  if ('full_name' in body) {
    const fullName = sanitizeText(body.full_name, 80);
    if (fullName.length < 1) return { error: 'Display name cannot be empty.' };
    patch.full_name = fullName;
  }

  if ('preferred_language' in body) {
    const lang = sanitizeText(body.preferred_language, 40);
    if (lang.length < 2) return { error: 'Preferred language is required.' };
    patch.preferred_language = lang;
  }

  if ('default_session_duration' in body) {
    const dur = Number(body.default_session_duration);
    if (!Number.isFinite(dur) || dur < limits.minSessionDurationMinutes || dur > limits.maxSessionDurationMinutes) {
      return {
        error: `Default session duration must be between ${limits.minSessionDurationMinutes} and ${limits.maxSessionDurationMinutes} minutes.`,
      };
    }
    patch.default_session_duration = Math.round(dur);
  }

  if ('theme' in body) {
    if (!['dark', 'light', 'system'].includes(body.theme)) {
      return { error: 'Theme must be dark, light, or system.' };
    }
    patch.theme = body.theme;
  }

  if ('transcript_consent' in body) {
    if (typeof body.transcript_consent !== 'boolean') {
      return { error: 'Transcript consent must be a boolean.' };
    }
    patch.transcript_consent = body.transcript_consent;
    patch.transcript_consent_at = body.transcript_consent ? new Date().toISOString() : null;
  }

  if (Object.keys(patch).length === 0) {
    return { error: 'No valid profile fields supplied.' };
  }

  return { data: patch };
}

export function sanitizePersonalizationData(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const clean = {};
  const entries = Object.entries(raw).slice(0, 20);
  for (const [key, val] of entries) {
    const cleanKey = sanitizeText(key, 60).replace(/[^a-zA-Z0-9_-]/g, '_');
    if (!cleanKey) continue;
    if (typeof val === 'string') {
      const cleanedVal = sanitizeText(val, 400);
      if (cleanedVal) clean[cleanKey] = cleanedVal;
    } else if (typeof val === 'number' || typeof val === 'boolean') {
      clean[cleanKey] = val;
    }
  }
  return clean;
}

export function validateTutorPayload(body, isPartial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Invalid tutor configuration payload.' };
  }

  const limits = getUsageLimits();
  const data = {};

  if (!isPartial || 'tutor_name' in body) {
    const tutorName = sanitizeText(body.tutor_name, 80);
    if (tutorName.length < 2) return { error: 'Tutor name must be at least 2 characters.' };
    data.tutor_name = tutorName;
  }

  if (!isPartial || 'category' in body) {
    const category = sanitizeText(body.category, 80);
    if (category.length < 2) return { error: 'Learning category is required.' };
    data.category = category;
  }

  if (!isPartial || 'category_group' in body) {
    data.category_group = sanitizeText(body.category_group || 'Custom Tutor', 60) || 'Custom Tutor';
  }

  if (!isPartial || 'skill_level' in body) {
    data.skill_level = sanitizeText(body.skill_level || 'Beginner', 60) || 'Beginner';
  }

  if (!isPartial || 'learning_goal' in body) {
    const learningGoal = sanitizeText(body.learning_goal, 500);
    if (learningGoal.length < 3) return { error: 'Learning goal must be at least 3 characters.' };
    data.learning_goal = learningGoal;
  }

  if (!isPartial || 'preferred_language' in body) {
    data.preferred_language = sanitizeText(body.preferred_language || 'English', 40) || 'English';
  }

  if (!isPartial || 'teaching_style' in body) {
    data.teaching_style = sanitizeText(body.teaching_style || 'Encouraging & Interactive', 80) || 'Encouraging & Interactive';
  }

  if (!isPartial || 'focus_areas' in body) {
    data.focus_areas = sanitizeText(body.focus_areas || '', 400);
  }

  if (!isPartial || 'session_duration' in body) {
    const dur = Number(body.session_duration ?? 15);
    if (!Number.isFinite(dur) || dur < limits.minSessionDurationMinutes || dur > limits.maxSessionDurationMinutes) {
      return {
        error: `Session duration must be between ${limits.minSessionDurationMinutes} and ${limits.maxSessionDurationMinutes} minutes.`,
      };
    }
    data.session_duration = Math.round(dur);
  }

  if (!isPartial || 'personalization_data' in body) {
    data.personalization_data = sanitizePersonalizationData(body.personalization_data);
  }

  if (Object.keys(data).length === 0) {
    return { error: 'No tutor updates provided.' };
  }

  return { data };
}

export function validateMessagesBatch(body) {
  if (!body || typeof body !== 'object' || !Array.isArray(body.messages)) {
    return { error: 'Messages array is required.' };
  }

  if (body.messages.length === 0) {
    return { data: [] };
  }

  if (body.messages.length > 100) {
    return { error: 'Too many messages in a single batch.' };
  }

  const valid = [];
  for (const item of body.messages) {
    if (!item || typeof item !== 'object') continue;
    const role = item.role === 'assistant' ? 'assistant' : item.role === 'user' ? 'user' : null;
    const content = sanitizeText(item.content, 8000);
    const sequenceIndex = Number(item.sequence_index);
    if (!role || !content || !Number.isInteger(sequenceIndex) || sequenceIndex < 0) {
      return { error: 'Each message requires valid role, content, and sequence_index.' };
    }
    const timeInCall =
      item.time_in_call_secs !== undefined && item.time_in_call_secs !== null
        ? Math.max(0, Number(item.time_in_call_secs) || 0)
        : null;
    valid.push({
      role,
      content,
      sequence_index: sequenceIndex,
      time_in_call_secs: timeInCall,
      source: 'client',
    });
  }

  return { data: valid };
}