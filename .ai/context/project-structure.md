# Project Structure

## Repository Root Map
- `.agents/skills/` & `skills-lock.json` — Project-scoped AI skills (`.ai/skills/skills-registry.md`).
- `.ai/` — Agent management docs (`context`, `architecture`, `system-design`, `state-management`, `design`, `testing`, `skills`, `production`, `tasks`, `templates`, `rules`, `prompts`).
- `.github/workflows/pr-checks.yml` — GitHub Actions PR verification workflow targeting `main` and `develop`.
- `doc/` — `PRODUCT REQUIREMENTS DOCUMENT (CHULBULI JEWELS).txt`, `PhonePe Standard Integration Doc.txt`, `PHONEPE-PRODUCTION-DEPLOYMENT.md`.
- `public/` — Brand logos (`logo.png`, `logo_desktop.png`, `icon.png`), hero imagery (`hero_image.webp`, `hero_mobile.png`), `placeholder.jpg`, `Policies.pdf`.
- `scripts/` — 25 standalone DB migration, seed, Firebase, and PhonePe verification scripts (some legacy/stale; see `.ai/context/commands.md`).
- `src/` — All Next.js application, component, state, service, and database source code.
- Root Configs: `AGENTS.md`, `package.json`, `next.config.js`, `middleware.ts`, `vercel.json`, `drizzle.config.ts`, `tailwind.config.ts`, `tsconfig.json`, `jsconfig.json`, `.eslintrc.json`, `.env.example`, `.nvmrc`, `.gitignore`.

## `src/` Folder Map

| Path | Ownership & Contents |
| --- | --- |
| `src/app/` | App Router pages, `layout.tsx`, `globals.css`, `not-found.tsx`, loading skeletons (`{account,admin,cart,checkout,products}/loading.tsx`), and static policy routes (`about`, `care`, `contact`, `help`, `privacy`, `refund`, `returns`, `shipping`, `terms`). |
| `src/app/products/` | Storefront catalog (`page.tsx`, `loading.tsx`) and product detail page (`[id]/page.tsx`). |
| `src/app/cart/`, `checkout/`, `order-success/`, `payment-failed/` | Cart review, checkout submission (COD/PhonePe), payment polling verification, and retry/error screens. |
| `src/app/login/`, `signup/`, `account/` | Auth entry screens (Email + Google) and 6-tab customer self-service portal (`account/page.tsx`). |
| `src/app/admin/` | Server-gated (`layout.tsx`) admin dashboard (`page.tsx`), `orders/`, `products/`, `reviews/`, `users/`, plus segment `error.tsx` boundaries. |
| `src/app/api/auth/` | `signup`, `login`, `google`, `verify`, `logout` handlers issuing/clearing `auth_token` cookie. |
| `src/app/api/products/`, `cart/validate/`, `reviews/`, `orders/` | Public catalog reads, cart availability check, verified review creation, COD order creation & user order history. |
| `src/app/api/payment/phonepe/` | PhonePe v2 `create`, `status`, `webhook`, `verify-env`, and dev-only `test` endpoints. |
| `src/app/api/user/` | Customer `profile`, `addresses` (+ `[id]`), `reviews` (+ `[id]`), `password`, `deactivate`, `delete` routes. |
| `src/app/api/admin/` | `authMiddleware`-protected endpoints for `dashboard`, `orders` (+ `[id]`), `products` (+ `[id]`), `reviews` (+ `[id]`), `users` (+ `[id]`), `upload`. |
| `src/app/api/health/`, `cron/cleanup-pending-orders/` | DB health check and abandoned `pending_payment` order cleanup job. |
| `src/components/` | Storefront & shared UI (`Navbar`, `Footer`, `ProductCard`, `SearchBar`, `SearchBarEnhanced`, `GoogleSignInButton`, `ProductFormModal`, `AdminNavbar`, `ErrorBoundary`, `AuthInitializer`). |
| `src/components/admin/` | Admin UI primitives (`AdminCard`, `AdminStatsCard`, `AdminFilterChips`, `AdminLoadingSkeleton`, `AdminPageContainer`, `AdminPageErrorFallback`) and SWR client views (`AdminOrdersClient`, `AdminProductsClient`). |
| `src/hooks/` | `useAuth.ts` — client auth auto-verification and role redirect hook. |
| `src/lib/` | Core server/shared utilities: `auth.ts`, `config.ts`, `middleware.ts`, `validation.ts`, `passwordSecurity.ts`, `rateLimit.ts`, `auditLog.ts`, `logger.ts`, `email.ts`, `phonepe.ts`, `cloudinary.ts`, `cloudinary-url.ts`, `firebase.ts`, `firebase-admin.ts`, `csrf.ts`, `supabase.ts`. |
| `src/lib/admin/` | Server-only admin helpers: `auth.ts` (`requireServerAdmin`), `dashboard.ts` (KPI aggregation + cache), `queries.ts` (legacy re-exports). |
| `src/lib/db/` | `client.ts` (`pg` `Pool` + `db`), `schema.ts` (9 tables + relations), `queries.ts`, and `migrations/` (`0000`–`0005` + `meta/`). |
| `src/lib/services/` | `service-error.ts` and `admin/` service modules + DTOs (`admin-{dashboard,orders,products,query,reviews,users}.service.ts`, `dto.ts`, `index.ts`). |
| `src/store/` | Persisted Zustand stores (`authStore.ts`, `cartStore.ts`) and selectors (`selectors.ts`). |

## Key Entry Points
- **Request Gate**: `middleware.ts` -> origin/referer check + security headers.
- **UI Root**: `src/app/layout.tsx` (`ErrorBoundary`, `AuthInitializer`, `Toaster`) -> `src/app/page.tsx`.
- **Admin Gate**: `src/app/admin/layout.tsx` (`requireServerAdmin()`) and `src/lib/middleware.ts` (`authMiddleware()`).
- **Schema & Runtime Config**: `src/lib/db/schema.ts`, `src/lib/db/client.ts`, `drizzle.config.ts`, `next.config.js`, `vercel.json`.

## Where to Add New Code
- See `.ai/architecture/conventions.md` for exact placement rules and reference files for pages, components, hooks, stores, API routes, services, and DB migrations.

## Could Not Determine / Needs Confirmation
- Whether `src/components/SearchBarEnhanced.tsx`, `src/lib/csrf.ts`, `src/lib/supabase.ts`, `src/lib/admin/queries.ts`, and `src/store/selectors.ts` should be deleted or wired in.
