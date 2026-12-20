#!/usr/bin/env node
/**
 * Pre-flight startup validation.
 *
 * Validates all required environment variables before the backend boots.
 * Mirrors the guards in src/utils/envSecurity.ts so operators can catch
 * misconfiguration early (e.g. during a Render deploy hook or CI) with a
 * plain-English message instead of a cryptic crash later.
 *
 * Usage: node scripts/preflight.js
 * Exit code 0 = all good; exit code 1 = fix the reported issue first.
 */

import { checkEnvGuards } from '../src/utils/envSecurity.js';

const env = {
  NODE_ENV: process.env.NODE_ENV,
  ADMIN_EMAIL: process.env.ADMIN_EMAIL,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  SUPABASE_JWT_SECRET: process.env.SUPABASE_JWT_SECRET,
  DATABASE_URL: process.env.DATABASE_URL,
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET,
};

const guard = checkEnvGuards(env);

if (guard.fatal) {
  console.error(guard.message);
  console.error('\nPre-flight check failed. Fix the issue above before starting the backend.');
  process.exit(1);
}

console.log('Pre-flight check passed: environment is valid.');
process.exit(0);
