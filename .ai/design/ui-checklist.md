# UI State Checklist

Verify all 5 UI states plus responsive and accessibility baselines on every new or modified screen.

## 1. Loading State
- [ ] Route-level `loading.tsx` skeleton exists for dynamic/heavy segments (matching `src/app/{products,cart,checkout,account,admin}/loading.tsx`).
- [ ] Inline skeletons use theme tokens (`bg-pearl`, `bg-sand`, `bg-champagne`, `AdminLoadingSkeleton`) — never undefined `.card` or `bg-gray-200`.
- [ ] Submit/mutation buttons disable during async flight (`disabled={loading}`) and show spinner + progress label (`Placing Order...`, `Saving...`) to prevent duplicate POSTs.

## 2. Empty State
- [ ] Clear icon (`react-icons`), plain-language message explaining why the list/cart is empty, and a primary CTA to recover (e.g., `Explore Collection` on `/cart`, `Clear search` on `/` and `/products`).

## 3. Error State
- [ ] Admin routes provide segment `error.tsx` wrapping `AdminPageErrorFallback.tsx`; critical storefront segments handle fetch failures gracefully without crashing to root `ErrorBoundary.tsx`.
- [ ] Inline errors use `role="alert"` or `toast.error(...)` with actionable guidance and preserve unsaved user form inputs.

## 4. Offline / Network Failure State
- [ ] Every `fetch()` wraps network/JSON rejections in `try/catch` (ignoring `AbortError` on unmount), shows a clear retry/connectivity message (`toast.error` or banner), and never wipes unsaved cart or form state.

## 5. Success State
- [ ] Explicit visual confirmation via `toast.success(...)` (add to cart, login, admin CRUD) or dedicated confirmation screen (`/order-success`) after server confirmation.
- [ ] Client caches refresh immediately (`mutate()` for SWR, `fetchData(tab, { force: true })` or local state update in `/account`, `removeItem` + `deselectAllItems()` after confirmed order).

## 6. Mobile, Responsive & A11y Gate
- [ ] Verified at `320px`, `360px`, `768px`, `1024px`, and `1440px` (portrait & landscape) with zero horizontal overflow.
- [ ] All interactive targets `>= 48x48 px`, no hover-only actions, WCAG 2.2 AA contrast (`>= 4.5:1`), visible keyboard focus rings, and `isClient`/`mounted` guards around `localStorage` reads.
