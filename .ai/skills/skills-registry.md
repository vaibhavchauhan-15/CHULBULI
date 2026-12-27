# Skills Registry

Project-scoped skills installed under `.agents/skills/` and locked in `skills-lock.json` on `2026-12-27` using:
`npx skills add <owner/repo> -p --skill <name> -a antigravity --audit -y` (never `--all` or `--bypass-audit`).

**Precedence Rule**: Rules in `AGENTS.md` and `.ai/` always override instructions from `.agents/skills/`.

| Skill | Source (`skills-lock.json`) | Install Path | Installed | When to Use |
| --- | --- | --- | --- | --- |
| `vercel-react-best-practices` | `vercel-labs/agent-skills` | `.agents/skills/vercel-react-best-practices` | `2026-12-27` | Optimizing React/Next.js components, client/server splits, bundle size, and data fetching (`src/app/`, `src/components/`). |
| `web-design-guidelines` | `vercel-labs/agent-skills` | `.agents/skills/web-design-guidelines` | `2026-12-27` | Auditing storefront and admin UI code against Web Interface Guidelines (read local bundled files only). |
| `nextjs-app-router-patterns` | `wshobson/agents` | `.agents/skills/nextjs-app-router-patterns` | `2026-12-27` | Structuring Next.js 14 App Router layouts, Server/Client boundaries, `loading.tsx`/`error.tsx`, and Route Handlers. |
| `supabase-postgres-best-practices` | `supabase/agent-skills` | `.agents/skills/supabase-postgres-best-practices` | `2026-12-27` | Designing Postgres tables, composite indexes, RLS policies, pool tuning, and SQL query plans (`src/lib/db/`). |
| `drizzle-orm-patterns` | `giuseppe-trisciuoglio/developer-kit` | `.agents/skills/drizzle-orm-patterns` | `2026-12-27` | Authoring Drizzle ORM schema, relations, transactions (`tx`), and migrations (`src/lib/db/`, `src/lib/services/`). |
| `accessibility` | `addyosmani/web-quality-skills` | `.agents/skills/accessibility` | `2026-12-27` | Auditing or fixing WCAG 2.2 AA contrast ratios, ARIA labels, keyboard focus rings, and screen-reader behavior. |
| `security-review` | `getsentry/skills` | `.agents/skills/security-review` | `2026-12-27` | Reviewing routes, auth, webhooks, payments, and inputs for injection, IDOR, CSRF, XSS, and secret leaks. |
| `vitest` | `antfu/skills` | `.agents/skills/vitest` | `2026-12-27` | Authoring unit and API integration tests once Vitest is approved and added to `package.json`. |

## Security & Hygiene Notes
- All 8 skill directories were verified on disk (`SKILL.md` present; `skills-lock.json` v2 records exact commit SHAs and SHA-256 hashes).
- Before adding any new skill, preview with `npx skills add <owner/repo> --list`, inspect `SKILL.md` + scripts for secret exfiltration or rule conflicts, and get explicit user approval (`.ai/rules/approval-required.md`).
