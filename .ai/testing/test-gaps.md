# Test Gaps (Ranked by Risk)

Repository currently has **0% automated test coverage** (no unit, integration, or E2E suite).

## Critical
1. **PhonePe payment creation, webhook `403` middleware interaction, signature verification & idempotent stock deduction**
   - *Files*: `middleware.ts`, `src/lib/phonepe.ts`, `src/app/api/payment/phonepe/{create,status,webhook}/route.ts`, `src/app/order-success/page.tsx`.
   - *Risk*: Production webhooks rejected with `403`, duplicate stock deduction, or orders stuck in `pending_payment`.
2. **COD checkout atomicity, client-body spoofing & GST/shipping total parity**
   - *Files*: `src/app/api/orders/route.ts`, `src/app/checkout/page.tsx`.
   - *Risk*: Non-atomic `pool.query` overselling stock, `userId`/`paymentStatus` tampering, `orderNumber` race collisions, and UI vs charged amount discrepancy.
3. **Auth, JWT fallback & ownership isolation**
   - *Files*: `src/lib/auth.ts`, `src/lib/admin/auth.ts`, `src/lib/middleware.ts`, `src/app/api/auth/*`, `src/app/api/user/*`.
   - *Risk*: Forged `'your-secret-key'` JWT acceptance, weak password updates, deactivated sessions remaining valid in `/api/auth/verify`, or IDOR regressions.

## High
4. **Admin services, order transition rules & upload constraints**
   - *Files*: `src/lib/services/admin/*.service.ts`, `src/app/api/admin/upload/route.ts`.
   - *Risk*: Invalid status transitions on failed orders, broken `?force=true` cascading deletes, or bypassed 5MB/MIME upload limits.
5. **Abandoned order cleanup cron (`vercel.json` + `/api/cron/cleanup-pending-orders`)**
   - *Risk*: Uncancelled stale `pending_payment` orders or unauthorized cleanup when `CRON_SECRET` is unset.
6. **Build smoke check with and without optional external keys** (`npm run build`, `src/lib/email.ts`)
   - *Risk*: Silent build regressions prior to Vercel deployment.

## Medium
7. **Cart validation, `clearCart()`, and multi-tab auth sync** (`src/app/api/cart/validate/route.ts`, `src/store/{cart,auth}Store.ts`)
   - *Risk*: Quantity exceeding stock, stale cart prices/discounts, or leftover `selectedItems`.
8. **Verified-purchase review eligibility & sanitization** (`src/app/api/reviews/route.ts`, `src/app/api/user/reviews/*`)
   - *Risk*: Cancelled-order buyers posting reviews or XSS persistence on review `PUT`.

## Low
9. **Responsive & accessibility UI regression checks (`320px`–`1440px`)** (`src/app/products/page.tsx`, `cart/page.tsx`, `ProductFormModal.tsx`, `AdminUsersPage`)
   - *Risk*: Unreachable mobile filters, undersized touch targets, and contrast/focus regressions.
