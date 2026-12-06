# Human-in-the-Loop (HITL) Review Architecture

SyllabusForge AI enforces an educator-controlled review gate between AI generation/auditing and assessment publishing.

## Core Principles

1. **AI Assists, Humans Decide:** Gemini Generator and Critic scores inform the educator, but never substitute for human educational approval.
2. **Immutable Revision History:** Every manual edit creates a new `human_edit` row in `question_revisions` with `created_by` and `edit_reason`.
3. **Automatic Re-Audit:** Material edits trigger an automatic Critic re-audit on the new revision when `AUTO_AUDIT_HUMAN_REVISIONS=true`.
4. **Full Accountability:** Every status transition is recorded in `review_decisions`.
