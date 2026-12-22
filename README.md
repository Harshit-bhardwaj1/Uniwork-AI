# UniWork AI — Full-Stack Employee Intelligence Platform

A polished, deployment-ready SaaS platform demonstrating AI-powered workforce analytics, skills mapping, engagement monitoring, demo authentication, employee CRUD, and CSV bulk import/export.

## Project Structure

```text
Uniwork Ai/
├── frontend/        # React 18 + Vite 6 + Tailwind v4 SPA (Deploy on Vercel)
├── backend/         # Node.js + Express REST API (Deploy on Render)
├── render.yaml      # One-click Render Blueprint configuration
└── README.md
```

## Features

- **Demo Authentication (Backend + Frontend):** Sign in with any valid email & password to receive a signed Bearer token and open the default executive profile (**Karan Sharma**, VP of People & Culture).
- **One-Time Welcome Animation:** 5-second staggered welcome overlay for Karan Sharma with profile photo and tagline *"Commerce that Connects Bharat"* (shown once on first Dashboard visit via `localStorage`).
- **Executive Dashboard:** KPI cards (`248` employees, `231` active, `84%` weighted avg performance, `78%` weighted avg engagement), trend charts, department donut, skill distribution, AI insights, skill gap alerts, and activity feed.
- **Employee Intelligence (Full CRUD + CSV):**
  - Create, view, edit, and delete employee profiles synced with the backend API (and gracefully cached locally).
  - Bulk **Import CSV** (drag-and-drop, sample template download, validation preview, duplicate handling: skip / update / add).
  - **Export CSV** and **Reset Data** controls.
- **Skills & Competency Mapping:** Radar/Bar benchmark charts, department comparison, and interactive competency heatmap.
- **Performance & Engagement Analytics:** Multi-department trend comparisons, score distributions, satisfaction drivers, and Q1 cohorts.
- **AI Workforce Intelligence:** Filterable insights, interactive Skill Gap Analyzer, and HR Intelligence Copilot (grounded in live directory profiles).
- **Global Quick Search (`⌘K` / `Ctrl+K`):** Instant jump to any page or employee profile.

---

## Local Development

Run backend and frontend in two separate terminals:

### 1. Start the Backend (`http://localhost:4000`)
```bash
cd backend
npm install
npm run dev
```

### 2. Start the Frontend (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```

In local development, `frontend/vite.config.js` automatically proxies `/api/*` requests to `http://localhost:4000`.

---

## Deploy Backend on Render (`backend/`)

### Option A: One-Click Blueprint
1. Push this repository to GitHub.
2. In Render, click **New + → Blueprint** and select your repo.
3. Render automatically reads `render.yaml` (using `rootDir: backend`, `buildCommand: npm install`, `startCommand: npm start`, `healthCheckPath: /health`).
4. Set `CLIENT_ORIGIN` to your Vercel URL (e.g., `https://your-app.vercel.app`).

### Option B: Manual Web Service
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/health`
- **Environment Variables:**
  - `NODE_ENV=production`
  - `CLIENT_ORIGIN=https://your-app.vercel.app`
  - `ALLOW_VERCEL_PREVIEWS=true`
  - `AUTH_SECRET=<strong-random-string>`

Copy your deployed Render URL (e.g. `https://uniwork-ai-backend.onrender.com`).

---

## Deploy Frontend on Vercel (`frontend/`)

1. Import your GitHub repository in Vercel.
2. Set **Root Directory** to `frontend`.
3. Framework preset auto-detects **Vite**:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add Environment Variable:
   - `VITE_API_URL=https://uniwork-ai-backend.onrender.com` *(no trailing slash)*
5. Click **Deploy**. SPA deep links are preconfigured via `frontend/vercel.json`.

> **Note:** On Render's free tier, the filesystem is ephemeral (`backend/data/store.json` resets on redeploys/restarts). For permanent production persistence, swap `backend/src/store.js` with PostgreSQL (e.g., Supabase, Neon, or Render Postgres).
