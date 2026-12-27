# Reliability, Error Handling, Logging & Scaling

## Error Handling & Resilience (Current)
- **Database Helpers (`src/lib/db/client.ts`)**: `withDatabase()` wraps query errors with connection-failure diagnostics; `checkDatabaseConnection()` powers `GET /api/health` (`503` on failure).
- **Service Errors (`src/lib/services/service-error.ts`)**: Admin routes catch `ServiceError` and map status codes via `getServiceErrorStatus(error, 500)`.
- **React Error Boundaries**: Root `src/app/layout.tsx` wraps the app in `src/components/ErrorBoundary.tsx`; every `/admin/*` segment adds `error.tsx` rendering `AdminPageErrorFallback.tsx`. Storefront segments (`/products`, `/cart`, `/checkout`, `/account`) lack segment-level `error.tsx`.
- **Non-Blocking Email (`src/lib/email.ts`)**: `sendOrderConfirmationEmail()` catches Resend errors internally and callers attach `.catch()`, preventing email failures from aborting order creation or payment verification.
- **Resend Startup Failure**: Top-level `new Resend(process.env.RESEND_API_KEY)` throws at module load if the key is missing, breaking `next build` and any cold-start route importing `email.ts`.

## Transactional Atomicity, Retries & Idempotency
- **Broken Transaction Boundary (`pool.query` inside `db.transaction`)**:
  - `POST /api/orders`, `POST /api/payment/phonepe/create`, `GET /api/payment/phonepe/status`, and `POST /api/payment/phonepe/webhook` execute `pool.query(...)` inside `db.transaction(async (tx) => ...)`. Because `pool.query` acquires a separate pooled connection, `SELECT ... FOR UPDATE` row locks auto-commit and release immediately, and stock `UPDATE`s on `pool` do not roll back if `tx` aborts.
- **Payment Idempotency**:
  - Both `webhook/route.ts` and `status/route.ts` gate completion on `UPDATE "Order" SET paymentStatus='completed', status='placed' WHERE id = $1 AND paymentStatus = 'pending' RETURNING id`, preventing double stock deduction and duplicate confirmation emails when webhook and polling race.
- **PhonePe OAuth & Payment Retries (`src/lib/phonepe.ts`)**:
  - `getPhonePeToken()` caches `access_token` in module memory with a 5-minute pre-expiry buffer. `createPhonePeOrder()` retries `getPhonePeToken(true)` once on token failure and once on `401` / `UNAUTHORIZED` from `/checkout/v2/pay`.
- **Webhook Audit & Abandoned Order Cleanup**:
  - Every inbound webhook inserts a `WebhookLog` row (`pending` -> `processed` / `failed`, tracking `lastError`); the legacy retry endpoint `/api/admin/webhooks/retry` was removed in cleanup.
  - `src/app/api/cron/cleanup-pending-orders/route.ts` cancels `pending_payment` orders older than 30 min (PhonePe session expires at 20 min), but `vercel.json` points to `/api/cron/cleanup` and Vercel Cron sends `GET` with `Bearer`.

## Offline Behavior & Caching Summary
- **Offline**: No service worker, offline mutation queue, or background sync exists. Persisted Zustand cart/auth metadata stays readable offline, `verifyAuth()` preserves cached `user` on network error, and all API writes fail immediately.
- **Caching**: See `.ai/state-management/caching.md` for full TTL/invalidation matrix (HTTP `Cache-Control`, SWR, Next.js `unstable_cache`, and isolate maps).

## Logging & Scaling Bottlenecks
- **Logging**: `src/lib/logger.ts` (JSON structured logger) is only used in `/api/products`; most routes use `console.log`/`console.error`. `src/lib/auditLog.ts` logs `[AUDIT]` to console only (`TODO`s for external log sink/DB storage), and `next.config.js` strips `console.*` (`compiler.removeConsole`) in production!
- **Top Scaling Bottlenecks**:
  1. **Per-isolate server state**: `rateLimitStore` (`rateLimit.ts`), `cachedToken` (`phonepe.ts`), and `dashboardMemoryCache` (`dashboard.ts`) are isolated per Vercel serverless instance (rate limits and caches reset/diverge across warm containers).
  2. **Non-atomic `orderNumber` generation**: `SELECT COALESCE(MAX("orderNumber"), 0) + 1 FROM "Order"` risks unique/duplicate collisions under concurrent checkouts (needs a Postgres `SEQUENCE`).
  3. **Unpaginated `GET /api/products` & client-side search**: When `limit` is omitted, `/api/products` loads the entire `"Product"` table and filters search terms in the browser.
  4. **Missing composite indexes in live Postgres**: `0003`/`0004` composite indexes (`Order_status_createdAt_idx`, `Product_category_featured_idx`, `Product_productStatus_createdAt_idx`, `Review_approved_createdAt_idx`) are absent in live `pg_indexes`.
