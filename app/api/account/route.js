import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function DELETE() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Remove user-owned data first under authenticated RLS session
    await supabase.from('learning_sessions').delete().eq('user_id', user.id);
    await supabase.from('tutors').delete().eq('user_id', user.id);
    await supabase.from('profiles').delete().eq('id', user.id);

    const admin = createAdminClient();
    let authDeleted = false;
    if (admin) {
      const { error: deleteErr } = await admin.auth.admin.deleteUser(user.id);
      if (!deleteErr) {
        authDeleted = true;
      }
    }

    await supabase.auth.signOut();

    return NextResponse.json({
      deleted: true,
      authDeleted,
      message: authDeleted
        ? 'Your account and all learning data have been permanently deleted.'
        : 'All tutors, sessions, and transcripts have been permanently deleted and you have been signed out. Add SUPABASE_SECRET_KEY to also remove the auth identity automatically.',
    });
  } catch {
    return NextResponse.json({ error: 'Unable to delete account right now.' }, { status: 500 });
  }
}