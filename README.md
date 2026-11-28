# SyllabusForge AI — Assessment Generator & Quality Auditor

> **Generate Smarter. Audit Better. Teach Faster.**

SyllabusForge AI is an educational assessment platform designed for educators, curriculum directors, and technical subject matter experts. It enables educators to author, organize, and manage technical educational content, validate quality through structured auditing, and prepare assessments for institutional learning systems.

---

## 🎯 Current Status: Phase 2 of 7 Complete

Phase 2 establishes the full-stack foundation:
- **Express REST API:** Layered backend architecture with routes, controllers, services, repositories, and middleware.
- **PostgreSQL Database:** Relational database integration with migrations for users, profiles, educational documents, and audit activity.
- **Secure Authentication:** Real user registration, login, logout, and session restoration with bcrypt password hashing, HttpOnly JWT cookies, and CSRF protection.
- **Educational Document Management:** Document library and Content Studio for authoring lecture notes, syllabus modules, and course concepts with autosave, optimistic concurrency versioning, search, filtering, and duplication.
- **Real Database Dashboard:** Live document metrics, recent documents, and user audit trail.
- **Zero Frontend Announcements:** Cleaned of all development-phase notices, placeholder claims, and fake metrics.
- **Comment-Free Source Code:** Clean, maintainable codebase conforming to strict professional standards.

---

## 🛠️ Technology Stack

### Frontend
- **Framework:** React 18 with Vite
- **Styling:** Tailwind CSS (Dark navy `#070a13`, emerald & teal accents)
- **Routing:** React Router DOM v6
- **Icons:** Lucide React
- **Forms & Validation:** React Hook Form + Zod
- **Data Visualization:** Recharts
- **State Management:** React Context API + Centralized API client

### Backend
- **Runtime:** Node.js (v20+ / v22 LTS)
- **Server Framework:** Express.js
- **Database Driver:** `pg` (PostgreSQL client pool)
- **Security:** `bcrypt`, `jsonwebtoken`, `helmet`, `cors`, `cookie-parser`, `express-rate-limit`
- **Validation:** Zod schemas
- **Testing:** Node.js native test runner + Supertest

### Database & Deployment
- **Database:** Supabase PostgreSQL
- **Frontend Hosting:** Vercel
- **Backend Hosting:** Render

---

## 📂 Project Architecture

```
SyllabusForge AI/
├── client/                     # Vite + React Frontend Application
│   ├── public/                 # Static assets & favicons
│   ├── src/
│   │   ├── components/         # Reusable UI & layout components
│   │   ├── context/            # AuthContext (session management)
│   │   ├── pages/              # Landing, Login, Signup, Dashboard, Documents, Studio, Profile
│   │   ├── services/           # apiClient, authApi, userApi, documentApi, dashboardApi
│   │   ├── App.jsx             # Top-level routing
│   │   ├── index.css           # Tailwind directives & dark scrollbars
│   │   └── main.jsx            # Entry point
│   ├── package.json
│   ├── vercel.json             # SPA deep-linking rewrites
│   └── vite.config.js          # Chunking & Vite config
├── server/                     # Express.js REST API
│   ├── src/
│   │   ├── config/             # db.js (PostgreSQL pool), env.js (Zod environment config)
│   │   ├── controllers/        # auth, user, document, dashboard controllers
│   │   ├── middleware/         # auth, admin, csrf, validate, error, rateLimit middleware
│   │   ├── repositories/       # Parameterized SQL data access layer
│   │   ├── routes/             # auth, user, document, dashboard, health routes
│   │   ├── services/           # Core domain logic, hashing, versioning, activity logging
│   │   ├── utils/              # ApiError, ApiResponse, jwt, cookies
│   │   ├── validators/         # Zod schemas for auth, users, and documents
│   │   ├── app.js              # Express application assembly
│   │   └── index.js            # Server listener & graceful shutdown
│   ├── tests/                  # Integration test suite (Supertest)
│   └── package.json
├── database/                   # Database Migrations
│   ├── migrations/             # 001_users, 002_user_profiles, 003_documents, 004_user_activity
│   └── migrate.js              # Safe transaction-wrapped migration runner
├── docs/                       # Engineering Documentation
│   ├── API.md                  # Complete API reference & schemas
│   ├── ARCHITECTURE.md         # Full-stack system architecture
│   ├── DATABASE.md             # PostgreSQL schema, indexing & Supabase guide
│   ├── DEPLOYMENT.md           # Vercel, Render & Supabase deployment walkthrough
│   ├── PRD.md                  # Product Requirements Document
│   └── ROADMAP.md              # 7-Phase Strategic Roadmap
└── README.md
```

---

## 💻 Local Development Setup

### 1. Prerequisites
- Node.js 20.x or 22.x+
- npm 9.x+
- PostgreSQL database (local or Supabase connection string)

### 2. Database Migrations
```bash
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/syllabusforge"
node database/migrate.js
```

### 3. Start the Backend API
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
The server will run on `http://localhost:3001`.

### 4. Start the Frontend Client
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 🧪 Testing

### Backend Integration Tests (Supertest)
Runs 29 comprehensive tests verifying registration, login, JWT cookies, CSRF protection, document CRUD, optimistic concurrency, user isolation, and dashboard statistics:
```bash
cd server
npm test
```

### Frontend Tests
```bash
cd client
npm test
```

### Production Build Verification
```bash
cd client
npm run build
```

---

## 🚢 Deployment

Detailed instructions for Vercel, Render, and Supabase are provided in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

---

## 📄 License
This project is open-source under the MIT License.
