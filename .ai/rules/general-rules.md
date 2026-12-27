# General Rules

Mandatory operating discipline for every AI agent working in this repository.

## 1. Scope & Change Discipline
- **Stay strictly in scope**: Edit only files required by the approved task. Do not perform unrequested refactors, global token rewrites, or dependency upgrades unless explicitly approved.
- **Documentation integrity**: Preserve existing comments and docstrings unrelated to your changes unless asked otherwise.
- **One fact in one file**: Avoid duplicating details across `.ai/` folders — store each fact in its canonical doc and cross-link from other docs.

## 2. Grounding in Real Code
- **Verify against source code first**: Always read the actual files, config, and schema before planning or editing.
- **Code overrides stale docs**: If `.ai/` documentation conflicts with real source code or live database state, trust the real code/DB, tell the user explicitly, and update the stale `.ai/` doc.
- **Never invent**: Mark missing details `Not found` or `Needs confirmation` — never extrapolate file paths, symbol names, counts, or command results.

## 3. Clarity, Precedence & Privacy
- **Ask before assuming**: If acceptance criteria, target branch, or destructive consequences are ambiguous, ask the user first.
- **Project rules win**: `AGENTS.md` and `.ai/rules/*` override guidance from `.agents/skills/*`.
- **Zero secrets or PII**: Never copy API keys, passwords, JWTs, `DATABASE_URL` strings, or user PII into source files, `.ai/` docs, logs, or responses.

## 4. Honest Verification
- **Never fake passes**: Never report a lint, typecheck, build, test, or browser check as passing unless you executed it **after your final edit** and observed every check pass.
- **Strict readiness rule**: Any `Fail` or `Not run` item in `.ai/production/pre-merge-checklist.md` makes the change `Not ready`.
