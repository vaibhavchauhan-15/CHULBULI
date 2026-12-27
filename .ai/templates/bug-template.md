# Bug Fix Template

Follow `.ai/testing/regression-testing.md`: reproduce before editing, fix the root cause narrowly, and prove no regression after final edit.

```markdown
## Bug: <short description>
- **Branch**: `fix/<short-slug>`
- **Symptom & Affected Route/File**: `<URL / endpoint / component:line>`
- **Verified Root Cause**: <exact mechanism confirmed in real source files/logs>

## Fix & Regression Plan
1. **Reproduce Before Fix**:
   - Capture exact failing command, HTTP status/response, DB query, or test output before changing code.
2. **Narrow Patch**:
   - Fix root cause at the responsible layer without deleting tests, weakening validation, or silencing auth/transaction checks.
   - Check for sibling occurrences (e.g., all 8 `/api/user/*` routes or both `orders/route.ts` and `phonepe/create/route.ts`).
3. **Regression & Gate Verification**:
   - Re-run reproduction check after final edit and confirm it passes.
   - Run `npm run lint`, `npx tsc --noEmit`, `npm run build`, and any applicable checks from `.ai/production/pre-merge-checklist.md`.

## Verification Record
- **Before Fix**: `<exact failing command / HTTP output / test trace>`
- **After Fix**: `<exact passing command / HTTP output / test trace>`
- **Docs & Task Memory Updated**: `<affected .ai/* docs, pending.md, completed.md>`
```
