# Code Conventions

Verified patterns observed in `src/` (Current), plus clean targets where existing files diverge (Proposed).

## Pages & Route Segments
- **Storefront / Customer Page (`src/app/<route>/page.tsx`)**
  - `'use client'` page composing `<Navbar />` + `<main>` + `<Footer />`, reading `useAuthStore`/`useCartStore`, and calling `/api/*` with `AbortController`.
  - Pair heavy routes with `loading.tsx` skeletons.
  - *Example*: `src/app/products/page.tsx` + `src/app/products/loading.tsx`.
- **Static / Policy Page (`src/app/<policy>/page.tsx`)**
  - Server Component exporting Next.js `metadata` and rendering semantic policy sections with theme tokens.
  - *Example*: `src/app/help/page.tsx`.
- **Admin Page (`src/app/admin/<feature>/page.tsx`)**
  - Runs under `src/app/admin/layout.tsx` (`requireServerAdmin()`).
  - Preferred pattern: async Server Component reading `searchParams`, calling `src/lib/services/admin/*.service.ts`, passing `initial*` props to a client view in `src/components/admin/`, and pairing with `error.tsx` using `AdminPageErrorFallback`.
  - *Example*: `src/app/admin/orders/page.tsx` + `src/app/admin/orders/error.tsx` + `src/components/admin/AdminOrdersClient.tsx`.
  - *Divergence*: `src/app/admin/reviews/page.tsx` and `src/app/admin/users/page.tsx` are `'use client'` pages fetching `/api/admin/*` directly.

## Components, Hooks & Client State
- **Shared Components (`src/components/<PascalCase>.tsx`)**: `'use client'`, Tailwind theme tokens (`champagne`, `sand`, `rosegold`, `softgold`, `pearl`, `warmbrown`, `taupe`), icons from `react-icons`.
  - *Example*: `src/components/ProductCard.tsx`.
- **Admin Components (`src/components/admin/Admin<Name>.tsx`)**: Compose `AdminPageContainer`, `AdminCard`, `AdminStatsCard`, `AdminFilterChips`, `AdminLoadingSkeleton`, and `AdminPageErrorFallback`.
  - *Example*: `src/components/admin/AdminProductsClient.tsx` (dynamically imports `ProductFormModal` with `ssr: false`).
- **Client Hooks (`src/hooks/use<Name>.ts`)**: Encapsulate store subscriptions and route redirects.
  - *Example*: `src/hooks/useAuth.ts`.
- **Client Stores (`src/store/<domain>Store.ts`)**: Zustand stores with `persist` middleware; render persisted values behind a `mounted`/`isClient` guard to avoid SSR hydration mismatches.
  - *Example*: `src/store/cartStore.ts` (`useCartStore`).

## API Calls & Route Handlers
- **Client API Fetching**:
  - Storefront mutations/queries use `fetch('/api/...', { credentials: 'include' })` + `react-hot-toast`.
  - Admin paginated tables use `useSWR` with a `credentials: 'include'` fetcher and optimistic `mutate()`.
  - *Example*: `src/app/checkout/page.tsx` (`fetch`), `src/components/admin/AdminOrdersClient.tsx` (`useSWR`).
- **Admin API Routes (`src/app/api/admin/<resource>/route.ts`)**:
  - Export `export const dynamic = 'force-dynamic'` when uncached; define `handleGET`/`handlePOST`/`handlePUT`/`handleDELETE` and export wrapped with `authMiddleware(handler)` (`src/lib/middleware.ts`).
  - Delegate all business/DB logic to `src/lib/services/admin/*.service.ts`, returning HTTP status via `getServiceErrorStatus(error, 500)`.
  - *Example*: `src/app/api/admin/products/route.ts` + `src/app/api/admin/products/[id]/route.ts`.
- **Non-Admin API Routes (`src/app/api/<domain>/route.ts`)**:
  - Current code validates/sanitizes via `src/lib/validation.ts`, applies rate limits via `src/lib/rateLimit.ts`, verifies auth via `verifyToken()` (`src/lib/auth.ts`), and queries `db` directly.
  - *Example*: `src/app/api/reviews/route.ts` (note: `/api/user/*` currently diverges with local `jwt.verify` — must migrate to `verifyToken()`).
  - *Proposed*: Extract non-admin domain logic (`orders`, `payment/phonepe`) into `src/lib/services/<domain>/` using `ServiceError` and Drizzle `tx` queries instead of raw `pool.query`.

## Database & Migrations
- Edit `src/lib/db/schema.ts` (table columns, types, indexes, relations) -> run `npm run db:generate` -> review SQL in `src/lib/db/migrations/` and `_journal.json` -> request user approval before running `npm run db:migrate`.
- *Example*: `src/lib/db/schema.ts` + `src/lib/db/migrations/0003_thankful_cammi.sql`.
