# DreamHouse

A house construction expense management web app. DreamHouse lets a homeowner plan a construction budget, break it into stages, track every expense, material purchase, labor payment and vendor, upload receipts, and see exactly where the money is going — all in Indian Rupees.

> "I can see exactly how much money I planned to spend on my house, how much I've already spent, where the money went, what I still need to pay, and which stage of construction I'm currently in."

## Features

- **Authentication** — register/login/forgot-password with JWT, protected routes, per-user data isolation.
- **Projects** — create multiple house projects with a budget, timeline and status; switch between them from the top bar.
- **Construction Stages** — 18 default stages auto-created per project (Planning & Design → Final Works); add/edit/delete/reorder/complete, per-stage budget vs actual cost.
- **Expenses** — full CRUD with category, payment method/status, stage, vendor and receipt upload; search/filter by stage, category, status.
- **Materials** — track purchases with auto-calculated total cost (quantity × unit price).
- **Labor** — track workers with auto-calculated total/pending amounts (daily rate × days worked − paid).
- **Vendors** — supplier/contractor directory with per-vendor spend, paid and pending totals and expense history.
- **Payments** — dedicated payment ledger with paid/pending/partial summary cards.
- **Documents** — upload and manage bills, receipts, agreements and drawings (Multer file storage).
- **Reports** — overall, stage-wise, category-wise, monthly and vendor reports with CSV export.
- **Dashboard** — budget progress, expense breakdown (donut), monthly spend (bar chart), current stage, recent expenses, budget-exceeded alerts.
- Responsive UI (desktop, tablet, mobile with a drawer sidebar), toast notifications, empty/loading/error states throughout.

## Tech Stack

**Frontend:** React 19, TypeScript, Vite, React Router, Axios, Tailwind CSS v4, Recharts, React Hook Form + Zod, Lucide icons.

**Backend:** Node.js, Express, TypeScript, MongoDB + Mongoose, JWT auth, bcryptjs, Multer.

## Folder Structure

```text
dreamhouse/
├── client/                # React + Vite frontend
│   └── src/
│       ├── components/    # ui/, layout/, dashboard/, expenses/, projects/, stages/, materials/, labor/, vendors/, payments/
│       ├── pages/         # one page per route (+ pages/auth for login/register/forgot-password)
│       ├── services/      # axios instance + one service module per resource
│       ├── context/       # AuthContext, ProjectContext, ToastContext
│       ├── routes/        # ProtectedRoute / GuestRoute
│       ├── types/         # shared TypeScript types matching the API
│       └── utils/         # currency/date formatting, CSV export, chart colors
└── server/                # Express + TypeScript backend
    └── src/
        ├── config/db.ts
        ├── controllers/   # one per resource
        ├── models/        # Mongoose schemas
        ├── routes/
        ├── middleware/    # authMiddleware
        ├── scripts/seed.ts
        └── app.ts, server.ts
```

## Installation

Requires Node.js 18+ and a running MongoDB instance (local or Atlas).

```bash
cd dreamhouse/server && npm install
cd ../client && npm install
```

## Environment Variables

**`server/.env`**

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/dreamhouse
JWT_SECRET=change-this-in-production
CLIENT_URL=http://localhost:5173
```

If `MONGODB_URI` is not set, the server automatically falls back to an in-memory MongoDB instance (useful for a quick trial run, but data is not persisted).

**`client/.env`**

```env
VITE_API_URL=http://localhost:5000/api
```

## MongoDB Setup

Install MongoDB Community Server locally and make sure the service is running on `mongodb://127.0.0.1:27017`, or create a free cluster on MongoDB Atlas and put its connection string in `MONGODB_URI`.

## Running the Backend

```bash
cd server
npm run dev     # tsx watch — reloads on file changes, http://localhost:5000
```

## Running the Frontend

```bash
cd client
npm run dev     # Vite dev server, http://localhost:5173
```

## Seed Data

Populate the database with a demo user and a fully-populated "Dream House" sample project (stages, expenses, materials, labor, vendors, payments):

```bash
cd server
npm run seed
```

Login with:

```text
Email:    demo@dreamhouse.app
Password: password123
```

## API Documentation

All routes are prefixed with `/api`. Every route except `/auth/*` requires `Authorization: Bearer <token>` and is scoped to the authenticated user.

| Resource | Routes |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/forgot-password`, `GET /auth/me` |
| Projects | `GET/POST /projects`, `GET/PUT/DELETE /projects/:id` |
| Stages | `GET/POST /stages/project/:projectId`, `PUT/DELETE /stages/:id` |
| Expenses | `GET/POST /expenses/project/:projectId`, `GET/PUT/DELETE /expenses/:id` |
| Materials | `GET/POST /materials/project/:projectId`, `PUT/DELETE /materials/:id` |
| Labor | `GET/POST /labor/project/:projectId`, `PUT/DELETE /labor/:id` |
| Vendors | `GET/POST /vendors/project/:projectId`, `PUT/DELETE /vendors/:id` |
| Payments | `GET/POST /payments/project/:projectId`, `PUT/DELETE /payments/:id` |
| Documents | `GET /documents/project/:projectId`, `POST /documents/project/:projectId` (multipart `file`), `DELETE /documents/:id` |
| Dashboard | `GET /dashboard/:projectId` — aggregated totals, stages and recent expenses |

Every response has the shape `{ success: boolean, message: string, data: T }`.

## Database Models

`User`, `Project`, `ConstructionStage`, `Expense`, `Material`, `Labor`, `Vendor`, `Payment`, `Document` — see `server/src/models/`. All resources reference their `Project`, which references `User`; all queries are scoped by the authenticated user's id.

## Production Build

```bash
# backend
cd server
npm run build && npm start

# frontend
cd client
npm run build && npm run preview
```

## Deployment (Vercel + MongoDB Atlas)

Both the frontend and the backend deploy to Vercel as two separate projects from the same repo — the backend runs as a Vercel serverless function (`server/api/index.ts` wraps the Express app; see `server/vercel.json`'s rewrite that funnels every request to it).

**1. Database** — MongoDB Atlas (free M0 tier). Whitelist `0.0.0.0/0` in Atlas Network Access so Vercel's servers can reach it, since they don't have a fixed IP.

**2. Push this repo to GitHub.**

**3. Backend project** (Vercel → New Project → import repo → **Root Directory** = `server`):
- Env vars: `MONGODB_URI` (Atlas connection string), `JWT_SECRET` (any long random string), `CLIENT_URL` (the frontend's Vercel URL from step 4).
- Note: Vercel's serverless filesystem is read-only outside `/tmp`, and `/tmp` doesn't persist between invocations — `server/src/utils/uploadsPath.ts` already redirects upload storage there when `process.env.VERCEL` is set, so uploads won't crash the function, but uploaded Documents won't reliably persist. For durable file storage, swap the local disk storage in `server/src/controllers/documentController.ts` for an object store (e.g. S3-compatible).

**4. Frontend project** (Vercel → New Project → import the same repo again → **Root Directory** = `client`):
- Env var: `VITE_API_URL` = `https://<your-backend-project>.vercel.app/api`.
- `client/vercel.json` handles React Router's client-side routes (SPA rewrite to `index.html`).

**5. Close the loop** — make sure the backend's `CLIENT_URL` matches the frontend's actual URL and the frontend's `VITE_API_URL` matches the backend's actual URL, then redeploy whichever one you changed last so CORS and API calls line up.
