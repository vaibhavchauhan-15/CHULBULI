# Project Overview

## Purpose
Chulbuli Jewels is a full-stack B2C women's fashion jewelry e-commerce web application (`README.md`, `doc/PRODUCT REQUIREMENTS DOCUMENT (CHULBULI JEWELS).txt`). It pairs a mobile-first storefront and customer account portal with an authenticated server-rendered admin panel.

## Target Users & Roles
- **Guest & Registered Customers (`role: 'customer'`)**: Women aged 18–40 browsing on mobile and desktop (`README.md`, PRD). Guests can browse, manage a persistent cart, and invoke `POST /api/payment/phonepe/create` or `POST /api/orders`, while `/checkout` UI (`src/app/checkout/page.tsx`) redirects unauthenticated users to `/login?redirect=/checkout`.
- **Store Administrators (`role: 'admin'`)**: Store owners/operators gated by `requireServerAdmin()` (`src/lib/admin/auth.ts`) and `authMiddleware()` (`src/lib/middleware.ts`) to manage analytics, catalog, orders, reviews, and user roles.

## Applications Present
- **Web + Backend API (Single App)**: One Next.js 14 App Router application under `src/app/` serving public storefront pages, customer account pages, admin dashboard pages (`/admin/*`), and REST API route handlers (`/api/*`).
- **Mobile App**: Not found (responsive mobile-first web only).
- **Standalone Backend / Worker**: Not found (all server logic runs as Next.js serverless routes/RSCs on Vercel).

## Core Features (Current)
- **Catalog & Discovery**:
  - Homepage (`src/app/page.tsx`) with hero banners, featured product search, and category grid (currently filtered to `Earrings` only; `Necklaces`, `Rings`, `Bangles`, `Sets` exist in schema/code but are hidden in `src/app/page.tsx`, `src/components/Navbar.tsx`, and `src/app/products/page.tsx`).
  - Product listing (`src/app/products/page.tsx`) with category, min/max price, sort (`latest`, `price-asc`, `price-desc`), and client-side name search.
  - Product detail (`src/app/products/[id]/page.tsx`) with image gallery, attributes/specs, collapsible description, stock display, cart add, and verified-buyer reviews.
- **Cart & Checkout**:
  - Client cart persisted in `localStorage` via `useCartStore` (`src/store/cartStore.ts`) with item selection (`selectedItems`), validated against live stock/status via `POST /api/cart/validate` (`src/app/cart/page.tsx`).
  - Checkout (`src/app/checkout/page.tsx`) supporting saved addresses, shipping tier display (`free >= ₹500`, `standard ₹59`, `express ₹149`), 3% GST display, Cash on Delivery (`POST /api/orders`), and PhonePe Standard Checkout v2 (`POST /api/payment/phonepe/create`). Note: server total calculation currently ignores UI shipping/GST (see `.ai/architecture/known-issues.md`).
- **Order Tracking & Transactional Email**:
  - Payment redirect verification (`src/app/order-success/page.tsx` polling `/api/payment/phonepe/status` up to 10x), failure recovery (`src/app/payment-failed/page.tsx`), PhonePe webhook processing (`POST /api/payment/phonepe/webhook`), and order confirmation emails (`src/lib/email.ts` via Resend).
- **Authentication & Customer Account**:
  - Email/password JWT cookie auth (`src/app/api/auth/{signup,login,verify,logout}`) and Firebase Google OAuth (`src/app/api/auth/google`).
  - Account portal (`src/app/account/page.tsx`) with Profile, Saved Addresses, Orders, Reviews (submitted + pending delivered items), Password Change, and Deactivate/Delete controls (`/api/user/*`).
- **Admin Panel (`/admin/*`)**:
  - Period analytics (`1D`–`ALL`), paginated orders + status workflow, product CRUD + Cloudinary WebP uploads, review approval/deletion, and user role management.
- **Informational & Policy Pages**: `/about`, `/contact` (note: client-only simulated submit, no email/API backend), `/help`, `/shipping`, `/returns`, `/refund`, `/care`, `/privacy`, `/terms`, `/not-found`.

## Current Verified Status (2026-12-27)
- **Hosting**: Consolidated to Vercel (`vercel.json` enables `main` production and `develop` preview; Netlify config/dependencies removed in working tree).
- **Quality Gates**: `npm ci`, `npm run lint`, and `npx tsc --noEmit` pass; `npm run build` fails without `RESEND_API_KEY` (`src/lib/email.ts` top-level `new Resend(...)`) and succeeds (exit `0`, 37 static pages + dynamic/API routes) when `RESEND_API_KEY` is provided. `npm audit` reports 56 vulnerabilities (see `.ai/testing/security-testing.md`).
- **Database State**: Verified in prior setup check against `DATABASE_URL` — 9 Drizzle schema tables exist with `rowsecurity = false`, legacy `razorpay*` columns remain on `"Order"` (`0005` unapplied), and `0003`/`0004` composite indexes are missing in Postgres.
- **Known Documentation Drift**: `README.md` still references `/dashboard` (real route is `/account`), and `vercel.json` cron schedules `/api/cron/cleanup` instead of `/api/cron/cleanup-pending-orders`.

## Could Not Determine / Needs Confirmation
- Value of production/preview `RESEND_API_KEY` and whether Vercel environment variables already include it.
- Whether Vercel `develop` preview and `main` production use separate Supabase projects or share the same `DATABASE_URL`.
- Timing and approval for applying `0005_remove_razorpay_columns.sql` and missing `0003`/`0004` indexes to live Supabase Postgres.
