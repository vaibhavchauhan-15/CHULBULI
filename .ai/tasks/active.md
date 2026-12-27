# Active Work

## In Progress
- None — `.ai/` setup (`01`–`10`) and full codebase re-verification + doc optimization are complete.
- Start every new task via `.ai/prompts/11-new-task.md` on a dedicated feature/fix branch (`feat/...`, `fix/...`), never directly on `main`.

## Working Branch & Uncommitted Changes
- Currently on `feat/unhide-pages-and-tabs` (branched from `chore/optimize-dev-script`) with the prior uncommitted setup artifacts (`AGENTS.md`, `.ai/`, `.agents/skills/`, `skills-lock.json`, `.github/workflows/pr-checks.yml`), Vercel-only cleanup + `dev` script edits (`package.json`, `next.config.js`, `vercel.json`, `README.md`, etc.), and the new UI visibility & navigation updates (`Navbar`, `Footer`, `page.tsx`, `products/page.tsx`, `products/[id]/page.tsx`, `about`, `care`, `contact`, `help`, `privacy`, `refund`, `returns`, `shipping`, `terms`, `not-found`, `order-success`, `payment-failed`, `admin/users`, `admin/reviews`, `ProductFormModal`).
- **Next Step**: User reviews working tree, stages/commits on `feat/unhide-pages-and-tabs` + PR (or explicitly approves merge), and enables GitHub branch protection on `main`.

## Active Blockers & Waiting Items
1. **GitHub Branch Protection**: `gh` CLI is not installed locally; owner must enable PR + `PR Checks / verify` + force-push/deletion protection on `main` in GitHub Repository Settings (requires paid/Pro plan or public repo if currently private on GitHub Free).
2. **`RESEND_API_KEY`**: Missing in local `.env.local`/`.env.production` and `.env.example`, causing plain `npm run build` to fail during `Collecting page data` via `src/lib/email.ts`.
3. **Database Schema Drift**: `0005_remove_razorpay_columns.sql` and `0003`/`0004` composite indexes remain unapplied in live Supabase Postgres (`rowsecurity = false` across all 9 tables); awaiting separate migration task and approval.
4. **Production Security & Checkout Bugs Discovered**: `middleware.ts` production origin check blocks server-to-server PhonePe webhooks (`403`), `/api/user/*` & `/api/cron/cleanup-pending-orders` have `'your-secret-key'` fallbacks, `pool.query` runs outside `db.transaction`, `POST /api/orders` trusts client `userId`/`paymentStatus`, and checkout UI includes shipping + 3% GST omitted on server totals (tracked in `.ai/tasks/pending.md`).
