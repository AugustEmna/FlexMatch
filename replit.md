# FlexMatch — Replit Setup

AI-powered gym management platform connecting gym owners and fitness enthusiasts across Tunisia.

## Project Layout

```
FlexMatch/
├── flexmatch-backend/    # Node.js + Express REST API (MongoDB)
├── flexmatch-frontend/   # React + Vite SPA (Tailwind, React Router)
└── flexmatch-ai/         # Python FastAPI AI service (OpenRouter-powered assistant)
```

## How it runs on Replit

Three workflows are configured:

- **Start application** — Vite dev server for the frontend on port `5000` (host `0.0.0.0`, all hosts allowed). This is what shows in the Replit preview.
- **Backend** — Express API on port `3001` (host `0.0.0.0`).
- **AI Service** — FastAPI/Uvicorn on port `8000` (host `0.0.0.0`). Internal-only: protected by `x-internal-secret` (`AI_INTERNAL_SECRET`). The frontend never calls it directly — all AI traffic flows through the Node backend at `/api/ai/*`.

The Vite dev server proxies `/api/*` → `http://localhost:3001` (Express). The legacy `/assist/*` proxy was removed; the AI service is no longer publicly addressable from the browser.

The frontend (`flexmatch-frontend/src/services/api.js`) uses the relative base URL `/api` so it works the same in dev and production.

## Configuration files

- `flexmatch-frontend/vite.config.js` — port 5000, host 0.0.0.0, `allowedHosts: true`, WSS HMR for the Replit proxy, `/api` proxy.
- `flexmatch-backend/.env` — local non-secret config (PORT, HOST, JWT defaults). Sensitive values (Mongo URI, real JWT secrets, Mailtrap creds, Flouci keys) belong in Replit Secrets.
- `flexmatch-backend/src/config/db.js` — does **not** crash if `MONGO_URI` is missing; logs a warning so the app can still boot.
- `flexmatch-ai/main.py` — CORS locked to `AI_ALLOWED_ORIGINS`; an `x-internal-secret` middleware rejects every `/ai/*` request that doesn't carry the shared `AI_INTERNAL_SECRET`. Listens on `AI_PORT` (default 8000).

## Required secret

`MONGO_URI` — MongoDB connection string. Without it the API boots but database-backed routes will fail. Set it under the Replit "Secrets" tab.

Recommended secrets for full functionality:
- Auth/JWT: `JWT_SECRET`, `JWT_REFRESH_SECRET`, `JWT_EXPIRES_IN` (default `15m`), `JWT_REFRESH_EXPIRES_IN` (default `30d`)
- AI bridge: `AI_SERVICE_URL` (default `http://localhost:8000`), `AI_INTERNAL_SECRET` (must match the one passed to the AI service), `AI_ALLOWED_ORIGINS`
- Email (OTP / password reset): `MAILTRAP_HOST`, `MAILTRAP_PORT`, `MAILTRAP_USER`, `MAILTRAP_PASS`, `MAILTRAP_FROM`
- Payments (Flouci): `FLOUCI_APP_TOKEN`, `FLOUCI_APP_SECRET`, `FLOUCI_WEBHOOK_SECRET`, `FRONTEND_ORIGIN`
- Origin allow-list: `CORS_ORIGINS` (comma-separated)
- AI provider: `OPENROUTER_API_KEY` (uses `nvidia/nemotron-3-super-120b-a12b:free` model via OpenRouter)
- Admin bootstrap: `ADMIN_EMAIL`, `ADMIN_PASSWORD` (≥12 chars; consumed once by `npm run create-admin`)

## Deployment

Configured as an **autoscale** deployment that serves both frontend and API from a single Express process:

- **Build**: installs frontend deps, builds the Vite bundle (`flexmatch-frontend/dist`), installs backend deps.
- **Run**: `cd flexmatch-backend && NODE_ENV=production PORT=5000 HOST=0.0.0.0 node src/server.js`
- In production, `server.js` serves the `flexmatch-frontend/dist` folder as static assets and falls back to `index.html` for client-side routes (any non-`/api/*` path).
- The AI service is a separate process; deploy it alongside (e.g. as a sidecar or separate Reserved-VM deployment) and point `AI_SERVICE_URL` at it.

## Stack

- **Frontend**: React 19, Vite 7, Tailwind 3, React Router 7, Axios (with timeout + GET retry), Leaflet, Recharts
- **Backend**: Node 20, Express 4, Mongoose 8, JWT (access + refresh, with rotation and `tokenVersion` invalidation), Helmet (CSP), express-rate-limit, express-mongo-sanitize, Pino, Nodemailer
- **AI service**: FastAPI 0.115, Uvicorn 0.32, PyMongo 4.10, pandas/scikit-learn, httpx (OpenRouter client); live gym knowledge base from `flexmatch-ai/data/gyms_live.csv` (76 Tunisian gyms); model: `nvidia/nemotron-3-super-120b-a12b:free`

## Security & quality posture (post-audit)

The backend, AI service, and frontend were rewritten to address the audit findings (S001–S082). Highlights:

- **Auth**: constant-time OTP comparison; refresh-token rotation; logout bumps `tokenVersion` (server-side session revocation); `mustChangePassword` flag forces a rotation after admin reset; OAuth users have no password set.
- **AuthZ**: `protect` middleware always re-fetches the user and rejects deactivated accounts or stale `tokenVersion`s. Booking/payment/service ownership is verified server-side. Admin reset never returns a temp password in the response — it's emailed.
- **Input safety**: `express-mongo-sanitize`, body size cap (200 KB), allow-listed update fields on gym/service/profile updates, escaped regex in all `$regex` searches, ObjectId validation on AI controller.
- **Rate limits**: separate buckets for general traffic, auth, payments, and AI proxy.
- **Payments**: Flouci `webhook` is mounted publicly *before* `protect` with raw-body parsing for HMAC verification; redirect URL is built from `FRONTEND_ORIGIN` (closed open-redirect); idempotent `$setOnInsert` on Payment creation.
- **AI bridge**: frontend → `/api/ai/*` (JWT-protected) → AI service (`x-internal-secret`); the AI service is no longer reachable from the browser.
- **Frontend**: demo creds gated behind `import.meta.env.DEV`; chat client trusts JWT only (no `localStorage` user-id); user-supplied strings are escaped before being interpolated into Leaflet `divIcon` HTML.
- **Logging**: Pino with redaction of `authorization`, `cookie`, `password*`, `token`, `otp`, `tempPassword`.

## Recent changes (Replit import)

- Switched frontend API base URL from hardcoded localhost to relative `/api` so it works through the Vite proxy and in production.
- Configured Vite to bind `0.0.0.0:5000`, allow all hosts, and proxy backend traffic; HMR routed through `wss://…:443` for the Replit iframe proxy.
- Backend binds `0.0.0.0:3001` in dev (avoids port conflict with the frontend on 5000).
- Mongo connection is non-fatal — backend boots even when `MONGO_URI` isn't set yet.
- Backend serves built frontend in production for single-port autoscale deployment.
- Added the **AI Service** workflow (`uvicorn main:app --host 0.0.0.0 --port 8000`) and removed the legacy `/assist` proxy from Vite; all AI traffic now flows through the JWT-protected `/api/ai/*` endpoints.
- Removed loose root-level helper scripts (`check_db.py`, `check_bookings.py`, `get_gym_id.py`, `test_api.py`, `test_api_new.py`, `flexmatch-backend/index.js`, `checkUsers.js`, `createTestUsers.js`).
- Dropped `motor` from `flexmatch-ai/requirements.txt` (unused; conflicted with `pymongo==4.10.1`).
