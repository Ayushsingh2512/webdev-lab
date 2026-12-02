# BrightPath AI — Route Map

## Front-End Pages (Next.js App Router)

| Route | Access Level | Purpose |
| :--- | :--- | :--- |
| `/exp15` | Public | BrightPath AI home page |
| `/exp15/about` | Public | Institute story, values, mentors |
| `/exp15/courses` | Public | Six courses and three package tiers |
| `/exp15/contact` | Public | Institute details, FAQ, validated contact form |
| `/exp15/login` | Public | Login & registration page |
| `/exp15/dashboard` | Authenticated (`user` or `admin`) | Workspace hub with active AI model/demo status |
| `/exp15/studio` | Authenticated (`user` or `admin`) | Multi-format AI Content Studio |
| `/exp15/chat` | Authenticated (`user` or `admin`) | Multi-turn Helpdesk Chatbot |
| `/exp15/images` | Authenticated (`user` or `admin`) | Gemini Vision Image Captioning |
| `/exp15/students` | Admin only (`admin`) | Student CRUD & GPA stats |
| `/exp1` – `/exp12` | Public (standalone) | Earlier individual lab experiments |

## Unified Capstone API Routes (`servers/gateway.js`)

| Endpoint | Access Level | Middleware |
| :--- | :--- | :--- |
| `GET /api/health` | Public | None |
| `POST /api/auth/register` | Public | None (forces `role: "user"`) |
| `POST /api/auth/login` | Public | None |
| `GET /api/auth/me` | Authenticated | `requireAuth` |
| `GET /api/users`, `DELETE /api/users/:id` | Admin only | `requireAuth`, `requireRole("admin")` |
| `/api/generate/*` | Authenticated | `requireAuth` |
| `/api/chat/*` | Authenticated | `requireAuth` |
| `/api/content/*` | Authenticated | `requireAuth` |
| `/api/image/*` | Authenticated | `requireAuth` |
| `/api/students/*` | Admin only | `requireAuth`, `requireRole("admin")` |
| `/exp5/*` – `/exp12/*` | Experiment mounts | Preserved unchanged for standalone labs |
