import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/services/profileService';
import { TutorWizard } from '@/components/tutors/TutorWizard';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata = {
  title: 'Create AI Tutor',
};

async function NewTutorContent({ searchParams }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const profile = user ? await getOrCreateProfile(supabase, user) : null;

  return (
    <TutorWizard
      initialCategorySlug={typeof params?.category === 'string' ? params.category : 'spoken-english'}
      initialGoal={typeof params?.goal === 'string' ? params.goal : ''}
      defaultLanguage={profile?.preferred_language || 'English'}
      defaultDuration={profile?.default_session_duration || 15}
      userName={profile?.full_name || 'Learner'}
    />
  );
}

export default function NewTutorPage({ searchParams }) {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-[520px] max-w-3xl rounded-2xl" />}>
      <NewTutorContent searchParams={searchParams} />
    </Suspense>
  );
}