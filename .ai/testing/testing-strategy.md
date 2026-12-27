# Testing Strategy

## Current Tools & Recorded Baseline (2026-12-27)
- **Automated Test Runner**: **Not found** — `package.json` contains no `test` script, Jest, Vitest, or Playwright dependency, and zero `*.test.*` / `*.spec.*` files exist.
- **Executed Verification Gates**:
  - `npm ci`: **Passed** (`exit 0`, 712 packages).
  - `npm run lint` (`next lint`): **Passed** (`exit 0`, zero ESLint warnings or errors).
  - `npx tsc --noEmit`: **Passed** (`exit 0`).
  - `npm run build`: **Failed** (`exit 1`) without `RESEND_API_KEY` (`src/lib/email.ts` top-level `new Resend(...)`); **Passed** (`exit 0`, 37 static pages + dynamic/API routes) when `RESEND_API_KEY` is provided.
  - `npm audit`: **Failed** (`exit 1`) — `56 vulnerabilities` (`3 low`, `20 moderate`, `27 high`, `6 critical`).
- **Existing Manual Scripts (`scripts/`, Not Run)**:
  - *Broken*: `scripts/test-db.js` (requires removed `@prisma/client`); `scripts/test-auth.js` (requires uninstalled `node-fetch`).
  - *Live-DB / Localhost-Dependent*: `scripts/test-signup.js`, `scripts/test-orders.js`, `scripts/test-order-numbers.js`, `scripts/test-pooler-connection.js`, `scripts/validate-firebase-config.js`, `scripts/test-firebase-admin.js`, `scripts/verify-phonepe-production.js`, `scripts/phonepe-verification-checklist.js`.

## Proposed Test Pyramid (Ask User Approval Before Installing Frameworks)
1. **Unit Tests (Proposed: Vitest)**:
   - Pure domain/utility targets: `src/lib/validation.ts` (`sanitizeHtml`, `validatePhoneNumber`, `validatePincode`), `src/lib/passwordSecurity.ts`, `src/lib/auth.ts` (`generateToken`/`verifyToken` claims), `src/lib/phonepe.ts` (`verifyWebhookSignature`, `resolveAppUrl`, paise conversion), `src/lib/services/admin/dto.ts`, `src/store/cartStore.ts`.
   - Exact command once approved: `npx vitest run` (via `"test": "vitest run"` in `package.json`).
2. **API Integration Tests (Proposed: Vitest + Isolated Test Postgres)**:
   - Route handler verification against real Drizzle transactions: `POST /api/orders`, `POST/GET /api/payment/phonepe/{create,status,webhook}`, `POST /api/auth/*`, `/api/user/*` JWT/IDOR guards, `/api/admin/*` `authMiddleware`, `/api/cron/cleanup-pending-orders`.
3. **End-to-End Browser Tests (Proposed: Playwright)**:
   - Smoke flows across `360px` and `1440px` viewports: browse/filter `/products`, cart validation, COD checkout, mocked PhonePe redirect & `/order-success` polling, Google/email login, and admin order/product workflows.
   - Exact command once approved: `npx playwright test`.

## Reporting Rules
- Never mark tests as passed unless executed after the final edit; always distinguish `Not configured` / `Not run` from `Pass`.
- Never delete, skip, or weaken assertions to force a pass.
