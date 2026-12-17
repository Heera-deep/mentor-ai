'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useTheme } from '@/contexts/ThemeContext';

const AuthContext = createContext({
  user: null,
  profile: null,
  loading: false,
  setProfile: () => {},
  refreshProfile: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children, initialUser = null, initialProfile = null }) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const [userOverride, setUserOverride] = useState(undefined);
  const [profileOverride, setProfileOverride] = useState(undefined);
  const [loading, setLoading] = useState(false);

  const user = userOverride === undefined ? initialUser : userOverride;
  const profile = profileOverride === undefined ? initialProfile : profileOverride;

  useEffect(() => {
    if (
      initialProfile?.theme &&
      typeof window !== 'undefined' &&
      !window.localStorage.getItem('mentorai-theme')
    ) {
      setTheme(initialProfile.theme);
    }
  }, [initialProfile?.theme, setTheme]);

  const refreshProfile = useCallback(async () => {
    try {
      const res = await fetch('/api/profile', { cache: 'no-store' });
      if (!res.ok) return null;
      const data = await res.json();
      if (data?.profile) {
        setProfileOverride(data.profile);
      }
      return data?.profile || null;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    let subscription = null;
    try {
      const supabase = createClient();
      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        setUserOverride(session?.user || null);
        if (event === 'SIGNED_OUT') {
          setProfileOverride(null);
          router.push('/login');
          router.refresh();
        }
      });
      subscription = data.subscription;
    } catch {
      // Ignore if browser client is unconfigured
    }
    return () => subscription?.unsubscribe();
  }, [router]);

  const signOut = useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push('/login');
      router.refresh();
    } finally {
      setLoading(false);
    }
  }, [router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        setProfile: setProfileOverride,
        refreshProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}