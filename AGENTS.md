# AGENTS.md — Chulbuli Jewels

Chulbuli Jewels is a full-stack Next.js 14 (App Router, TypeScript, Tailwind CSS) B2C women's jewelry web app hosted exclusively on Vercel (`main` prod, `develop` preview) using Drizzle ORM + Supabase PostgreSQL (`pg`), Zustand, SWR, Firebase Google OAuth, PhonePe v2, Cloudinary, and Resend (no mobile app). Core commands: `npm ci`, `npm run dev`, `npm run lint`, `npx tsc --noEmit`, `npm run build` (currently needs `RESEND_API_KEY` due to top-level init in `src/lib/email.ts`), and `npm audit` (no automated test suite exists yet).

## Non-Negotiable Rules
1. **Start right**: Always read `.ai/tasks/active.md` and recent `.ai/tasks/completed.md` first; begin every task via `.ai/prompts/11-new-task.md` on a dedicated feature/fix branch.
2. **Protect `main` & gated actions**: Never push, commit directly to, or merge into `main` without explicit written approval; pause for every item in `.ai/rules/approval-required.md`.
3. **Zero secrets & strict server auth**: Never copy keys/PII into code, docs, or logs; never use `'your-secret-key'` fallbacks; always verify sessions via `verifyToken()` (`src/lib/auth.ts`) and server guards.
4. **Trust real code over docs**: Verify against source code and live DB; if `.ai/` docs drift, trust code and update `.ai/`. Rules in `AGENTS.md` and `.ai/` override `.agents/skills/`.
5. **Never fake verification**: Run `.ai/production/pre-merge-checklist.md` after final edits; any `Fail` or `Not run` => `Not ready`.

## Task Routing Table (Read Only What Matches Your Task)

| Task Type | Read These Files First |
| --- | --- |
| **Any task (start)** | `.ai/tasks/active.md`, `.ai/tasks/pending.md`, `.ai/tasks/completed.md`, `.ai/rules/agent-workflow.md` |
| **UI / Styling / Page** | `.ai/design/design-system.md`, `.ai/design/mobile-first.md`, `.ai/design/responsive-design.md`, `.ai/design/accessibility.md`, `.ai/design/ui-checklist.md`, `.ai/design/screen-audit.md` |
| **Client State / Cache** | `.ai/state-management/state-inventory.md`, `.ai/state-management/state-flow.md`, `.ai/state-management/caching.md`, `.ai/state-management/synchronization.md`, `.ai/state-management/state-rules.md` |
| **API / Architecture** | `.ai/architecture/architecture.md`, `.ai/architecture/conventions.md`, `.ai/architecture/known-issues.md`, `.ai/system-design/system-overview.md`, `.ai/system-design/api-contracts.md`, `.ai/system-design/data-flows.md`, `.ai/system-design/reliability.md` |
| **Database / Schema** | `.ai/system-design/data-model.md`, `.ai/context/commands.md`, `.ai/rules/approval-required.md` |
| **Auth / Security** | `.ai/system-design/auth-and-security.md`, `.ai/testing/security-testing.md`, `.ai/rules/security-rules.md` |
| **Bug Fix** | `.ai/templates/bug-template.md`, `.ai/testing/regression-testing.md`, `.ai/testing/critical-paths.md` |
| **Feature / Testing** | `.ai/templates/feature-template.md`, `.ai/testing/testing-strategy.md`, `.ai/testing/test-gaps.md` |
| **Release / CI / Rollback** | `.ai/production/pre-merge-checklist.md`, `.ai/production/deployment.md`, `.ai/production/rollback.md`, `.ai/production/verification-report-template.md` |

## Additional Indexes
- **Context & Decisions**: `.ai/context/project-overview.md`, `.ai/context/tech-stack.md`, `.ai/context/project-structure.md`, `.ai/architecture/decisions.md`
- **Rules & Templates**: `.ai/rules/general-rules.md`, `.ai/rules/coding-standards.md`, `.ai/templates/task-template.md`
- **Installed Skills & CI**: `.ai/skills/skills-registry.md` (`.agents/skills/`), `.github/workflows/pr-checks.yml`
