# API Contracts

Unversioned Next.js REST endpoints under `/api/*` (`src/app/api/`). Called by the web UI (`src/app/`, `src/components/`, `src/store/`) except PhonePe webhooks, cron, and health checks. No mobile client exists.

## Global Request & Error Conventions
- **Payloads**: `application/json` (except `POST /api/admin/upload` using `multipart/form-data`).
- **Standard Error Shape**: `{ error: string, details?: any, code?: string, suggestion?: string }` with HTTP `400`, `401`, `403`, `404`, `405`, `429` (`Retry-After`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`), `500`, `503`.

## Public, Auth & Storefront Endpoints

| Method & Path | Auth / Rate Limit | Request Body / Query | Response Shape & Caching |
| --- | --- | --- | --- |
| `GET /api/health` | Public | — | `200` `{ status: "healthy", database: { connected, latency }, environment, timestamp }` (`503` if DB unreachable) |
| `GET /api/products` | Public (`api`: 100/1m) | `category`, `minPrice`, `maxPrice`, `sort` (`latest\|price-asc\|price-desc\|rating`), `featured` (`true`), `limit` (`1–100`) | Product summary array (`id, name, price, basePrice, discount, category, images, thumbnailImage, stock, featured, isNewArrival`); omits `search` & `productStatus` filters; `public, s-maxage=60, swr=300` |
| `GET /api/products/[id]` | Public (`api`: 100/1m) | Path `id` | `Product` + approved `reviews` (`user: { id, name }`) + `averageRating`; `public, s-maxage=120, swr=600` |
| `POST /api/cart/validate` | Public | `{ productIds: string[] }` | `{ valid: boolean, unavailableProductIds: string[], unavailableProducts: [{ id, name, reason }] }` |
| `POST /api/auth/signup` | Public (`auth`: 5/15m) | `{ name, email, password }` (extra fields -> `400`) | `201` `{ success: true, user }` + `Set-Cookie: auth_token` (7d) |
| `POST /api/auth/login` | Public (`auth`: 5/15m) | `{ email, password }` | `200` `{ success: true, user }` + `auth_token`; `403` if `deleted`; reactivates `deactivated` |
| `POST /api/auth/google` | Public (`auth`: 5/15m) | `{ idToken }` (Firebase ID token; `GET` -> `405`) | `200` `{ success: true, user }` + `auth_token`; links existing email or creates user; reactivates `deactivated` |
| `GET /api/auth/verify` | Cookie `auth_token` | — | `200` `{ success: true, user }`, `private, max-age=300, swr=60`; `401` deletes `auth_token` |
| `POST /api/auth/logout` | Optional cookie | — | `200` `{ success: true, message }`, expires `auth_token` (`maxAge: 0`) |
| `POST /api/orders` | Public *(reads body `userId`!)* | `{ items: [{ productId, quantity }], customerName, customerEmail, customerPhone, addressLine1, addressLine2?, city, state, pincode, userId?, paymentMethod?, paymentStatus? }` | `200` created `Order` + `orderItems` (`totalPrice` sums item prices only, ignoring `shippingCost`/`gstAmount`) |
| `GET /api/orders` | Cookie `auth_token` | — | Array of user's `Order`s (`id, totalPrice, status, address*, createdAt` + `orderItems` + `product.name`; omits `orderNumber`); `private, max-age=30, swr=120` |
| `POST /api/reviews` | Cookie `auth_token` (`api`) | `{ productId, rating (1–5 int), comment (10–1000) }` | `200` `{ success: true, review }` (`approved: false`; requires prior order with `productId`, max 1/product/user) |

## Customer Account Endpoints (`/api/user/*`, Cookie `auth_token`)

| Method & Path | Request Body / Params | Response & Behavior |
| --- | --- | --- |
| `GET` / `PUT /api/user/profile` | `PUT`: `{ name?, mobile? (10 digits), dateOfBirth?, photoUrl? }` | `GET`: user profile fields; `PUT`: `{ message, user }` |
| `GET` / `POST /api/user/addresses` | `POST`: `{ label, fullName, mobile, addressLine1, addressLine2?, city, state, pincode, isDefault? }` | `GET`: addresses ordered by `isDefault desc, createdAt desc`; `POST`: `{ message, address }` |
| `PUT` / `DELETE /api/user/addresses/[id]` | Path `id`; `PUT`: partial address fields | Scoped to `userId`; unsets sibling `isDefault` when true; `404` if not owned/found |
| `GET /api/user/reviews` | — | `{ reviews, pendingReviews }` (`pendingReviews` checks `orders.status = 'delivered'`); `private, max-age=30, swr=120` |
| `PUT` / `DELETE /api/user/reviews/[id]` | Path `id`; `PUT`: `{ rating? (1–5), comment? (>=10 chars) }` | `PUT` resets `approved: false`; `DELETE` removes owned review (`404` if not owned) |
| `PUT /api/user/password` | `{ currentPassword, newPassword (>= 8 chars) }` | Verifies current password (`401` mismatch), blocks OAuth accounts (`400`), hashes with bcrypt (`10` rounds) |
| `POST /api/user/deactivate` | — | Sets `accountStatus = 'deactivated'`, `deactivatedAt = now()`, clears `auth_token` |
| `DELETE /api/user/delete` | — | Deletes `Address` & `Review` rows, anonymizes `User` (`accountStatus = 'deleted'`), preserves `Order`s, clears `auth_token` |

## Payment, Cron & Admin Endpoints

| Method & Path | Auth / Rate Limit | Request / Query | Response / Behavior |
| --- | --- | --- | --- |
| `POST /api/payment/phonepe/create` | Public (`10/5m`) | Order payload (`items`, shipping address, optional `userId`) | Creates `pending_payment` order (min `₹1`), calls `/checkout/v2/pay`, returns `{ success, paymentUrl, checkoutScriptUrl, orderId, merchantOrderId, transactionId }` |
| `GET /api/payment/phonepe/status` | Public (`30/1m`) | `merchantOrderId` or `orderId`, `details?`, `errorContext?` | Reads DB; if `pending`, queries PhonePe status API and atomically completes + deducts stock or marks `failed` |
| `POST /api/payment/phonepe/webhook` | `SHA256(user:pass)` | PhonePe v2 JSON (`event`, `payload.merchantOrderId`, `payload.state`) | Logs `WebhookLog`; completes (`COMPLETED`) or fails (`FAILED`) atomically (`OPTIONS` CORS open; note `middleware.ts` `403` risk in prod) |
| `GET /api/payment/phonepe/verify-env` | Public | — | Non-secret PhonePe config/URL check (`no-store`); `GET /api/payment/phonepe/test` returns `404` in production |
| `POST` / `GET /api/cron/cleanup-pending-orders` | `CRON_SECRET` Bearer (`POST` / Vercel Cron `GET`) / `?token=` (`GET` preview) | — | Fails closed (`500`) if `CRON_SECRET` unset; cancels (`POST` or `GET` Bearer) or previews (`?preview=true` or `?token=`) `pending_payment` orders > 30m old |
| `GET /api/admin/dashboard` | Admin (`authMiddleware`, `60/1m`) | `period` (`1D\|7D\|1M\|3M\|1Y\|ALL`) | KPI summary (`totalSales`, growth %, `categoryPerformance`, `topRevenueProducts`, `stockStatus`, `recentOrders`, `usersBy*`); `private, max-age=180` |
| `/api/admin/products` (+ `[id]`) | Admin (`authMiddleware`) | `GET`: `page, limit, search, category, status`; `POST`/`PUT`: product payload; `DELETE`: `?force=true` | `GET` `{ products, pagination }`; `POST` `201` `{ success, product }`; `PUT` updates DTO; `DELETE` blocks if ordered unless `force=true` |
| `/api/admin/orders` (+ `[id]`) | Admin (`authMiddleware`) | `GET`: `page, limit, search, status`; `PUT`: `{ status: placed\|packed\|shipped\|delivered\|cancelled }` | Paginated orders DTO (`paymentStatus === 'failed'` normalized as `'cancelled'`); rejects non-cancelled updates on failed payments (`400`) |
| `/api/admin/reviews` (+ `[id]`) | Admin (`authMiddleware`) | `GET`: `page, limit, search, approved`; `PUT`: `{ approved: boolean }` | Paginated reviews, approval toggle (`400` if non-boolean), and deletion |
| `/api/admin/users` (+ `[id]`) | Admin (`authMiddleware`) | `GET`: `page, limit, search, role, provider, sortBy, sortOrder`; `PUT`: `{ role?, name? }` | Paginated user DTO + detail stats (`totalOrders`, `totalReviews`, `totalSpent`); blocks self-demotion and self-delete (`400`) |
| `POST /api/admin/upload` | Admin (`authMiddleware`) | `FormData` `images` (1–10 files, `<= 5MB`, JPEG/PNG/WebP) | `{ success: true, urls: string[], count }` |
