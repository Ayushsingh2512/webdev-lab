# Web Development Using AI

This university lab includes twelve individual web experiments, deployment and testing practicals, and the BrightPath AI capstone. The homepage links to every practical.

## Production

Production URLs are pending provider deployment and verification. The Next.js frontend is intended for Vercel, with the Express gateway on Render and persistent data in MongoDB Atlas. Both services track GitHub's `main` branch. Gemini runs through the gateway, and the application displays its built-in demo mode when no Gemini key is configured.

1. Create or select a free Atlas cluster. Create a database user with read/write access to the lab database and allow the Render service's outbound network ranges.
2. Deploy the repository to a Render Free web service using [render.yaml](render.yaml). Enter `MONGODB_URI` and the exact frontend origin in `ALLOWED_ORIGINS`. Check `/api/health` for HTTP 200 and `db: "connected"`.
3. Import the repository into Vercel as a Next.js project, select Node.js 24 and `main`, and set `NEXT_PUBLIC_API_BASE` to the HTTPS Render origin. Set `NEXT_PUBLIC_LAB_AUTH_REQUIRED=1` for production. Rebuild after changing a public environment variable.
4. Verify the public homepage, all fifteen practicals, and the authenticated BrightPath AI dashboard. See [DEPLOYMENT.md](DEPLOYMENT.md) for checks and recovery.

| Service | Environment variables |
| --- | --- |
| Vercel | `NEXT_PUBLIC_API_BASE`, `NEXT_PUBLIC_LAB_AUTH_REQUIRED` |
| Render | `NODE_ENV`, `NODE_VERSION`, `PORT` (provided by Render), `MONGODB_URI`, `JWT_SECRET`, `ALLOWED_ORIGINS` |
| Optional Render settings | `GEMINI_API_KEY`, `GEMINI_MODEL`, `DEMO_ADMIN_PASSWORD`, `DEMO_USER_PASSWORD` |

Keep database credentials, JWT secrets, Gemini keys, and demo passwords in Render's environment settings.

## Local development

Run `npm ci`, start the gateway with `npm run server:gateway`, and start the frontend in another terminal. Set `NEXT_PUBLIC_API_BASE=http://localhost:10000` in the frontend terminal before running `npm run dev`. Open [localhost:3000](http://localhost:3000). The gateway uses a temporary MongoDB instance if `MONGODB_URI` is absent in development.

Run `npm test` for the existing unit and API checks, `npm run lint` for ESLint, and `npm run build` for the frontend build.

## Demonstration access

Register or sign in at `/exp15/login`. Self-registration creates a regular account. A signed-in visitor can use the capstone tools and manage their own tasks in Practical 5. Practical 8, the capstone student records, and writes to the shared product catalogue require an administrator. Swagger accepts an administrator bearer token for catalogue writes.

For a hosted demo administrator, set a strong `DEMO_ADMIN_PASSWORD` in Render before the first login. The seeded administrator uses `admin@demo.dev`. The optional regular demo account uses `user@demo.dev` and its own `DEMO_USER_PASSWORD`. Share credentials privately with authorized evaluators. Seed settings create missing accounts and do not rotate passwords on existing accounts.

## Practical routes

| Route | Practical |
| --- | --- |
| `/exp1` | Responsive portfolio |
| `/exp2` | Bootstrap landing page |
| `/exp3` | Study Hub and DOM interactions |
| `/exp4` | BrightPath Academy public website |
| `/exp5` | Task manager |
| `/exp6` | Authentication and role-based access |
| `/exp7` | Product catalogue and Swagger |
| `/exp8` | Student management |
| `/exp9` | AI text generation |
| `/exp10` | Multi-turn helpdesk |
| `/exp11` | Multi-format content generation |
| `/exp12` | Image captioning |
| `/exp13` | Deployment evidence and gateway health |
| `/exp14` | Testing and CI evidence |
| `/exp15` | BrightPath AI capstone |

See [ROUTES.md](ROUTES.md) for the capstone page and API routes, and [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for the demo walkthrough.

## Free-tier limits

Render's free service can sleep during inactivity, so the first request may take longer. Retry after the health page reports that the gateway is ready. The in-memory chat session and rate counters reset when the gateway restarts. Atlas-backed accounts, tasks, and student records persist independently. Live Gemini output depends on the configured account's provider quota.
