# PK Singh Tutoring Platform

> Full-stack coaching platform for JEE, NEET, SAT, CAT and GMAT preparation — structured courses, mentorship and live classes by PK Singh.

**Live site:** https://pksingh-iitiim.vercel.app/

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│  tutoring-platform/   Next.js 14 App Router (Vercel)            │
│  ├── RSC + SSG/ISR route tree (see "Rendering strategy" below)  │
│  ├── TanStack Query hydration layer (client fetch + SSR seed)   │
│  ├── next/image + Tailwind v4 design system                     │
│  └── Playwright e2e suite (tests/e2e/*.spec.ts)                 │
├─────────────────────────────────────────────────────────────────┤
│  src/                Express + TypeScript API (Render)          │
│  ├── modular routers: auth, courses, lessons, media, payments,  │
│  │   subscriptions, notes, doubts, backup, cms, seo, quotes     │
│  ├── Prisma ORM → PostgreSQL (Supabase)                         │
│  ├── Zod validation on every write + standardized error shape   │
│  ├── Multer → StorageProvider (Supabase Storage ⇄ local disk)   │
│  └── in-memory background queue (src/queue) for AI jobs         │
├─────────────────────────────────────────────────────────────────┤
│  Prisma schema        prisma/schema.prisma                      │
│  Tests                Jest (unit/integration) + Playwright e2e  │
└─────────────────────────────────────────────────────────────────┘
```

| Concern | Technology |
|---|---|
| Frontend | Next.js (App Router), React 18, TypeScript, Tailwind v4, TanStack Query |
| Backend | Node 20, Express 4, TypeScript (compiled via `tsc`) |
| Database | PostgreSQL (Supabase) via Prisma ORM |
| Object storage | Supabase Storage (`media` bucket) with local-disk dev fallback |
| Auth | Supabase JWT (single provider path) + RBAC middleware (`SUPER_ADMIN` / student) |
| Payments | Razorpay Orders API + webhook verification |
| Background work | In-memory job queue (`src/queue/index.ts`) — no Redis dependency |
| Observability | Sentry, `/health` (DB probe), Prometheus `/metrics` |
| CI / Hosting | Vercel (frontend), Render (backend), GitHub Actions |

---

## Rendering strategy (why `/courses` is never empty)

Every content route declares an explicit render mode so crawlers and
JS-disabled clients always receive real HTML — never a spinner or an empty
skeleton:

| Route | Mode | Notes |
|---|---|---|
| `/` (homepage) | SSG | Stat counters hydrate from `GET /api/courses/stats` |
| `/courses` | **ISR** (revalidate) | Server-seeds the course list into `CoursesCatalog`; client query *upgrades* it. `useSearchParams` lives inside a `<Suspense>` boundary so static prerender isn't bailed out |
| `/free-videos` | ISR | Server resolves the auto-synced free-course id + video grid before render |
| `/results` | SSG | Honest empty state when no verified outcomes exist |
| `/faq`, `/about`, exam landing pages | SSG | Unique `metadata` per route (title, description, canonical, OG, Twitter) |
| `/courses/[id]`, `/dashboard/*` | CSR + API | Behind `ProtectedRoute` verified-state gating |

Loading states only render when there is genuinely nothing to show
(`isLoading && no initial data`), so the static HTML always contains the
h1, the JSON-LD, and whatever cards the API returned at bake time. Error
boundaries and empty states cover API failure and genuinely empty catalog.

---

## Public stats endpoint

`GET /api/courses/stats` returns real Prisma counts — published courses,
published lessons, enrolled students, free study guides — behind a
short-lived in-memory cache (no per-request DB hammering). The homepage
"Trust strip" renders these live; if the API hasn't responded it falls back
to env-configured values, and if those are `0` it renders an honest `—`
instead of a fabricated number. No "Coming soon" placeholders.

Contract:

```jsonc
// 200 OK
{ "stats": { "publishedCourses": 12, "publishedLessons": 87,
             "students": 340, "freeGuides": 6 } }
```

Covered by `tests/courses.test.ts`.

---

## Security & reliability hardening

- **Single auth path** — Supabase JWT only; `LOCAL_JWT_SECRET` and any
  hardcoded/dev fallback secrets removed from code.
- **Fail-fast env validation** — production boot validates `DATABASE_URL`,
  `SUPABASE_*`, `ADMIN_PASSWORD`, Razorpay keys, etc. Partial/pasted-wrong
  Supabase config is a **fatal** startup error naming the exact variable;
  entirely-absent cloud storage falls back to local disk with a loud
  warning (rendered as an amber admin status card) instead of bricking the
  deploy.
- **Placeholder-secret guard** (`src/utils/envSecurity.ts`) — refuses
  example values for JWT secret, admin password, payment keys.
- **Standardized error responses** — one JSON shape across all
  controllers; Multer/Zod/Prisma errors mapped to plain-English 4xx
  messages (never a raw stack trace for client-visible failures).
- **Rate limiting** on `/api/auth/*` and lead-capture endpoints.
- **Upload pipeline** — size/MIME limits driven by `MAX_FILE_SIZE_MB` /
  `ALLOWED_MIME_TYPES`; every delete path cleans up its storage object
  (no orphaned Supabase objects).
- **Auth UX** — `ProtectedRoute` verified-state gating, cross-tab logout
  sync via `storage` events, no pre-`/auth/me` role redirects (see
  `TODO.md`).

---

## SEO

- **`robots.ts` / `sitemap.ts`** — generated from the route tree, includes
  all exam-mentorship and dynamic course routes.
- **Per-page metadata** — unique title/description/canonical/OG/Twitter on
  every route (6 exam landing pages: `jee-`, `neet-`, `iit-`, `cat-`,
  `gmat-`, `sat-mentorship`).
- **JSON-LD** — Organization, Person (PK Singh), EducationalOrganization,
  Course (per exam), FAQPage (`/faq`), Breadcrumb, WebSite+SearchAction.
- Semantic H1-per-page, descriptive `alt`, internal footer linking to all
  exam pages.

---

## Internationalization (i18n)

- `हिन्दी` toggle across the persistent chrome (navbar + footer) via
  `locale-context` (`useSyncExternalStore`-based, hydration-safe).
- Body copy per-page is tracked in `lib/i18n.ts` (`translatedPages`);
  pages not yet fully translated surface a `LocaleFallbackBanner` so a
  Hindi reader is **never silently dropped into English**.

---

## Repository layout

```text
tutoring-platform/        Next.js frontend (Vercel)
src/                      Express backend (modules, middleware, utils)
prisma/                   Schema + migrations
tests/                    Jest suite (tests/*.test.ts)
tests/e2e/                Playwright e2e (ssr-pages, auth, …)
scripts/                  Maintenance/data scripts
monitoring/               Prometheus scrape + alert samples
```

---

## Quick start (contributors)

**Prerequisites:** Node 20+, Docker (for local Postgres matching prod).

```bash
# 1. Local Postgres (same schema as production)
docker compose up -d

# 2. Backend
npm install
cp .env.example .env          # fill in your OWN values — never commit .env
npm run db:push               # prisma db push
npm run dev                   # API → http://localhost:4000

# 3. Frontend
cd tutoring-platform
npm install
npm run dev                   # UI → http://localhost:3000
```

> **Secrets policy:** never paste real secrets (`SUPABASE_SERVICE_ROLE_KEY`,
> JWT secrets, Razorpay keys) into a committed or shared `.env`. Local dev
> uses the gitignored `.env`; production secrets live in the hosting
> platform's secret manager (Render → Environment, Vercel → Settings).

---

## Testing

```bash
npm test                  # Jest — backend unit/integration (99 tests)
npm run test:e2e          # Playwright e2e — needs E2E_ADMIN_PASSWORD
cd tutoring-platform
npx tsc --noEmit          # typecheck
npm run lint              # ESLint (zero-warning policy on touched files)
npm run build             # production build (fails on type errors)
```

E2E notes:

- `playwright.config.ts` `testMatch` is scoped to `tests/e2e/` so Jest's
  `access-gating.test.ts` is never picked up by Playwright.
- E2E refuses to run with example passwords — set `E2E_ADMIN_PASSWORD`.
- `tests/e2e/ssr-pages.spec.ts` asserts `/courses`, `/results` and
  `/free-videos` serve real headings + cards in **raw HTML** (the exact
  regression that caused the empty-catalog bug).

---

## Deployment

| Piece | Host | Notes |
|---|---|---|
| Frontend | Vercel | project `pksingh-iitiim`, root `tutoring-platform/` |
| Backend API | Render | `npm start` (build + `dist/server.js`), health probe `/health` |
| Database | Supabase Postgres | `DATABASE_URL` (pooled) |
| Uploads | Supabase Storage | `media` bucket (public), `backups` bucket for exports |

Full beginner-oriented walkthroughs: [`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md),
[`ADMIN_GUIDE.md`](ADMIN_GUIDE.md), [`HANDOFF.md`](HANDOFF.md).

### Environment variables

See `.env.example` for the canonical list with comments. Never commit real
values. Production startup validates required vars and fails loudly with a
plain-English message naming exactly what's missing.

### Monitoring & errors

- `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN` → Sentry
- `GET /health` → DB connectivity probe; `GET /metrics` → Prometheus
- `monitoring/` → sample scrape + alerting configs

---

## What's recent (audit fix pass)

- **`/courses` SSR/ISR fix** — server-seeded catalog + Suspense-scoped
  `useSearchParams`; no more empty HTML for crawlers/JS-off clients
  (same treatment for `/results` and `/free-videos`).
- **Live homepage stats** — `GET /api/courses/stats` replaces all
  "Coming soon" placeholders with real DB counts.
- **CTA + contact consistency** — pricing buttons now name their actual
  destination; one primary support channel everywhere; experience claims
  reconciled (23+ years professional experience / 6+ years mentorship
  context as documented).
- **Accessibility** — labeled lead-capture fields, focus-visible states,
  keyboard-reachable pricing/FAQ controls.
- **i18n completeness** — `LocaleFallbackBanner` for untranslated pages.
- **Test coverage** — strengthened stats endpoint tests + new SSR
  regression e2e spec.

### Reporting issues

Open an issue or PR. For security-sensitive bugs (secrets, auth, payments),
contact the maintainers privately — do not paste real credentials into
issues.
