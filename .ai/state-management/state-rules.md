# State Management Rules

Rules derived from `src/store/`, `src/hooks/`, `src/components/admin/`, and `src/app/` (Current). **Never add another state library (Redux, Jotai, MobX, TanStack Query) without explicit user approval.**

## State Placement Rules

| State Kind | Approved Mechanism | Rules & Reference |
| --- | --- | --- |
| **Local UI & Form Inputs** | React `useState` / `useReducer` | Keep modal open/close flags, form fields, loading spinners, and local validation errors inside the owning component (`CheckoutPage`, `ProductFormModal`). |
| **Filters, Sort, Pagination & Period** | URL `searchParams` (`useSearchParams`) | Store shareable filters (`page`, `limit`, `search`, `category`, `status`, `approved`, `period`) in the URL via `router.replace(..., { scroll: false })` so SSR props and SWR keys match (`AdminOrdersClient.tsx`, `AdminProductsClient.tsx`). |
| **Admin Server Collections** | Server Component props + `useSWR` | Fetch initial page in `src/app/admin/*/page.tsx` via `src/lib/services/admin/` and pass `fallbackData` to `useSWR` with `{ credentials: 'include', revalidateOnFocus: false }`. Call `mutate()` after mutations. |
| **Customer Server Data** | `fetch(..., { credentials: 'include', cache: 'no-store' })` | Fetch inside `useEffect` with `AbortController` cleanup (`AccountPage`, `CheckoutPage`). Never mirror DB collections (orders, addresses, products, users) into Zustand. |
| **Global Client Session & Cart** | `useAuthStore` & `useCartStore` (`src/store/`) | Restrict Zustand to cross-page client auth snapshot and shopping cart. Use granular selectors (`useAuthStore((s) => s.user)` or `useCartStore((s) => s.items)`) to limit re-renders. |

## Mandatory Safeguards
1. **SSR Hydration Safety**: Wrap any JSX or redirect reading persisted `localStorage` Zustand state (`user`, `items`, `selectedItems`) behind a mounted client flag (`isClient` in `Navbar.tsx`, `mounted` in `CheckoutPage.tsx`).
2. **Never Store Secrets or Raw Tokens in `localStorage`**: `useAuthStore.setAuth(user, null)` must keep `token: null`; session authentication relies strictly on the `HttpOnly` `auth_token` cookie.
3. **Never Trust Client State on the Server**: Server handlers must never trust client-supplied `userId`, `role`, `price`, `discount`, `paymentStatus`, or totals — derive `userId` from `verifyToken()`, role from `requireServerAdmin()`/`authMiddleware()`, and prices/stock from Postgres.
4. **Clean Up Cart & Auth State Together**: When clearing the cart, reset both `items` and `selectedItems` (`clearCart()` currently omits `selectedItems: []`).

## Proposed Cleanup (Requires Approval When Changing App Code)
- Migrate `src/app/admin/users/page.tsx` from local `useState` + `useEffect` to SSR + URL `searchParams` + `useSWR` matching `AdminOrdersClient`/`AdminProductsClient`.
- Reconcile `clearCart()` in `src/store/cartStore.ts` to also reset `selectedItems: []`, and sync fresh prices/stock from `/api/cart/validate`.
