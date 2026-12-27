# Approval Required

Agents **must stop and obtain explicit user approval** before executing any action below:

1. **Git `main`, Releases & Production Config**:
   - Pushing to `main`, merging a branch/PR into `main`, force-pushing any branch, tagging releases, running `vercel --prod`, or modifying Vercel production environment variables.
2. **Database Schema, Data & RLS Changes**:
   - Running `npm run db:migrate` / `drizzle-kit push`, executing DDL/DML (`ALTER`, `DROP`, `DELETE`, `TRUNCATE`, `UPDATE`) or `db:seed` against live Supabase Postgres, or altering Postgres RLS policies.
3. **Deleting Code, Assets or Records**:
   - Deleting existing source files, Drizzle migration SQL/snapshots, `public/` assets, or live database records.
4. **Dependencies, Frameworks & AI Skills**:
   - Installing, upgrading, or removing npm packages (`package.json` / `package-lock.json`), adding a test framework (Vitest, Playwright), adding a state library, or installing new `.agents/skills/` packages.
5. **Authentication, Access Control & Payment Flows**:
   - Changing JWT signing/verification (`src/lib/auth.ts`, `src/lib/middleware.ts`, `src/lib/admin/auth.ts`), Firebase Google OAuth (`src/lib/firebase*.ts`, `/api/auth/*`), checkout/order pricing (`src/app/api/orders/route.ts`, `src/app/checkout/page.tsx`), or PhonePe integration/webhooks (`src/lib/phonepe.ts`, `/api/payment/phonepe/*`).
6. **Edge Security, Headers & CI Policy**:
   - Modifying `middleware.ts`, CSP/security headers (`next.config.js`), `vercel.json` routing/cron rules, or `.github/workflows/*` PR verification gates.

## Permitted Without Prior Pause (On a Feature/Fix Branch)
- Read-only code inspection, running `npm run lint`, `npx tsc --noEmit`, `npm run build`, secret scans, `npm audit`, and editing non-gated UI/docs/tests within an already-approved task plan.
