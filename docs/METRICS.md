# Review & Publishing Metrics

## Active Review Time Telemetry

- `review_sessions` tracks active review sessions per `(question_id, user_id)`.
- Heartbeats (`POST /api/review-sessions/:sessionId/heartbeat`) increment `active_seconds` on the session and `active_review_seconds` on `question_review_states`.
- Each heartbeat increment is server-capped by `REVIEW_HEARTBEAT_SECONDS` (default 30s) and `REVIEW_IDLE_TIMEOUT_SECONDS` (default 120s) to prevent inflated durations from idle tabs.

## Dashboard Metrics

`GET /api/dashboard/overview` returns real database counts for `reviewStatistics` (`pendingReview`, `inReview`, `approved`, `rejected`, `changesRequested`, `editedByHuman`, `totalReviewSeconds`) and `publishingStatistics` (`totalAssessments`, `publishedAssessments`, `publishedVersions`, `completedExports`).
