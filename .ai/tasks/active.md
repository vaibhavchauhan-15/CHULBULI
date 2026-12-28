# Active Work

## In Progress
- Fixing root-cause Resend email error handling & Vercel build configuration issues on `fix/email-and-vercel-build-warnings` (branched from `main` at `193785b`).

## Working Branch & Uncommitted Changes
- Currently on `fix/email-and-vercel-build-warnings` (branched from `main` at `193785b`, where lazy `Resend` initialization and `.env.example` `RESEND_API_KEY` were previously merged).
- **Next Step**: User reviews verification report for `fix/email-and-vercel-build-warnings` and gives explicit written approval before merging/pushing to `main`, deleting accidental `pnpm-lock.yaml` / `pnpm-workspace.yaml`, or upgrading `next@14.1.0`.

## Active Blockers & Waiting Items
1. **GitHub Branch Protection**: `gh` CLI is not installed locally; owner must enable PR + `PR Checks / verify` + force-push/deletion protection on `main` in GitHub Repository Settings (requires paid/Pro plan or public repo if currently private on GitHub Free).
2. **Duplicate Lockfiles & Dependency Advisories**: `pnpm-lock.yaml` and `pnpm-workspace.yaml` coexist with `package-lock.json` (`npm ci` in `vercel.json`/CI), and `next@14.1.0` + `npm audit` vulnerabilities (56 total) require approval before removal/upgrade.
3. **Database Schema Drift**: `0005_remove_razorpay_columns.sql` and `0003`/`0004` composite indexes remain unapplied in live Supabase Postgres (`rowsecurity = false` across all 9 tables); awaiting separate migration task and approval.
4. **Production Security & Checkout Bugs Discovered**: `middleware.ts` production origin check blocks server-to-server PhonePe webhooks (`403`), `/api/user/*` & `/api/cron/cleanup-pending-orders` have `'your-secret-key'` fallbacks, `pool.query` runs outside `db.transaction`, `POST /api/orders` trusts client `userId`/`paymentStatus`, and checkout UI includes shipping + 3% GST omitted on server totals (tracked in `.ai/tasks/pending.md`).
