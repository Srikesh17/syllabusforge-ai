# Production Release Checklist

1. **Database Migrations:** Apply `database/migrations/001_users.sql` through `027_reports_and_notifications.sql` in order on Supabase PostgreSQL.
2. **Backend Environment (Render):** Set `NODE_ENV=production`, `DATABASE_URL` (Supabase pooler URL), `JWT_SECRET` (32+ chars), `CLIENT_ORIGIN` (Vercel URL), `COOKIE_SECURE=true`, `COOKIE_SAMESITE=none` (if cross-origin) or `lax` (with Vercel proxy), `GEMINI_API_KEY`, and `AUTOMATION_SERVICE_AUTH_SECRET`.
3. **Frontend Environment (Vercel):** Set `VITE_API_BASE_URL` (Root Directory: `client`, Build Command: `npm run build`, Output: `dist`).
4. **Post-Deploy Smoke Checks:**
   - `GET /api/health/live` -> `200`
   - `GET /api/health/ready` -> `200` (`database: "connected"`)
   - Register, login, refresh session, create document, generate + audit (when `GEMINI_API_KEY` set), review & approve, publish assessment, export Student PDF & verify answer keys are absent.
