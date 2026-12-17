import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isUuid } from '@/lib/security/validation';
import { getTutorById } from '@/services/tutorService';
import { TutorDetailClient } from '@/components/tutors/TutorDetailClient';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata = {
  title: 'Tutor Details',
};

async function TutorDetailContent({ params }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [tutor, sessionsRes] = await Promise.all([
    getTutorById(supabase, user.id, id),
    supabase
      .from('learning_sessions')
      .select('id, status, started_at, duration_seconds')
      .eq('user_id', user.id)
      .eq('tutor_id', id)
      .order('started_at', { ascending: false })
      .limit(10),
  ]);

  if (!tutor) notFound();

  return <TutorDetailClient tutor={tutor} recentSessions={sessionsRes.data || []} />;
}

export default function TutorDetailPage({ params }) {
  return (
    <Suspense fallback={<Skeleton className="h-[520px] w-full rounded-2xl" />}>
      <TutorDetailContent params={params} />
    </Suspense>
  );
}