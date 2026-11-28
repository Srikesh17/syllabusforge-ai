# SyllabusForge AI — API Reference

## Base URL
- Development: `http://localhost:3001/api`
- Production: `https://<render-backend-domain>/api`

## Security and Authentication
Authentication uses JSON Web Tokens (JWT) stored in `HttpOnly`, `SameSite=Lax` cookies (`sf_token`).
State-changing requests (`POST`, `PATCH`, `DELETE`) require a CSRF token header (`x-csrf-token`) matching the `sf_csrf` cookie value set during login or registration.

---

## 1. Authentication Endpoints

### Register Educator
- **Route:** `POST /api/auth/register`
- **Rate Limit:** 20 requests per 15 minutes
- **Request Body:**
```json
{
  "fullName": "Dr. Jane Smith",
  "email": "jane@university.edu",
  "password": "Password123!"
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "user": {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "fullName": "Dr. Jane Smith",
      "email": "jane@university.edu",
      "role": "educator"
    },
    "csrfToken": "4e7f8a9b..."
  }
}
```

### Login
- **Route:** `POST /api/auth/login`
- **Rate Limit:** 20 requests per 15 minutes
- **Request Body:**
```json
{
  "email": "jane@university.edu",
  "password": "Password123!"
}
```
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Authenticated successfully.",
  "data": {
    "user": {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "fullName": "Dr. Jane Smith",
      "email": "jane@university.edu",
      "role": "educator"
    },
    "csrfToken": "4e7f8a9b..."
  }
}
```

### Logout
- **Route:** `POST /api/auth/logout`
- **Response (200 OK):** Clears `sf_token` cookie.
```json
{
  "success": true,
  "message": "Logged out successfully."
}
```

### Get Current Authenticated User
- **Route:** `GET /api/auth/me`
- **Headers:** `Cookie: sf_token=...` or `Authorization: Bearer <jwt>`
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "fullName": "Dr. Jane Smith",
      "email": "jane@university.edu",
      "role": "educator",
      "profile": {
        "organization": "Stanford University",
        "designation": "Associate Professor",
        "specialization": "Algorithms",
        "bio": "Teaching data structures and systems.",
        "timezone": "UTC"
      }
    },
    "csrfToken": "4e7f8a9b..."
  }
}
```

---

## 2. User Profile Endpoints

### Get User Profile
- **Route:** `GET /api/users/me`
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "fullName": "Dr. Jane Smith",
    "email": "jane@university.edu",
    "role": "educator",
    "organization": "Stanford University",
    "designation": "Associate Professor",
    "specialization": "Algorithms",
    "bio": "Teaching data structures and systems.",
    "avatarUrl": null,
    "timezone": "UTC"
  }
}
```

### Update User Profile
- **Route:** `PATCH /api/users/me`
- **Request Body:**
```json
{
  "fullName": "Dr. Jane Smith",
  "organization": "Stanford University",
  "designation": "Professor of Computer Science",
  "specialization": "Distributed Systems",
  "bio": "Focusing on consensus algorithms and cloud reliability.",
  "timezone": "America/Los_Angeles"
}
```
- **Response (200 OK):** Returns updated profile payload.

---

## 3. Educational Documents Endpoints

### Create Document
- **Route:** `POST /api/documents`
- **Request Body:**
```json
{
  "title": "Python Lists and Tuples",
  "subject": "Python Programming",
  "topic": "Data Structures",
  "content": "Lists are mutable sequences. Tuples are immutable sequences.",
  "learningObjectives": "Understand sequence mutability and memory overhead.",
  "tags": ["python", "sequences", "mutability"],
  "status": "draft"
}
```
- **Validation Rule:** Marking status `ready` requires non-empty content.
- **Response (201 Created):**
```json
{
  "success": true,
  "message": "Document created successfully.",
  "data": {
    "id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "user_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "title": "Python Lists and Tuples",
    "subject": "Python Programming",
    "topic": "Data Structures",
    "content": "Lists are mutable sequences. Tuples are immutable sequences.",
    "learning_objectives": "Understand sequence mutability and memory overhead.",
    "tags": ["python", "sequences", "mutability"],
    "status": "draft",
    "version": 1,
    "created_at": "2026-11-28T01:30:00Z",
    "updated_at": "2026-11-28T01:30:00Z"
  }
}
```

### List Documents
- **Route:** `GET /api/documents`
- **Query Parameters:**
  - `search`: Keyword string matching title, subject, topic, or content
  - `subject`: Subject filter
  - `topic`: Topic filter
  - `status`: `draft`, `ready`, `archived`, or `all` (default: `all`, returning non-archived documents)
  - `tag`: Filter by single tag
  - `page`: Integer page number (default 1)
  - `limit`: Items per page (default 12, max 50)
  - `sort`: `updated_desc`, `updated_asc`, `created_desc`, `created_asc`, `title_asc`, `title_desc`
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "documents": [],
    "pagination": {
      "page": 1,
      "limit": 12,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

### Get Document by ID
- **Route:** `GET /api/documents/:id`
- **Response (200 OK):** Complete document record including full content.
- **Error (404 Not Found):** If document does not exist or belongs to another user.

### Update Document (Optimistic Concurrency)
- **Route:** `PATCH /api/documents/:id`
- **Request Body:**
```json
{
  "title": "Python Lists and Tuples - Revised",
  "content": "Expanded discussion on slicing and memory allocations.",
  "status": "ready",
  "version": 1
}
```
- **Concurrency Guarantee:** Must submit the current integer `version`. If the document in PostgreSQL has already been updated to a newer version by another request, the endpoint rejects the update with HTTP `409 Conflict`.
- **Response (200 OK):** Increments `version` by 1 and returns updated record.

### Delete Document
- **Route:** `DELETE /api/documents/:id`
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Document deleted successfully."
}
```

### Duplicate Document
- **Route:** `POST /api/documents/:id/duplicate`
- **Response (201 Created):** Creates a cloned document in `draft` status with title appended with `(Copy)` and `version: 1`.

---

## 4. Dashboard Endpoints

### Get Overview Statistics
- **Route:** `GET /api/dashboard/overview`
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "totalDocuments": 5,
    "draftDocuments": 2,
    "readyDocuments": 3,
    "archivedDocuments": 0
  }
}
```

### Get Recent Documents
- **Route:** `GET /api/dashboard/recent-documents`
- **Response (200 OK):** Array of up to 5 recently updated active documents with short content previews.

### Get Recent Activity
- **Route:** `GET /api/dashboard/activity`
- **Response (200 OK):** Array of user audit trail events (`document_created`, `document_marked_ready`, `profile_updated`, etc.).

---

## 5. Health Check
- **Route:** `GET /api/health` and `GET /health`
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2026-11-28T01:30:00.000Z"
  }
}
```
