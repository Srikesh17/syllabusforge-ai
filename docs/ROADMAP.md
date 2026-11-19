# Development Roadmap
## SyllabusForge AI — 7-Phase Execution Plan

---

### Phase 1: Complete Frontend Foundation & Vercel Deployment (Current Phase)
- **Status:** **COMPLETE**
- **Deliverables:**
  - Full modern SaaS design system with dark navy/charcoal styling and emerald/teal accents.
  - Public marketing Landing Page with interactive workflow visualization.
  - Sign-up and Login pages with Zod/React Hook Form client validation and honest demo messaging.
  - Protected-style App Shell with collapsible Sidebar, Topbar, and Mobile Drawer.
  - Interactive SME Dashboard with real-time KPI overview, pipeline cards, and activity feeds.
  - Content Studio with dual-pane layout: source text editor + structured assessment preview.
  - Searchable and filterable Question Bank with interactive Approve/Reject actions and demo persistence.
  - AI Auditor screen displaying multi-dimensional diagnostic reports, severity badges, and remediation advice.
  - Analytics screen with responsive Recharts visualizations (Bloom's levels, difficulty, throughput).
  - Profile page with SME identity display and session management.
  - SPA routing with custom 404 handling and Vercel rewrite configuration.

---

### Phase 2: Relational Database & Express.js REST API
- **Target Timeline:** Next Phase
- **Focus:** Server-side persistence, real user authentication, and relational schema management.
- **Key Milestones:**
  - Express.js application server with TypeScript/ESM runtime.
  - PostgreSQL database setup via Prisma ORM.
  - Data models: `User`, `Assessment`, `Question`, `Option`, `AuditReport`, `AuditFinding`.
  - Secure JWT authentication with HttpOnly refresh cookies and password hashing (bcrypt).
  - REST endpoints for question CRUD, filtering, batch status updates, and audit persistence.
  - Migration of client services to consume the live Express API.

---

### Phase 3: Gemini LLM Integration & Structured Extraction Pipeline
- **Focus:** Live AI assessment generation powered by Google Gemini API.
- **Key Milestones:**
  - Integration of `@google/genai` official SDK on the backend.
  - Structured output schemas with JSON mode for deterministic parsing of MCQs, code snippets, and explanations.
  - Custom system prompting tailored to Bloom's Taxonomy cognitive tiers (*Remember*, *Understand*, *Apply*, *Analyze*, *Evaluate*, *Create*).
  - Source grounding extraction: citing specific lines/paragraphs from user-submitted lecture notes.
  - Streaming generation updates to frontend via Server-Sent Events (SSE) or WebSockets.

---

### Phase 4: Autonomous Generator–Critic Multi-Agent Audit Loop
- **Focus:** Automated adversarial quality auditing before questions reach the human SME.
- **Key Milestones:**
  - Autonomous critic agent analyzing generated candidate questions against 5 quality dimensions:
    1. *Answer Consistency* (mathematical/logical verification)
    2. *Source Grounding* (absence of hallucinated external concepts)
    3. *Distractor Quality* (diagnostic plausibility, absence of trivial throwaway options)
    4. *Question Clarity* (unambiguous phrasing, clean markdown formatting)
    5. *Bloom's Level Alignment* (verifying question demands target cognitive level)
  - Self-healing revision loops: critic feeds actionable revision prompts back to generator if quality score < 85%.
  - Automatic code validation execution in a sandboxed runtime (Python/Node AST parsing).

---

### Phase 5: Collaborative SME Review & Editorial Workflows
- **Focus:** Team collaboration, inline commenting, and fine-grained role-based governance.
- **Key Milestones:**
  - Multi-user roles: Lead SME, Content Reviewer, Curriculum Director, External Author.
  - Inline commenting and change-tracking on question text, code snippets, and distractors.
  - Batch approval actions and workflow stage transitions (Draft → Generated → Audited → Approved → Exported).
  - Notification center for review requests, flag alerts, and audit completions.

---

### Phase 6: LMS & Standardized Assessment Export Integrations
- **Focus:** Frictionless export into major institutional Learning Management Systems.
- **Key Milestones:**
  - IMS Global QTI (Question & Test Interoperability) 2.1 / 3.0 XML packaging.
  - One-click export integrations for Canvas LMS, Moodle, Blackboard, and D2L Brightspace.
  - Standardized JSON, CSV, Markdown, and print-ready PDF exam export formats.
  - Export customization: with or without answer keys, randomized option ordering, instructor solutions manual.

---

### Phase 7: Enterprise Governance, Security & Performance Hardening
- **Focus:** Production readiness, SOC2/FERPA compliance, rate limiting, and observability.
- **Key Milestones:**
  - Single Sign-On (SSO) via SAML / OAuth2 (Google Workspace, Microsoft Entra ID).
  - Comprehensive audit logs tracking every human edit and AI generation event.
  - Rate limiting, token budget quotas, and cost optimization for LLM calls.
  - OpenTelemetry tracing and Prometheus/Grafana dashboard metrics.
  - Zero-downtime deployment pipeline on AWS / GCP / Vercel.
