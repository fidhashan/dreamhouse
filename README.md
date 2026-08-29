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

## Deployment (Vercel + Render + MongoDB Atlas)

**1. Database** — use a MongoDB Atlas connection string (or your own instance). Whitelist `0.0.0.0/0` in Atlas Network Access (or Render's static IPs) so Render can reach it.

**2. Push this repo to GitHub**, then:

**3. Backend on Render**
- New + → Blueprint → point at this repo. Render reads `render.yaml` at the repo root and creates a `dreamhouse-api` web service with root directory `server`.
- (No blueprint? New + → Web Service → root directory `server`, build command `npm install && npm run build`, start command `npm start`.)
- Set env vars in the Render dashboard: `MONGODB_URI`, `JWT_SECRET` (any long random string), `CLIENT_URL` (set this **after** step 4, once you have the Vercel URL).
- Render sets `PORT` automatically — the server already reads `process.env.PORT`.
- Note: Render's free-tier filesystem is ephemeral, so uploaded Documents (`server/uploads/`) won't survive a redeploy/restart. For persistent file storage in production, swap the local disk storage in `server/src/controllers/documentController.ts` for an object store (e.g. S3-compatible) — not needed for a demo/personal deployment.

**4. Frontend on Vercel**
- New Project → import this repo → set **Root Directory** to `client` (framework preset: Vite, auto-detected).
- Env var: `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`.
- Deploy. `client/vercel.json` already handles React Router's client-side routes (SPA rewrite to `index.html`).

**5. Close the loop** — copy the Vercel deployment URL into Render's `CLIENT_URL` env var and redeploy the backend, so CORS allows requests from your live frontend.
