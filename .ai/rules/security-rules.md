# Security Rules

Derived from `.ai/system-design/auth-and-security.md` and `.ai/testing/security-testing.md`.

## 1. Secrets & Environment Hygiene
- **Zero hardcoded secrets or fallbacks**: Never hardcode credentials, connection strings, or fallback strings such as `'your-secret-key'`. Missing critical env vars (`JWT_SECRET`, `CRON_SECRET`, `DATABASE_URL`, `PHONEPE_*`) must fail closed on the server (lazy-check external service keys like `RESEND_API_KEY` at send time, not module import, so `next build` doesn't break without production keys).
- **Client isolation**: Never expose server secrets in `NEXT_PUBLIC_*` vars, API JSON responses, production stack traces, or console logs.
- **Git hygiene**: Keep `.env`, `.env*.local`, and `.env.production` untracked; update `.env.example` with variable **names** and placeholders when adding new env vars.

## 2. Authentication & Authorization
- **Central JWT verification**: Always verify `auth_token` on the server via `verifyToken()` in `src/lib/auth.ts` (enforces `>= 32`-char `JWT_SECRET`, `HS256`, `issuer: 'chulbuli-jewels'`, `audience: 'chulbuli-api'`). Never write local `jwt.verify()` helpers.
- **Server-side access control**: Guard admin pages with `requireServerAdmin()` (`src/lib/admin/auth.ts`), admin APIs with `authMiddleware()` (`src/lib/middleware.ts`), and customer endpoints (`/api/user/*`, `/api/orders`, `/api/reviews`) using `payload.userId` from `verifyToken()` — never trust `body.userId` or `body.role`.
- **Account & password checks**: Reject `deleted` users in auth/verify flows and use `hashPassword()` (12 rounds) + `validatePassword()` for password changes.

## 3. Input Validation, Payments, Uploads & Middleware
- **Sanitize & validate**: Validate all inputs via `src/lib/validation.ts` (`sanitizeText`, `validateEmail`, `validatePhoneNumber`, `validatePincode`, explicit field allowlists).
- **Transactions & payments**: Compute totals, shipping, tax, and stock deductions server-side inside one `db.transaction` using `tx`; verify PhonePe `SHA256(username:password)` webhook headers (`verifyWebhookSignature`); enforce idempotent `WHERE paymentStatus = 'pending'` state updates.
- **Middleware & uploads**: Exempt signed server-to-server webhooks carefully while keeping origin checks for browser mutations; enforce upload count (`<= 10`), `5MB` size, and JPEG/PNG/WebP MIME limits (`SECURITY_CONFIG`).
