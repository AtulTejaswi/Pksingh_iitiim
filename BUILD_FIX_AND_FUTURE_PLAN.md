# Build Fix & Future-Proofing Plan

**Project:** PK Singh Tutoring Platform (`pksingh_iitiim`)  
**Folder:** `A:\Pksingh_iitiim`  
**Date:** Sun Dec 20 2026  
**Status:** PLAN — ready for implementation (switch to Build agent to execute)

---

## 1. Executive Summary

The codebase currently **builds successfully** (backend `tsc`, frontend `next build`, Jest 24/24). There are no compilation errors blocking the build today.

However, a deep dive revealed **10 problems and risks** across security, data persistence, payments, CI/CD, testing, and schema management. Left unaddressed, these will cause:
- **Data loss:** uploaded course videos/PDFs wiped on every Render redeploy (Supabase not configured)
- **Broken checkout:** Razorpay not configured, so paid courses cannot accept real payments
- **Security exposure:** placeholder admin credentials present in local `.env`
- **Silent CI failures:** frontend breakages not caught; E2E failures masked with `|| true`
- **Schema drift:** no Prisma migrations, `db push --accept-data-loss` can destroy data

This plan defines **5 phases** of work to fix the build, harden the system, and make it future-proof.

---

## 2. Problem Inventory

### P1 (Critical) — Supabase cloud storage not configured
- `src/utils/storage.ts`: falls back to `LocalDiskStorageProvider` when `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` absent
- Render's local disk is wiped on every redeploy/restart → uploaded videos, PDFs, images permanently deleted
- `backend.err.log` and `HANDOFF.md` §3 confirm production Supabase is still not configured
- The storage guard was deliberately relaxed to a warning so the backend can boot; it must be re-made fatal once Supabase is ready

### P2 (High) — Razorpay payments not configured
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` all empty
- `backend.err.log`: "payment endpoints will be unavailable (payments are off)"
- Paid courses show "Buy now" but students get "payments aren't set up yet"

### P3 (High) — Placeholder credentials in local `.env`
- `.env` contains `ADMIN_PASSWORD=adminpassword123`, `ADMIN_EMAIL=admin@pksingh.com`, `LOCAL_JWT_SECRET=dev-secret-change-in-production-to-a-strong-random-value`
- Not tracked by git (`.env` is in `.gitignore`), but present on disk and could be accidentally committed or copied to production

### P4 (High) — No Prisma migrations; `db push --accept-data-loss`
- No `prisma/migrations/` folder exists
- `render.yaml` build command: `npm install --include=dev && npm run build && npx prisma db push --accept-data-loss`
- `--accept-data-loss` can silently drop columns/tables on schema changes
- Schema drift between dev and production is untracked

### P5 (Medium) — Tests require local PostgreSQL at `localhost:5432`
- `tests/auth.test.ts`, `tests/courses.test.ts`, etc. hit real Prisma calls
- Without a running DB, login returns 503 instead of 401 (test now accepts both, masking the issue)
- CI spins up Postgres via `services:` but local dev has no guaranteed DB

### P6 (Medium) — Node version mismatch
- GitHub Actions CI uses `node-version: '20'`
- `AGENTS.md` says Vercel project uses Node `24.x`
- `render.yaml` sets `NODE_VERSION: "20.10.0"`
- Inconsistent Node versions across environments can cause subtle build/runtime differences

### P7 (Medium) — CI doesn't verify frontend
- `ci.yml` runs: backend `npm ci`, `prisma db push`, `tsc` build, `jest`
- No frontend `npm ci`, `next build`, `tsc --noEmit`, or `lint` in CI
- Frontend breakages would only surface on Vercel deploy, not in PR checks

### P8 (Medium) — E2E failures masked
- `deploy-and-e2e.yml`: `npm run test:e2e || true` and `node tests/scripts/upload_test.mjs || true`
- Failures don't fail the workflow; problems go unnoticed

### P9 (Medium) — No Prisma migrations folder
- Schema is versioned only in `prisma/schema.prisma`, not in a migrations history
- Hard to rollback or audit schema changes over time

### P10 (Low) — Backend boots without DB in development
- `src/server.ts` catches DB connection errors in dev and logs a warning instead of failing
- Can mask configuration issues until runtime

---

## 3. Phase-Wise Work Plan

### Phase 0 — Repo Hygiene & Immediate Stabilization
**Goal:** Stop the bleeding; secure credentials; lock down config; make builds deterministic.

| Task | Description | Files | Verification |
|------|-------------|-------|--------------|
| 0.1 | Add `.env` and `.env.local` to root `.gitignore` (already present — verify enforcement) | `.gitignore` | `git check-ignore .env` returns the file |
| 0.2 | Replace placeholder values in `.env.example` with clearly-marked dummy values (no real secrets) | `.env.example` | No `adminpassword123`, no `changeme` patterns |
| 0.3 | Pin Node version consistently: set CI, Render, and Vercel to the same version (recommend Node 20 LTS to match CI, or upgrade all to 24) | `.github/workflows/ci.yml`, `render.yaml`, `vercel.json`/`AGENTS.md` | All three specify identical Node version |
| 0.4 | Add frontend to CI: install, `tsc --noEmit`, `next build`, `lint` | `.github/workflows/ci.yml` | CI runs frontend checks on every push/PR |
| 0.5 | Remove `|| true` from E2E and upload test steps so failures fail the workflow | `.github/workflows/deploy-and-e2e.yml` | Workflow fails on test failure |
| 0.6 | Add `prisma/migrations/` initialization: `npx prisma migrate diff` or `prisma migrate dev --init` | `prisma/migrations/` | Migration folder created with initial migration |
| 0.7 | Update `render.yaml` build command to use `prisma migrate deploy` instead of `db push --accept-data-loss` | `render.yaml` | Build uses migrations, not destructive push |

**Exit criteria:** `npm run build` (backend) and `next build` (frontend) both pass in CI; no placeholder secrets in committed files; Node versions aligned.

---

### Phase 1 — Data Persistence: Supabase Storage
**Goal:** Make uploaded course materials survive redeploys. This is the #1 open item per `HANDOFF.md` §3.

| Task | Description | Files | Verification |
|------|-------------|-------|--------------|
| 1.1 | Create Supabase project; create `media` (public) and `backups` buckets | Supabase dashboard | Buckets exist |
| 1.2 | Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_JWT_SECRET` on Render backend | Render dashboard → Environment | `/api/config` reports `storage: supabase` |
| 1.3 | Verify a test upload lands in Supabase `media` bucket and survives a redeploy | `src/utils/storage.ts`, `tests/scripts/upload_test.mjs` | Uploaded file accessible via public URL after redeploy |
| 1.4 | Re-enable the fatal storage guard: make partial/missing Supabase config a fatal boot error in production | `src/utils/envSecurity.ts`, `src/server.ts` | Backend refuses to boot with partial Supabase config in production |
| 1.5 | Add a startup check that warns if running on Render without Supabase (ephemeral disk) | `src/server.ts` | Boot log clearly states storage mode |

**Exit criteria:** `/api/config` reports `storage: supabase`; test upload persists across redeploy; admin System Status card shows green "Files are safe in the cloud".

---

### Phase 2 — Payments: Razorpay Integration
**Goal:** Enable real payments for paid courses.

| Task | Description | Files | Verification |
|------|-------------|-------|--------------|
| 2.1 | Create Razorpay account; generate API key pair and webhook secret | Razorpay dashboard | Keys available |
| 2.2 | Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` on Render (LIVE keys for production) | Render dashboard | No "payments are off" warning in boot log |
| 2.3 | Configure Razorpay webhook URL → `https://<backend>/api/payments/webhook` | Razorpay dashboard | Webhook endpoint receives test events |
| 2.4 | End-to-end test: create order → checkout → signature verify → webhook → enrollment | `tests/razorpay.test.ts`, `tests/payment-security.test.ts` | 12 checks pass against mock gateway |
| 2.5 | Test idempotency: duplicate webhook events don't double-charge or double-enroll | `tests/payment-security.test.ts` | Second webhook for same order is ignored |
| 2.6 | Verify friendly error states: 503 unconfigured, 502 gateway down, 400 no price/free course | `src/modules/payments/payments.controller.ts` | Correct HTTP status codes returned |

**Exit criteria:** Paid course checkout works end-to-end; webhook signature verified; idempotent enrollment; correct error codes.

---

### Phase 3 — Schema Management: Prisma Migrations
**Goal:** Version-controlled, safe schema changes without data loss.

| Task | Description | Files | Verification |
|------|-------------|-------|--------------|
| 3.1 | Initialize Prisma migrations: `npx prisma migrate dev --init` (local) | `prisma/migrations/` | Initial migration file created |
| 3.2 | Replace `prisma db push` with `prisma migrate deploy` in CI and Render build | `.github/workflows/ci.yml`, `render.yaml` | Build runs migrations, not destructive push |
| 3.3 | Add a CI step to check for schema drift: `prisma migrate diff` from shadow DB | `.github/workflows/ci.yml` | CI fails if schema and migrations are out of sync |
| 3.4 | Document migration workflow in `DEPLOYMENT_GUIDE.md` | `DEPLOYMENT_GUIDE.md` | Owner knows how to create/apply migrations |
| 3.5 | Remove `--accept-data-loss` flag from all build commands | `render.yaml`, CI workflows | No destructive schema operations in production |

**Exit criteria:** `prisma migrations/` contains versioned history; CI validates schema/migration parity; no `db push --accept-data-loss` anywhere.

---

### Phase 4 — Test Reliability & CI Completeness
**Goal:** Deterministic tests; full pipeline coverage; no masked failures.

| Task | Description | Files | Verification |
|------|-------------|-------|--------------|
| 4.1 | Make auth/courses/payment tests run against a real test Postgres (CI already does this via `services:`); add local docker-compose for dev | `docker-compose.yml`, `jest.config.js` | `npm test` passes locally with Docker Postgres |
| 4.2 | Mock Prisma in unit tests that don't need a real DB (auth password hashing, zod validation) | `tests/auth.test.ts`, `tests/env-security.test.ts` | Fast, DB-independent tests pass without Postgres |
| 4.3 | Add frontend typecheck and lint to CI | `.github/workflows/ci.yml` | `npx tsc --noEmit` and `npm run lint` run in frontend CI job |
| 4.4 | Add backend `tsc --noEmit` as a separate CI step (fail fast on type errors) | `.github/workflows/ci.yml` | CI fails on TypeScript errors before tests |
| 4.5 | Remove `|| true` from E2E/upload steps in deploy workflow | `.github/workflows/deploy-and-e2e.yml` | Workflow fails if E2E tests fail |
| 4.6 | Add `detectOpenHandles` to Jest config to catch test leaks (the "worker process failed to exit gracefully" warning) | `jest.config.js` | No open-handle warnings after test run |

**Exit criteria:** `npm test` passes 100% locally and in CI; CI runs full frontend + backend checks; no masked failures; no open-handle warnings.

---

### Phase 5 — Future-Proofing & Observability
**Goal:** Production-hardened, observable, maintainable system.

| Task | Description | Files | Verification |
|------|-------------|-------|--------------|
| 5.1 | Make storage guard fatal again in production (follow-up to Phase 1) once Supabase confirmed | `src/utils/envSecurity.ts` | `checkEnvGuards` returns fatal for missing Supabase in prod |
| 5.2 | Add Sentry error tracking to frontend build (already configured — verify DSN set on Vercel) | `sentry.client.config.js`, Vercel env | Errors surface in Sentry dashboard |
| 5.3 | Add health-check endpoint improvements: include storage status, Razorpay status | `src/app.ts` `/api/health` | `/api/health` returns all subsystem statuses |
| 5.4 | Document all required production env vars in one canonical place (`.env.example` + `DEPLOYMENT_GUIDE.md`) | `.env.example`, `DEPLOYMENT_GUIDE.md` | New contributor can deploy from docs alone |
| 5.5 | Add a "pre-flight" startup script that validates all env vars before `npm start` | `scripts/preflight.js` (optional) | `npm start` fails fast with clear messages on bad config |
| 5.6 | Add backup verification: periodically restore backup to a test DB and confirm integrity | `.github/workflows/daily-backup.yml` | Backup restore test passes weekly |

**Exit criteria:** Production env fully validated at boot; all subsystems report health; backups are verified restorable; docs enable zero-knowledge deployment.

---

## 4. Recommended Execution Order

```
Phase 0 (Days 1-2)   → Repo hygiene, CI hardening, Node pinning, migrations init
Phase 1 (Days 3-5)   → Supabase storage configured + fatal guard re-enabled
Phase 2 (Days 6-8)   → Razorpay payments live + e2e payment tests
Phase 3 (Days 9-11)  → Prisma migrations replace db push; schema drift checks
Phase 4 (Days 12-14) → Test reliability, full CI coverage, no masked failures
Phase 5 (Days 15+)   → Observability, pre-flight validation, backup verification
```

**Critical path:** Phase 0 → Phase 1. Supabase storage (Phase 1) is the highest-risk item because data is actively being lost on every redeploy without it.

---

## 5. Definition of Done (Build Successful & Future-Proof)

- [ ] `npm run build` (backend `tsc`) passes with zero errors
- [ ] `next build` (frontend) passes with zero errors
- [ ] `npm test` passes 100% locally and in CI
- [ ] CI runs backend + frontend typecheck, build, lint, and tests on every push/PR
- [ ] `/api/config` reports `storage: supabase` (not local)
- [ ] Test upload persists across a Render redeploy
- [ ] Razorpay checkout works end-to-end (test gateway → live)
- [ ] `prisma migrations/` contains versioned history; no `db push --accept-data-loss`
- [ ] No placeholder secrets (`adminpassword123`, `changeme`, `dev-secret`) in any config
- [ ] Node version identical across CI, Render, and Vercel
- [ ] E2E failures fail the workflow (no `|| true`)
- [ ] `/api/health` returns DB + storage + payment status
- [ ] Admin System Status card shows all-green when Supabase + Razorpay configured

---

## 6. How to Execute

You are currently in **Plan mode**. To implement this plan:

1. **Switch to the Build/Code agent** (exit Plan mode).
2. Create a worktree: `git worktree create fix/build-plan` (or work on a feature branch).
3. Work through Phases 0–5 in order, committing after each phase.
4. Run `npm run build` and `npm test` after each phase to verify no regressions.
5. Create a PR against `main` and ensure CI passes before merging.

The plan file itself lives here: `C:\Users\KIIT\.opencode\plan\BUILD_FIX_AND_FUTURE_PLAN.md`
