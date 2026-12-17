'use client';

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'mentorai-theme';
const THEME_EVENT = 'mentorai-theme-change';

const ThemeContext = createContext({
  theme: 'dark',
  resolvedTheme: 'dark',
  setTheme: () => {},
});

function normalizeTheme(val) {
  return val === 'light' || val === 'system' ? val : 'dark';
}

function getClientThemeSnapshot() {
  if (typeof window === 'undefined') return 'dark';
  return normalizeTheme(window.localStorage.getItem(STORAGE_KEY));
}

function getServerThemeSnapshot() {
  return 'dark';
}

function subscribeTheme(callback) {
  if (typeof window === 'undefined') return () => {};
  const onUpdate = () => callback();
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  window.addEventListener('storage', onUpdate);
  window.addEventListener(THEME_EVENT, onUpdate);
  media.addEventListener('change', onUpdate);
  return () => {
    window.removeEventListener('storage', onUpdate);
    window.removeEventListener(THEME_EVENT, onUpdate);
    media.removeEventListener('change', onUpdate);
  };
}

function resolveThemeValue(theme) {
  if (theme === 'system') {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }
  return theme === 'light' ? 'light' : 'dark';
}

function applyThemeToDom(theme) {
  const resolved = resolveThemeValue(theme);
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.classList.toggle('dark', resolved === 'dark');
    root.dataset.theme = resolved;
    root.style.colorScheme = resolved;
  }
  return resolved;
}

export function ThemeProvider({ children }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getClientThemeSnapshot,
    getServerThemeSnapshot
  );

  const systemDark = useSyncExternalStore(
    subscribeTheme,
    () => (typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : true),
    () => true
  );

  const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme === 'light' ? 'light' : 'dark';

  useLayoutEffect(() => {
    applyThemeToDom(theme);
  }, [theme, systemDark]);

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme, systemDark]);

  const setTheme = useCallback((nextTheme) => {
    const normalized = normalizeTheme(nextTheme);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, normalized);
      applyThemeToDom(normalized);
      window.dispatchEvent(new Event(THEME_EVENT));
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}