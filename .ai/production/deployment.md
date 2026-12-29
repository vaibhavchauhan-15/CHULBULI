# Deployment Guide

## Hosting & Branch Release Flow (Current — Vercel Only)
- **Platform**: Vercel project `chulbuli-store` (`.vercel/project.json`, configured via `vercel.json`), Mumbai region `bom1`, `installCommand: "npm ci"`, route-level `export const maxDuration` (`60s` in `cleanup-pending-orders/route.ts`), build `NODE_OPTIONS=--max-old-space-size=4096`.
- **`develop` branch -> Preview**: Auto-deploys to `*.vercel.app` (`git.deploymentEnabled.develop: true`). Should use PhonePe **Sandbox** URLs (`api-preprod.phonepe.com/apis/pg-sandbox`) and non-production secrets.
- **`main` branch -> Production**: Auto-deploys to `chulbulijewels.in` / `www.chulbulijewels.in` (`git.deploymentEnabled.main: true`) on PR merge after explicit user approval. Must use PhonePe **Production** URLs (`api.phonepe.com/apis/pg` & `api.phonepe.com/apis/identity-manager`).
- **Manual Vercel CLI** (approval required): `vercel --env=preview` or `vercel --prod`.
- **Mobile Stores**: Not applicable (no native mobile app exists).

## Required Environment Variable Names (Never Store Values in Docs or Git)

| Category | Variable Names (`src/`, `.env.example`, `vercel.json`) |
| --- | --- |
| **App & URLs** | `NODE_ENV`, `APP_URL`, `NEXT_PUBLIC_APP_URL`, `NEXTAUTH_URL`, `SITE_URL`, `ANALYZE` *(build-time optional)*; Vercel sets `VERCEL`, `VERCEL_ENV`, `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL` |
| **Database & Pool** | `DATABASE_URL`, `DB_POOL_MAX`, `DB_POOL_MIN`, `DB_POOL_IDLE_TIMEOUT_MS`, `DB_POOL_CONNECT_TIMEOUT_MS`, `DB_POOL_MAX_USES`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| **Auth & Security** | `JWT_SECRET` *(>= 32 chars)*, `JWT_EXPIRES_IN`, `CSRF_SECRET`, `CRON_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` |
| **Firebase OAuth** | `FIREBASE_SERVICE_ACCOUNT_KEY` *(base64 JSON)*, `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`, `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` |
| **Cloudinary** | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_URL` |
| **PhonePe v2** | `PHONEPE_CLIENT_ID`, `PHONEPE_CLIENT_SECRET`, `PHONEPE_CLIENT_VERSION`, `PHONEPE_BASE_URL`, `PHONEPE_AUTH_URL`, `PHONEPE_WEBHOOK_URL`, `PHONEPE_WEBHOOK_USERNAME`, `PHONEPE_WEBHOOK_PASSWORD` |
| **Email (Resend)** | `RESEND_API_KEY` *(required at runtime when sending emails via `src/lib/email.ts`; lazily initialized so builds succeed without it)* |

## Pre-Release & Post-Deploy Smoke Checks
1. Ensure all gates in `.ai/production/pre-merge-checklist.md` pass and `.env` vars are configured for the target Vercel environment (`Preview` vs `Production`).
2. Verify `GET /api/health` returns `200` (`status: "healthy"`, `database.connected: true`).
3. Verify `GET /api/payment/phonepe/verify-env` reports `isConfigValid: true`, `detectedEnvironment: "PRODUCTION"`, HTTPS enabled, and non-localhost URLs on `main` (and `GET /api/payment/phonepe/test` returns `404` in production).
4. **Resolved on `fix/vercel-build-and-routing`**: Aligned `vercel.json` cron to `/api/cron/cleanup-pending-orders` (with Vercel Cron `GET` Bearer support & fail-closed `CRON_SECRET`), enabled `git.deploymentEnabled.main: true`, removed build-env `NODE_ENV=production`, removed broken `/api/health -> /api/health/route` rewrite and `/admin -> /admin/orders` redirect, and removed stale `pnpm-lock.yaml` / `pnpm-workspace.yaml`. Note: root `middleware.ts` is currently ignored by Next.js 14 (`src/` directory in use) and still needs migration/exemption to `src/middleware.ts`.
