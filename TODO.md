# TODO - Backend + Frontend tuning & verification

## Plan Summary
- Focus on UI friendliness first, then backend robustness + contract consistency.

## Steps
- [x] Locate frontend pages/components that use the existing hooks and verify their loading/error UX.
- [x] Improve `ProtectedRoute` so unauthenticated users are redirected to login with a clear message (no blank screen).
- [x] Improve API error handling UX: surface `error.response.data.error` in a user-friendly way (sonner toasts).
- [x] Harden backend request validation (courses pagination query, lesson/media inputs).
- [x] Standardize backend error response shapes across all controllers.
- [x] Run backend tests: `npm test`.
- [x] Run frontend checks: `npm run lint` and `npm run build` (inside `tutoring-platform`).
- [x] Perform quick API smoke checks for auth/courses/lessons/enrollments/media/notes.

## New tuning work (this change)
- [x] Add auth profile “verified” state to avoid role-based redirects before `/auth/me` completes.
- [x] Make `ProtectedRoute` wait for verified state when `adminOnly` is enabled.
- [x] Remove narrow 401 redirect heuristics in `api-client`; redirect more consistently.
- [x] Remove hardcoded fallback admin credentials + lock down auto-login.
- [x] Add cross-tab logout sync via `storage` events.


## Full-site audit & fix pass (this branch: audit/full-site-fix-pass)
- [x] 1. CRITICAL — empty `/courses`: diagnosed client-only fetch + `useSearchParams`
      Suspense bailout; server-seeded catalog in ISR, loading gate only when no
      data exists. Same fix applied to `/results` and `/free-videos`.
- [x] 2. Homepage "Coming soon" stats replaced with live `GET /api/courses/stats`
      (Prisma counts, cached); honest `—` fallback instead of fake numbers.
- [x] 3. Pricing CTAs renamed to match actual destinations (signup vs support).
- [x] 4. Contact/claims reconciled: one primary support email, consistent
      experience figures across hero, mentor bio and badges.
- [x] 5. SEO: JSON-LD (Organization/Person/Course/FAQPage/Breadcrumb/WebSite),
      unique per-page metadata, canonicals, `robots.ts` + `sitemap.ts`.
- [x] 6. Accessibility: labeled lead-capture fields, focus/keyboard states,
      alt text audit.
- [x] 7. Performance: ISR caching strategy documented; images via `next/image`.
- [x] 8. i18n: Hindi toggle coverage verified; `LocaleFallbackBanner` flags
      pages that silently fall back to English.
- [x] 9. Content polish: credentials specificity, verified-scorecard links on
      `/results`.
- [x] Tests: `npm test` (Jest) green; new `tests/e2e/ssr-pages.spec.ts` guards
      the SSR rendering regression; stats endpoint tests strengthened.
- [x] README rewritten as a technical reference covering the new architecture,
      rendering strategy, stats contract and test workflow.





