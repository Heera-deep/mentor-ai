import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getSafeNextPath } from '@/lib/security/validation';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { LoginClient } from '@/components/auth/LoginClient';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata = {
  title: 'Sign In',
  description: 'Sign in to MentorAI using Google or GitHub to start voice learning.',
};

async function LoginContent({ searchParams }) {
  const params = await searchParams;
  const nextPath = getSafeNextPath(params?.next, '/dashboard');
  const errorMsg = typeof params?.error === 'string' ? params.error : '';

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      redirect('/dashboard');
    }
  } catch {
    // Allow login page render even if auth check unavailable
  }

  return <LoginClient nextPath={nextPath} initialError={errorMsg} />;
}

export default function LoginPage({ searchParams }) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <div className="bg-mentor-grid grid-fade-mask pointer-events-none fixed inset-0 opacity-75" />
      <div className="pointer-events-none fixed left-1/2 top-16 h-[380px] w-[620px] -translate-x-1/2 rounded-full bg-teal-500/15 blur-[130px]" />
      <PublicNavbar />
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-14">
        <Suspense fallback={<Skeleton className="h-[380px] w-full max-w-md rounded-3xl" />}>
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}