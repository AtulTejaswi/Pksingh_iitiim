// ─────────────────────────────────────────────────────────────────────────
// Standardized CTA copy.
// Every button in the codebase consumes these constants so the verb wording
// and capitalization stay identical across Hero, Free Study Guide, Streaks,
// Pricing cards, and Footer.
//
// NEW verbs:
//   - "Start Free"      (replaces ad-hoc: "Enroll Free", "Sign up free",
//                        "Create Free Account", "Start Learning Free")
//   - "Talk to PK Singh" (replaces: "Contact to Enroll")
//
// Paid CTAs are destination-specific so a button label never lies about where
// it sends the user:
//   - "Join Live Cohort"      → /signup  (self-serve enrollment)
//   - "Book a 1:1 Call"       → /support (talking to PK Singh is required)
// ─────────────────────────────────────────────────────────────────────────
export const CTA = {
  FREE_SIGNUP: "Start Free",
  PAID_ENROLL: "Talk to PK Singh",
  JOIN_COHORT: "Join Live Cohort",
  BOOK_1ON1: "Book a 1:1 Call",
} as const;

export type CTAKey = keyof typeof CTA;
