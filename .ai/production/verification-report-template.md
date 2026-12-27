# Verification Report Template

Copy into PR descriptions or task completion summaries before asking for merge/deploy approval.
**Rule: Any `Fail` or `Not run` => `Overall Status: Not ready`.**

```markdown
## Verification Report — <PR / Task Title>
- **Branch / Commit**: `<branch>` (`<short-sha>`)
- **Date**: `YYYY-MM-DD`
- **Overall Status**: `Ready` | `Not ready`

| Check | Command / Method | Result (`Pass` / `Fail` / `Not run`) | Evidence (Exit Code, Counts, Notes) |
| --- | --- | --- | --- |
| Clean install | `npm ci` | | |
| Lint | `npm run lint` | | |
| Type check | `npx tsc --noEmit` | | |
| Automated tests | `<command or Not configured>` | | |
| Production build | `npm run build` | | |
| Secret scan | `git ls-files ".env*"` + `git grep` | | |
| Dependency audit | `npm audit --audit-level=high` | | |
| Migration & DB parity | `drizzle-kit` / `supabase db query` | | |
| Responsive & UI check | `320/360/768/1024/1440px` (portrait & landscape) | | |
| Docs & task history | `git diff --name-only` | | |

### Remaining Risks, Unverified Gaps & Approvals Needed
- <List any blocked checks, unapplied DB migrations, env vars needed in Vercel, or GitHub branch protection rules>
- Explicit written user approval required before pushing or merging to `main` or deploying to production.
```
