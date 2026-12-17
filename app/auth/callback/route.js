import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSafeNextPath } from '@/lib/security/validation';
import { getOrCreateProfile } from '@/services/profileService';

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = getSafeNextPath(searchParams.get('next'), '/dashboard');
  const authError = searchParams.get('error_description') || searchParams.get('error');

  if (authError) {
    return NextResponse.redirect(
      `${origin}/auth/auth-code-error?reason=${encodeURIComponent(authError)}`
    );
  }

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data?.user) {
      try {
        await getOrCreateProfile(supabase, data.user);
      } catch {
        // DB trigger also creates profile on auth.users insert
      }

      const forwardedHost = request.headers.get('x-forwarded-host');
      const forwardedProto = request.headers.get('x-forwarded-proto') || 'https';
      const isLocal = process.env.NODE_ENV === 'development';

      if (!isLocal && forwardedHost) {
        return NextResponse.redirect(`${forwardedProto}://${forwardedHost}${next}`);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }

    return NextResponse.redirect(
      `${origin}/auth/auth-code-error?reason=${encodeURIComponent(error?.message || 'Unable to verify login code.')}`
    );
  }

  return NextResponse.redirect(`${origin}/auth/auth-code-error?reason=Missing+authorization+code`);
}