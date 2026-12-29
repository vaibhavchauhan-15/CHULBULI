# Active Work

## In Progress
- None — `feat/category-card-images` and `fix/vercel-build-and-routing` verified and ready for `main` merge/push per user instruction.
- Local-dev-only `agentation` setup (`package.json`, `package-lock.json`, `src/app/layout.tsx`, `src/components/AgentationProvider.tsx`) is isolated on `chore/install-agentation-dev` (`a51d9f0`) and excluded from `main`.

## Working Branch & Uncommitted Changes
- Currently on `fix/vercel-build-and-routing` (branched from `feat/category-card-images` at `5b7e76a`).
- **Next Step**: Complete post-edit verification (`npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm run build`, smoke checks), merge into `main`, push `main` to `origin`, and rebase `chore/install-agentation-dev` onto `main`.

## Active Blockers & Waiting Items
1. **GitHub Branch Protection**: `gh` CLI is not installed locally; owner must enable PR + `PR Checks / verify` + force-push/deletion protection on `main` in GitHub Repository Settings (requires paid/Pro plan or public repo if currently private on GitHub Free).
2. **Dependency Advisories**: `next@14.1.0` + `npm audit` vulnerabilities (56 total) require separate upgrade/pruning approval.
3. **Database Schema Drift**: `0005_remove_razorpay_columns.sql` and `0003`/`0004` composite indexes remain unapplied in live Supabase Postgres (`rowsecurity = false` across all 9 tables); awaiting separate migration task and approval.
4. **Production Security & Checkout Bugs Discovered**: Root `middleware.ts` is currently ignored by Next.js 14 (project uses `src/`), `/api/user/*` routes still have `'your-secret-key'` fallbacks, `pool.query` runs outside `db.transaction`, `POST /api/orders` trusts client `userId`/`paymentStatus`, and checkout UI includes shipping + 3% GST omitted on server totals (tracked in `.ai/tasks/pending.md`).
