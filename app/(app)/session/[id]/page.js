import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getRequestAuthContext } from '@/lib/supabase/requestCache';
import { isUuid } from '@/lib/security/validation';
import { getTutorById } from '@/services/tutorService';
import { VoiceSessionClient } from '@/components/conversation/VoiceSessionClient';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata = {
  title: 'Live Voice Session',
};

async function SessionContent({ params }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const { supabase, user, profile } = await getRequestAuthContext();
  if (!user) return null;

  let resolvedTutor = await getTutorById(supabase, user.id, id);

  if (!resolvedTutor) {
    const { data: sessionRow } = await supabase
      .from('learning_sessions')
      .select('tutor_id, tutor_name_snapshot, category_snapshot, metadata')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (sessionRow?.tutor_id) {
      resolvedTutor = await getTutorById(supabase, user.id, sessionRow.tutor_id);
    }
  }

  if (!resolvedTutor) notFound();

  return (
    <VoiceSessionClient
      tutor={resolvedTutor}
      initialConsent={Boolean(profile?.transcript_consent)}
      userId={user.id}
    />
  );
}

export default function VoiceSessionPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl space-y-6 pt-4">
          <Skeleton className="h-14 w-full rounded-2xl" />
          <Skeleton className="h-[460px] w-full rounded-3xl" />
        </div>
      }
    >
      <SessionContent params={params} />
    </Suspense>
  );
}