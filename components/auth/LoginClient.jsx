'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Loader2, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/layout/Logo';

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M21.35 11.1H12v2.98h5.35c-.23 1.47-1.71 4.31-5.35 4.31-3.22 0-5.85-2.67-5.85-5.95s2.63-5.95 5.85-5.95c1.84 0 3.06.78 3.76 1.45l2.56-2.46C16.69 3.94 14.56 3 12 3 7.03 3 3 7.03 3 12s4.03 9 9 9c5.19 0 8.63-3.65 8.63-8.79 0-.59-.06-1.04-.28-1.11z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.7.12 2.5.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.25 10.25 0 0 0 22 12.23C22 6.58 17.52 2 12 2z"
      />
    </svg>
  );
}

export function LoginClient({ nextPath = '/dashboard', initialError = '' }) {
  const [loadingProvider, setLoadingProvider] = useState(null);
  const [errorMessage, setErrorMessage] = useState(initialError);

  const handleOAuthLogin = async (provider) => {
    setErrorMessage('');
    setLoadingProvider(provider);

    try {
      const supabase = createClient();
      const callbackUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: callbackUrl,
        },
      });

      if (error) {
        setErrorMessage(error.message);
        toast.error(error.message);
        setLoadingProvider(null);
      }
    } catch (err) {
      const msg = err?.message || 'Unable to start OAuth sign-in. Check Supabase configuration.';
      setErrorMessage(msg);
      toast.error(msg);
      setLoadingProvider(null);
    }
  };

  return (
    <div className="glass-panel relative z-10 w-full max-w-md rounded-3xl p-5 shadow-2xl sm:p-9">
      <div className="mb-7 flex flex-col items-center text-center">
        <Logo href="/" className="mb-5" />
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Welcome to MentorAI
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Sign in to create personalized AI voice tutors and access your learning history.
        </p>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-xs text-red-500 dark:text-red-300"
        >
          {errorMessage}
        </div>
      ) : null}

      <div className="space-y-3">
        <Button
          type="button"
          size="lg"
          variant="outline"
          disabled={loadingProvider !== null}
          onClick={() => handleOAuthLogin('google')}
          className="w-full justify-between rounded-xl border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 hover:border-teal-500/40 sm:px-5"
        >
          <span className="flex min-w-0 items-center gap-3 font-medium">
            {loadingProvider === 'google' ? (
              <Loader2 className="h-4 w-4 animate-spin text-teal-500" />
            ) : (
              <GoogleIcon />
            )}
            Continue with Google
          </span>
          <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" />
        </Button>

        <Button
          type="button"
          size="lg"
          variant="outline"
          disabled={loadingProvider !== null}
          onClick={() => handleOAuthLogin('github')}
          className="w-full justify-between rounded-xl border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 hover:border-teal-500/40 sm:px-5"
        >
          <span className="flex min-w-0 items-center gap-3 font-medium">
            {loadingProvider === 'github' ? (
              <Loader2 className="h-4 w-4 animate-spin text-teal-500" />
            ) : (
              <GitHubIcon />
            )}
            Continue with GitHub
          </span>
          <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" />
        </Button>
      </div>

      <div className="mt-7 flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-3.5 text-xs text-[var(--text-secondary)]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-500" />
        <p>
          Protected with Row Level Security. We never store raw audio recordings by default, and you control transcript saving.{' '}
          <Link href="/privacy" className="font-medium text-teal-600 underline-offset-4 hover:underline dark:text-teal-400">
            Read privacy details
          </Link>
          .
        </p>
      </div>
    </div>
  );
}