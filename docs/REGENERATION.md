# SyllabusForge AI — Feedback-Driven Regeneration & Revisions

## 1. Immutable Question Revisions
Every generated question starts with `revision_number = 1` (`initial_generation`) in `question_revisions`, referenced by `questions.active_revision_id`.
- Regenerating a question never overwrites Revision 1.
- Each successful regeneration allocates `MAX(revision_number) + 1` atomically and inserts a new `ai_regeneration` row linked via `parent_revision_id`.
- Audit reports always reference a specific `question_revision_id`.

## 2. Regeneration Workflow
1. Educator selects a flagged question and triggers `POST /api/questions/:questionId/regenerate` with `revisionId` and `auditReportId`.
2. Backend verifies ownership, report-to-revision match, and quota limits (`REGENERATION_MAX_ATTEMPTS`, `REGENERATION_DAILY_LIMIT`).
3. `buildRegenerationPrompt` supplies the original source snapshot, previous revision, and validated Critic issues.
4. Generated output passes 7-stage deterministic validation (`generationValidation.service.js`).
5. A new immutable revision is persisted, and an independent Critic audit is immediately executed on the new revision.
6. Educators inspect side-by-side changes, resolved issues, remaining issues, and compatible score deltas in the Revision Comparison Modal.
