# BrightPath AI — End-to-End Viva Demo Script

Start both servers locally:
1. Terminal 1: `npm run server:gateway` (listens on `http://localhost:10000`)
2. Terminal 2: `npm run dev` (listens on `http://localhost:3000`)

## Step-by-Step Walkthrough

1. **Public Pages (`/exp15`, `/exp15/about`, `/exp15/courses`, `/exp15/contact`)**
   - **Action:** Visit `/exp15`, browse Courses and About, and submit the Contact form.
   - **Expected:** Pages render responsively without login; Contact form validates required fields and shows confirmation.

2. **Protected Route Redirect (`/exp15/dashboard`)**
   - **Action:** Navigate directly to `/exp15/dashboard` while signed out.
   - **Expected:** `AuthGuard` redirects to `/exp15/login`.

3. **Register / Login (`/exp15/login`)**
   - **Action:** Sign in with `user@demo.dev` / `UserDemo123!` (or register a new account).
   - **Expected:** Redirects to `/exp15/dashboard`; navbar displays user name, `USER` badge, and `Log out` button; `Students` link is hidden; Dashboard shows active AI model and `demo mode` badge (when `GEMINI_API_KEY` is unset).

4. **Content Studio (`/exp15/studio`)**
   - **Action:** Select `Blog Post`, enter a topic, and click **Generate Content**.
   - **Expected:** `POST /api/content` succeeds (`200`), renders formatted Markdown, character count, Copy, and `.md` Download button.

5. **Helpdesk Chat (`/exp15/chat`)**
   - **Action:** Click a suggestion chip (e.g. `"What courses do you offer?"`).
   - **Expected:** `POST /api/chat` returns BrightPath Academy reply with session continuity.

6. **Image Captioning (`/exp15/images`)**
   - **Action:** Upload a PNG/JPEG/WebP under 4 MB, select `Tags`, and click **Generate**.
   - **Expected:** `POST /api/image/caption` returns keyword chips (or demo tags) and adds a thumbnail entry to session history.

7. **RBAC Check & Admin Students (`/exp15/students`)**
   - **Action:** Visit `/exp15/students` as `user@demo.dev` -> **Expected:** `403 — Admin Access Required`.
   - **Action:** Click **Log out**, sign in as `admin@demo.dev` / `AdminDemo123!`, and open `/exp15/students`.
   - **Expected:** `Students` link appears in navbar; `GET /api/students` and `/api/students/stats` return `200`; admin can add, edit, and delete students.

8. **Log Out**
   - **Action:** Click **Log out** in the navbar.
   - **Expected:** Clears `brightpath_ai_token` from `localStorage` and returns to `/exp15`.
