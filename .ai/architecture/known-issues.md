# Known Architecture Issues & Risks

Verified code violations, duplication, and structural risks ranked by severity. **Report only — do not fix during setup.**

## Critical
1. **Hardcoded `'your-secret-key'` JWT fallback across all 8 user API routes**
   - `src/app/api/user/{profile,password,deactivate,delete,addresses,addresses/[id],reviews,reviews/[id]}/route.ts` each define `const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'` and local `verifyToken()` without `issuer`/`audience` checks, bypassing `src/lib/auth.ts`.
   - `src/app/api/user/profile/route.ts` also carries an unused `bcrypt` import, and `src/app/api/user/password/route.ts` hashes with 10 salt rounds (`bcrypt.hash(..., 10)`) without calling `validatePassword()`.
2. **Hardcoded fallback cron secret**
   - `src/app/api/cron/cleanup-pending-orders/route.ts` uses `process.env.CRON_SECRET || 'your-secret-key'` on both `POST` and `GET`.
3. **Production `middleware.ts` blocks server-to-server `POST` webhooks & cron calls**
   - `middleware.ts` rejects ALL `POST`/`PUT`/`DELETE`/`PATCH` requests in `NODE_ENV === 'production'` unless `Origin` or `Referer` matches `Host` (only `/api/health` is exempt). It also calls `new URL(origin)` without `try/catch`. PhonePe server-to-server webhooks (`POST /api/payment/phonepe/webhook`) and external cron callers without matching `Origin`/`Referer` will receive `403 Invalid request origin`.
4. **Raw `pool.query` inside `db.transaction(async (tx) => ...)` breaks transaction atomicity**
   - `src/app/api/orders/route.ts`, `src/app/api/payment/phonepe/create/route.ts`, `src/app/api/payment/phonepe/status/route.ts`, and `src/app/api/payment/phonepe/webhook/route.ts` run `pool.query(...)` (a separate pooled connection) inside `db.transaction` callbacks. `SELECT ... FOR UPDATE` locks release immediately on auto-commit, and stock `UPDATE`s on `pool` do not roll back if `tx` fails.
5. **Client-trusted `userId`/`paymentStatus` & Checkout total mismatch**
   - `POST /api/orders` reads `userId` and `paymentStatus` directly from the JSON request body without verifying `auth_token` (allowing order attribution or `paymentStatus: 'completed'` spoofing), and `POST /api/payment/phonepe/create` reads `userId` from body without verifying `auth_token`.
   - Both endpoints compute `totalPrice` from `itemPrice * quantity` only, ignoring `shippingCost` and `gstAmount` shown in `src/app/checkout/page.tsx` (`subtotal + shipping + 3% GST`).
6. **Resolved on `main` (`193785b`) & `fix/email-and-vercel-build-warnings`**: `src/lib/email.ts` now lazily initializes `Resend` inside `getResendClient()` (unblocking `npm run build` without `RESEND_API_KEY`) and checks `result.error` on `resend.emails.send()`. Remaining build hygiene item: duplicate `pnpm-lock.yaml` / `pnpm-workspace.yaml` committed in `fe045ad` / `47d7f6a` alongside `package-lock.json`.

## High
7. **Live Supabase database schema drift vs `src/lib/db/schema.ts`**
   - `"Order"` retains `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature` (`0005_remove_razorpay_columns.sql` is unapplied and missing from `migrations/meta/_journal.json`), `drizzle.__drizzle_migrations` only records `baseline_0004_slow_chronomancer`, and `0003`/`0004` composite indexes are missing in live `pg_indexes`.
8. **All 9 `public` Postgres tables have RLS disabled (`rowsecurity = false`)**
   - Verified in live DB while `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `src/lib/supabase.ts` exist in the codebase.
9. **Vercel Cron mismatch**
   - `vercel.json` schedules `/api/cron/cleanup` (`0 0 * * *`), whereas the route file is `src/app/api/cron/cleanup-pending-orders/route.ts` (and Vercel Cron sends `GET` with `Authorization: Bearer $CRON_SECRET`, whereas this handler requires `POST` Bearer or `GET ?token=`).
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
