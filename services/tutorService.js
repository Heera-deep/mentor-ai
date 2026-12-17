export async function listUserTutors(supabase, userId, { limit = 50 } = {}) {
  const { data, error } = await supabase
    .from('tutors')
    .select('*')
    .eq('user_id', userId)
    .order('last_used_at', { ascending: false, nullsFirst: false })
    .order('updated_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

export async function getTutorById(supabase, userId, tutorId) {
  const { data, error } = await supabase
    .from('tutors')
    .select('*')
    .eq('id', tutorId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function createTutor(supabase, userId, payload) {
  const { data, error } = await supabase
    .from('tutors')
    .insert({ ...payload, user_id: userId })
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export async function updateTutor(supabase, userId, tutorId, patch) {
  const { data, error } = await supabase
    .from('tutors')
    .update(patch)
    .eq('id', tutorId)
    .eq('user_id', userId)
    .select('*')
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function deleteTutor(supabase, userId, tutorId) {
  const { error } = await supabase
    .from('tutors')
    .delete()
    .eq('id', tutorId)
    .eq('user_id', userId);

  if (error) throw error;
  return true;
}