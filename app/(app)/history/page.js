import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { searchLearningHistory } from '@/services/historyService';
import { listUserTutors } from '@/services/tutorService';
import { HistoryListClient } from '@/components/history/HistoryListClient';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata = {
  title: 'Learning History',
};

async function HistoryContent() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [sessions, tutors] = await Promise.all([
    searchLearningHistory(supabase, user.id),
    listUserTutors(supabase, user.id),
  ]);

  return <HistoryListClient initialSessions={sessions} tutors={tutors} />;
}

export default function HistoryPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      }
    >
      <HistoryContent />
    </Suspense>
  );
}