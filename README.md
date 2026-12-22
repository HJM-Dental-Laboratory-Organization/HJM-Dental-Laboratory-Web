# HJM Dental Laboratory Management Information System (MIS)

Full-stack web platform for **HJM Dental Laboratory Co. Inc.** (Pasay City) covering partner clinic prescription intake, laboratory case tracking, courier dispatch, billing/Statements of Account, and system administration.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Material UI, Tailwind CSS, Axios, Lucide Icons
- **Backend:** Node.js 20, Express, MySQL 8 (`mysql2`), JWT Authentication, Zod, Nodemailer, Winston
- **Realtime & Reliability:** Server-Sent Events (`/api/events/stream`), `Idempotency-Key` middleware, SMTP circuit breaker, DB outbox queue, rate limiting
- **Testing & Tooling:** Jest, React Testing Library, Playwright, ESLint, Prettier
- **Deployment:** Docker (`backend/Dockerfile`, `frontend/Dockerfile`, `.github/docker/docker-compose.production.yml`), Nginx, GitHub Actions

## Portals & Core Features

- **Public & Auth:** Landing Page (`/`), Login (`/login`), Clinic Registration (`/register`), Password Reset, and Staff Invite Acceptance (`/accept-invite`).
- **Lab & Admin Workspace (`/admin`):**
  - **Home:** Live KPI summary, recent job orders, and quick workflow actions.
  - **In-Cases (`/admin/in`, `/admin/in/new`):** Intake review, dentist/status filtering, `CaseDetailModal`, accept/decline with reason, and custom A4 HTML case report printing.
  - **Dispatch & Logistics (`/admin/out`):** Unified outbound cases, courier pick-up monitoring, and Delivery Receipt (DR) printing.
  - **Due Date Monitoring (`/admin/due`):** Overdue and upcoming deadline tracking with automated email alerts.
  - **Statement of Account (`/admin/statement`):** Clinic billing ledger, payment recording, and printable SOA.
  - **Price List & Dentists (`/admin/prices`, `/admin/external`):** Service catalog and partner clinic directory.
  - **Settings & Invites (`/admin/settings`, `/admin/invite`):** Theme toggle (light/dark) and staff onboarding.
- **Client / Dentist Portal (`/portal`):** Submit Digital Rx (with 100-word clinical note cap), track real-time status updates via SSE toasts and Notification Center, and request courier pick-ups.
- **System Administrator Console (`/system`):** Manage users and roles, inspect `/api/health` readiness, and view audit logs (restricted from modifying lab cases).

## Project Structure

```text
.
├── backend/
│   ├── migrations/          # Numbered MySQL migrations (001–010) & CLI runner
│   ├── scripts/             # Admin/sysadmin/seed utilities
│   ├── src/
│   │   ├── features/        # Modular routes, controllers, services, repositories, tests
│   │   ├── shared/          # DB pool, auth/RBAC, idempotency, rate limiter, mailer, logger
│   │   ├── app.js
│   │   └── server.js        # API server entry point (port 5000)
│   └── Dockerfile
├── frontend/
│   ├── e2e/                 # Playwright E2E specs
│   ├── src/
│   │   ├── components/      # Route views & shared UI screens
│   │   ├── features/        # Modular feature components (auth, inCases, layout)
│   │   ├── shared/          # UI primitives, hooks, constants, print/date helpers
│   │   └── theme/           # Light/dark design tokens
│   └── Dockerfile
├── nginx/                   # Reverse proxy configuration
└── .github/
    ├── docker/              # docker-compose.production.yml
    └── workflows/           # CI checks, maintenance, manual deploy-production.yml
```

## Local Development Setup

### Prerequisites
- Node.js 20+
- MySQL 8.0+

### 1. Backend (`http://localhost:5000`)

Configure `backend/.env` with your local MySQL and JWT settings (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`, `JWT_SECRET`, `FRONTEND_URL`), then run:

```bash
cd backend
npm install
npm run migrate
npm run dev
```

In development, Mailpit auto-starts for email testing (`http://localhost:8025` UI / `1025` SMTP).

### 2. Frontend (`http://localhost:3000`)

```bash
cd frontend
npm install
npm run dev
```

Vite dev server runs on `http://localhost:3000` and proxies `/api` requests to `http://localhost:5000`.

## Testing & Build

```bash
# Backend unit & property tests
npm --prefix backend test

# Frontend unit tests
npm --prefix frontend run test:run

# Frontend production typecheck & bundle
npm --prefix frontend run build
```

## Production Deployment

Production builds are containerized using `backend/Dockerfile`, `frontend/Dockerfile`, and `.github/docker/docker-compose.production.yml` (`mysql`, `backend`, `frontend`, `nginx`).

GitHub Actions production deployment (`.github/workflows/deploy-production.yml`) is configured for **manual dispatch only** (`workflow_dispatch`) to prevent unintended auto-deployments.
