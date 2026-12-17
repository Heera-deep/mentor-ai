import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { searchLearningHistory } from '@/services/historyService';

export async function GET(request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const sessions = await searchLearningHistory(supabase, user.id, {
      q: searchParams.get('q') || '',
      category: searchParams.get('category') || 'All',
      tutorId: searchParams.get('tutorId') || 'All',
      from: searchParams.get('from') || '',
      to: searchParams.get('to') || '',
    });

    return NextResponse.json({ sessions });
  } catch {
    return NextResponse.json({ error: 'Failed to load learning history.' }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { error } = await supabase
      .from('learning_sessions')
      .delete()
      .eq('user_id', user.id);

    if (error) throw error;
    return NextResponse.json({ cleared: true });
  } catch {
    return NextResponse.json({ error: 'Failed to clear learning history.' }, { status: 500 });
  }
}