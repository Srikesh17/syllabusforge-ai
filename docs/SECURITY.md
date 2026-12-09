# Security Architecture & Hardening Summary

- **Authentication:** `bcrypt` password hashing, `HttpOnly` JWT cookies (`sf_token`), double-submit CSRF tokens (`sf_csrf` + `x-csrf-token`), route-specific rate limiting (`apiLimiter`, `criticLimiter`, `exportLimiter`).
- **Authorization:** Every query filters by `req.user.id` derived from verified JWTs; `requireAdmin` gates `/api/evaluation/*`; `requireAutomationServiceAuth` gates `/api/internal/*` with HMAC-SHA256 + timestamp tolerance + `webhook_nonces` replay prevention.
- **Data & Export Safety:** Parameterized SQL throughout `pg`; student exports projected server-side in `assessmentProjection.service.js` to strip answer keys/explanations; CSV formula injection neutralized in `csvSanitizer.js`.
- **Observability:** `requestLogger` attaches `X-Request-Id` and logs `{ timestamp, requestId, method, path, status, durationMs }` without cookies, tokens, passwords, or private document bodies.
