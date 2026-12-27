# Feature Template

Use alongside `.ai/templates/task-template.md` when adding new user-facing or admin capabilities.

```markdown
## Feature: <feature name>
- **Branch**: `feat/<short-slug>`
- **Target Persona & Journey**: <Customer / Guest / Admin workflow & success outcome>

## Design & Architecture Alignment
- **Code Layer (`.ai/architecture/conventions.md`)**:
  - *Admin*: Server page (`src/app/admin/`) -> `src/lib/services/admin/*.service.ts` + `dto.ts` -> client view in `src/components/admin/` (`useSWR`, `error.tsx`) + `authMiddleware` route.
  - *Storefront / Customer*: `src/app/` page -> typed `/api/` route (+ service module if logic is non-trivial) using `verifyToken()` & Drizzle transactions.
  - *Client/Server Isolation*: Never import Node SDKs (`pg`, `cloudinary`, `firebase-admin`, `resend`, `jsonwebtoken`, `bcryptjs`) into `'use client'` files.
- **State & Caching (`.ai/state-management/state-rules.md`)**:
  - Local form/UI state -> `useState`; filters/pagination -> URL `searchParams`; remote admin data -> SSR + `useSWR`; cross-page session/cart -> existing Zustand stores with `mounted`/`isClient` SSR guards.
- **UI, Mobile & A11y (`.ai/design/`)**:
  - `320px` mobile-first, `>= 48x48 px` touch targets, zero hover-only actions, WCAG 2.2 AA (`>= 4.5:1`), visible focus rings, and all 5 UI states (`loading`, `empty`, `error`, `offline`, `success`).
- **Database & Security (`.ai/system-design/`, `.ai/rules/security-rules.md`)**:
  - Update `src/lib/db/schema.ts` -> `npm run db:generate` (ask approval before `db:migrate`); validate/sanitize inputs via `src/lib/validation.ts`; enforce server-side auth, role, ownership, price, and stock checks.

## Verification
- Inspect rendered layouts at `320px`, `360px`, `768px`, `1024px`, and `1440px` (portrait & landscape).
- Complete `.ai/production/pre-merge-checklist.md` and `.ai/production/verification-report-template.md`.
- Update `.ai/` docs and `.ai/tasks/completed.md`; wait for written approval before merging to `main`.
```
