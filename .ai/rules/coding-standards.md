# Coding Standards

Enforced by `tsconfig.json`, `.eslintrc.json`, `.ai/architecture/conventions.md`, `.ai/state-management/state-rules.md`, and `.ai/design/`.

## 1. TypeScript & Linting
- **Strict TypeScript (`tsconfig.json`)**: `strict: true`, path alias `@/*` -> `./src/*`. Define explicit interfaces/DTOs (`src/lib/services/admin/dto.ts`); avoid introducing new `any` types outside untyped third-party payloads.
- **Zero-Warning Gate**: All changes must pass `npm run lint` (`next lint` / `eslint-config-next` `14.1.0`) with zero warnings/errors and `npx tsc --noEmit` with zero errors.
- **Bundle & Runtime Boundaries**: Keep Node-only packages (`pg`, `cloudinary`, `firebase-admin`, `jsonwebtoken`, `bcryptjs`, `resend`, `crypto`) out of `'use client'` modules — split client-safe URL/type helpers (pattern: `src/lib/cloudinary-url.ts`).

## 2. Layering & Database Patterns
- **Admin Features**: Follow `src/app/admin/<feature>/page.tsx` (Server Component under `requireServerAdmin()`) -> `src/lib/services/admin/*.service.ts` + `dto.ts` + `ServiceError` -> `src/components/admin/*` (`useSWR` + `error.tsx` boundary).
- **API Handlers**: Wrap admin endpoints with `authMiddleware()` (`src/lib/middleware.ts`) and map `ServiceError` codes via `getServiceErrorStatus()`. Avoid mixing raw `pool.query` inside `db.transaction(async (tx) => ...)` — run transactional queries through `tx` itself.
- **Reuse First**: Reuse `src/lib/auth.ts`, `src/lib/validation.ts`, `src/lib/db/queries.ts`, and `src/components/admin/*` primitives instead of duplicating helpers.

## 3. State, UI & Cross-Platform Discipline
- **State**: Follow `.ai/state-management/state-rules.md` — no unapproved state libraries; guard `localStorage`-hydrated UI against SSR mismatch.
- **UI & Accessibility**: Follow `.ai/design/` — mobile-first (`320px`), `>= 48x48 px` targets, zero hover-only actions, theme tokens (`tailwind.config.ts`) instead of raw hex/undefined classes, WCAG 2.2 AA (`>= 4.5:1`), visible focus rings, and all 5 UI states.
- **Cross-Platform Scripts**: Do not rely on CMD-only `set` or POSIX-only inline env vars when adding new `package.json` scripts.
