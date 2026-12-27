# System Overview (Runtime)

This folder defines **how the running system behaves** across clients, serverless compute, PostgreSQL, and third-party APIs (for code layering see `.ai/architecture/architecture.md`).

## Runtime Components (Current)
- **Browser Client (Web Only)**: Next.js 14 React SSR + client hydration (`src/app/`), Zustand stores persisted in `localStorage` (`auth-storage`, `cart-storage`), SWR revalidation for admin lists, and Firebase JS SDK Google popup auth (`src/lib/firebase.ts`). No native mobile app exists.
- **Vercel Edge & Serverless Compute (`vercel.json`)**:
  - Single linked Vercel project (`chulbuli-store`) running in region `bom1` (Mumbai), with `main` auto-deploying Production (`chulbulijewels.in`) and `develop`/PRs auto-deploying Preview.
  - Edge `middleware.ts` executes before pages/API routes (origin check + request ID + headers).
  - API routes (`src/app/api/**/*.ts`) default to `maxDuration: 30`s (`vercel.json`), while `src/app/api/cron/cleanup-pending-orders/route.ts` sets `maxDuration = 60`s. `vercel.json` also rewrites `/api/health -> /api/health/route` and redirects `/admin -> /admin/orders` (`permanent: false`, though `src/app/admin/page.tsx` handles `/admin` directly unless Vercel redirect intercepts it).
- **Primary Database (Supabase PostgreSQL)**:
  - Connected via `node-postgres` `Pool` + Drizzle ORM (`src/lib/db/client.ts`) over SSL (`rejectUnauthorized: false` for non-localhost) to Supabase transaction/session pooler (`aws-1-ap-south-1.pooler.supabase.com:5432`).
  - Dynamic pool sizing in serverless (`VERCEL=1` or `AWS_LAMBDA_FUNCTION_NAME`): `max=10` prod / `5` dev, `min=0`, `idleTimeoutMillis=10000`, `connectionTimeoutMillis=8000`, `maxUses=7500` prod / `3000` dev, `allowExitOnIdle=true`, overridden via `DB_POOL_*` env vars.
- **External Services**:
  - **PhonePe Standard Checkout v2 (`src/lib/phonepe.ts`)**: OAuth `client_credentials` token (`PHONEPE_AUTH_URL/v1/oauth/token`), payment session creation (`POST /checkout/v2/pay`), order status polling (`GET /checkout/v2/order/{merchantOrderId}/status`), and signed async webhooks (`POST /api/payment/phonepe/webhook`).
  - **Firebase Auth + Admin (`src/lib/firebase*.ts`)**: Browser popup login + server-side ID token verification via `FIREBASE_SERVICE_ACCOUNT_KEY` (base64 JSON).
  - **Cloudinary (`src/lib/cloudinary.ts`)**: Admin product image upload converted to WebP (`limit 1800x1800`, `auto:good`) and CDN delivery via `res.cloudinary.com`.
  - **Resend (`src/lib/email.ts`)**: Transactional HTML order confirmation emails sent non-blockingly from `support@chulbulijewels.in`.
- **Scheduled Cleanup**: `vercel.json` schedules daily cron `0 0 * * *` at `/api/cron/cleanup` (mismatched vs actual route `/api/cron/cleanup-pending-orders`).

## Runtime Topology

```mermaid
flowchart LR
  Browser["Customer / Admin Browser<br/>(Zustand + SWR + Firebase JS)"] -->|"HTTPS + HttpOnly auth_token"| Edge["Vercel Edge<br/>(middleware.ts + Next.js Routing)"]
  Edge --> App["Vercel Serverless Node.js<br/>(SSR Pages & /api/* Handlers)"]
  App -->|"pg Pool + SSL + Drizzle"| DB[("Supabase PostgreSQL<br/>(9 Tables, bom1/ap-south-1)")]
  Browser -->|"Google OAuth Popup"| Firebase["Firebase Auth"]
  App -->|"Verify ID Token"| FirebaseAdmin["Firebase Admin SDK"]
  App -->|"OAuth v2 + Pay + Status"| PhonePe["PhonePe v2 Gateway"]
  PhonePe -->|"SHA-256 Auth Webhook POST"| Edge
  App -->|"Upload WebP (<= 5MB)"| Cloudinary["Cloudinary CDN"]
  App -->|"Order Confirmation Email"| Resend["Resend Email API"]
```
