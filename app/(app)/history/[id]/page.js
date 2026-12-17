import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isUuid } from '@/lib/security/validation';
import { getSessionWithMessages } from '@/services/sessionService';
import { HistoryDetailClient } from '@/components/history/HistoryDetailClient';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata = {
  title: 'Session Transcript',
};

async function HistoryDetailContent({ params }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const data = await getSessionWithMessages(supabase, user.id, id);
  if (!data) notFound();

  return <HistoryDetailClient session={data.session} messages={data.messages} />;
}

export default function HistoryDetailPage({ params }) {
  return (
    <Suspense fallback={<Skeleton className="h-[500px] w-full rounded-2xl" />}>
      <HistoryDetailContent params={params} />
    </Suspense>
  );
}