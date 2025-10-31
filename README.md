# HJM-Dental-Laboratory

This repository contains a minimal starter full-stack workspace for the HJM Dental Laboratory study attachments you provided. It's intentionally small and extendable.

What I added
- `server/` — Express API + SQLite (better-sqlite3). Scripts to seed DB and start server.
- `client/` — Tiny static frontend (HTML + JS) served by Express. Shows clients and lets you add one.
- `.gitignore` — ignore node_modules and DB files.

Quick start (Windows PowerShell)

1. Install server dependencies

```powershell
cd .\server
npm install
```

2. Seed the database (creates `server/data/hjm.db`)

```powershell
npm run seed
```

3. Start the server

```powershell
npm start
```

4. Open the UI

Open your browser to http://localhost:3000/

Next steps and notes
- Expand the schema using the SQL attachments in your study folder. I created a compact schema (clients, clinics, joborders, payments) so you can iterate.
- Add authentication, input validation, and tests.
- Swap the frontend for React/Vite or similar if you need a richer UI.

If you want, I can:
- Wire the provided SQL files into a migration that imports the full schema.
- Scaffold a React frontend and build scripts.
- Add unit tests and a CI workflow.

Docker (recommended for a reproducible environment)

Build and run with Docker Compose (requires Docker Desktop):

```powershell
cd <repo-root>
docker-compose build
docker-compose up
```

This will build an image that installs native build tools, installs dependencies (including `better-sqlite3`), runs the seed script to create `server/data/hjm.db`, and exposes port 3000. Then open http://localhost:3000/.

If you'd like, I can also add a migration step that imports your provided SQL files into the SQLite DB inside the container.
