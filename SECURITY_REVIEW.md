# Security Review

Reviewed the Next.js front end, unified Express gateway (`servers/gateway.js`), and experiment routers (`exp5`–`exp12`) using `npm audit`, `git grep`, and automated HTTP probes in `tests/api/gateway.test.mjs`.

## Findings Table

| ID | Severity | What was tested | How it was reproduced | Result before | Fix | Result after |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SEC-01` | Critical | Dependency vulnerabilities (`npm audit`) | Ran `npm audit` | 1 critical vulnerability in `cross-spawn` `7.0.0 - 7.0.6` (`GHSA-ghv9-86vm-4v8m`) | Ran `npm audit fix` | `found 0 vulnerabilities` |
| `SEC-02` | Medium | Mass assignment / `$`-operator injection on `/exp8/api/students` | Inspected `servers/exp8/router.js` (`POST`, `PUT`, `PATCH` passed raw `req.body` to Mongoose) and sent `{ "$unset": { "name": "" }, "gpa": 9.0 }` to `PATCH /exp8/api/students/:id` | Raw `req.body` forwarded unwhitelisted keys and MongoDB `$` operators | Added `pickStudentFields(req.body)` whitelist (`name`, `rollNo`, `email`, `course`, `year`, `gpa`) in `servers/exp8/router.js` + regression test in `tests/api/gateway.test.mjs` | `200`, `name` unchanged, `$unset` ignored (verified by test) |
| `SEC-03` | Medium | Client-side JWT storage in `/exp6` (`AuthRbacClient.tsx`) | Code review of `app/exp6/components/AuthRbacClient.tsx` | JWT stored in `localStorage` (`exp6_auth_token`), which is readable by any XSS script on the origin | **Known limitation (unfixed):** Safer alternative is an `httpOnly; Secure; SameSite=Lax` cookie issued by the API | Documented; left as-is to preserve stateless Bearer-token API contract |
| `SEC-04` | Low | NoSQL injection on `POST /exp6/api/auth/login` | Sent `{ "email": { "$ne": null }, "password": "x" }` | Rejected with `400` (`typeof email === "string"` check) | No issue found | `400` (verified by test) |
| `SEC-05` | Low | Gateway security headers (`helmet`) & CORS (`ALLOWED_ORIGINS`) | Sent `GET /api/health` with `Origin: https://allowed.example` and `Origin: https://evil.example` | `x-content-type-options: nosniff` present; allowed origin -> `200` with CORS header; disallowed origin -> `403` without CORS header | No issue found | `200` / `403` (verified by test) |
| `SEC-06` | Low | Rate limiting behind `trust proxy` | Sent 21 `POST /exp10/api/chat` requests with `X-Forwarded-For: 203.0.113.77` | First 20 returned `200`, 21st returned `429` JSON | No issue found | `429` (verified by test) |
| `SEC-07` | Low | JWT tampering, wrong secret, expiry, and `role` escalation on register | Registered with `role: "admin"`; called `/exp6/api/auth/me` with tampered, wrong-secret, and expired JWTs | Register forced `role: "user"`; all 3 invalid JWTs returned `401` | No issue found | `201` (`role: "user"`) / `401` (verified by test) |
| `SEC-08` | Low | Body-size limit on non-image routes | Sent 150 KB JSON payload to `POST /exp5/api/tasks` | Rejected with `413` JSON, no stack trace | No issue found | `413` (verified by test) |
| `SEC-09` | Low | Committed secrets scan | Ran `git grep -n -E "(AIza[0-9A-Za-z_-]{35}\|mongodb\+srv://\|sk-[A-Za-z0-9]{20,}\|BEGIN (RSA \|EC \|OPENSSH )?PRIVATE KEY)" -- . ":(exclude).env.example" ":(exclude)DEPLOYMENT.md"` and checked `.gitignore` | Exit code `1` (0 matches); `.env*` ignored in `.gitignore` | No issue found | 0 committed secrets |
