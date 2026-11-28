# SyllabusForge AI — PostgreSQL Database Guide

## 1. Relational Schema Architecture

SyllabusForge AI uses PostgreSQL as its primary relational store. All educational documents, user identities, profiles, and audit event logs are strictly partitioned by `user_id` to guarantee tenant isolation.

### Schema Entity Relationship

```mermaid
erDiagram
    users ||--o| user_profiles : "has profile"
    users ||--o{ documents : "owns"
    users ||--o{ user_activity : "generates"

    users {
        uuid id PK
        varchar full_name
        varchar email UK
        text password_hash
        varchar role
        timestamptz created_at
        timestamptz updated_at
    }

    user_profiles {
        uuid user_id PK, FK
        varchar organization
        varchar designation
        varchar specialization
        text bio
        text avatar_url
        varchar timezone
        timestamptz updated_at
    }

    documents {
        uuid id PK
        uuid user_id FK
        varchar title
        varchar subject
        varchar topic
        text content
        text learning_objectives
        text[] tags
        varchar status
        integer version
        timestamptz created_at
        timestamptz updated_at
    }

    user_activity {
        bigserial id PK
        uuid user_id FK
        varchar event_type
        varchar entity_type
        uuid entity_id
        jsonb metadata
        timestamptz created_at
    }
```

---

## 2. Table Specifications

### Table: `users`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Immutable unique identifier |
| `full_name` | `VARCHAR(120)` | `NOT NULL` | Educator's display name |
| `email` | `VARCHAR(255)` | `NOT NULL UNIQUE` | Normalized lowercase email |
| `password_hash` | `TEXT` | `NOT NULL` | bcrypt salted password hash (never returned in responses) |
| `role` | `VARCHAR(30)` | `NOT NULL DEFAULT 'educator' CHECK (role IN ('educator', 'admin'))` | Account role |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last update timestamp |

**Indexes:**
- `CREATE UNIQUE INDEX idx_users_email_lower ON users(LOWER(email));`

---

### Table: `user_profiles`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `user_id` | `UUID` | `PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE` | 1-to-1 link with user |
| `organization` | `VARCHAR(150)` | Nullable | University, college, or company |
| `designation` | `VARCHAR(100)` | Nullable | Academic title or role |
| `specialization` | `VARCHAR(100)` | Nullable | Department or subject focus |
| `bio` | `TEXT` | Nullable | Teaching background |
| `avatar_url` | `TEXT` | Nullable | Optional avatar URL |
| `timezone` | `VARCHAR(100)` | `NOT NULL DEFAULT 'UTC'` | Display timezone preference |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last update timestamp |

---

### Table: `documents`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Unique document ID |
| `user_id` | `UUID` | `NOT NULL REFERENCES users(id) ON DELETE CASCADE` | Document owner |
| `title` | `VARCHAR(200)` | `NOT NULL` | Educational document title |
| `subject` | `VARCHAR(120)` | Nullable | Course or subject area |
| `topic` | `VARCHAR(150)` | Nullable | Sub-topic or lecture title |
| `content` | `TEXT` | `NOT NULL DEFAULT ''` | Lecture notes, code snippets, or syllabus text |
| `learning_objectives` | `TEXT` | Nullable | Educational objectives |
| `tags` | `TEXT[]` | `NOT NULL DEFAULT '{}'` | Tag array for organization |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'ready', 'archived'))` | Document workflow state |
| `version` | `INTEGER` | `NOT NULL DEFAULT 1 CHECK (version >= 1)` | Incremental version for optimistic concurrency |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last update timestamp |

**Indexes:**
- `CREATE INDEX idx_documents_user_updated ON documents(user_id, updated_at DESC);`
- `CREATE INDEX idx_documents_user_status ON documents(user_id, status);`
- `CREATE INDEX idx_documents_tags ON documents USING GIN(tags);`

---

### Table: `user_activity`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PRIMARY KEY` | Auto-incrementing log entry ID |
| `user_id` | `UUID` | `NOT NULL REFERENCES users(id) ON DELETE CASCADE` | Event actor |
| `event_type` | `VARCHAR(80)` | `NOT NULL` | Event identifier (e.g. `document_created`) |
| `entity_type` | `VARCHAR(50)` | Nullable | Subject entity (`document`, `user`, etc.) |
| `entity_id` | `UUID` | Nullable | Associated entity identifier |
| `metadata` | `JSONB` | `NOT NULL DEFAULT '{}'::jsonb` | Safe non-sensitive context metadata |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Timestamp of event |

**Indexes:**
- `CREATE INDEX idx_user_activity_user_time ON user_activity(user_id, created_at DESC);`

---

## 3. Database Migration Management

Migrations are stored as numbered SQL scripts in `database/migrations/`:
1. `001_users.sql`
2. `002_user_profiles.sql`
3. `003_documents.sql`
4. `004_user_activity.sql`

Migrations are executed via `database/migrate.js`, which:
- Creates a `schema_migrations` tracking table if not present.
- Executes each unapplied migration sequentially in an isolated SQL transaction (`BEGIN ... COMMIT`).
- Rolls back (`ROLLBACK`) on failure and exits with code 1.

### Running Migrations Locally
```bash
# Set your DATABASE_URL environment variable
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/syllabusforge"

# Run migrations
node database/migrate.js
```

---

## 4. Supabase PostgreSQL Configuration

When connecting to Supabase:
1. In the Supabase project dashboard, navigate to **Project Settings** > **Database**.
2. Locate the **Connection string** section:
   - For environments with IPv4 networks (e.g. Render, local development), select **Transaction Pooler** or **Session Pooler** (`port 5432` or `port 6543`, host: `aws-0-...pooler.supabase.com`).
   - Use direct connection strings only when native IPv6 resolution is guaranteed.
3. Configure the backend environment variable:
   ```env
   DATABASE_URL=postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true
   ```
4. Verify table permissions: all database queries from Express run through the server connection pool with parameterized statements.
