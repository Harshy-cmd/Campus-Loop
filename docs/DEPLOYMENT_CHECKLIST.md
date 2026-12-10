# CampusLoop — Deployment & Pre-Viva Checklist

## 1. Verified Production Configuration
- **Frontend (Netlify):** `netlify.toml` at repo root configures `base = "frontend"`, `command = "npm run build"`, `publish = ".next"`, and `[[plugins]] package = "@netlify/plugin-nextjs"`.
  - Required Netlify env vars: `NEXT_PUBLIC_API_URL=https://campusloop-api-ftw3.onrender.com/api` (must end in `/api`, baked in at build time) and `NODE_VERSION=20`.
- **Backend (Render):** Root directory `backend`, Build `npm install`, Start `npm start` (`node server.js`).
  - Health endpoint: `GET /api/health` returns `{ success: true, message: 'CampusLoop API is healthy', timestamp }`.
  - CORS (`backend/app.js`): splits comma-separated `CLIENT_URL` (trimmed, no trailing slash) with `credentials: true`.
  - Required Render env vars: `NODE_ENV=production`, `MONGODB_URI` (Atlas SRV with `/campusloop`), `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL=https://campus-loop-x.netlify.app`.
- **Database (MongoDB Atlas):** Free M0 cluster with `campusloop` database seeded via `npm run seed` from `backend/`.

---

## 2. Pre-Viva Checklist (Run 5 Minutes Before Evaluation)
- [ ] **Wake Render API:** Open `https://campusloop-api-ftw3.onrender.com/api/health` (cold start after ~15 min idle takes 30–60s) and confirm `{ "success": true }`.
- [ ] **Verify Atlas Connectivity & Seed Data:** Open `https://campus-loop-x.netlify.app/events` and confirm seeded events and live telemetry counts load.
- [ ] **Test All Three Role Logins:**
  - Student (`student@campusloop.edu` / `Student@1234`)
  - Organizer (`organizer@campusloop.edu` / `Organizer@1234`)
  - Admin (`admin@campusloop.edu` / `Admin@1234`)
- [ ] **Verify Banner Upload Caveat:** `POST /api/upload` writes to `backend/uploads/` on Render's ephemeral disk; test uploads work during an active session, and note that Render restarts clear local uploads (Cloudinary/S3 recommended for persistent media).

---

## 3. Troubleshooting Table

| Issue | Root Cause | Resolution |
|---|---|---|
| **MongoDB `bad auth`** | Wrong username/password, leftover `<>` brackets, or unescaped `@:/#` in `MONGODB_URI` | Remove `<>`, verify Atlas DB user credentials, and URL-encode special characters in password |
| **CORS blocked in browser** | `CLIENT_URL` on Render has a trailing `/` or omits the Netlify domain | Set `CLIENT_URL=https://campus-loop-x.netlify.app` (no trailing slash) and redeploy Render |
| **Netlify 404 on routes** | Missing `netlify.toml` or wrong publish directory | Confirm root `netlify.toml` has `base = "frontend"`, `publish = ".next"`, and `@netlify/plugin-nextjs` |
| **Frontend calls `localhost:5000`** | `NEXT_PUBLIC_API_URL` missing/changed without rebuilding Netlify | Set `NEXT_PUBLIC_API_URL` ending in `/api` and trigger **Clear cache and deploy site** |

---

## 4. Post-Push Live Verification Checklist
- [ ] **Wait for Deploys:** Confirm both Netlify (`campus-loop-x`) and Render (`campusloop-api-ftw3`) finish building after pushing.
- [ ] **Wake Render API:** Open `https://campusloop-api-ftw3.onrender.com/api/health` (allow 30–60 seconds for cold start) and confirm `{ "success": true }`.
- [ ] **Test All Demo Logins:** Sign in on `https://campus-loop-x.netlify.app/login` as Student, Organizer, and Admin demo accounts.
- [ ] **Verify End-to-End Live Flow:**
  - Register for an event as Student
  - Approve registration (if approval-gated), mark `Present`/`Absent` attendance, export CSV, and upload a banner as Organizer (note: Render's local disk uploads are ephemeral across restarts)
- [ ] **Inspect DevTools Console & Network Tab:** Confirm zero CORS errors and zero requests targeting `localhost`.
