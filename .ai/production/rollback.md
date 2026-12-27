# Rollback Plan

## 1. Application Code Rollback (Vercel & Git)
1. **Immediate Production Restore (Zero-Downtime via Vercel)**:
   - Open Vercel Dashboard -> project `chulbuli-store` -> **Deployments** -> locate the last verified `main` production deployment -> click **Instant Rollback** (or run `vercel rollback` after explicit user approval).
   - Verify rollback via `GET /api/health` (`200`) and `GET /api/payment/phonepe/verify-env`.
2. **Git History Rollback (Permanent Fix)**:
   - Create a branch off `main` (`fix/revert-<short-sha>`), run `git revert <bad-commit-sha>`, execute `.ai/production/pre-merge-checklist.md`, open a PR to `main`, and merge only after written approval.
   - **Never** run `git push --force` or rewrite history on `main`.

## 2. Database Rollback (Supabase PostgreSQL + Drizzle)
- Drizzle migrations (`src/lib/db/migrations/`) are **forward-only** SQL scripts with no automatic `down` runner.
- **Preventive Rule**: Ship additive, backward-compatible schema changes first (nullable columns, `CREATE INDEX IF NOT EXISTS`, deferring `DROP COLUMN` until old code is no longer served or rolled back).
- **Reverting Additive Migrations**:
  1. Write a new compensating forward SQL migration (e.g., `DROP INDEX IF EXISTS ...`) via `drizzle-kit generate` or reviewed SQL.
  2. Test against non-production data first, obtain explicit user approval, and execute via `supabase db query` or `npm run db:migrate`.
- **Recovering From Destructive DDL / Data Corruption**:
  - Restore via Supabase Dashboard **Database Backups** or **Point-in-Time Recovery (PITR)** (availability depends on the active Supabase billing plan).

## 3. Mobile Releases
- Not applicable — no native mobile app or App Store / Play Store release pipeline exists.

## 4. Actions That Cannot Be Undone
- **Destructive SQL**: Executed `DROP TABLE`, `DROP COLUMN` (e.g., `0005_remove_razorpay_columns.sql` once applied), `TRUNCATE`, or `DELETE` without an active PITR/snapshot backup (including `DELETE /api/user/delete` anonymization and `forceDelete` product deletion of `OrderItem`s).
- **Captured Financial Transactions**: Completed PhonePe charges/settlements cannot be reversed by code rollback — refunds must be issued manually via PhonePe Business Dashboard or Refund API.
- **External Side Effects**: Order confirmation emails already dispatched via Resend (`src/lib/email.ts`), images destroyed via Cloudinary `deleteImage()` (`src/lib/cloudinary.ts`), and `WebhookLog` / `Order` state transitions already observed by customers.
