import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { listUserTutors } from '@/services/tutorService';
import { TutorsListClient } from '@/components/tutors/TutorsListClient';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata = {
  title: 'Saved AI Tutors',
};

async function TutorsListContent() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const tutors = await listUserTutors(supabase, user.id);
  return <TutorsListClient initialTutors={tutors} />;
}

export default function TutorsPage() {
  return (
    <Suspense
      fallback={
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-52 rounded-2xl" />
          <Skeleton className="h-52 rounded-2xl" />
          <Skeleton className="h-52 rounded-2xl" />
        </div>
      }
    >
      <TutorsListContent />
    </Suspense>
  );
}