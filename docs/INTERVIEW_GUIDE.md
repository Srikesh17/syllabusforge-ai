# SyllabusForge AI — Technical Interview & Resume Guide

## Project Pitches

### 30-Second Introduction
SyllabusForge AI is a full-stack educational assessment engineering platform built with React, Node.js/Express, PostgreSQL, Google Gemini, and n8n. Instead of treating LLM output as production-ready, it runs a Generator–Critic pipeline with deterministic validation, source grounding checks, bounded regeneration, mandatory Human-in-the-Loop approval, immutable assessment versioning, and isolated student vs. educator PDF/CSV/JSON exports.

### 2-Minute Explanation
Educators upload or author structured syllabus notes in PostgreSQL. When generating MCQs or debugging questions, the backend captures an immutable source snapshot, sends a structured-output prompt to Gemini, and validates the JSON schema and verbatim source quotes deterministically. An independent Critic LLM call then scores the question across 8 weighted rubric dimensions (factual correctness, answer consistency, source grounding, clarity, distractor/debugging quality, Bloom's alignment, difficulty alignment, explanation quality) and flags critical/major/minor issues. Problematic questions can undergo bounded regeneration, creating immutable revisions. Educators inspect findings in a 3-panel Review Workspace, make manual edits (`human_edit`), and grant final approval before publishing immutable assessment versions and exporting Student Papers (with answer keys stripped server-side) or Educator Answer Keys.

### 5-Minute Deep Dive Architecture

```mermaid
flowchart LR
  UI[React + Vite UI] --> API[Express API + Auth/CSRF]
  API --> DB[(PostgreSQL)]
  API --> Gen[Generator LLM + Zod Validation]
  Gen --> Critic[Independent Critic LLM + Quality Policy]
  Critic --> HITL[Human-in-the-Loop Review]
  HITL --> Pub[Immutable Assessment Versions]
  Pub --> Exp[PDFKit / CSV / JSON Exporters]
  n8n[n8n Workflows] <-->|HMAC-SHA256 + Nonce| API
```

---

## ATS-Friendly Resume Bullets (Verified Implementation)
- Engineered a full-stack **Generator–Critic AI assessment platform** (React, Node.js, Express, PostgreSQL, Google Gemini) featuring immutable source snapshots, Zod schema validation, verbatim source-evidence verification, and bounded feedback-driven regeneration.
- Built a **Human-in-the-Loop review and publishing pipeline** with optimistic-concurrency draft autosave, immutable `question_revisions` (`initial_generation`, `ai_regeneration`, `human_edit`), policy-gated approvals, and server-side projected PDF/CSV/JSON exports with student answer-key isolation and CSV formula-injection sanitization.
- Implemented **product analytics, AI evaluation, and n8n workflow automation** including idempotent event telemetry, 40-case golden dataset evaluation (1-to-1 precision/recall/F1 Critic scoring), and HMAC-SHA256 signed webhook orchestration with replay protection.

---

## 40 Project-Specific Technical Interview Questions & Answers

1. **Why did you build SyllabusForge AI?** — To solve the unreliability of raw LLM question generation by pairing structured generation with independent Critic auditing, deterministic validation, and mandatory educator approval.
2. **Why a Generator–Critic architecture instead of a single prompt?** — Separating generation from evaluation prevents self-grading bias and surfaces structured issue categories, severity levels, and actionable fixes.
3. **Do two Gemini calls guarantee factual correctness?** — No. Using the same underlying model family gives procedural separation, not statistical independence; correlated model errors remain possible, which is why human review is mandatory.
4. **Why is deterministic validation necessary after structured LLM output?** — LLMs can still emit duplicate MCQ options, invalid `correctOptionId` references, or fabricated quotes despite JSON schema constraints.
5. **Why are `generation_source_snapshots` immutable?** — Auditing and human review must evaluate the exact text snapshot used during generation, even if the educator later edits the live document.
6. **How is hallucination risk detected?** — Through deterministic verbatim substring verification against source sections plus Critic source-grounding and unsupported-claim checks.
7. **How do you defend against prompt injection in source documents?** — Untrusted source text is isolated from system instructions, strict output schemas are enforced, and the model has zero access to DB credentials or tools.
8. **How is regeneration bounded?** — By `REGENERATION_MAX_ATTEMPTS` (default 2) and `REGENERATION_DAILY_LIMIT` (default 10) to prevent infinite loops and runaway token costs.
9. **How is human approval enforced?** — `approvalPolicy.service.js` blocks approval (`422`) when completed audits are missing or critical issues remain unresolved (`open`).
10. **How are question revisions preserved?** — `question_revisions` stores append-only snapshots with `revision_number`, `parent_revision_id`, `revision_origin`, `created_by`, and `edit_reason`.
11. **How are stale approvals prevented?** — `questions.active_revision_id` tracks the latest revision; material human edits revert `review_status` from `approved` to `in_review` and clear `approved_revision_id`.
12. **How are student answer keys protected during export?** — `assessmentProjection.service.js` projects `student` payloads on the server to strip `correctOptionId`, `explanation`, `bugDescription`, `correctedCode`, and `sourceEvidence`.
13. **Why PostgreSQL instead of MongoDB?** — Relational foreign keys, `CHECK` constraints, `SELECT ... FOR UPDATE SKIP LOCKED`, CTE-based analytics, and ACID transactions protect multi-table state integrity.
14. **Where are database transactions used?** — User registration + profile creation, question batch + initial revisions, human review state transitions + decision logs, and immutable assessment publishing.
15. **How does JWT authentication work?** — Signed JWTs are issued at login/register and stored in `HttpOnly` cookies (`sf_token`), verified on protected routes by `requireAuth`.
16. **Why HttpOnly cookies instead of `localStorage`?** — `HttpOnly` cookies cannot be read by JavaScript, mitigating token theft via XSS.
17. **How is CSRF prevented?** — Double-submit cookie pattern (`sf_csrf` cookie matched against `x-csrf-token` header) enforced by `verifyCsrf` on state-changing routes.
18. **How does n8n communicate with Express?** — Express triggers n8n via signed outbound webhooks; n8n calls narrowly scoped `/api/internal/*` endpoints authenticated via `requireAutomationServiceAuth`.
19. **How does webhook HMAC authentication work?** — Signs `METHOD\nPATH\nTIMESTAMP\nNONCE\nBODY` with HMAC-SHA256 and verifies with `crypto.timingSafeEqual`.
20. **How are webhook replay attacks prevented?** — Timestamps outside `AUTOMATION_WEBHOOK_TOLERANCE_SECONDS` (300s) are rejected and nonces are persisted in `webhook_nonces`.
21. **How are duplicate workflow executions prevented?** — Manual triggers enforce unique `request_id`; scheduled runs enforce `UNIQUE (automation_config_id, scheduled_occurrence_at)`.
22. **Can n8n automation approve questions or publish assessments?** — No. Internal service endpoints are strictly scoped to generation, auditing, regeneration, and queuing for human review.
23. **How does draft autosave avoid creating noisy revisions?** — Edits autosave to mutable `review_drafts` with optimistic concurrency (`version`); immutable `question_revisions` are created only on explicit commit.
24. **How is CSV formula injection prevented?** — `csvSanitizer.js` prefixes cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r` with `'` during serialization.
25. **How does active review duration avoid inflation from idle tabs?** — Frontend heartbeats run only when `document.visibilityState === 'visible'` and the server caps each increment by `REVIEW_HEARTBEAT_SECONDS` and `REVIEW_IDLE_TIMEOUT_SECONDS`.
26. **How is the Critic evaluated?** — Against `golden_assessments.json` (40 cases) using 1-to-1 issue matching (`confusionMatrix.js`) to compute precision, recall, F1, and critical recall without double-counting duplicates.
27. **Why return `null` instead of `0%` for undefined analytics rates?** — When the denominator is zero (e.g., 0 final approve/reject decisions), `0%` would falsely imply failure; `null` renders honestly as `N/A`.
28. **How are AI token costs estimated without fabricating prices?** — `modelCost.service.js` joins `model_pricing_versions`; if no pricing row exists, `estimated_cost` stays `null`.
29. **How does the app handle Gemini outages or timeouts?** — Generation/audit jobs are marked `failed` with partial data preserved; educators can retry eligible failed jobs without losing source snapshots or questions.
30. **How does the app behave if n8n is unconfigured?** — `GET /api/health` reports `n8nConfigured: false`, manual workflows remain operational, and `Run Now` controls are hidden in the UI.
31. **Why is `AI Evaluation` restricted to admins?** — Running evaluation suites consumes higher AI budgets and compares internal prompt versions; `requireAdmin` enforces `role === 'admin'` on the backend.
32. **How are prompt versions managed?** — Explicit version identifiers (`generator-v1.0`, `critic-v1.0`, etc.) are persisted with each batch/audit and tracked in `prompt_versions`.
33. **How is optimistic concurrency implemented on documents and drafts?** — Both require the current `version` on update; stale updates return `409 Conflict` rather than silently overwriting newer edits.
34. **Why are published assessment versions frozen as JSONB snapshots?** — Editing or archiving questions later must never alter previously published exams or historical student papers.
35. **How is frontend bundle size optimized?** — All `/app/*` workspace routes use `React.lazy` + `Suspense`, splitting heavy Recharts and editor views into on-demand chunks.
36. **How does `PDFKit` avoid headless browser overhead in production?** — `pdf.exporter.js` streams PDF buffers directly in Node.js without Chromium, keeping memory usage low on Render.
37. **How are paired productivity benchmarks kept honest?** — `productivity.service.js` requires matched `benchmark_group_id` pairs (`manual` vs `ai_assisted`) and preserves negative time savings if AI takes longer.
38. **What happens if a Render free-tier instance sleeps?** — In-flight background evaluation jobs or scheduled polls can pause; durable PostgreSQL job rows and n8n retries allow recovery on wake, which is documented as a hosting limitation.
39. **How are health checks structured for orchestration?** — `/api/health/live` checks process liveness, `/api/health/ready` runs `SELECT 1` on PostgreSQL, and `/api/health` exposes safe feature flags.
40. **How would you scale SyllabusForge AI to 100k educators?** — Move evaluation/automation workers to a dedicated worker service, add read replicas for heavy analytics CTEs, and partition `product_events` and `ai_usage_records` by month.
