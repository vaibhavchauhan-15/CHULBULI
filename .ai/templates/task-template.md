# Task Template

Start every task with `.ai/prompts/11-new-task.md`. Copy this template into your plan before writing code.

```markdown
## Task: <short imperative title>
- **Branch**: `<feat|fix|chore|refactor>/<short-slug>` (never work directly on `main`)
- **Context Read**:
  - `AGENTS.md`, `.ai/tasks/active.md`, recent `.ai/tasks/completed.md`
  - Routed `.ai/` docs: `<list docs from AGENTS.md routing table>`
  - Source files verified: `<exact file paths>`

## Plan (Pause for Approval if `.ai/rules/approval-required.md` Applies)
- **Goal & Scope**: <what changes and what stays untouched>
- **Files Expected to Change**: `<exact file paths>`
- **Impact Assessment**:
  - *Web UI / Responsive / A11y*: <affected pages/components or None>
  - *API / Business Logic*: <affected endpoints/services or None>
  - *Database / Migrations*: <schema/index/RLS changes or None>
  - *Client State / Cache*: <Zustand/SWR/HTTP cache impact or None>
- **Risks & Rollback**: <failure modes and revert plan>
- **Verification & Tests Planned**: <lint, tsc, build, targeted manual/automated checks>

## Execution & Verification
- Run all applicable gates in `.ai/production/pre-merge-checklist.md` after final edit.
- Record real command output using `.ai/production/verification-report-template.md`.
- Update affected `.ai/` docs and `.ai/tasks/{active,pending,completed}.md`.
- Stop and ask for explicit written user approval before pushing or merging to `main`.
```
