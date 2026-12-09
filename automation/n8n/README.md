# SyllabusForge AI — n8n Automation Workflows

## Importable Workflows

1. `document-to-review.json` — Orchestrates Document -> Generate -> Audit -> Bounded Regenerate -> Human Review Queue.
2. `scheduled-generation.json` — Polls `POST /api/internal/automation/claim-due` every 15 minutes and executes scheduled runs.
3. `weekly-productivity-report.json` — Triggers `POST /api/internal/reports/generate-due` weekly.

## Local Docker Setup

1. Copy/set `N8N_ENCRYPTION_KEY` and `AUTOMATION_SERVICE_AUTH_SECRET` in your shell or `.env`.
2. Run `docker compose -f automation/n8n/docker-compose.yml up -d`.
3. Open `http://localhost:5678`, import the three JSON workflows, and activate them.
4. Set `AUTOMATION_ENABLED=true`, `N8N_BASE_URL=http://localhost:5678`, and `N8N_WEBHOOK_PATH=/webhook/syllabusforge-document-to-review` in `server/.env`.

Note: Inside Docker, `SYLLABUSFORGE_API_BASE` defaults to `http://host.docker.internal:3001` so n8n can reach the Express backend on the host machine.
