# SyllabusForge AI

**Generate Smarter. Audit Better. Teach Faster.**

SyllabusForge AI is a full-stack AI-powered educational assessment generator, Generator–Critic quality auditor, Human-in-the-Loop review workspace, assessment publisher, and analytics/automation platform.

## Verified Architecture & Capabilities

- **Authentication & Security:** `bcrypt` password hashing, `HttpOnly` JWT cookies, double-submit CSRF protection, role-based access (`educator`, `admin`), per-user resource isolation, Helmet headers, and rate limiting.
- **Educational Documents:** Rich text source documents with optimistic-concurrency autosave, lifecycle states (`draft`, `ready`, `archived`), and immutable `generation_source_snapshots`.
- **Generator–Critic AI Pipeline:** Google Gemini (`@google/genai`) structured JSON generation (MCQs and debugging questions), deterministic Zod + verbatim source-quote validation, independent Critic LLM rubric auditing (8 weighted dimensions), and bounded regeneration creating immutable `question_revisions`.
- **Human-in-the-Loop Review & Publishing:** 3-panel SME Review Workspace, draft autosave with conflict detection, `human_edit` revisions with auto re-audit, policy-gated approval, immutable `assessment_versions`, and server-projected PDF (`pdfkit`), CSV (formula-injection safe), and JSON exports with strict student answer-key isolation.
- **Analytics, Evaluation & n8n Automation:** Database-backed analytics & cohorts, token/cost tracking, paired manual vs. AI productivity benchmarks, 40-case golden evaluation dataset (`evaluation/datasets/golden_assessments.json`), weekly reports, in-app notifications, and HMAC-secured n8n workflow definitions (`automation/n8n/`).

## Local Development

```bash
# 1. Server
cd server
npm install
cp .env.example .env
npm run dev

# 2. Client (new terminal)
cd client
npm install
npm run dev
```

## Verification Commands

```bash
# Backend integration & security tests
cd server && npm test

# Deterministic evaluation suites
node evaluation/run_evaluation.js
node evaluation/run_critic_evaluation.js
node evaluation/run_phase5_evaluation.js
node evaluation/run_phase6_evaluation.js

# Frontend tests & production build
cd client && npm test && npm run build
```

## Documentation

- [Interview & Resume Guide](docs/INTERVIEW_GUIDE.md)
- [Security Architecture](docs/SECURITY.md)
- [Release Checklist](docs/RELEASE_CHECKLIST.md)
- [Human-in-the-Loop Review](docs/HUMAN_IN_THE_LOOP.md)
- [Assessment Publishing](docs/ASSESSMENT_PUBLISHING.md)
- [Export Engine](docs/EXPORT_ENGINE.md)
- [Product Analytics](docs/PRODUCT_ANALYTICS.md)
- [AI Evaluation](docs/AI_EVALUATION.md)
- [n8n Automation](docs/AUTOMATION.md)
