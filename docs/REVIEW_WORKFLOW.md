# Human Review Workflow

## Review States

- `pending_review` — Newly generated or backfilled question awaiting initial inspection.
- `in_review` — Educator has opened the SME Review Workspace or reopened a prior decision.
- `changes_requested` — Educator requested revisions with an explicit reason.
- `rejected` — Educator rejected the question with an explicit reason.
- `approved` — Active revision passed approval policy and is eligible for assessments.

## Draft Autosave & Optimistic Concurrency

In-progress edits are stored in `review_drafts` keyed by `(question_id, user_id)` with a monotonically increasing `version` integer. Submitting `expectedVersion` prevents stale overwrites with `409 DRAFT_VERSION_CONFLICT`.
