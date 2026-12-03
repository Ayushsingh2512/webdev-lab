# Production Deployment Guide

Architecture:
- **Database:** MongoDB Atlas (M0 or higher)
- **Backend API Gateway:** Render Web Service running `servers/gateway.js` (`npm run start`)
- **Front End:** Vercel hosting the Next.js App Router application

---

## 1. Step-by-Step Deployment Checklist

### Step 1: MongoDB Atlas
1. Create a cluster in MongoDB Atlas and create a database user with read/write access.
2. In **Network Access**, allow the outbound IP ranges listed for the Render service. Use a dedicated Atlas database user scoped to the lab database.
3. Copy the connection string (`MONGODB_URI`).

### Step 2: Render (Express Gateway)
1. Connect this repository in Render using `render.yaml` (or create a **Web Service** with Build Command `npm install`, Start Command `npm run start`, Health Check Path `/api/health`).
2. Set all `sync: false` environment variables in Render Dashboard:
   - `NODE_ENV=production`
   - `MONGODB_URI`
   - `JWT_SECRET` (generate with `openssl rand -hex 32`)
   - `DEMO_ADMIN_PASSWORD` and `DEMO_USER_PASSWORD` for optional demo accounts
   - `GEMINI_API_KEY` for live AI output and `GEMINI_MODEL` if overriding the default
   - `ALLOWED_ORIGINS` with the exact HTTPS frontend origin, for example `https://your-app.vercel.app`
3. Deploy and verify `https://<your-render-service>.onrender.com/api/health` returns `200` with `"db": "connected"`.

### Step 3: Vercel (Next.js Front End)
1. Import the repository in Vercel (Framework Preset: **Next.js**).
2. Add environment variable:
   - `NEXT_PUBLIC_API_BASE=https://<your-render-service>.onrender.com`
   - `NEXT_PUBLIC_LAB_AUTH_REQUIRED=1`
3. Deploy and copy your production Vercel URL (`https://<your-app>.vercel.app`).
4. Update `ALLOWED_ORIGINS` on Render to `https://<your-app>.vercel.app` (comma-separated if you also have a custom domain).

---

## 2. Post-Deploy Smoke-Test Checklist

Run these checks after every production deploy:
- [ ] `GET https://<render-url>/api/health` -> `200 OK`, `db: "connected"`, `experiments: ["exp5", ..., "exp12"]`
- [ ] `GET https://<render-url>/exp7/api-docs/` -> Swagger UI loads
- [ ] `GET https://<render-url>/exp8/api/students/stats` -> `200 OK` with an admin bearer token, and `401` when signed out
- [ ] `GET https://<render-url>/exp9/api/generate/config` -> `200 OK` (`demo: false` when `GEMINI_API_KEY` is set)
- [ ] Visit `https://<vercel-url>/exp1` through `/exp4` -> static/SSR pages render cleanly
- [ ] Sign in at `https://<vercel-url>/exp15/login` and visit `/exp5` -> create, toggle, and delete your own task
- [ ] Visit `https://<vercel-url>/exp6` -> register/login and verify `/api/auth/me`
- [ ] Visit `https://<vercel-url>/exp10` and `/exp12` -> verify CORS succeeds from the Vercel origin

---

## 3. Rollback Procedure

1. **Vercel (Front End):** Open **Deployments** in Vercel, locate the previous healthy deployment, click **... -> Promote to Production**.
2. **Render (Gateway):** Open **Events / Deploys** in Render, select the previous green build, and click **Rollback to this deploy** (or `git revert <commit>` and push to `main`).
3. **Database:** Avoid destructive schema drops in production; if a bad deploy wrote corrupt records, restore from an Atlas snapshot before re-enabling traffic.

---

## 4. Common Failures & Fixes

| Failure | Symptoms | Root Cause | Fix |
| :--- | :--- | :--- | :--- |
| **Build error** | TypeScript or ESLint fails during `next build` on Vercel | Type mismatch, unused import, or missing `NEXT_PUBLIC_*` var | Run `npx tsc --noEmit && npm run lint && npm run build` locally and fix reported errors before pushing. |
| **Missing env var** | Gateway exits immediately on boot (`FATAL: MONGODB_URI...` or `JWT_SECRET...`) | Required production env var not set in Render | Add `MONGODB_URI`, `JWT_SECRET`, and `ALLOWED_ORIGINS` in Render Environment settings and redeploy. |
| **CORS error** | Browser blocks API calls with `Access-Control-Allow-Origin` error or `403 Not allowed by CORS` | `ALLOWED_ORIGINS` missing the exact Vercel origin (including `https://`) | Set `ALLOWED_ORIGINS=https://your-app.vercel.app` (no trailing slash) on Render and restart. |
| **Database connection timeout** | `/api/health` fails or gateway times out connecting to Atlas | Atlas IP Access List blocks Render or wrong `MONGODB_URI` credentials | Verify `MONGODB_URI` username/password (URL-encode special chars) and allow Render egress IPs in Atlas Network Access. |
| **Cold start** | First request after inactivity takes 30–50s on Render free tier | Render spins down idle free-tier services | Wait for the initial `/api/health` wake-up or upgrade to an always-on Render instance. |
