# System Architecture Specification
## SyllabusForge AI — Agentic Content & Assessment Auditor

---

## 1. High-Level Architecture Overview

SyllabusForge AI is designed as a modern decoupled SaaS architecture. Phase 1 establishes the complete frontend layer with modular client-side service abstractions, stateful React contexts, and a cohesive design system. Subsequent phases attach an Express/PostgreSQL backend and an agentic Gemini pipeline.

```mermaid
graph TD
    User([SME / Educator Browser]) --> |HTTPS / React SPA| Frontend["Frontend Layer (Vite + React)"]
    
    subgraph Frontend Architecture [Phase 1 Frontend Architecture]
        Frontend --> Router[React Router DOM v6]
        Router --> Layout[App Layout & Navigation]
        Layout --> Pages[Pages: Studio, Bank, Auditor, Analytics, Dashboard]
        Pages --> ContextState["React Contexts (AuthContext, AssessmentContext)"]
        ContextState --> Services["Modular Service Layer (assessmentService, authService)"]
        Services --> LocalStore[("Local Demo Store / Memory")]
    end

    subgraph Planned Backend Architecture [Phases 2-4 Target Backend]
        Services -.->|REST / JSON API (Phase 2)| API["Express.js REST Gateway"]
        API --> AuthGuard[JWT / Session Guard]
        API --> DB[("PostgreSQL via Prisma ORM")]
        API --> AgentOrchestrator["Agentic Orchestrator (LangChain / Gemini SDK)"]
        
        subgraph MultiAgentLoop ["Generator-Critic Audit Loop (Phase 4)"]
            AgentOrchestrator --> GeneratorAgent["Generator Agent (Drafts Assessment)"]
            GeneratorAgent --> CriticAgent["Critic / Auditor Agent (Scores 5 Quality Pillars)"]
            CriticAgent -->|Re-prompt on Flag| GeneratorAgent
            CriticAgent --> VerifiedOutput["Structured Assessment Payload"]
        end
        VerifiedOutput --> DB
    end
```

---

## 2. Frontend Architecture (Implemented in Phase 1)

### 2.1 Technology Stack
- **Framework & Bundler:** React 18.x with Vite (JavaScript / JSX).
- **Styling System:** Tailwind CSS with customized color palettes (slate-950/900 background, emerald-500/teal-400 brand accents, high-contrast text tokens).
- **Client Routing:** `react-router-dom` (v6) with declarative route hierarchies, protected demo layout shells, and SPA deep-link rewrite configuration (`vercel.json`).
- **Icons & Visuals:** `lucide-react` for semantic, consistent iconography.
- **Data Visualization:** `recharts` for responsive SVG bar, pie, and area charts.
- **Form Management & Validation:** `react-hook-form` paired with `zod` schema resolvers for strict input hygiene.
- **State Management:** React Context API (`AuthContext` for demo sessions, `AssessmentContext` for question bank CRUD, review approvals, and audit states with optional `localStorage` hydration).

### 2.2 Component Hierarchy & Directory Organization
```
client/src/
├── assets/             # Brand logos, badges, and static vector graphics
├── components/
│   ├── auth/           # Login, Signup, AuthModal, ProtectedRoute
│   ├── layout/         # AppLayout, Sidebar, Topbar, MobileDrawer, Footer
│   ├── dashboard/      # StatCards, ActivityFeed, WorkflowPipeline, QuickActions
│   ├── studio/         # SourceEditor, GenerationConfig, AssessmentPreviewCard
│   ├── questions/      # QuestionTable, QuestionCard, FilterToolbar, EditModal
│   ├── auditor/        # AuditHeader, DimensionScorecard, FindingCard, ReviewActionPanel
│   ├── analytics/      # MetricChart, TrendBarChart, DistributionPieChart
│   └── ui/             # Design System primitives (Button, Input, Select, Badge, Card, Modal, Toast)
├── context/
│   ├── AuthContext.jsx         # Demo authentication, user persona, session state
│   └── AssessmentContext.jsx   # Questions catalog, audit reports, filter states, approvals
├── services/
│   ├── apiConfig.js            # Environment-aware endpoint configs & mock fallbacks
│   ├── assessmentService.js    # Decoupled data access layer (ready for Axios/Fetch)
│   └── authService.js          # Authentication service contracts
├── data/
│   ├── mockAssessments.js      # Rich sample assessments (Python, JS, SQL, DSA, OS)
│   ├── mockAuditReports.js     # Diagnostic audit reports with severity & suggested actions
│   └── mockAnalytics.js        # Realistic distribution and historical audit metrics
├── pages/
│   ├── LandingPage.jsx         # Public marketing page
│   ├── LoginPage.jsx           # Demo login page
│   ├── SignupPage.jsx          # Demo signup page
│   ├── DashboardPage.jsx       # SME overview and triage hub
│   ├── StudioPage.jsx          # Content studio split-pane interface
│   ├── QuestionBankPage.jsx    # Searchable & filterable question repository
│   ├── AuditorPage.jsx         # Interactive AI Auditor diagnostic screen
│   ├── AnalyticsPage.jsx       # Performance metrics & Bloom's taxonomy distributions
│   ├── ProfilePage.jsx         # User settings and demo identity display
│   └── NotFoundPage.jsx        # Custom 404 page
├── hooks/                      # Custom hooks (useAssessments, useToast, useDebounce)
├── App.jsx                     # Router provider and context wrapping
├── main.jsx                    # Application entry point
└── index.css                   # Tailwind directives and custom scrollbars
```

### 2.3 Frontend State Architecture
- **`AuthContext`:** Exposes `user`, `isDemoUser`, `login()`, `logout()`, `loginAsDemo()`. Automatically flags demo sessions with an immutable disclaimer.
- **`AssessmentContext`:** Manages an in-memory collection of questions and audit reports initialized from rich seed data, with synchronizing `localStorage` persistence. Mutations (`approveQuestion`, `rejectQuestion`, `requestRevision`, `updateQuestion`, `createSampleAssessment`) immediately propagate to all components and recalculate dashboard KPIs in real-time.

---

## 3. Planned Backend Architecture (Phases 2–7)

### 3.1 Node.js / Express REST API (Phase 2)
- **Runtime:** Node.js LTS with Express.js router.
- **Authentication:** HTTP-only secure cookies with signed JWT tokens; bcrypt password hashing.
- **Relational Storage:** PostgreSQL hosted on Supabase / Neon / AWS RDS managed via **Prisma ORM**.
- **Data Schemas:**
  - `User`: id, email, passwordHash, role, organizationId.
  - `Assessment`: id, title, subject, rawNotes, bloomLevel, difficulty, status.
  - `Question`: id, assessmentId, questionText, codeSnippet, options (JSONB), answer, explanation, bloomLevel, difficulty, status.
  - `AuditReport`: id, questionId, consistencyScore, groundingScore, distractorScore, clarityScore, bloomAlignmentScore, findings (JSONB).

### 3.2 AI & Agentic Orchestration Pipeline (Phases 3–4)
- **Model:** Google Gemini 1.5 Pro / 2.0 Flash via `@google/genai` official SDK.
- **Structured Outputs:** Pydantic / Zod typed schemas enforcing JSON output contracts directly from the model.
- **Generator–Critic Agentic Loop:**
  1. *Generator Agent:* Ingests teacher notes and extracts key concepts, creating candidates with code blocks and plausible distractors.
  2. *Auditor / Critic Agent:* Ingests generated candidate + original source notes:
     - Measures semantic grounding against provided context.
     - Tests code snippet execution or static AST validity.
     - Verifies whether distractors represent known student misconceptions.
     - Checks cognitive target (Bloom's Taxonomy).
  3. If critic score < threshold (e.g. 85%), triggers automated revision loop with explicit critiques before presenting to the human SME.

---

## 4. Security & Compliance Strategy

| Security Vector | Phase 1 (Frontend Foundation) | Production Target (Phases 2–7) |
| :--- | :--- | :--- |
| **Authentication** | Explicit frontend demo persona; no fake tokens stored. | Salted Argon2/Bcrypt + Refresh Token Rotation in HttpOnly cookies. |
| **API Keys** | Zero exposure of LLM keys in frontend bundles. | Server-side environment variables with key rotation and KMS. |
| **Input Sanitization**| Client-side regex & Zod validation preventing HTML injection. | Strict server-side Zod validation + DOMPurify sanitization. |
| **Access Control** | Transparent route demo-guarding. | Role-Based Access Control (RBAC: Admin, Lead SME, Reviewer). |

---

## 5. Deployment Architecture (Vercel)
- **Build Target:** Static client artifacts (`dist/`) generated via `vite build`.
- **SPA Rewrites:** `client/vercel.json` and root `vercel.json` routing all virtual URL paths (`/app/*`, `/login`, etc.) to `/index.html` to prevent 404s on browser reloads.
- **Continuous Deployment:** Seamless integration with GitHub repository branches for preview and production deployments.
