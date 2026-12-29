# Active Work

## In Progress
- Replaced all 5 homepage category card icons (`public/categories/{earrings,necklaces,rings,bangles,sets}.jpg`) and all 3 homepage feature card emoji icons (`public/features/{free-shipping,quality-assured,easy-returns}.jpg`) with cohesive Nano Banana studio photography, made the category grid responsive across all device widths, and aligned the 3-column feature card layout in `src/app/page.tsx` on `feat/category-card-images` (branched from `main` at `3128621`).

## Working Branch & Uncommitted Changes
- Currently on `feat/category-card-images` (branched from `main` at `3128621`).
- Task edits: `public/categories/{earrings,necklaces,rings,bangles,sets}.jpg`, `public/features/{free-shipping,quality-assured,easy-returns}.jpg`, `src/app/page.tsx`, and `.ai/` docs (`tasks/{active,pending,completed}.md`, `context/project-overview.md`, `design/screen-audit.md`).
- Pre-existing unrelated working-tree edits carried from `chore/install-agentation-dev`: `package.json`, `package-lock.json`, `src/app/layout.tsx`, `src/components/AgentationProvider.tsx`.
- **Next Step**: User reviews verification report for `feat/category-card-images` and gives explicit written approval before committing, pushing, or merging to `main`.

## Active Blockers & Waiting Items
1. **GitHub Branch Protection**: `gh` CLI is not installed locally; owner must enable PR + `PR Checks / verify` + force-push/deletion protection on `main` in GitHub Repository Settings (requires paid/Pro plan or public repo if currently private on GitHub Free).
3. **Duplicate Lockfiles & Dependency Advisories**: `pnpm-lock.yaml` and `pnpm-workspace.yaml` coexist with `package-lock.json` (`npm ci` in `vercel.json`/CI), and `next@14.1.0` + `npm audit` vulnerabilities (56 total) require approval before removal/upgrade.
4. **Database Schema Drift**: `0005_remove_razorpay_columns.sql` and `0003`/`0004` composite indexes remain unapplied in live Supabase Postgres (`rowsecurity = false` across all 9 tables); awaiting separate migration task and approval.
5. **Production Security & Checkout Bugs Discovered**: `middleware.ts` production origin check blocks server-to-server PhonePe webhooks (`403`), `/api/user/*` & `/api/cron/cleanup-pending-orders` have `'your-secret-key'` fallbacks, `pool.query` runs outside `db.transaction`, `POST /api/orders` trusts client `userId`/`paymentStatus`, and checkout UI includes shipping + 3% GST omitted on server totals (tracked in `.ai/tasks/pending.md`).
