# Code Architecture

This document defines **how the codebase is organized** (layers, ownership, dependencies, patterns). For **runtime behavior** (network topology, endpoints, caching, runtime flows), see `.ai/system-design/`.

## Layers & Module Ownership (Current)
1. **Edge Request Middleware (`middleware.ts`)**
   - Owns root request filtering, CSRF origin/referer verification on state-changing HTTP methods, `X-Request-ID` generation, and API security headers before Next.js routing runs.
2. **App Router Pages, Layouts & Error Boundaries (`src/app/**/page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`)**
   - Owns URL routing, metadata, and SSR composition for `/admin/*`.
   - `admin/layout.tsx` calls `requireServerAdmin()`; `admin/page.tsx`, `admin/orders/page.tsx`, and `admin/products/page.tsx` execute as Server Components fetching initial data from `src/lib/services/admin/`.
   - Storefront pages (`/`, `/products`, `/products/[id]`, `/cart`, `/checkout`, `/account`, `/order-success`, `/payment-failed`, `/login`, `/signup`) and `admin/reviews`, `admin/users` execute as `'use client'` components.
3. **UI Components & Client Hooks (`src/components/`, `src/hooks/`)**
   - Owns presentational/interactive UI (`Navbar`, `Footer`, `ProductCard`, `SearchBar`, `ProductFormModal`, `AdminNavbar`, `src/components/admin/*`), global wrappers (`ErrorBoundary`, `AuthInitializer`), and `useAuth` (`src/hooks/useAuth.ts`).
4. **Client State Stores (`src/store/`)**
   - Owns persisted client Zustand state (`authStore.ts`, `cartStore.ts`) and shallow selectors (`selectors.ts`, unused).
5. **API Route Handlers (`src/app/api/**/route.ts`)**
   - Owns HTTP request parsing, cookie/header extraction, `authMiddleware` wrapping (`/api/admin/*`), HTTP status mapping, and response headers.
   - Outside `/api/admin/*`, route handlers also currently own input validation, business rules, and DB transactions directly.
6. **Admin Service, Query & DTO Layer (`src/lib/services/`, `src/lib/admin/`)**
   - Owns admin business rules (`admin-{dashboard,orders,products,reviews,users}.service.ts`), paginated search/filter queries (`admin-query.service.ts`), typed output mapping (`dto.ts`), typed HTTP errors (`ServiceError` in `service-error.ts`), SSR admin check (`src/lib/admin/auth.ts`), and dashboard KPI caching (`src/lib/admin/dashboard.ts`).
7. **Core Infrastructure & Integrations (`src/lib/`)**
   - Owns database pool & Drizzle schema (`src/lib/db/{client,schema,queries}.ts`), auth/crypto (`auth.ts`), env validation (`config.ts`), validation/sanitization (`validation.ts`, `passwordSecurity.ts`), rate limiting (`rateLimit.ts`), audit/structured logs (`auditLog.ts`, `logger.ts`), and external SDK clients (`phonepe.ts`, `cloudinary.ts`, `cloudinary-url.ts`, `firebase.ts`, `firebase-admin.ts`, `email.ts`).

## Allowed Dependency Direction
- **Target / Admin Flow**:
  - `src/app/admin/*` -> `src/lib/admin/auth.ts`, `src/lib/services/admin/*`, `src/components/admin/*`
  - `src/app/api/admin/*` -> `src/lib/middleware.ts` -> `src/lib/services/admin/*` -> `src/lib/db/*`, `src/lib/*`
  - Client UI (`src/app/**`, `src/components/**`) -> `src/hooks/*`, `src/store/*`, client-safe helpers (`src/lib/cloudinary-url.ts`, `src/lib/firebase.ts`) -> `/api/*` via `fetch` or `useSWR`
- **Forbidden Imports**:
  - `'use client'` modules must never import server-only modules (`pg`, `src/lib/db/*`, `cloudinary`, `firebase-admin`, `jsonwebtoken`, `bcryptjs`, `resend`, `src/lib/auth.ts`, `src/lib/services/*`).
- **Observed Bypass**:
  - Non-admin routes (`orders`, `payment/phonepe/*`, `products/*`, `reviews`, `user/*`, `cron/*`) call `db` and raw `pool.query` directly without a `services/` layer; all 8 `/api/user/*` routes bypass `src/lib/auth.ts` with inline `jwt.verify`.

## Architecture Diagram (Current)

```mermaid
flowchart TD
  Edge["middleware.ts (Origin & Security Headers)"] --> Pages["src/app/**/page.tsx"]
  Edge --> Api["src/app/api/**/route.ts"]
  Pages -->|"Client UI"| CompHooks["src/components/ & src/hooks/"]
  CompHooks --> Stores["src/store/ (Zustand)"]
  Stores -->|"fetch / useSWR (/api/*)"| Api
  AdminSSR["src/app/admin/* (Server Pages)"] --> AdminSvc["src/lib/services/admin/ & src/lib/admin/"]
  Api -->|"/api/admin/*"| AdminSvc
  AdminSvc --> DB["src/lib/db/ (Drizzle + pg Pool)"]
  Api -->|"Non-admin direct access"| DB
  AdminSvc --> Libs["src/lib/ (PhonePe, Cloudinary, Email, Firebase Admin)"]
  Api --> Libs
```

## Patterns in Use & Shared Code
- **Admin Service + DTO + `ServiceError`**: Services throw `ServiceError(message, statusCode)`; route handlers catch and return `getServiceErrorStatus(error, 500)`; DTOs strip internal fields and normalize shapes (`dto.ts`).
- **SSR Hydration + `useSWR` Revalidation**: `admin/orders` and `admin/products` fetch initial pages on the server and pass `fallbackData` to client components (`AdminOrdersClient`, `AdminProductsClient`) keyed by URL `searchParams`.
- **Client/Server Module Split**: `src/lib/cloudinary-url.ts` extracts URL string transforms away from `src/lib/cloudinary.ts` so client components never bundle Node's `cloudinary` SDK.
- **Web vs Mobile Code Sharing**: Not applicable — only a single Next.js web codebase exists.
