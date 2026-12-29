# Regression Testing Policy

## Core Rule
Every bug fix must include a regression test that **fails before the fix and passes after the fix**. While no automated runner is installed yet, capture the exact failing request/CLI output before editing and re-run it alongside all build/lint/type checks after editing; once Vitest/Playwright is approved, convert every bug fix into an automated test case.

## Mandatory Bug-Fix Workflow
1. **Reproduce Before Editing**: Run a failing unit/integration/E2E test (or record the exact failing HTTP status/payload, SQL output, or CLI trace).
2. **Patch Narrowly**: Fix the root cause without weakening assertions, removing validations, or bypassing auth/transaction checks.
3. **Prove Fix & Non-Regression**: Confirm the regression case passes after the final edit, then run `npm run lint`, `npx tsc --noEmit`, `npm run build`, and existing tests.

## Priority Regression Backlog (From Verified Defects)
- **JWT Fallback Exploit**: `/api/user/*` accepting tokens signed with `'your-secret-key'` or missing `JWT_SECRET` instead of delegating to `verifyToken()` in `src/lib/auth.ts`.
- **Cron Auth Fallback & Method/Path Drift**: Resolved on `fix/vercel-build-and-routing` (`/api/cron/cleanup-pending-orders` now fails closed without `CRON_SECRET`, verifies with `crypto.timingSafeEqual`, supports Vercel Cron `GET` Bearer execution, and aligns `vercel.json` cron path).
- **Production Webhook Block**: `middleware.ts` returning `403 Invalid request origin` on server-to-server `POST /api/payment/phonepe/webhook` when `Origin`/`Referer` are absent.
- **Broken Transaction Lock & Rollback**: `pool.query` called inside `db.transaction` (`orders`, `phonepe/{create,status,webhook}`) failing to hold `FOR UPDATE` locks or roll back stock updates.
- **Order Tampering & Total Mismatch**: `POST /api/orders` trusting client `userId`/`paymentStatus` and storing `subtotal` while Checkout UI bills `subtotal + shipping + 3% GST`.
- **Build Blocker & Silent Email Error (`src/lib/email.ts`)**: Resolved lazy `Resend` init (`193785b`) so `npm run build` passes without `RESEND_API_KEY`; `sendOrderConfirmationEmail()` also inspects `result.error` rather than logging success on Resend API rejection (`fix/email-and-vercel-build-warnings`).
- **Duplicate PhonePe Completion**: Concurrent `webhook` + `status` polling double-deducting stock or sending duplicate confirmation emails.
- **Cart State & Mobile Filters**: `cartStore.clearCart()` leaving stale `selectedItems`, and `/products` hiding price/sort filters below `1024px`.
