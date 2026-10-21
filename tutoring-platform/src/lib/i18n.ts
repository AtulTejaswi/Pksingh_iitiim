export type Locale = 'en' | 'hi';

export const defaultLocale: Locale = 'en';

export const locales: Locale[] = ['en', 'hi'];

export const localeLabels: Record<Locale, string> = {
  en: 'English',
  hi: 'हिन्दी',
};

// Shared translations covering the persistent site chrome (navbar + footer),
// which appears on every page. Body copy for individual pages is still
// English-only — LocaleFallbackBanner flags that explicitly so a Hindi reader
// is never silently shown English without indication.
export const translations: Record<string, Record<Locale, string>> = {
  'nav.home': { en: 'Home', hi: 'होम' },
  'nav.about': { en: 'About', hi: 'हमारे बारे में' },
  'nav.explore': { en: 'Explore Courses', hi: 'कोर्स देखें' },
  'nav.freeVideos': { en: 'Free Videos', hi: 'मुफ़्त वीडियो' },
  'nav.blog': { en: 'Blog', hi: 'ब्लॉग' },
  'nav.faq': { en: 'FAQ', hi: 'सामान्य प्रश्न' },
  'nav.myCourses': { en: 'My Courses', hi: 'मेरे कोर्स' },
  'nav.askDoubt': { en: 'Ask a Doubt', hi: 'सवाल पूछें' },
  'nav.howItWorks': { en: 'How It Works', hi: 'यह कैसे काम करता है' },
  'nav.signin': { en: 'Sign In', hi: 'लॉग इन' },
  'nav.signup': { en: 'Sign Up', hi: 'साइन अप' },
  'nav.login': { en: 'Log In', hi: 'लॉग इन' },
  'cta.startFree': { en: 'Start Free', hi: 'मुफ़्त शुरू करें' },
  'cta.getStarted': { en: 'Get Started', hi: 'शुरू करें' },
  'cta.watchFree': { en: 'Watch Free Lesson', hi: 'मुफ़्त लेसन देखें' },
  'footer.copyright': {
    en: 'PK Singh Mentorship. All rights reserved.',
    hi: 'PK Singh Mentorship. सर्वाधिकार सुरक्षित।',
  },
  'footer.builtFor': {
    en: 'Built for premium results. Not affiliated with IIT or IIM institutions.',
    hi: 'प्रीमियम परिणामों के लिए निर्मित। IIT या IIM संस्थानों से संबद्ध नहीं।',
  },
  'hero.headline': {
    en: 'Premium mentorship for top rank outcomes',
    hi: 'टॉप रैंक के लिए प्रीमियम मेंटरशिप',
  },
};

/**
 * Pages whose full body copy is available in Hindi. Anything not listed here
 * falls back to English for its main content — and the LocaleFallbackBanner
 * tells the reader so, instead of failing silently.
 */
export const translatedPages: string[] = [];
