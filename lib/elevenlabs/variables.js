function formatExtraContext(personalizationData) {
  if (!personalizationData || typeof personalizationData !== 'object') return '';
  const entries = Object.entries(personalizationData).filter(([, val]) => val !== '' && val !== null && val !== undefined);
  if (!entries.length) return '';
  return entries
    .map(([key, val]) => `${key.replace(/_/g, ' ')}: ${String(val)}`)
    .join('; ');
}

export function buildElevenLabsDynamicVariables({ userName, tutor, profile }) {
  const safeName = String(userName || profile?.full_name || 'Learner').trim() || 'Learner';
  const category = String(tutor?.category || 'General Learning').trim();
  const skillLevel = String(tutor?.skill_level || 'Beginner').trim();
  const preferredLanguage = String(tutor?.preferred_language || profile?.preferred_language || 'English').trim();
  const teachingStyle = String(tutor?.teaching_style || 'Encouraging & Interactive').trim();
  const durationMins = Number(tutor?.session_duration || profile?.default_session_duration || 15);

  const extraContext = formatExtraContext(tutor?.personalization_data);
  const rawFocus = String(tutor?.focus_areas || '').trim();
  const combinedFocus = [rawFocus, extraContext].filter(Boolean).join(' | ') || 'Foundational mastery and interactive practice';

  let learningGoal = String(tutor?.learning_goal || `Learn ${category} effectively`).trim();
  if (category.toLowerCase() === 'fitness' || tutor?.category_group === 'Lifestyle') {
    if (category.toLowerCase() === 'fitness') {
      learningGoal = `${learningGoal} (Keep guidance strictly educational; never give medical diagnoses or unsafe strain advice.)`;
    }
  }

  return {
    user_name: safeName,
    learning_category: category,
    skill_level: skillLevel,
    learning_goal: learningGoal,
    preferred_language: preferredLanguage,
    teaching_style: teachingStyle,
    focus_areas: combinedFocus,
    session_duration: `${durationMins} minutes`,
  };
}