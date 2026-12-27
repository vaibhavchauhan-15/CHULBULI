# Pre-Merge Verification Checklist

Run every applicable check after the **final edit** before opening/merging a PR to `main` or deploying. **Any `Fail` or `Not run` => overall status is `Not ready`.** Never push or merge to `main` without explicit written approval.

| # | Gate | Exact Command / Action | Pass Criteria & Current Baseline (`2026-12-27`) |
| --- | --- | --- | --- |
| 1 | **Clean install** | `npm ci` | Exit `0` using `package-lock.json`. *(Baseline: **Pass**)* |
| 2 | **Lint** | `npm run lint` | Exit `0`, zero ESLint warnings/errors. *(Baseline: **Pass**)* |
| 3 | **Type check** | `npx tsc --noEmit` | Exit `0`, zero TypeScript errors. *(Baseline: **Pass**)* |
| 4 | **Automated tests** | *Not configured* (`npm test` missing) | All unit/integration/E2E suites pass. *(Baseline: **Not run** — framework not yet approved/installed)* |
| 5 | **Production build** | `npm run build` | Exit `0` without injecting fake workarounds once `src/lib/email.ts` is lazy. *(Baseline: **Fail** without `RESEND_API_KEY`; **Pass** when `RESEND_API_KEY` is provided)* |
| 6 | **Secret scan** | `git ls-files ".env*"` and `git grep -n -E "postgresql://[^$]|PRIVATE KEY|API_SECRET|CLIENT_SECRET"` | Only `.env.example` tracked; zero hardcoded credentials in tracked files. *(Baseline: **Fail** — credentials in `scripts/` & `doc/`)* |
| 7 | **Dependency audit** | `npm audit --audit-level=high` (and `npm audit`) | Zero unresolved high/critical advisories. *(Baseline: **Fail** — 56 vulns: 6 critical, 27 high, 20 moderate, 3 low)* |
| 8 | **Migration & DB parity** | Compare `src/lib/db/schema.ts`, `migrations/meta/_journal.json`, and `supabase db query` (`pg_indexes` / `pg_tables`) | Schema, `_journal.json`, `drizzle.__drizzle_migrations`, indexes, and RLS policies match. *(Baseline: **Fail** — `0005` & `0003`/`0004` indexes missing; RLS off)* |
| 9 | **Responsive & UI check** | Inspect modified screens at `320px`, `360px`, `768px`, `1024px`, `1440px` (portrait & landscape) | Zero horizontal overflow, `>= 48x48` targets, WCAG 2.2 AA contrast, `.ai/design/ui-checklist.md` satisfied. |
| 10 | **Docs & task memory** | `git diff --name-only` | `.ai/` docs, `.env.example`, `README.md`, and `.ai/tasks/{active,pending,completed}.md` reflect all edits. |

## CI & GitHub Branch Protection (`.github/workflows/pr-checks.yml`)
- `.github/workflows/pr-checks.yml` runs job `verify` (`npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm run build` with CI dummy env vars, `git ls-files '.env*'`, and advisory `npm audit --audit-level=high`) on pull requests to `main` and `develop`.
- **GitHub Settings Action Needed (Manual by Repo Owner)**: In GitHub -> **Settings -> Branches -> Branch protection rules** (or Rulesets) for `main`, enable:
  1. **Require a pull request before merging** (with approvals if collaborating).
  2. **Require status checks to pass before merging** -> select **`verify`** (`PR Checks / verify`).
  3. **Block force pushes** and **Do not allow deletions**.
  *(Note: On GitHub's Free plan, branch protection is not enforced on private repositories — upgrade plan or make repo public for enforcement, and always enforce discipline locally.)*
