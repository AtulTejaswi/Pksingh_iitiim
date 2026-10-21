'use client';

import React from 'react';
import { Languages } from 'lucide-react';
import { useLocale } from '@/lib/locale-context';
import { translatedPages } from '@/lib/i18n';
import { usePathname } from 'next/navigation';

/**
 * Shown only when the reader has selected Hindi but the current page's full
 * body copy is not yet translated. Prevents the "silently fell back to English"
 * failure mode — the reader is told explicitly that this page is still English,
 * while the translated navbar/footer chrome still renders in Hindi.
 */
export default function LocaleFallbackBanner() {
  const { locale } = useLocale();
  const pathname = usePathname();

  if (locale !== 'hi') return null;

  const path = (pathname || '/').split('?')[0].replace(/\/$/, '') || '/';
  if (translatedPages.includes(path)) return null;

  return (
    <div
      role="status"
      className="fixed bottom-0 inset-x-0 z-[70] bg-brand-700 text-white text-xs sm:text-sm py-2 px-4 flex items-center justify-center gap-2 text-center"
    >
      <Languages className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>
        इस पेज का मुख्य भाग अभी अंग्रेज़ी में है — नेविगेशन हिन्दी में उपलब्ध है।
        <span className="opacity-80"> (This page&rsquo;s main content is still in English.)</span>
      </span>
    </div>
  );
}
