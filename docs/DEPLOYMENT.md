# SyllabusForge AI — Deployment Guide

## Architecture Overview
- **Frontend SPA:** Deployed to **Vercel** (`client/` root).
- **REST API Backend:** Deployed to **Render** (`server/` root).
- **Relational Database:** Hosted on **Supabase PostgreSQL**.

---

## 1. Database Setup (Supabase)

1. Create a new project in the [Supabase Dashboard](https://supabase.com).
2. Go to **Project Settings** > **Database**.
3. Under **Connection string**, select **URI** and choose **Session Pooler** (or **Transaction Pooler** with port `6543`).
4. Copy the connection URI and replace `[YOUR-PASSWORD]` with your database password.
5. Apply database migrations from your terminal:
   ```bash
   export DATABASE_URL="postgresql://postgres.[REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres"
   node database/migrate.js
   ```
6. Verify in the Supabase Table Editor that tables `users`, `user_profiles`, `documents`, `user_activity`, and `schema_migrations` are created.

---

## 2. Backend Deployment (Render)

1. In the [Render Dashboard](https://dashboard.render.com), click **New** > **Web Service**.
2. Connect your GitHub repository containing SyllabusForge AI.
3. Configure the service settings:
   - **Name:** `syllabusforge-api`
   - **Region:** Select region closest to your Supabase database.
   - **Root Directory:** `server`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/health`
4. Add the following **Environment Variables**:
   | Variable | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `PORT` | `3001` (or leave default assigned by Render) |
   | `DATABASE_URL` | Your Supabase connection pooler URI |
   | `JWT_SECRET` | A secure random string of at least 32 characters |
   | `JWT_EXPIRES_IN` | `1d` |
   | `BCRYPT_ROUNDS` | `12` |
   | `CLIENT_ORIGIN` | `https://your-frontend.vercel.app` |
   | `COOKIE_SECURE` | `true` |
   | `COOKIE_SAMESITE` | `none` (for cross-domain cookies) or `lax` (if using reverse proxy) |
5. Click **Create Web Service**. Wait for the build and deployment to complete. Verify at `https://your-backend.onrender.com/health`.

---

## 3. Frontend Deployment (Vercel)

1. In the [Vercel Dashboard](https://vercel.com), click **Add New Project** and import the repository.
2. Configure project settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add the **Environment Variable**:
   | Variable | Value |
   |---|---|
   | `VITE_API_BASE_URL` | `https://your-backend.onrender.com` |
4. Click **Deploy**.
5. Once deployment finishes, add your custom domain or default `*.vercel.app` URL to `CLIENT_ORIGIN` in Render's environment variables to allow credentials and CORS.

---

## 4. Local Development

### 1. Database
Ensure PostgreSQL is running locally or provide a remote development database URL:
```bash
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/syllabusforge"
node database/migrate.js
```

### 2. Backend Server
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
The server will start on `http://localhost:3001`.

### 3. Frontend Client
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.
