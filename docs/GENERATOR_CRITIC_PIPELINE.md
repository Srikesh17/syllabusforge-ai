# SyllabusForge AI — Generator–Critic Pipeline

## 1. End-to-End Chaining Architecture

```mermaid
sequenceDiagram
    participant Gen as Generator Service
    participant DB as PostgreSQL
    participant Orch as Pipeline Orchestrator
    participant Critic as Critic Service
    participant Regen as Regeneration Service

    Gen->>DB: Transaction: Persist Batch + Questions + Revision 1
    Gen->>Orch: triggerAutomaticBatchAudit(batchId)
    Orch->>DB: Create audit_job (status: processing)
    Orch->>Critic: Independent LLM Call (Snapshot + Revision 1)
    Critic-->>Orch: Structured Audit JSON
    Orch->>Orch: Validate JSON + Evidence + Weighted Score
    Orch->>DB: Transaction: Persist audit_report + audit_issues
    Note over DB: If Critic fails, Questions & Revision 1 remain intact
    Regen->>DB: Read Revision 1 + Audit Report + Issues
    Regen->>Gen: Regenerate with Critic Feedback
    Regen->>DB: Persist immutable Revision 2
    Regen->>Critic: Automatic Re-Audit on Revision 2
```

## 2. Failure Isolation
- **Generator Succeeds, Critic Fails:** Generated questions and history are preserved. The `audit_job` is marked `failed` and can be retried via `POST /api/audit-jobs/:jobId/retry`.
- **Regeneration Fails:** Previous revisions and audit reports remain untouched.
- **Bounded Execution:** Automatic auditing can be toggled via `AUTO_AUDIT_ENABLED`. Regeneration is manually triggered by educators and capped at `REGENERATION_MAX_ATTEMPTS` (default 2 per question).
