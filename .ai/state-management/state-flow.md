# State Flow

How initialization, storefront actions, checkout, and admin mutations update client state and re-render UI (Current).

## Key State Transitions

1. **Boot Hydration & Auth Verification**:
   - On client hydration, Zustand `persist` restores `auth-storage` (`user`, `lastVerified`) and `cart-storage` (`items`, `selectedItems`) from `localStorage`.
   - Hydration-sensitive components (`Navbar.tsx` `isClient`, `CheckoutPage.tsx` `mounted`) defer persisted UI badges/redirects until after mount to prevent React SSR mismatches.
   - `AuthInitializer` (`src/components/AuthInitializer.tsx`) calls `verifyAuth()` once on mount. If `lastVerified` is older than `VERIFICATION_CACHE_MS` (`5 min`), `GET /api/auth/verify` syncs `user` with the `auth_token` cookie (clearing state on `401`, preserving cached `user` on network failure).
2. **Cart Selection, Validation & Order Completion**:
   - `ProductDetailPage` calls `useCartStore.addItem()`, which inserts new items and auto-appends their ID to `selectedItems` (or clamps existing quantities to `item.stock`).
   - `CartPage` auto-selects all items if none are selected on initial mount (when `items.length > 0 && selectedItems.length === 0`), runs `POST /api/cart/validate` to populate `unavailableItems`, and blocks `/checkout` unless `user` is signed in and selected items are valid.
   - `CheckoutPage` filters `items` by `selectedItems`:
     - **COD**: `POST /api/orders` -> `saveAddressToAccount()` -> removes `selectedItems` + `deselectAllItems()` -> redirects to `/order-success?orderId=...`.
     - **PhonePe**: `POST /api/payment/phonepe/create` -> `saveAddressToAccount()` -> redirects browser to `paymentUrl`. Cart removal is deferred to `OrderSuccessPage`, which removes `selectedItems` and calls `deselectAllItems()` once `paymentStatus === 'completed'` (guarded by `cartSynced`).
3. **Admin URL -> SWR -> Optimistic Mutation Flow**:
   - Search inputs debounce (`400ms`), then call `updateRoute(..., resetPage=true)` (`router.replace(..., { scroll: false })`) to update URL `searchParams`.
   - Derived `queryString` updates the `useSWR` key (`/api/admin/{orders,products,reviews}?...`), fetching with `credentials: 'include'` and keeping SSR `fallbackData` / `keepPreviousData`.
   - Mutations (`handleStatusUpdate`, `handleApprove`, `handleDeleteProduct`) apply optimistic `mutate(updater, false)`, send `PUT`/`POST`/`DELETE`, and call `mutate()` to re-sync (rolling back to `previous` on failure).

## State Flow Diagram

```mermaid
flowchart TD
  LS[("localStorage<br/>auth-storage | cart-storage")] -->|Hydrate on mount| Stores["Zustand Stores (useAuthStore, useCartStore)"]
  Init["AuthInitializer / useAuth"] -->|"verifyAuth() if stale (>5m)"| VerifyAPI["GET /api/auth/verify"]
  VerifyAPI -->|"200 user / 401 clear"| Stores
  Shop["Add / Qty / Toggle Select"] --> Stores
  Stores -->|"uniqueProductIds"| Validate["POST /api/cart/validate"]
  Stores -->|"COD success or OrderSuccess verified"| Cleanup["removeItem(selected) + deselectAllItems()"]
  AdminFilter["Admin Search / Filter / Page"] -->|"Debounced router.replace"| URL["URL searchParams"]
  URL -->|"New SWR key"| SWR["useSWR + SSR fallbackData"]
  SWR -->|"fetch credentials:include"| AdminAPI["/api/admin/*"]
  AdminAPI -->|"Optimistic mutate() + revalidate"| SWR
```
