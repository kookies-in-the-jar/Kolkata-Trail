# Kolkata Trail — Backend (`Backend/`)

Express + TypeScript backend for **Kolkata Trail: Calcutta Curated Journey & Architectural Gazette**.

## Files
- `Backend/server.ts` — Express API server (also serves `dist/` when built)
- `Backend/store.ts` — Atomic JSON persistence at `Backend/data/gazette-store.json`

## Endpoints
- `GET /api/health` — Backend status, Gemini API readiness, and record counts
- `GET /api/gazette` — Hydrates trails, eateries, field memories, saved trails, saved dishes, and concierge dispatches
- `POST /api/routes/orchestrate` — Synthesizes a heritage itinerary (uses `@google/genai` when `GEMINI_API_KEY` is configured, with deterministic Gazette engine fallback)
- `POST /api/vision/match` — Matches an uploaded landmark photograph to a Calcutta architectural tone & trail
- `GET /api/memories` & `POST /api/memories` — Reads and archives Field Memory dispatches
- `GET /api/trails` & `POST /api/trails` — Reads and publishes curated trail dossiers
- `GET /api/eateries` & `POST /api/eateries` — Reads and registers heritage eateries
- `GET /api/concierge` & `POST /api/concierge` — Reads and records custom concierge journey requests
- `GET /api/saved-trails`, `POST /api/saved-trails`, `DELETE /api/saved-trails/:id` — Persists saved routes
- `POST /api/saved-dishes/toggle` — Persists reserved culinary pairings

## Commands
- Development backend: `npm run dev:backend` (listens on `http://localhost:3002`, proxied by Vite `/api`)
- Build backend bundle: `npm run build:server` (outputs `server.js`)
- Production unified server (after `npm run build && npm run build:server`): `npm start`
