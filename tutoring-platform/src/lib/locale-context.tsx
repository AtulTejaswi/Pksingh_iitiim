'use client';

import React, { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from 'react';
import { defaultLocale, locales, translations, type Locale } from '@/lib/i18n';

interface LocaleContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  /** Translate a key. Returns the English string, or the key itself if missing. */
  t: (key: string) => string;
  /** True when a key has no translation in the active locale. */
  isUntranslated: (key: string) => boolean;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

const LOCALE_CHANGED_EVENT = 'pksingh:locale-changed';

function readStoredLocale(): Locale {
  if (typeof window === 'undefined') return defaultLocale;
  try {
    const saved = window.localStorage.getItem('locale');
    return saved === 'hi' || saved === 'en' ? saved : defaultLocale;
  } catch {
    // storage may be unavailable (private mode)
    return defaultLocale;
  }
}

// External-store subscription so the stored locale hydrates without a
// setState-in-effect: useSyncExternalStore renders getServerSnapshot during
// SSR + hydration (no mismatch), then swaps to the client snapshot and
// re-renders if localStorage holds a different locale. Same-tab writes are
// broadcast via a custom event; other tabs via the native 'storage' event.
function subscribe(onStoreChange: () => void): () => void {
  window.addEventListener(LOCALE_CHANGED_EVENT, onStoreChange);
  window.addEventListener('storage', onStoreChange);
  return () => {
    window.removeEventListener(LOCALE_CHANGED_EVENT, onStoreChange);
    window.removeEventListener('storage', onStoreChange);
  };
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(subscribe, readStoredLocale, () => defaultLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = (l: Locale) => {
    try {
      window.localStorage.setItem('locale', l);
    } catch {
      // storage may be unavailable (private mode) — ignore
    }
    window.dispatchEvent(new Event(LOCALE_CHANGED_EVENT));
  };

  const value = useMemo<LocaleContextValue>(() => {
    const t = (key: string): string => {
      const entry = translations[key];
      if (!entry) return key;
      return entry[locale] ?? entry[defaultLocale] ?? key;
    };
    const isUntranslated = (key: string): boolean => {
      const entry = translations[key];
      if (!entry) return true;
      return !entry[locale];
    };
    return { locale, setLocale, t, isUntranslated };
  }, [locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    // Safe fallback so components used outside the provider (e.g. in tests)
    // still render English instead of crashing.
    return {
      locale: defaultLocale,
      setLocale: () => {},
      t: (key: string) => translations[key]?.[defaultLocale] ?? key,
      isUntranslated: (key: string) => !translations[key],
    };
  }
  return ctx;
}

export { locales };
