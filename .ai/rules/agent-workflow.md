# Agent Workflow

Standard 8-step workflow matching `.ai/prompts/11-new-task.md` and `.ai/templates/`.

1. **Orient (Minimal Context Load)**:
   - Read `AGENTS.md`, `.ai/tasks/active.md`, recent entries in `.ai/tasks/completed.md`, and **only** the `.ai/` docs listed in `AGENTS.md`'s routing table for your task type.
2. **Verify Against Real Code**:
   - Inspect the real source files, routes, schema, and configs involved. If `.ai/` docs differ from code, trust the code, inform the user, and update the stale doc.
3. **Plan & Gate Check**:
   - Write a concise plan using `.ai/templates/task-template.md` (or `feature-template.md` / `bug-template.md`): files to change, web UI/API/DB/state impact, risks, and checks.
   - **Stop and wait for explicit approval** if any condition in `.ai/rules/approval-required.md` applies.
4. **Branch Discipline**:
   - Create and work on a descriptive branch (`feat/...`, `fix/...`, `chore/...`), **never** directly on `main`.
5. **Implement Narrowly**:
   - Apply minimal, clean edits compliant with `.ai/rules/general-rules.md`, `.ai/rules/coding-standards.md`, and `.ai/rules/security-rules.md`.
   - For bug fixes, capture reproduction evidence before patching (`.ai/testing/regression-testing.md`).
6. **Verify After Final Edit**:
   - Run every applicable gate in `.ai/production/pre-merge-checklist.md` (`npm run lint`, `npx tsc --noEmit`, `npm run build`, secret scan, audit, responsive widths `320`–`1440px`). Fix all failures before continuing.
7. **Update Memory & Docs**:
   - Update any affected `.ai/` docs, `.ai/tasks/active.md`, `.ai/tasks/pending.md`, and prepend a new entry to `.ai/tasks/completed.md` (archiving older entries into an `archive/` subfolder under `.ai/tasks/` once `completed.md` passes ~150 lines).
8. **Report & Pause**:
   - Present changed files, exact verification results using `.ai/production/verification-report-template.md` (`Pass` / `Fail` / `Not run`), and unverified gaps. Stop and wait for explicit written user approval before pushing or merging to `main`.
