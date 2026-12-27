# Commands & Verification Results

All commands verified on Windows PowerShell (`Node v22.24.0`, `npm 11.17.0`, `Supabase CLI 2.84.2`) on `2026-12-27`.

## Core Development & Quality Commands

| Task | Command | Verified Result & Notes |
| --- | --- | --- |
| Clean install | `npm ci` | **Passed** (`exit 0`, 1m41s, 712 packages from `package-lock.json`). |
| Dev server | `npm run dev` | **Smoke-tested** (`next dev -p 3099` ready in 3s; `/api/health` and `/` returned `200`; cross-platform `next dev` uses Next 14.1.0's adaptive 50% RAM worker sizing). |
| Production server | `npm run start` | Not run (daemon; requires successful `npm run build`). |
| Lint | `npm run lint` | **Passed** (`exit 0`, `next lint`: `✔ No ESLint warnings or errors`). |
| Type check | `npx tsc --noEmit` | **Passed** (`exit 0`; no `typecheck` script in `package.json`, run directly; `tsconfig.json` excludes `drizzle.config.ts` and `scripts/**/*.ts`). |
| Production build (default) | `npm run build` | **Failed** (`exit 1`, 31s): compiled & type-checked, then failed at `Collecting page data` for `/api/payment/phonepe/webhook` (`Error: Missing API key` in `src/lib/email.ts` top-level `new Resend(process.env.RESEND_API_KEY)`). |
| Production build (with `RESEND_API_KEY`) | `$env:RESEND_API_KEY="re_ci_placeholder"; npm run build` | **Passed** (`exit 0`, 31s): built all 37 static pages (`○`) and dynamic/API routes (`λ`), `First Load JS shared by all: 84.1 kB`. |
| Automated tests | *Not configured* | **Not found** — no `test` script, Jest, Vitest, or Playwright in `package.json`. |
| Dependency audit | `npm audit` / `npm audit --audit-level=high` | **Failed** (`exit 1`): **56 vulnerabilities** (`3 low`, `20 moderate`, `27 high`, `6 critical`), including `next@14.1.0`, `next-auth`, `zod`, `protobufjs`. |

## Database & Operational Scripts (`package.json` & `scripts/`)
- **Drizzle generate**: `npm run db:generate` (`drizzle-kit generate`) — generates SQL migrations from `src/lib/db/schema.ts` (uses `drizzle.config.ts` via `@next/env`).
- **Drizzle migrate**: `npm run db:migrate` (`drizzle-kit migrate`) — applies pending migrations to `DATABASE_URL` (**not run**; requires explicit user approval).
- **Seed data**: `npm run db:seed` (`ts-node --compiler-options {"module":"CommonJS"} scripts/seed.ts`) or `node scripts/run-seed.js` (**not run**; mutates DB).
- **Firebase checks**: `npm run validate:firebase` (`scripts/validate-firebase-config.js`) and `npm run test:firebase-admin` (`scripts/test-firebase-admin.js`) — **not run**.
- **PhonePe verification**: `node scripts/verify-phonepe-production.js` and `node scripts/phonepe-verification-checklist.js` — **not run** (note: checklist script contains sandbox creds).
- **Live DB Read-Only Audit (prior setup check via `supabase db query`)**: Confirmed 9 tables exist in `public`, `rowsecurity = false` on all 9, only `baseline_0004_slow_chronomancer` recorded in `drizzle.__drizzle_migrations`, legacy `razorpay*` columns still on `"Order"`, and `0003`/`0004` composite indexes missing in `pg_indexes`.
- **Broken / Legacy Scripts (do not run)**:
  - `scripts/test-db.js`: imports removed `@prisma/client`.
  - `scripts/test-auth.js`: imports uninstalled `node-fetch` and targets `http://localhost:3000` with hardcoded test credentials.
  - `scripts/test-pooler-connection.js`: contains a hardcoded PostgreSQL connection string with password.
  - `scripts/test-signup.js`, `scripts/test-orders.js`, `scripts/test-order-numbers.js`: hit local server or mutate DB with test data.

## Secret Scan Command (Safe — Never Print Matched Secret Values)
- Tracked env files: `git ls-files ".env*"` -> only `.env.example` is tracked.
- Tracked credential scan: `git grep -n -E "postgresql://[^$]|PRIVATE KEY|API_SECRET|CLIENT_SECRET"` -> hits in `scripts/test-pooler-connection.js`, `scripts/phonepe-verification-checklist.js`, `scripts/verify-phonepe-production.js`, `doc/PHONEPE-PRODUCTION-DEPLOYMENT.md`, `doc/PhonePe Standard Integration Doc.txt` (code hits in `src/` and `.env.example` are env var references).

## Could Not Determine / Needs Confirmation
- Whether `npm run build` succeeds in Vercel's build environment with live production/preview `RESEND_API_KEY`.
- Which standalone SQL/JS scripts in `scripts/` can be archived or removed after `0005` and missing indexes are reconciled.
