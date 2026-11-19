# SyllabusForge AI — Agentic Content & Assessment Auditor

> **Generate Smarter. Audit Better. Teach Faster.**

SyllabusForge AI is an enterprise-grade agentic assessment engineering platform built for educators, curriculum directors, and technical Subject Matter Experts (SMEs). It transforms raw lecture notes, syllabus transcripts, and course materials into rigorous, Bloom's Taxonomy-aligned assessments, validates them with multi-dimensional AI quality auditing, and accelerates human-in-the-loop SME review workflows.

---

## 🎯 Current Status: Phase 1 of 7 — Frontend Foundation Complete

Phase 1 delivers the full interactive, multi-page frontend prototype deployed to Vercel with zero production compromises. Real backend authentication, PostgreSQL, Google Gemini API, and Generator–Critic multi-agent audit loops will follow in subsequent phases.

*All data in Phase 1 is labeled clearly as sample/demo content. Real passwords and sensitive keys are never handled or stored.*

---

## 🚀 Live Demo & Screenshots

- **Live URL:** [https://syllabusforge-ai.vercel.app](https://syllabusforge-ai.vercel.app) *(or your deployed Vercel URL)*

### Visual Tour
| View | Description |
| :--- | :--- |
| **Landing Page** | High-converting B2B SaaS landing page with workflow illustration, feature spotlights, and clear CTAs. |
| **SME Dashboard** | Executive view of generated questions, approval rates, cognitive distribution, and pipeline stages. |
| **Content Studio** | Dual-pane workspace: input course notes & parameters on the left; view structured question previews on the right. |
| **Question Bank** | Centralized catalog with search, multi-faceted filtering, detail modals, and interactive approval triage. |
| **AI Auditor** | Diagnostic quality cockpit scoring questions across 5 dimensions with severity flags and remediation advice. |
| **Analytics** | Interactive Recharts visualizations mapping question throughput, Bloom's level balance, and review velocity. |

---

## 🛠️ Technology Stack

- **Framework:** React 18 with Vite
- **Language:** JavaScript (ESM, JSX)
- **Styling:** Tailwind CSS (Dark navy `#0b0f19` / charcoal, emerald `#10b981` & teal `#14b8a6` accents)
- **Navigation:** React Router DOM v6 (declarative nested routes & protected shells)
- **Icons:** Lucide React
- **Data Visualization:** Recharts
- **Forms & Validation:** React Hook Form + Zod
- **State Management:** React Context API (`AuthContext`, `AssessmentContext`) with optional local persistence
- **Hosting:** Vercel (with SPA route rewrite configuration)

---

## 📂 Project Architecture

```
syllabusforge-ai/
├── client/                     # Vite + React Frontend Application
│   ├── public/                 # Static assets & favicons
│   ├── src/
│   │   ├── assets/             # Brand logos & badges
│   │   ├── components/         # Reusable design system & domain components
│   │   │   ├── auth/           # Login & Signup forms with validation
│   │   │   ├── layout/         # AppLayout, Sidebar, Topbar, MobileDrawer
│   │   │   ├── dashboard/      # Stat cards, activity feed, pipeline view
│   │   │   ├── studio/         # Note editor, selectors, question preview
│   │   │   ├── questions/      # Question bank table, filters, detail modals
│   │   │   ├── auditor/        # Diagnostic scorecard, finding cards, action buttons
│   │   │   ├── analytics/      # Recharts visualizations
│   │   │   └── ui/             # Reusable UI system (Button, Badge, Card, Modal, etc.)
│   │   ├── context/            # AuthContext and AssessmentContext
│   │   ├── data/               # Realistic seed datasets (Python, JS, SQL, DSA)
│   │   ├── hooks/              # Custom React hooks
│   │   ├── pages/              # Route view components
│   │   ├── services/           # Decoupled API service abstractions
│   │   ├── App.jsx             # Top-level routing
│   │   ├── main.jsx            # Entry point
│   │   └── index.css           # Tailwind directives
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json             # SPA deep-linking rewrites
├── docs/
│   ├── PRD.md                  # Product Requirements Document
│   ├── ARCHITECTURE.md         # Frontend & Planned Backend Architecture
│   └── ROADMAP.md              # 7-Phase Strategic Roadmap
├── vercel.json                 # Root deployment config
├── .gitignore
└── README.md
```

---

## 💻 Local Development Setup

### Prerequisites
- Node.js 18.x or 20.x+
- npm 9.x+

### Quick Start

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/syllabusforge-ai.git
   cd syllabusforge-ai/client
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   Navigate to `http://localhost:5173`

5. **Build for production:**
   ```bash
   npm run build
   ```
   The production build artifacts will be output to `client/dist`.

---

## 🚢 Vercel Deployment Instructions

### Option 1: Automatic Deployment via Git
1. Push this repository to GitHub.
2. In your Vercel Dashboard, click **Add New Project** and import the repository.
3. Configure the Project Settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**. Vercel will build and assign a production URL.
5. The bundled `vercel.json` ensures that nested client routes (`/app/dashboard`, `/app/studio`, etc.) reload without 404 errors.

### Option 2: Manual Deployment via Vercel CLI
```bash
cd client
npm install -g vercel
vercel
# Follow prompts, set Root to current directory, output to 'dist'
```

---

## 📋 Features Implemented in Phase 1

- [x] **Hero & Landing Experience (`/`):** SaaS product showcase, feature architecture breakdown, 5-step workflow overview, and SME testimonial metrics.
- [x] **Accessible Sign-up & Login (`/signup`, `/login`):** React Hook Form + Zod schema validation, password visibility toggles, strength indicators, and "Explore Demo" instant access.
- [x] **Responsive App Shell:** Collapsible desktop sidebar, status topbar, mobile slide-out drawer, and notification alerts.
- [x] **SME Dashboard (`/app/dashboard`):** Real-time question pipeline metrics, approval ratios, difficulty distribution chart, and recent activity logs.
- [x] **Content Studio (`/app/studio`):** Split-screen authoring interface with subject selectors (Python, JS, SQL, DSA, OS), Bloom's taxonomy tags, question count, and interactive demo preview loader.
- [x] **Question Bank (`/app/questions`):** Search, multi-facet filtering (subject, difficulty, Bloom's level, status), question detail inspector, and interactive Approve/Reject actions with local persistence.
- [x] **AI Auditor (`/app/auditor`):** 5-pillar diagnostic quality evaluation (Consistency, Grounding, Distractors, Clarity, Bloom's Alignment), severity badges, and human triage actions.
- [x] **Analytics Hub (`/app/analytics`):** Recharts-driven cognitive balance distribution, approval trends, and reviewer throughput.
- [x] **Profile & Demo Management (`/app/profile`):** SME profile inspector with editable display metadata and demo-mode status badge.
- [x] **Custom 404 & Empty States:** Graceful handling of invalid routes and empty filter queries.

---

## 🔮 What's Next in Phase 2
In **Phase 2**, we will build the real backend infrastructure:
- Express.js REST API with modular routers.
- PostgreSQL relational database managed with Prisma ORM.
- Secure JWT authentication with HttpOnly cookies.
- Real database persistence replacing client-side mock states.

---

## 📄 License
This project is open-source under the MIT License.
