export async function getOrCreateProfile(supabase, user) {
  if (!user?.id) return null;

  const { data: existing, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (error) throw error;
  if (existing) return existing;

  const fallbackName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.user_metadata?.user_name ||
    (user.email ? user.email.split('@')[0] : 'Learner');
  const fallbackAvatar =
    user.user_metadata?.avatar_url || user.user_metadata?.picture || '';

  const { data: created, error: insertErr } = await supabase
    .from('profiles')
    .insert({
      id: user.id,
      full_name: fallbackName,
      email: user.email || '',
      avatar_url: fallbackAvatar,
    })
    .select('*')
    .single();

  if (insertErr) throw insertErr;
  return created;
}

export async function updateProfile(supabase, userId, patch) {
  const { data, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', userId)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}