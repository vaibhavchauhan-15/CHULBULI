# Known Architecture Issues & Risks

Verified code violations, duplication, and structural risks ranked by severity. **Report only — do not fix during setup.**

## Critical
1. **Hardcoded `'your-secret-key'` JWT fallback across all 8 user API routes**
   - `src/app/api/user/{profile,password,deactivate,delete,addresses,addresses/[id],reviews,reviews/[id]}/route.ts` each define `const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'` and local `verifyToken()` without `issuer`/`audience` checks, bypassing `src/lib/auth.ts`.
   - `src/app/api/user/profile/route.ts` also carries an unused `bcrypt` import, and `src/app/api/user/password/route.ts` hashes with 10 salt rounds (`bcrypt.hash(..., 10)`) without calling `validatePassword()`.
2. **Resolved (`cleanup-pending-orders`) / Remaining (`/api/user/*`)**: `src/app/api/cron/cleanup-pending-orders/route.ts` now fails closed on missing `CRON_SECRET` and verifies tokens via `crypto.timingSafeEqual` (`fix/vercel-build-and-routing`). All 8 `src/app/api/user/*` routes still use `'your-secret-key'` fallback (tracked in item 1).
3. **Root `middleware.ts` ignored by Next.js 14 (`src/` directory)**
   - `middleware.ts` sits at repository root while the App Router is in `src/app/`, so Next.js does not compile it (`.next/server/middleware-manifest.json` has `"middleware": {}`). If moved to `src/middleware.ts` without exempting `/api/payment/phonepe/webhook` and `/api/cron/*`, production origin checks would reject server-to-server `POST`s (`403`) and throw on malformed `Origin`/`Referer` URLs without `try/catch`.
4. **Raw `pool.query` inside `db.transaction(async (tx) => ...)` breaks transaction atomicity**
   - `src/app/api/orders/route.ts`, `src/app/api/payment/phonepe/create/route.ts`, `src/app/api/payment/phonepe/status/route.ts`, and `src/app/api/payment/phonepe/webhook/route.ts` run `pool.query(...)` (a separate pooled connection) inside `db.transaction` callbacks. `SELECT ... FOR UPDATE` locks release immediately on auto-commit, and stock `UPDATE`s on `pool` do not roll back if `tx` fails.
5. **Client-trusted `userId`/`paymentStatus` & Checkout total mismatch**
   - `POST /api/orders` reads `userId` and `paymentStatus` directly from the JSON request body without verifying `auth_token` (allowing order attribution or `paymentStatus: 'completed'` spoofing), and `POST /api/payment/phonepe/create` reads `userId` from body without verifying `auth_token`.
   - Both endpoints compute `totalPrice` from `itemPrice * quantity` only, ignoring `shippingCost` and `gstAmount` shown in `src/app/checkout/page.tsx` (`subtotal + shipping + 3% GST`).
6. **Resolved on `main` (`193785b`, `3128621`) & `fix/vercel-build-and-routing`**: `src/lib/email.ts` lazily initializes `Resend` and checks `result.error`, `engines.node` was removed, and duplicate `pnpm-lock.yaml` / `pnpm-workspace.yaml` were deleted (`npm ci` via `package-lock.json` only).

## High
7. **Live Supabase database schema drift vs `src/lib/db/schema.ts`**
   - `"Order"` retains `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature` (`0005_remove_razorpay_columns.sql` is unapplied and missing from `migrations/meta/_journal.json`), `drizzle.__drizzle_migrations` only records `baseline_0004_slow_chronomancer`, and `0003`/`0004` composite indexes are missing in live `pg_indexes`.
8. **All 9 `public` Postgres tables have RLS disabled (`rowsecurity = false`)**
   - Verified in live DB while `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `src/lib/supabase.ts` exist in the codebase.
9. **Resolved on `fix/vercel-build-and-routing`**: Aligned `vercel.json` cron path to `/api/cron/cleanup-pending-orders`, added Vercel Cron `GET` + `Authorization: Bearer $CRON_SECRET` support with fail-closed secret handling, and removed the broken `/api/health` rewrite and `/admin` redirect.
10. **Order number race condition & PhonePe stale Razorpay error text**
    - `SELECT COALESCE(MAX("orderNumber"), 0) + 1` risks duplicate `orderNumber` under concurrent checkouts (no Postgres sequence).
    - `src/app/api/payment/phonepe/{create,test}/route.ts` still emit user-facing `"use Razorpay"` error/diagnostic messages after Razorpay removal.

## Medium
11. **Missing service layer outside `admin` & oversized client pages**
    - Storefront/checkout/user routes inline DB + business logic; `src/app/account/page.tsx` (1,418 lines) and `src/app/checkout/page.tsx` (1,284 lines) mix data fetching, form state, and markup.
12. **Inconsistent admin patterns, storefront queries & review guards**
    - `admin/reviews` and `admin/users` are client-only (`admin/users` repeats `useAuth({ requireAdmin: true })` under `AdminLayout`).
    - `GET /api/products` lacks `productStatus = 'active'` filtering and `search` query support; `POST /api/reviews` checks `orders.userId` without filtering cancelled/pending orders and leaves `verifiedPurchase = false` (unlike `/api/user/reviews`, which filters `orders.status = 'delivered'`).
13. **Duplication & dead files/dependencies**
    - Duplicate `getCloudinaryThumbnailUrl` in `src/lib/cloudinary.ts` and `src/lib/cloudinary-url.ts`.
    - Unused files: `src/components/SearchBarEnhanced.tsx` (calls broken `?search=` API), `src/lib/csrf.ts`, `src/lib/supabase.ts`, `src/lib/admin/queries.ts`, `src/store/selectors.ts`.
    - Unused npm packages: `next-auth`, `csurf`, `express-rate-limit`, `helmet`, `date-fns`; stale scripts: `scripts/test-db.js` (`@prisma/client`), `scripts/test-auth.js` (`node-fetch`).
    - `src/store/cartStore.ts` `clearCart()` clears `items: []` without resetting `selectedItems: []`.

## Low
14. **Redundant `jsconfig.json` & hardcoded public Firebase fallback**
    - `jsconfig.json` duplicates `tsconfig.json`; `src/lib/firebase.ts` embeds fallback client config; `src/app/contact/page.tsx` simulates form submission with `setTimeout`.
