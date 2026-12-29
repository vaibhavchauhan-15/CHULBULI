# Security Testing

Required verification checks for auth, authorization, input sanitization, webhook integrity, secret hygiene, and dependencies.

## 1. Authentication, Authorization & Access Control Checks
- **JWT Verification Parity (`/api/user/*`)**: Verify forged JWTs signed with `'your-secret-key'` or missing `issuer`/`audience` are rejected (`401`), and missing `JWT_SECRET` fails closed across all 8 `/api/user/*` routes (currently **vulnerable**).
- **Cron Auth (`/api/cron/cleanup-pending-orders`)**: Verify requests with `'your-secret-key'` or unset `CRON_SECRET` return `401`/`500` rather than cancelling orders (fixed on `fix/vercel-build-and-routing`).
- **Admin Isolation**: Verify unauthenticated requests (`401` API / `/login` SSR redirect) and `customer`-role requests (`403` API / `/` SSR redirect) are blocked across every `/admin/*` page and `/api/admin/*` route (`dashboard`, `orders`, `products`, `reviews`, `users`, `upload`).
- **IDOR & Order Tampering**:
  - Test cross-user `PUT`/`DELETE` on `/api/user/addresses/[id]` and `/api/user/reviews/[id]` (`404`).
  - Test `POST /api/orders` and `POST /api/payment/phonepe/create` with spoofed `userId`, `paymentStatus: 'completed'`, or client `price` — verify server derives `userId` from `verifyToken()`, enforces `'pending'` payment status, and computes prices/shipping/GST server-side (currently `userId`/`paymentStatus` tampering is **unblocked** on `/api/orders`).
- **Middleware Origin & Webhook Routing (`middleware.ts`)**: Verify production `POST` without `Origin`/`Referer` returns `403` on browser-only endpoints while permitting signed PhonePe webhooks (`POST /api/payment/phonepe/webhook`) and authenticated cron calls.

## 2. Input Validation & Webhook Integrity
- Test `sanitizeHtml` / `sanitizeText` / `sanitizeOrderData` / `sanitizeReviewData` (`src/lib/validation.ts`) against `<script>`, `javascript:`, and `on*=` payloads, invalid 10-digit phones (`^[6-9][0-9]{9}$`), and invalid 6-digit pincodes (`^[1-9][0-9]{5}$`).
- Verify `POST /api/auth/signup` rejects extra keys (`role: 'admin'` -> `400`).
- Verify `POST /api/admin/upload` rejects `> 10` files, `> 5MB`, and non-JPEG/PNG/WebP types.
- Verify `POST /api/payment/phonepe/webhook` returns `401` when `Authorization` is absent or mismatches `SHA256(username:password)` and handles duplicate `checkout.order.completed` deliveries idempotently without double-deducting stock.

## 3. Secret Scanning & Dependency Audit
- **Tracked Env Check**: `git ls-files ".env*"` -> must return only `.env.example`.
- **Credential Scan (`git grep -n -E "postgresql://[^$]|PRIVATE KEY|API_SECRET|CLIENT_SECRET"`)**:
  - **Active Leaks Found**: `scripts/test-pooler-connection.js` (hardcoded Postgres connection string with password); `scripts/phonepe-verification-checklist.js`, `scripts/verify-phonepe-production.js`, and `doc/PHONEPE-PRODUCTION-DEPLOYMENT.md` (sandbox credentials). Rotate leaked DB/sandbox secrets and scrub files/history.
- **Recorded `npm audit` Baseline (`2026-12-27`)**:
  - Exit `1`: **56 vulnerabilities** (`3 low`, `20 moderate`, `27 high`, `6 critical`).
  - Notable flagged packages: `next@14.1.0` (includes middleware authorization bypass `GHSA-f82v-jwr5-mffw`), `next-auth` (critical, unused), `protobufjs` (critical), `proxy-addr` (critical), `websocket-driver` (critical), `zod` (high).
