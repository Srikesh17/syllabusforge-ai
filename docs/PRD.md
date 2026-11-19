# Product Requirement Document (PRD)
## SyllabusForge AI — Agentic Content & Assessment Auditor

**Tagline:** Generate Smarter. Audit Better. Teach Faster.  
**Version:** 1.0.0 (Phase 1 Frontend Foundation)  
**Status:** In Active Development (Phase 1 Complete)  
**Target Delivery:** High-Trust Educational Assessment Ecosystem  

---

## 1. Executive Summary & Problem Statement

### 1.1 The Problem
In modern technical education (universities, coding bootcamps, corporate tech upskilling, and certification bodies), technical curricula evolve faster than high-quality assessment questions can be authored manually. Instructors, instructional designers, and Subject Matter Experts (SMEs) face critical bottlenecks:
- **High Authoring Latency:** Writing a 50-question conceptual and code-debugging assessment takes 15–20 hours of senior engineering time.
- **Cognitive Hallucinations & Key Errors:** Naive LLM generation frequently produces ambiguous answer keys, subtle syntax bugs, misleading distractors, or questions unsupported by the provided source lecture notes or textbook chapters.
- **Pedagogical Misalignment:** Assessments frequently test rote recall rather than targeted Bloom's Taxonomy cognitive levels (e.g., *Apply*, *Analyze*, *Evaluate*).
- **Audit Friction:** Reviewing AI-drafted questions requires manual spot-checking for source grounding, distractor plausibility, and answer accuracy without structured diagnostic tooling.

### 1.2 The Solution: SyllabusForge AI
SyllabusForge AI is an **Agentic Content & Assessment Auditor**. It pairs automated multi-agent LLM question authoring with an automated critic/auditor agent pipeline that rigorously scores questions against source notes, detects weak distractors, checks code validity, and verifies Bloom's taxonomy alignment. It feeds these audited questions into an intuitive, human-in-the-loop SME review studio where educators retain full editorial authority.

---

## 2. Target Audience & Personas

| Persona | Role | Core Need | Primary Value Delivered |
| :--- | :--- | :--- | :--- |
| **Dr. Elena Vance** | University CS Professor / Course Director | Needs rigorous midterm and final exam questions directly anchored to lecture notes. | Drastically cuts authoring time while ensuring questions do not invent concepts not taught in class. |
| **Marcus Brody** | Bootcamp Curriculum Lead | Needs high-volume technical MCQs and code-debugging exercises aligned to Bloom's taxonomy. | Instant categorization by cognitive level and verified distractor plausibility. |
| **Priya Raman** | Senior Content SME / Technical Reviewer | Audits and validates external author submissions for certification exams. | Diagnostic audit dashboard with automated red-flagging of ambiguity and hallucination. |

---

## 3. User Journeys

### Journey 1: Assessment Generation from Course Notes
1. **Input:** SME navigates to **Content Studio** (`/app/studio`), selects subject (e.g., Python, SQL, DSA), target Bloom's level, difficulty, question count, and pastes raw lesson notes or syllabus transcripts.
2. **Review:** SME inspects the generated preview pane with categorized MCQs, complete with code snippets, option distractors, explanation breakdowns, and grounding citations.
3. **Staging:** Questions are committed to the **Question Bank** for auditing and human validation.

### Journey 2: Automated Quality Auditing & Human-in-the-Loop Triage
1. **Diagnostics:** SME opens the **AI Auditor** (`/app/auditor`).
2. **Evaluation:** The SME reviews automated audit scores across 5 core dimensions:
   - *Answer Consistency*
   - *Source Grounding*
   - *Distractor Quality*
   - *Question Clarity*
   - *Bloom's Level Alignment*
3. **Decision:** The SME views the auditor's specific findings (e.g., "Distractor C is identical in logic to Option A"), and either **Approves**, **Requests Revision**, or **Rejects** the item.

### Journey 3: Question Bank Management & Export
1. **Cataloging:** SME searches and filters the repository in the **Question Bank** (`/app/questions`) by topic, difficulty, status, and Bloom's level.
2. **Analytics:** Team leads monitor quality throughput and pass/reject rates in **Analytics** (`/app/analytics`).

---

## 4. Key Functional Requirements

### 4.1 Phase 1 (Frontend Foundation)
- [x] Responsive, high-contrast dark theme (navy/charcoal with emerald/teal accents) optimized for extended reviewing sessions.
- [x] Public marketing landing page with feature deep-dives, workflow diagrams, and clear CTA paths.
- [x] Sign-up & Login UI with inline client-side validation, password strength indicators, and transparent demo-mode indicators.
- [x] Authenticated-style application shell with persistent navigation (Sidebar, Topbar, Mobile Drawer).
- [x] SME Dashboard displaying real-time metrics, recent assessment runs, and workflow status cards.
- [x] Interactive Content Studio with dual-pane source input and parsed assessment cards.
- [x] Searchable, filterable Question Bank with interactive Approve/Reject actions and state persistence.
- [x] Diagnostic AI Auditor interface with detailed criteria scoring, severity badges, and remediation advice.
- [x] Interactive Analytics dashboard powered by Recharts with distribution and trend visualizations.
- [x] Profile page with role configuration and demo session management.
- [x] SPA routing with 404 handling and Vercel rewrite configuration.

### 4.2 Future Phases (Phases 2–7)
- Express.js API backend with PostgreSQL database and Prisma ORM (Phase 2).
- Google Gemini 1.5 / 2.0 API integration with structured output schemas (Phase 3).
- Generator-Critic multi-agent audit loop with automated hallucination checks (Phase 4).
- Collaborative team workflows, comments, and role-based permissions (Phase 5).
- Multi-format exports (QTI, Canvas LMS, Moodle, JSON, Markdown, PDF) (Phase 6).
- Enterprise compliance, latency optimization, and production deployment (Phase 7).

---

## 5. Non-Functional Requirements & Design Principles
- **No Hallucinated Production Claims:** Phase 1 explicitly identifies demo data and simulated states to maintain absolute professional credibility.
- **Accessibility:** Semantic HTML elements, accessible form labels, keyboard navigation, and high contrast ratios conforming to WCAG AA standards.
- **Responsiveness:** Seamless usability across 360px mobile viewports, 768px tablets, and 1440px+ ultra-wide desktop monitors.
- **Performance:** Sub-second client-side transitions, Vite-optimized bundling, code splitting, and zero external blocking fonts.

---

## 6. Success Metrics
- **Review Speedup:** Projected 65% reduction in SME time spent vetting raw LLM outputs.
- **Distractor Reliability:** >95% elimination of ambiguous or trivially false distractors.
- **Cognitive Fidelity:** 100% adherence to selected Bloom's taxonomy cognitive tiers.
- **Deployment Reliability:** Zero-error production build on Vercel with direct route refresh integrity.
