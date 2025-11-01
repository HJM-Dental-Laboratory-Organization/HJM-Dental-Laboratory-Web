# HJM-Dental-Laboratory

Workspace reorganized: top-level `backend/` and `frontend/` folders for easier navigation.

Layout
- `backend/` — Express API and JSON-backed data store. Contains scripts to seed and start the API.
- `frontend/` — React + Vite frontend (TypeScript + MUI). Run the dev server from here.

Quick start (Windows PowerShell)

1) Backend: install, seed, start

```powershell
cd .\backend
npm install
npm run seed    # creates backend/data/db.json
npm start       # starts API on http://localhost:3000
```

2) Frontend: run the Vite dev server (new shell)

```powershell
cd .\frontend
npm install
npm run dev     # opens Vite on http://localhost:5173
```

Notes
- The backend currently uses a JSON file store (no native SQLite build required). If you want the SQLite variant, I added a Dockerfile/docker-compose previously — we can re-enable that flow.
- The frontend dev server proxies API calls to `http://localhost:3000/api` from the app code. Make sure the backend is running before using the UI.

Next improvements I can make for you
- Add PUT/DELETE endpoints for clients and hook them into the UI (full CRUD).
- Remove the old `server/` / `client-react/` copies (I left them as backups) or delete them if you prefer a clean rename.
- Add a root script to run backend + frontend concurrently.

If you'd like me to complete any of the next steps, tell me which one and I'll proceed.
