# BrightPath AI — Reuse Map

| Capstone Layer | Reused Module / Experiment | How It Is Reused |
| :--- | :--- | :--- |
| Public shell, copy & validation | Experiment 4 (`app/exp4/_data/academy.ts`, `Footer.tsx`, `ContactForm.tsx`, `_lib/validation.ts`) | Imported directly into `/exp15` public pages and `CapstoneShell.tsx` |
| Auth & RBAC API | Experiment 6 (`servers/exp6/router.js`, `middleware/auth.js`, `models/User.js`) | Mounted under `/api` and used as `requireAuth` / `requireRole("admin")` guards on `/api/*` |
| Student Management UI & API | Experiment 8 (`StudentManagerClient.tsx`, `servers/exp8/router.js`) | Mounted at `/api/students` (admin-only); shared client component receives `apiBase` + `authToken` |
| Text Generation Config & AI Provider | Experiment 9 (`servers/lib/ai.js`, `servers/exp9/router.js`) | Mounted at `/api/generate` (`requireAuth`) and used for Dashboard AI model/demo status |
| Helpdesk Chatbot UI & API | Experiment 10 (`HelpdeskClient.tsx`, `servers/exp10/router.js`) | Mounted at `/api/chat` (`requireAuth`); shared client component receives `apiBase` + `authToken` |
| Content Studio UI & API | Experiment 11 (`ContentStudioClient.tsx`, `servers/exp11/router.js`) | Mounted at `/api/content` (`requireAuth`); shared client component receives `apiBase` + `authToken` |
| Image Captioning UI & API | Experiment 12 (`ImageCaptionClient.tsx`, `servers/exp12/router.js`) | Mounted at `/api/image` (`requireAuth`); shared client component receives `apiBase` + `authToken` |
| Shared DB & Rate Limiting | `servers/lib/db.js`, `servers/lib/rateLimit.js` | Single MongoDB connection in `servers/gateway.js` and shared per-IP rate limiting |
