# Critical Paths

High-risk customer and operator journeys mapped to code paths and current automated coverage (`None` across all paths today).

| Critical Journey | End-to-End Code Path | Mandatory Invariants to Verify | Automated Test Today |
| --- | --- | --- | --- |
| **1. Email Signup & Login** | `/signup`, `/login` -> `POST /api/auth/{signup,login}` -> `src/lib/auth.ts` -> `useAuthStore` | Reject extra signup keys (`role` injection -> `400`), enforce password strength, return generic `401` on bad login, block `deleted` (`403`), reactivate `deactivated`, set `HttpOnly` `auth_token` | None (`scripts/test-signup.js` manual only) |
| **2. Google OAuth & Account Linking** | `GoogleSignInButton.tsx` -> `POST /api/auth/google` -> `src/lib/firebase-admin.ts` | Verify Firebase ID token (`401` on invalid), link existing email account to `googleId`, create passwordless customer, enforce `deleted` block | None (`test:firebase-admin` checks SDK init only) |
| **3. Catalog Browse & Cart Validation** | `page.tsx`, `products/page.tsx`, `cart/page.tsx` -> `GET /api/products*`, `POST /api/cart/validate` | Apply category/price/sort queries, expose filters on mobile/tablet, flag missing or `stock <= 0` items before checkout | None |
| **4. COD Checkout & Stock Deduction** | `checkout/page.tsx` -> `POST /api/orders` -> `sendOrderConfirmationEmail` | Recompute authoritative total on server, lock & deduct stock atomically in a single DB transaction, enforce auth/user identity, send non-blocking email | None |
| **5. PhonePe Payment + Webhook + Polling** | `checkout/page.tsx` -> `/api/payment/phonepe/create` -> `webhook/route.ts` & `status/route.ts` -> `order-success/page.tsx` | Enforce `>= ₹1`, allow webhook `POST` through `middleware.ts`, verify `SHA256` signature (`401`), ensure atomic `pending -> completed` idempotency so stock deducts once & cart clears after verify | None (manual scripts only) |
| **6. Abandoned Order Cleanup** | Vercel Cron -> `GET`/`POST /api/cron/cleanup-pending-orders` | Fail closed without `CRON_SECRET`, cancel `pending_payment` orders > 30m old, align `vercel.json` path & HTTP method | None |
| **7. Customer Account, Addresses & Reviews** | `account/page.tsx`, `products/[id]/page.tsx` -> `/api/user/*`, `POST /api/reviews` | Reject weak/unsigned JWTs (`verifyToken()`), enforce user ownership on addresses/reviews, require delivered/valid purchase for reviews, sanitize edits | None |
| **8. Admin Catalog, Orders & Moderation** | `src/app/admin/*` -> `requireServerAdmin()` -> `/api/admin/*` -> `src/lib/services/admin/*` | Redirect/deny non-admins (`401`/`403`), enforce upload MIME/5MB/10-file limits, block non-cancelled updates on failed-payment orders, prevent admin self-demotion/self-delete | None |
