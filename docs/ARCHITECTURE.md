# System Architecture Specification
## SyllabusForge AI — Agentic Content & Assessment Auditor

---

## 1. High-Level Architecture Overview

SyllabusForge AI is built as a decoupled SaaS platform combining a React frontend with a layered Node.js / Express backend backed by PostgreSQL.

```mermaid
graph TD
    User([Educator / SME Browser]) --> |HTTPS / React SPA| Frontend["Frontend Layer (Vite + React)"]
    
    subgraph Frontend Architecture [Frontend Architecture]
        Frontend --> Router[React Router DOM v6]
        Router --> Layout[App Layout & Navigation]
        Layout --> Pages[Pages: Dashboard, Documents, Studio, Profile]
        Pages --> ContextState["React Contexts (AuthContext)"]
        ContextState --> Services["Centralized API Client (apiClient, documentApi, authApi)"]
    end

    subgraph Backend Architecture [Backend Architecture]
        Services -->|REST / JSON API with HttpOnly Cookies| API["Express.js REST Gateway"]
        API --> Security["Security Middleware (Helmet, CORS, CSRF, Rate Limiting)"]
        Security --> AuthGuard["JWT Authentication Guard"]
        AuthGuard --> Controllers["Modular Controllers (auth, user, document, dashboard)"]
        Controllers --> CoreServices["Domain Services (auth, document, activity, dashboard)"]
        CoreServices --> Repositories["Data Repositories (Parameterized SQL)"]
        Repositories --> DB[("Supabase PostgreSQL Database")]
    end
```

---

## 2. Backend Layered Architecture (Implemented in Phase 2)

### 2.1 Technology Stack
- **Runtime:** Node.js (v20+ / v22 LTS)
- **Framework:** Express.js
- **Database Driver:** `pg` (PostgreSQL client pool with connection limits, timeouts, and transaction support)
- **Authentication:** `jsonwebtoken` (JWT signed with HS256, stored in `HttpOnly` `SameSite=Lax` cookies)
- **Password Security:** `bcrypt` salted password hashing with configurable work factor
- **Request Validation:** `zod` schemas enforcing strict type, length, and payload constraints
- **Security Middleware:** `helmet`, `cors`, `cookie-parser`, `express-rate-limit`, custom CSRF verification

### 2.2 Layer Responsibilities
1. **Routes (`server/src/routes/`):** Route definitions mapping paths to middleware chains and controller handlers.
2. **Middleware (`server/src/middleware/`):** Request validation, JWT authentication, CSRF token validation, rate limiting, and centralized error handling.
3. **Controllers (`server/src/controllers/`):** Request extraction, invocation of domain services, and standardized JSON responses.
4. **Services (`server/src/services/`):** Core business logic, password hashing, optimistic concurrency verification, event activity logging, and transaction boundaries.
5. **Repositories (`server/src/repositories/`):** Parameterized SQL queries interfacing directly with the PostgreSQL database.
6. **Config (`server/src/config/`):** Database connection pool and Zod-validated environment configurations.

---

## 3. Database Architecture (Implemented in Phase 2)

### 3.1 Relational Schema & Tenant Isolation
- **`users`:** Core account entity storing UUID, full name, normalized lowercase email, and bcrypt password hash.
- **`user_profiles`:** 1-to-1 extension storing institutional details, timezone, and biographical context.
- **`documents`:** Educational source materials (title, subject, topic, content, learning objectives, tags, status, and integer version for optimistic locking).
- **`user_activity`:** Immutable audit log tracking meaningful educator actions (registration, logins, document creation, updates, and archival).
- **`schema_migrations`:** Internal migration tracker ensuring reliable, idempotent migration execution.

### 3.2 Optimistic Concurrency Control
To prevent silent overwrites in collaborative or multi-tab authoring sessions, `documents` use integer versioning:
- Clients must include the document's current `version` in `PATCH /api/documents/:id`.
- The database update queries `WHERE id = $1 AND user_id = $2 AND version = $3`.
- If the version in the database has changed, the query returns 0 rows, triggering an HTTP `409 Conflict`. The client preserves unsaved changes and warns the user.

---

## 4. Security & Compliance Architecture

| Security Mechanism | Implementation Details |
|---|---|
| **Password Storage** | `bcrypt` with minimum 10 rounds; never returned in API payloads or logged |
| **Session Storage** | `HttpOnly` secure cookies preventing client-side script token theft |
| **Cross-Site Request Forgery** | Double-submit CSRF cookie pattern (`x-csrf-token` header verified against `sf_csrf` cookie for state-changing operations) |
| **SQL Injection Prevention** | 100% parameterized queries using `pg`; no dynamic string concatenation |
| **Rate Limiting** | Tiered rate limiters: strict on authentication endpoints (20 req / 15 min), broad on API endpoints (300 req / min) |
| **Payload Sanitization** | Strict Zod schemas and request body limits (1MB maximum) |
| **User Data Isolation** | All document, profile, and dashboard operations explicitly derive ownership from `req.user.id` |
