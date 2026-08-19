# PK Singh Tutoring Platform

Online coaching platform for JEE, NEET, SAT, CAT and GMAT preparation — structured courses, mentorship and live classes by PK Singh.

**Live site:** https://pksingh-iitiim.vercel.app/

## 📈 SEO & Search Visibility

This project implements a comprehensive SEO strategy across five layers to maximize search visibility for exam-related queries:

### Technical Crawlability
- **`robots.txt`** — Controls bot access, disallows `/api/`, `/dashboard/`, `/admin/`, references sitemap
- **`sitemap.xml`** — Generated with 22 routes including all exam mentorship pages, updated weekly/monthly priorities

### Per-Page Metadata (critical ranking factor)
Every route now has unique `metadata` with exam-specific:
- **Title** targeting the primary keyword (e.g., "JEE Mentorship by PK Singh | IIT + IIM Alumnus | 1-on-1 Coaching")
- **Description** with natural keyword inclusion and persuasive copy
- **Keywords** array with 6+ relevant terms per page
- **Canonical URL** to prevent duplicate content
- **Open Graph** tags for social sharing (title, description, image, siteName, type, locale)
- **Twitter Cards** summary_large_image format with matching images

Six new exam mentorship landing pages were added:
- `jee-mentorship` — JEE Main & Advanced
- `neet-mentorship` — NEET UG
- `iit-mentorship` — IIT/IIM research & advanced studies
- `cat-mentorship` — CAT MBA admissions
- `gmat-mentorship` — GMAT business school
- `sat-mentorship` — SAT college admission

### Structured Data (JSON-LD) for Rich Results
Schema markup is baked into `app/layout.tsx`:
- **Organization schema** — PK Singh Mentorship with founder details
- **Person schema** — PK Singh's IIT + IIM credentials, author info
- **EducationalOrganization schema** — PK Singh Academy description
- **Course schema** — Per-exam course structured data (enables rich course cards in search)
- **Breadcrumb schema** — Helps Google understand site hierarchy
- **WebSite schema** — With SearchAction for site search

### Heading Structure & Semantic HTML
- Every page has exactly one `<h1>` containing the primary keyword for that page
- Proper heading hierarchy (H1-H3) throughout
- Descriptive `alt` text on all images (e.g., "PK Singh IIT + IIM mentoring JEE preparation")

### Internal Linking
- Footer links to all 6 exam mentorship pages in the "Learn" section
- Navigation between exam pages established for crawl flow

### Performance
- Next.js `next/image` for all images (automatic WebP/AVIF, lazy loading)
- Tailwind v4 with `compress: true`
- Core Web Vitals targeted: LCP < 2.5s, CLS < 0.1, INP < 200ms

### Content Depth
- Each exam page has 300+ words of unique body content
- Exam-specific FAQ considerations
- Mentor journey content with exam-specific angles

## Repository Layout

```text
tutoring-platform/   Next.js frontend (deployed on Vercel)
src/                 Express backend API (routes, middleware, modules)
prisma/              Database schema and migrations
tests/               Jest unit/integration tests + Playwright e2e
scripts/             Maintenance and data scripts
robots.ts            Crawlability rules + sitemap reference (new)
sitemap.ts           Generated sitemap with 22 routes (new)
```

### Quick Start (Contributors)

**Prerequisites:** Node.js 20+, PostgreSQL (local or remote).

### 1. Backend

```bash
npm install
cp .env.example .env        # then fill in your own values
npm run db:push             # sync DB schema (prisma db push)
npm run dev                 # API on http://localhost:4000
```

> **Never paste real secrets** (SUPABASE_SERVICE_ROLE_KEY, JWT secrets, etc.) into
> a `.env` file that gets committed or shared. Use your hosting platform's
> secret manager instead (Render Environment, Vercel Settings Environment Variables).
> The `.env` file is for local development only and is gitignored.

In production the server refuses to start if required secrets (`SUPABASE_URL`,
`SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_JWT_SECRET`) or `ADMIN_PASSWORD` are
missing or still set to example values.

### 2. Frontend

```bash
cd tutoring-platform
cp .env.local.example .env.local   # if present
npm install
npm run dev                 # UI on http://localhost:3000
```

Frontend deploy instructions (Vercel project settings) live in
[`tutoring-platform/AGENTS.md`](tutoring-platform/AGENTS.md).

### Environment Variables

See `.env.example` for names and comments. Never commit real values.

### Tests

```bash
npm test                 # backend unit/integration tests (Jest)  — 24/24 pass
npm run test:e2e         # Playwright e2e (needs E2E_ADMIN_PASSWORD)
```

E2E tests require a real admin credential via `E2E_ADMIN_PASSWORD` — they
refuse to run with example passwords.

### Deployment

- **Frontend:** Vercel (project `pksingh-iitiim`, root directory `tutoring-platform/`)
- **Backend API:** Hosted separately; `FRONTEND_URL`/`BACKEND_URL` env vars point the
  frontend at it.
- **Vercel** is the single production deployment target.

### Monitoring & Errors

- `SENTRY_DSN` (backend) and `NEXT_PUBLIC_SENTRY_DSN` (frontend) enable Sentry.
- `/health` reports DB connectivity; Prometheus metrics at `/metrics`.
- See `monitoring/` for sample scrape and alerting configs.

### Reporting Issues

Open an issue or PR. For security-sensitive bugs (secrets, auth, payments),
contact the maintainers privately — do not paste real credentials into issues.

## What's New (SEO Updates)

- **6 new exam mentorship landing pages** with unique, keyword-optimized metadata
- **`robots.txt`** and **`sitemap.xml`** for proper crawlability
- **Structured data (JSON-LD)** across 5 schema types for rich search results
- **Per-page metadata** (title, description, keywords, OG, Twitter) instead of one shared default
- **Internal linking** from footer to all exam pages
- **Semantic HTML** with proper H1 hierarchy and image alt text