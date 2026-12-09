# Product Analytics & Instrumentation

SyllabusForge AI records server-verified events in `product_events` via `server/src/services/telemetry.service.js` with unique `event_key` idempotency.

## Metric Cohorts & Denominators

- **Human Approval Rate:** `approved / (approved + rejected) * 100`. Excludes `pending_review` and `changes_requested`. Returns `null` when denominator is `0`.
- **Human Edit Rate:** `approved_with_human_edits / approved * 100`. Counts committed `human_edit` revisions, not autosaves.
- **Cohort Production Funnel:** Tracks unique logical questions from a selected generation date range through `generated -> audited -> ai_passed -> human_reviewed -> human_approved -> published`.
