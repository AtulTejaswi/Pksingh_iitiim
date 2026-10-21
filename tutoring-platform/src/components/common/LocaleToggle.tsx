'use client';

import React from 'react';
import { Languages } from 'lucide-react';
import { useLocale } from '@/lib/locale-context';

export default function LocaleToggle() {
  const { locale, setLocale } = useLocale();

  const toggle = () => {
    setLocale(locale === 'en' ? 'hi' : 'en');
  };

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-ink-muted hover:text-ink hover:bg-brand-50 transition-colors border border-border-subtle"
      aria-label={`Switch language to ${locale === 'en' ? 'Hindi' : 'English'}`}
    >
      <Languages className="w-3.5 h-3.5" />
      <span>{locale === 'en' ? 'हिन्दी' : 'English'}</span>
    </button>
  );
}