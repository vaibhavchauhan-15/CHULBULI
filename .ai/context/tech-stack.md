# Tech Stack

Exact packages and versions verified from `package.json`, `package-lock.json`, `.nvmrc`, and config files (Current).

## Runtime & Package Management
- **Node.js**: Vercel Project Settings target `24.x` (`package.json` `engines.node` removed on `fix/email-and-vercel-build-warnings` so Vercel honors Project Settings instead of overriding to `26.x`), `.nvmrc` pins `20`, CI runs `20` (`.github/workflows/pr-checks.yml`; local observed: `v22.24.0`).
- **Package Manager**: `npm` `>=9.0.0` (`package.json` `engines`) with `package-lock.json` lockfile v3 (local observed: `11.21.0`; stale `pnpm-lock.yaml` / `pnpm-workspace.yaml` removed on `fix/vercel-build-and-routing`).

## Core Framework & Language
- **Next.js**: `14.1.0` (pinned exact; App Router, `next.config.js` with `optimizePackageImports: ['react-icons']`, `serverComponentsExternalPackages: ['cloudinary', 'bcryptjs', 'jsonwebtoken', 'resend']`, `webpackBuildWorker: true`, bounded `onDemandEntries`, `removeConsole` in prod, `images.remotePatterns` for Cloudinary, Unsplash, Google avatars).
- **React / React DOM**: `^18.2.0`.
- **TypeScript**: `^5.3.3` (`tsconfig.json` has `strict: true`, `moduleResolution: "bundler"`, path alias `@/*` -> `./src/*`; legacy `jsconfig.json` also exists).

## Styling, Fonts & UI Libraries
- **Tailwind CSS**: `^3.4.1` (`tailwind.config.ts`) + `postcss` `^10.4.33` + `autoprefixer` `^10.4.17` (`postcss.config.js`).
- **Google Fonts (`next/font/google` in `src/app/layout.tsx`)**: `Playfair Display` (`400`–`700`, `--font-playfair`) and `Poppins` (`200`–`600`, `--font-poppins`).
- **Icons & Toasts**: `react-icons` `^5.0.1` (`fi`, `fa`, `fc`, `gi`, `tb`), `react-hot-toast` `^2.4.1`.

## Client State & Data Fetching
- **Zustand**: `^4.5.0` (`src/store/authStore.ts`, `src/store/cartStore.ts`, `src/store/selectors.ts`).
- **SWR**: `^2.4.0` (used in `src/app/admin/reviews/page.tsx`, `src/components/admin/AdminOrdersClient.tsx`, `src/components/admin/AdminProductsClient.tsx`).
- **Fetch**: Native browser `fetch` + `AbortController` across storefront and `/account`.

## Database & ORM
- **PostgreSQL (Supabase)**: Connected via `pg` `^8.17.2` (`node-postgres` `Pool` in `src/lib/db/client.ts`) against Supabase session/transaction pooler.
- **Drizzle ORM**: `^0.45.1` (`src/lib/db/schema.ts`, `src/lib/db/queries.ts`, `src/lib/services/admin/`).
- **Drizzle Kit**: `^0.31.8` (`drizzle.config.ts`, SQL migrations in `src/lib/db/migrations/`).
- **Supabase JS Client**: `@supabase/supabase-js` `^2.93.3` (instantiated in `src/lib/supabase.ts` with `persistSession: false`; **zero imports in `src/`**).

## Auth, Validation & Security
- **JWT & Hashing**: `jsonwebtoken` `^9.0.2`, `bcryptjs` `^2.4.3` (`src/lib/auth.ts`, `src/app/api/user/*`).
- **Google OAuth**: `firebase` `^12.8.0` (`src/lib/firebase.ts`), `firebase-admin` `^13.6.0` (`src/lib/firebase-admin.ts`).
- **Input Validation**: `zod` `^3.22.4` (schemas in `src/lib/validation.ts`, largely superseded by custom checks), `validator` `^13.15.26` (`validator.escape` in `src/lib/validation.ts`).
- **Security Controls**: Edge CSRF/origin check (`middleware.ts`), CSP/HSTS headers (`next.config.js`), in-memory IP rate limiter (`src/lib/rateLimit.ts`), unused CSRF helper (`src/lib/csrf.ts`).

## External Integrations & Utilities
- **Payments**: PhonePe Standard Checkout v2 via native `fetch` + Node `crypto` (`src/lib/phonepe.ts`).
- **Media Storage**: `cloudinary` `^2.9.0` (`src/lib/cloudinary.ts`, client-safe URL helper in `src/lib/cloudinary-url.ts`).
- **Transactional Email**: `resend` `^6.9.2` (`src/lib/email.ts`).
- **Utilities**: `nanoid` `^5.1.6` (order/product/review/webhook IDs), `uuid` `^13.0.0` (address IDs in `/api/user/addresses`), `date-fns` `^3.2.0` (declared in `package.json`, unused in `src/`), `ts-node` `^10.9.2` (`db:seed`).

## Linting, Type Definitions & Unused Dependencies
- **ESLint**: `^8.56.0` with `eslint-config-next` `14.1.0` (`.eslintrc.json` extends `next/core-web-vitals`).
- **TypeScript Types**: `@types/bcryptjs`, `@types/jsonwebtoken`, `@types/node` (`^20.11.0`), `@types/pg`, `@types/react`, `@types/react-dom`, `@types/uuid`, `@types/validator` (all in `dependencies` rather than `devDependencies`, added in `cf2288d`/`81e1303`).
- **Unused Dependencies in `package.json` (zero imports in `src/` or `scripts/`)**: `next-auth` `^4.24.5`, `csurf` `^1.11.0`, `express-rate-limit` `^8.2.1`, `helmet` `^8.1.0`, `date-fns` `^3.2.0` (and `@supabase/supabase-js` unused outside `src/lib/supabase.ts`).
- **Automated Test Framework**: Not found (no Vitest, Jest, or Playwright installed).

## Could Not Determine / Needs Confirmation
- Exact PostgreSQL server version running on the Supabase instance.
- Approval to prune unused security/auth packages (`next-auth`, `csurf`, `express-rate-limit`, `helmet`, `@supabase/supabase-js`) and upgrade `next` (`14.1.0`) / `zod` (`3.22.4`) to resolve `npm audit` advisories.
