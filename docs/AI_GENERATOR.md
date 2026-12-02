# SyllabusForge AI — Gemini Assessment Generator Architecture

## 1. Overview

SyllabusForge AI integrates the Google Gemini API via the official `@google/genai` JavaScript SDK to transform educator-authored source documents into structured multiple-choice (MCQ) and programming debugging assessments.

```mermaid
sequenceDiagram
    participant UI as Content Studio (React)
    participant API as Express Gateway
    participant DB as PostgreSQL
    participant Gen as Generator Service
    participant LLM as Google Gemini API

    UI->>API: POST /api/generations (documentId, requestId, config)
    API->>DB: Verify document ownership & readiness
    API->>DB: Atomic quota reservation + create batch + immutable snapshot
    API->>Gen: Invoke runGeneratorPipeline()
    Gen->>LLM: generateContent(systemInstruction, userPrompt, responseJsonSchema)
    LLM-->>Gen: Structured JSON + usageMetadata
    Gen->>Gen: 7-stage deterministic validation + source grounding
    alt Validation fails
        Gen->>LLM: 1 bounded repair attempt with validation errors
        LLM-->>Gen: Repaired JSON
        Gen->>Gen: Re-validate
    end
    Gen-->>API: Terminal result (completed | insufficient_source | failed)
    API->>DB: Transaction: insert questions + finalize batch + log activity
    API-->>UI: Return batch metadata + persisted questions
```

---

## 2. Generation Lifecycle & Job Architecture

### 2.1 Synchronous Bounded Request Strategy
Because standard Render web service instances execute HTTP requests directly without a separate persistent worker dyno, Phase 3 uses a bounded synchronous generation pipeline protected by:
- **Explicit Request Timeout:** `GEMINI_TIMEOUT_MS` (default 60,000 ms) enforced via `AbortController`.
- **Idempotency Keys:** Every generation request includes a client-generated `requestId` UUID enforced by `UNIQUE (user_id, request_id)` in `generation_batches`.
- **Concurrent Job Cap:** `GENERATOR_MAX_CONCURRENT_JOBS` prevents overlapping simultaneous generation calls per user.
- **No Long-Running DB Transactions:** The external Gemini API call executes *outside* any PostgreSQL transaction. Transactions are only held briefly for initial batch/snapshot creation and final question persistence.

### 2.2 Supported Batch States
- `pending`: Initialized record.
- `processing`: Actively calling Gemini and validating output.
- `completed`: Questions validated and persisted atomically.
- `insufficient_source`: Source material did not contain enough information to support the requested questions without inventing facts.
- `failed`: Provider error, timeout, or validation failure after bounded repair.

---

## 3. Source Grounding & Immutable Snapshots

Before calling Gemini, the source document content is split into stable, identifiable sections (`section-1`, `section-2`, ...) by `sourceSectionBuilder.js`.
- **Immutable Snapshots:** The exact document title, version, raw text, section map, and SHA-256 hash are saved in `generation_source_snapshots`. Subsequent edits or deletion of the original document never alter historical assessment evidence.
- **Deterministic Evidence Verification:** Every generated question must cite at least one `sectionId` and a verbatim `quote` from that section. `sourceGrounding.service.js` normalizes whitespace and verifies the quote exists in the referenced section.

---

## 4. Usage Limits & Telemetry

- **Per-Minute Rate Limit:** `GENERATOR_RATE_LIMIT_PER_MINUTE` (default 3/min per user).
- **Daily User Batch Quota:** `GENERATOR_DAILY_BATCH_LIMIT` (default 20/day), reserved atomically in `ai_daily_usage`.
- **Global Daily Token Budget:** `GENERATOR_GLOBAL_DAILY_TOKEN_LIMIT` (default 200,000 tokens/day).
- **Attempt Logging:** Every initial and repair attempt is logged in `generation_attempts` with latency, token counts (`null` if unavailable), and error category (`timeout`, `rate_limited`, `invalid_json`, `invalid_schema`, `invalid_evidence`, etc.).

---

## 5. Known AI Limitations

1. **Provisional Labels:** Generated difficulty and Bloom's Taxonomy tags are provisional until reviewed by a human educator or an independent critic agent.
2. **Traceability vs. Truth:** Matching a verbatim source quote proves traceability to the document, not necessarily that the question's logic or answer key is pedagogically optimal.
3. **No Code Execution:** Generated Python, JavaScript, and SQL debugging snippets are never executed on the backend.
4. **Prompt Injection Risk:** Sandboxed `<SOURCE_CONTENT>` tags and structured JSON schemas reduce prompt injection risk, though no LLM defense can guarantee 100% prevention.
