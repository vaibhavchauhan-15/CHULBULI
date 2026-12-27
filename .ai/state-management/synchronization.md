# State Synchronization

How client, multi-tab, payment, and server states stay synchronized, plus current gaps (Current).

## Client & Cross-Tab Synchronization
- **Client Platforms**: Single Next.js web application (`src/app/`). No mobile app or WebSocket/Realtime sync exists (`src/lib/supabase.ts` is unused).
- **Single-Tab Auth Deduplication**: `src/store/authStore.ts` stores a module-level `verificationPromise` so simultaneous mounts (`AuthInitializer` + `useAuth`) share one `/api/auth/verify` request.
- **Cross-Tab Sync Gap**: Zustand `persist` does **not** subscribe to `window` `storage` events. Logging out or switching accounts in one browser tab leaves stale `user` in other open tabs until `VERIFICATION_CACHE_MS` (5 min) expires on reload or an API call returns `401`, and `cart-storage` is shared across user accounts on the same browser profile.

## Cart Snapshot vs Authoritative Server State
- `useCartStore` caches product `price`, `discount`, `stock`, and `image` at add-to-cart time.
- `CartPage` and `CheckoutPage` call `POST /api/cart/validate` with `productIds` to flag deleted or `stock <= 0` / `productStatus === 'out_of_stock'` items.
- **Sync Gaps**:
  1. `/api/cart/validate` does **not** check if `cartItem.quantity > currentStock`, and `CartPage`/`CheckoutPage` do **not** refresh stale `price`, `discount`, or `stock` in `cartStore` if an admin edits a product while it sits in the cart.
  2. Authoritative price and stock checks execute server-side during `POST /api/orders` and `POST /api/payment/phonepe/create` (note `pool.query` transaction-boundary issue in `.ai/system-design/reliability.md`).
  3. On `CheckoutPage`, UI displays `subtotal + shipping + 3% GST`, whereas `POST /api/orders` and `POST /api/payment/phonepe/create` only charge/record `subtotal` (see `.ai/architecture/known-issues.md`).

## Offline Behavior, Payment Convergence & Conflicts
- **Offline Writes**: Not supported — no offline queue or service worker exists. Mutations fail with toast/inline error banners while preserving unsaved checkout/account form state.
- **Offline Auth Verify**: On network failure (`catch`), `authStore.verifyAuth()` preserves existing cached `user` and sets `isInitialized: true` so transient offline glitches don't sign users out.
- **PhonePe Webhook vs Status Polling Convergence**:
  - PhonePe asynchronous `POST /api/payment/phonepe/webhook` and `/order-success` client polling (`GET /api/payment/phonepe/status`, up to 10 polls x 3s = 30s) converge via an atomic `WHERE paymentStatus = 'pending'` update so only the first winner deducts stock and triggers the confirmation email.
- **Admin Concurrency**: No ETags, `updatedAt` checks, or optimistic locking exist on `/api/admin/{products,orders,reviews,users}`; concurrent admin updates follow last-write-wins, followed by SWR `mutate()`.
