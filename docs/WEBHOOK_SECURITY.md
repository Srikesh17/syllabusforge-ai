# Webhook & Service Security

Internal n8n endpoints (`/api/internal/*`) require `requireAutomationServiceAuth` (`server/src/middleware/serviceAuth.middleware.js`):

- **HMAC-SHA256 Signed Requests:** Signs `METHOD\nPATH\nTIMESTAMP\nNONCE\nBODY`.
- **Replay Protection:** Rejects timestamps outside `AUTOMATION_WEBHOOK_TOLERANCE_SECONDS` (default 300s) and persists used nonces in `webhook_nonces`.
- **Constant-Time Verification:** Uses `crypto.timingSafeEqual`.
- **Run-Scoped Authorization:** User ownership and source document IDs are resolved from PostgreSQL `automation_runs`, never trusted from webhook bodies.
