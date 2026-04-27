# FlexMatch — Replit Setup

AI-powered gym management platform connecting gym owners and fitness enthusiasts across Tunisia.

## Project Layout

```
FlexMatch/
├── flexmatch-backend/    # Node.js + Express REST API (MongoDB)
├── flexmatch-frontend/   # React + Vite SPA (Tailwind, React Router)
└── flexmatch-ai/         # Python FastAPI AI service (optional)
```

## How it runs on Replit

Two workflows are configured:

- **Start application** — Vite dev server for the frontend on port `5000` (host `0.0.0.0`, all hosts allowed). This is what shows in the Replit preview.
- **Backend** — Express API on port `3001` (host `0.0.0.0`).

The Vite dev server proxies:
- `/api/*` → `http://localhost:3001` (Express)
- `/assist/*` → `http://localhost:8000` (Python AI service, optional)

The frontend (`flexmatch-frontend/src/services/api.js`) uses relative URLs (`/api`, `/assist`) so it works the same in dev and production.

## Configuration files

- `flexmatch-frontend/vite.config.js` — port 5000, host 0.0.0.0, `allowedHosts: true`, WSS HMR for the Replit proxy, `/api` and `/assist` proxies.
- `flexmatch-backend/.env` — local non-secret config (PORT, HOST, JWT defaults). Sensitive values (Mongo URI, real JWT secrets, Mailtrap creds) belong in Replit Secrets.
- `flexmatch-backend/src/config/db.js` — does **not** crash if `MONGO_URI` is missing; logs a warning so the app can still boot.

## Required secret

`MONGO_URI` — MongoDB connection string (e.g. a MongoDB Atlas SRV URI). Without it the API boots but database-backed routes will fail. Set it under the Replit “Secrets” tab.

Optional secrets (for full functionality): `JWT_SECRET`, `JWT_REFRESH_SECRET`, `MAILTRAP_HOST`, `MAILTRAP_PORT`, `MAILTRAP_USER`, `MAILTRAP_PASS`, `MAILTRAP_FROM`, `ANTHROPIC_API_KEY` (for the AI service).

## Deployment

Configured as an **autoscale** deployment that serves both frontend and API from a single Express process:

- **Build**: installs frontend deps, builds the Vite bundle (`flexmatch-frontend/dist`), installs backend deps.
- **Run**: `cd flexmatch-backend && NODE_ENV=production PORT=5000 HOST=0.0.0.0 node src/server.js`
- In production, `server.js` serves the `flexmatch-frontend/dist` folder as static assets and falls back to `index.html` for client-side routes (any non-`/api/*` path).

## Stack

- Frontend: React 19, Vite 7, Tailwind 3, React Router 7, Axios, Leaflet, Recharts
- Backend: Node 20, Express 5, Mongoose, JWT, Helmet, Morgan, CORS, Nodemailer
- AI service (optional): FastAPI, Anthropic SDK, scikit-learn

## Recent changes (Replit import)

- Switched frontend API base URL from hardcoded `http://localhost:5000` to relative `/api` (and `/assist`) so it works through the Vite proxy and in production.
- Configured Vite to bind `0.0.0.0:5000`, allow all hosts, and proxy backend traffic; HMR routed through `wss://…:443` for the Replit iframe proxy.
- Backend now binds `0.0.0.0:3001` in dev (avoids port conflict with the frontend webview on 5000).
- Made Mongo connection non-fatal — backend boots even when `MONGO_URI` isn’t set yet.
- Backend serves built frontend in production for single-port autoscale deployment.
- Loaded backend `.env` via an absolute path so it works regardless of cwd.
