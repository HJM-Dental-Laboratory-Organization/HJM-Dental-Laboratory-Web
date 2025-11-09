
# HJM Dental Laboratory Management System

## Project Structure

- `backend/` — Node.js + Express REST API, MySQL database (schema matches ERD). Includes seed scripts and all endpoints for clients, clinics, job orders, and dashboard stats.
- `frontend/` — React (Vite, TypeScript, Material UI). Modern dashboard UI with sidebar navigation, dark/light theme toggle, and all dashboard sections as components.

## Quick Start (Windows PowerShell)

### 1. Backend Setup

```powershell
cd .\backend
npm install
npm run seed    # Seeds MySQL database with sample data
npm start       # Starts API server on http://localhost:3000
```

### 2. Frontend Setup

```powershell
cd .\frontend
npm install
npm run dev     # Starts Vite dev server on http://localhost:5173
```

## Features

- Dashboard UI matches provided HTML design (React + MUI)
- Sidebar navigation for all sections: Home, In-Cases, Out-Cases, Price List, Due Date, Statement of Account, Pick-up Monitoring, Settings, About Us
- All dashboard sections implemented as React components (no pages directory)
- Dark/light theme toggle in sidebar
- API endpoints for clients, clinics, job orders, dashboard stats
- MySQL database seeded with sample data

## Usage

1. Start backend and frontend servers as above.
2. Open [http://localhost:5173](http://localhost:5173) in your browser.
3. Use sidebar to navigate between dashboard sections. All buttons are functional (UI only).
4. Backend API is available at [http://localhost:3000/api](http://localhost:3000/api).

## Development Notes

- Frontend uses React Router for navigation; all routes use components from `src/components`.
- Backend uses MySQL (see ERD for schema). Seed script populates sample data.
- API endpoints: `/api/clients`, `/api/clinics`, `/api/joborders`, `/api/stats/dashboard`, etc.
- Frontend proxies API calls to backend during development.

## Next Steps

- Add full CRUD (PUT/DELETE) for clients, clinics, job orders
- Add authentication and user management
- Add concurrent start script for backend + frontend

---
For questions or further improvements, contact the maintainer.
