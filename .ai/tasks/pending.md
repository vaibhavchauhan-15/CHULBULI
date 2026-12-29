# Pending Tasks

Prioritized from verified code audits (`.ai/architecture/known-issues.md`, `.ai/design/screen-audit.md`, `.ai/testing/security-testing.md`, `.ai/testing/test-gaps.md`).

## Critical
1. **Fix `middleware.ts` production block on PhonePe webhooks & cron**: Exempt `/api/payment/phonepe/webhook` (and authenticated `/api/cron/*`) from browser `Origin`/`Referer` rejection, and wrap `new URL(origin)`/`new URL(referer)` in `try/catch`.
2. **Eliminate hardcoded `'your-secret-key'` fallbacks**: Migrate all 8 `src/app/api/user/*` routes to `verifyToken()` (`src/lib/auth.ts`), enforce `validatePassword()` + 12 salt rounds in `/api/user/password`, and fail closed on missing `CRON_SECRET` in `cleanup-pending-orders/route.ts`.
3. **Fix order tampering, transaction boundaries & total mismatch**:
   - Derive `userId` server-side from `verifyToken()` and enforce server `paymentStatus` in `POST /api/orders` and `POST /api/payment/phonepe/create`.
   - Execute `SELECT ... FOR UPDATE` and stock updates on `tx` (not `pool.query`) inside `db.transaction` across `orders/route.ts` and `phonepe/{create,status,webhook}/route.ts`.
   - Reconcile checkout UI shipping (`₹59`/`₹149` vs `₹500`/`₹999` free threshold) + 3% GST with server-side `totalPrice`.
4. **Remove duplicate `pnpm` lockfiles (requires deletion approval)**: Remove `pnpm-lock.yaml` and `pnpm-workspace.yaml` (committed in `fe045ad`/`47d7f6a`) so Vercel stops detecting `pnpm@10.x` alongside `package-lock.json` (`npm ci`). *(Lazy `Resend` init + `.env.example` `RESEND_API_KEY` resolved in `193785b`; silent `result.error` bug & `engines.node` resolved on `fix/email-and-vercel-build-warnings`.)*
5. **Rotate leaked credentials**: Rotate the PostgreSQL password hardcoded in `scripts/test-pooler-connection.js` and scrub committed DB/sandbox credentials from `scripts/` and `doc/`.
6. **Configure GitHub branch protection on `main`**: Require PRs, require `PR Checks / verify` status check, block force pushes and branch deletions.

## High
7. **Reconcile live Supabase DB migrations & RLS**: Apply `0005_remove_razorpay_columns.sql`, apply missing `0003`/`0004` composite indexes, sync `drizzle.__drizzle_migrations` + `meta/_journal.json`, and configure Postgres RLS policies.
8. **Fix Vercel Cron mismatch**: Align `vercel.json` (`/api/cron/cleanup`) with `src/app/api/cron/cleanup-pending-orders/route.ts` and support Vercel Cron `GET` + `Authorization: Bearer $CRON_SECRET`.
9. **Resolve `npm audit` advisories (56 total)**: Upgrade `next` (`14.1.0`) and `zod`, and remove unused `next-auth`, `csurf`, `express-rate-limit`, `helmet`, `date-fns`, and `@supabase/supabase-js`.
10. **Introduce automated test runner**: Request approval to install Vitest + Playwright and cover PhonePe webhook/status idempotency, COD stock locking, and auth/IDOR guards.

## Medium
11. **Fix remaining mobile, accessibility & admin UI regressions**: Enlarge cart touch targets (`cart/page.tsx`), fix WCAG contrast pairs (`rosegold`/`taupe`), and wire/remove `AdminNavbar` search/bell/settings. *(Resolved in `feat/unhide-pages-and-tabs`: exposed `<1024px` price/sort filters on `/products`, always-visible `ProductFormModal` image delete, `admin/users` theme tokens, `admin/reviews` `xl:mr-[30%]`, `Suspense` fallbacks, and `products/[id]` spinner color; resolved on `feat/category-card-images`: replaced all 5 homepage category icons and 3 homepage feature card icons with cohesive studio photography.)*
12. **Architectural & cart cleanup**: Replace `MAX("orderNumber") + 1` with a Postgres sequence, remove stale `"use Razorpay"` error text in `phonepe/{create,test}/route.ts`, fix `cartStore.clearCart()` to reset `selectedItems`, enforce `productStatus = 'active'` in `GET /api/products`, filter cancelled orders + set `verifiedPurchase` in `POST /api/reviews`, check `accountStatus` in `/api/auth/verify`, and remove dead files (`SearchBarEnhanced.tsx`, `csrf.ts`, `supabase.ts`, `admin/queries.ts`, `selectors.ts`, `scripts/test-{db,auth}.js`).

## Low
13. **Implement PhonePe TODOs, contact backend & minor cleanup**: Add failure email (`phonepe/webhook/route.ts`), centralized audit logging (`auditLog.ts`), real backend for `src/app/contact/page.tsx`, and remove redundant `jsconfig.json`.
