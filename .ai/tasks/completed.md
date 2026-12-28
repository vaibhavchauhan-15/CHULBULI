# Completed Tasks

Newest first. When this file exceeds ~150 lines, move older entries into an `archive/` subfolder under `.ai/tasks/`.

## 2026-12-28 — Fix Resend email error handling & Vercel `engines.node` warning
- **Branch**: `fix/email-and-vercel-build-warnings` (branched from `main` at `193785b`)
- **Files changed**: `src/lib/email.ts`, `package.json`, plus `.ai/` docs (`tasks/{active,pending,completed}.md`, `architecture/known-issues.md`, `context/{commands,project-overview,tech-stack}.md`, `production/{deployment,pre-merge-checklist}.md`, `system-design/reliability.md`, `testing/{regression-testing,testing-strategy}.md`).
- **Why**: Commit `47d7f6a` on `main` had reverted `src/lib/email.ts` to top-level `new Resend(process.env.RESEND_API_KEY)` (`8fb27a6`), breaking Vercel's `next build` (`Collecting page data` for `/api/orders` and `/api/payment/phonepe/status`). Lazy `Resend` init was restored in `193785b`, and this branch fixes three remaining issues observed in `src/lib/email.ts` and the Vercel build log: (1) `sendOrderConfirmationEmail()` now checks `result.error` returned by `resend@6.x` instead of falsely logging success on API failure, normalizes `NEXT_PUBLIC_APP_URL` trailing slashes / `127.0.0.1` for `logoUrl`, and HTML-escapes `order.transactionId`; (2) `package.json` removes unbounded `"node": ">=18.0.0"` from `"engines"` so Vercel honors Project Settings (`24.x`) instead of overriding to `26.x`; (3) `.ai/` docs were synced with `193785b` and current repo state.
- **Checks run**: `npm run lint` (`exit 0`), `npx tsc --noEmit` (`exit 0`), `npm run build` without `RESEND_API_KEY` (`exit 0`, 37 static pages + dynamic/API routes), `git ls-files ".env*"` (`.env.example` only), `git grep -c` secret scan (pre-existing hits in `scripts/` & `doc/`), and `npm audit --audit-level=high` (`exit 1`: 56 vulnerabilities — 3 low, 20 moderate, 27 high, 6 critical).
- **Follow-ups**: Pause for explicit user approval before committing/pushing/merging `fix/email-and-vercel-build-warnings` to `main`, deleting duplicate `pnpm-lock.yaml` / `pnpm-workspace.yaml`, or upgrading `next@14.1.0` (`package.json` / `package-lock.json`).

## 2026-12-27 — Unhide all categories, pages, and tabs & fix page visibility
- **Branch**: `feat/unhide-pages-and-tabs`
- **Files changed**: `src/components/{Navbar,Footer,ProductFormModal}.tsx`, `src/app/{page,not-found}.tsx`, `src/app/products/{page,[id]/page}.tsx`, `src/app/{about,care,contact,help,privacy,refund,returns,shipping,terms}/page.tsx`, `src/app/{order-success,payment-failed}/page.tsx`, `src/app/admin/{users,reviews}/page.tsx`, plus `.ai/{design/screen-audit,tasks/{active,pending,completed}}.md`.
- **Why**: `Navbar`, `HomePage`, and `/products` were filtering out `Necklaces`, `Rings`, `Bangles`, and `Sets`; 9 standalone storefront/policy pages + `not-found.tsx` lacked `Navbar`/`Footer` (and policy pages lacked top padding under the fixed navbar); `/products` hid price/sort controls below `1024px` and didn't sync `searchParams`; `/admin/users` used undefined `from-cream`/`text-darkbrown`, `/admin/reviews` reserved an unused `xl:mr-[30%]`, `/products/[id]` used undefined `border-rose-gold`, `Suspense` fallbacks used `.card`/`bg-gray-200`, and `ProductFormModal` hid image delete behind hover.
- **Checks run**: `npm run lint` (`exit 0`), `npx tsc --noEmit` (`exit 0`), `npm run build` with `RESEND_API_KEY=re_ci_placeholder` (`exit 0`, 37 static pages + dynamic/API routes), `git ls-files ".env*"` (`.env.example` only), and HTTP `200` + `Navbar`/`Footer` smoke verification across all 14 public routes.
- **Follow-ups**: Review and commit changes on `feat/unhide-pages-and-tabs` -> PR; address remaining Critical security/build items in `.ai/tasks/pending.md`.

## 2026-12-27 — Optimize `dev` script and Next.js dev/build memory configuration
- **Branch**: `chore/optimize-dev-script`
- **Files changed**: `package.json` (`"dev": "next dev"`, removed unused POSIX-only `"analyze"` script), `next.config.js` (removed redundant custom `webpack` `@` alias so `tsconfig.json` `paths` + `webpackBuildWorker` work cleanly; added `experimental.webpackBuildWorker: true`, `experimental.serverComponentsExternalPackages: ['cloudinary', 'bcryptjs', 'jsonwebtoken', 'resend']`, and `onDemandEntries` `{ maxInactiveAge: 30000, pagesBufferLength: 3 }`), plus `.ai/` docs (`context/commands.md`, `context/tech-stack.md`, `architecture/known-issues.md`, `tasks/{active,pending,completed}.md`).
- **Why**: Windows CMD-only `set NODE_OPTIONS=--max-old-space-size=4096 && next dev` broke POSIX/PowerShell, clobbered user `NODE_OPTIONS`, and overrode Next.js 14.1.0's built-in adaptive 50%-RAM worker allocation (`node_modules/next/dist/cli/next-dev.js`); custom `webpack` alias in `next.config.js` disabled `webpackBuildWorker`. Note: `next dev --turbo` on Next 14.1.0 returned HTTP 500 on `/` and `/api/health`, so default Webpack `next dev` was retained.
- **Checks run**: `npm run lint` (`exit 0`), `npx tsc --noEmit` (`exit 0`), `npm run build` with `RESEND_API_KEY=re_ci_placeholder` (`exit 0`, 37 static pages + API routes, `webpackBuildWorker` enabled), `npm run dev -- -p 3099` smoke test (`Ready in 3s`, `/api/health` -> `200`, `/` -> `200`), `git ls-files ".env*"` (`.env.example` only).
- **Follow-ups**: Review and commit on `chore/optimize-dev-script` -> PR; address remaining Critical items in `.ai/tasks/pending.md` (`RESEND_API_KEY` lazy init, `middleware.ts`, auth fallbacks).

## 2026-12-27 — Re-verify setup & expand detailed `.ai/` documentation
- **Files changed**: Upgraded all `.ai/` folders (`context`, `architecture`, `system-design`, `state-management`, `design`, `testing`, `skills`, `production`, `tasks`, `templates`, `rules`) and `AGENTS.md` (with `git diff` and live file verification; zero application code edited).
- **Findings added from deep audit**: Verified `middleware.ts` production origin check blocks webhook/cron `POST`s (`403`), `pool.query` inside `db.transaction` breaks `FOR UPDATE` atomicity, `POST /api/orders` trusts client `userId`/`paymentStatus` and omits UI shipping/GST, `phonepe/{create,test}` retain Razorpay fallback strings, `cartStore.clearCart()` leaves `selectedItems`, `admin/users` uses undefined `from-cream`/`text-darkbrown`, and `npm run build` passes when `RESEND_API_KEY` is supplied.
- **Checks run**: `npm run lint` (`exit 0`), `npx tsc --noEmit` (`exit 0`), `npm run build` without key (`exit 1`: `Missing API key` on `/api/payment/phonepe/webhook`), `npm run build` with `RESEND_API_KEY=re_ci_placeholder` (`exit 0`, 37 static pages + dynamic/API routes), `npm audit --json` (`exit 1`: 56 vulns — 3 low, 20 mod, 27 high, 6 crit), `git ls-files ".env*"` + `git grep` secret scan, and `.ai/` link/line-count verification.
- **Follow-ups**: Review & commit setup changes on a branch/PR, enable GitHub branch protection on `main`, and prioritize Critical fixes in `.ai/tasks/pending.md`.

## 2026-12-27 — Initial `.ai/` setup (`01`–`10`), Vercel-only cleanup & PR CI workflow
- **Files changed**: `AGENTS.md`, `.ai/*`, `.agents/skills/*`, `skills-lock.json`, `.github/workflows/pr-checks.yml`, `vercel.json`, `next.config.js`, `src/lib/db/client.ts`, `src/app/api/cron/cleanup-pending-orders/route.ts`, `.gitignore`, `README.md`, `package.json`, `package-lock.json`; deleted `netlify.toml`, `src/app/debug/page.tsx`, `src/app/api/debug/firebase/route.ts`, `src/app/api/seed/route.ts`, `src/app/api/admin/webhooks/retry/route.ts`.
- **Decisions**: Consolidated deployment on Vercel (`main` prod, `develop` preview); installed 8 skills via `npx skills add ... -a antigravity --audit`; added `.github/workflows/pr-checks.yml`.
- **Checks run**: `npm ci` (`exit 0`), `npm run lint` (`exit 0`), `npx tsc --noEmit` (`exit 0`), `npm audit` (`exit 1`: 56 vulns), `supabase db query` (verified 9 tables, `rowsecurity = false`, unapplied `0005` & missing `0003`/`0004` indexes).

## 2026-02-23 (`9f47b92`) — Remove Razorpay integration and add Resend emails *(from git history)*
- **Files changed**: `checkout/page.tsx`, `src/app/api/orders/route.ts`, `src/app/api/payment/phonepe/{status,webhook}/route.ts`, `src/lib/db/{client,schema}.ts`, `src/lib/db/migrations/0005_remove_razorpay_columns.sql`, `src/lib/email.ts`, `next.config.js`, `package.json`, `package-lock.json`, `README.md`; deleted `src/app/api/razorpay/*`, `src/types/razorpay.d.ts`.
- **Decisions**: Standardized online payments on PhonePe v2; added Resend order confirmation emails.
- **Tests run**: Not recorded in git history.
- **Follow-ups**: Apply `0005_remove_razorpay_columns.sql`; configure `RESEND_API_KEY`.

## 2026-02-22 (`4b28f68`, `4ae5bc6`, `bd7810f`, `81e1303`) — PhonePe webhook hardening & Vercel config *(from git history)*
- **Files changed**: `vercel.json`, `.env.example`, `README.md`, `src/lib/phonepe.ts`, `src/app/api/payment/phonepe/*`, `src/app/api/cron/cleanup-pending-orders/route.ts`, `scripts/*webhook*`, `doc/PHONEPE-PRODUCTION-DEPLOYMENT.md`.
- **Decisions**: Added `WebhookLog` auditing, dynamic OAuth token URL construction, and `vercel.json` config.
- **Tests run**: Not recorded in git history.

## 2026-02-11 (`e84ef7a`, `e784c58`) — Admin service layer, SSR guards & API/DB optimizations *(from git history)*
- **Files changed**: `src/lib/services/admin/*`, `src/lib/services/service-error.ts`, `src/lib/admin/{auth,dashboard,queries}.ts`, `src/components/admin/*`, `src/app/admin/*`, `src/app/api/admin/*`, `src/lib/cloudinary-url.ts`, `0003`/`0004` migrations.
- **Decisions**: Separated admin services/DTOs and SSR `requireServerAdmin()` from routes; split `cloudinary-url.ts`.
- **Tests run**: Not recorded in git history.

## 2026-02-01 (`220c4e5`) — Add Firebase Google OAuth support *(from git history)*
- **Files changed**: `src/lib/firebase*.ts`, `src/lib/supabase.ts`, `src/components/GoogleSignInButton.tsx`, `src/app/api/auth/google/route.ts`, `0001` migration, `scripts/*google-auth*`, `middleware.ts`.
- **Decisions**: Used Firebase Auth popup + Firebase Admin verification while retaining `auth_token` JWT cookies.
- **Tests run**: Not recorded in git history.
