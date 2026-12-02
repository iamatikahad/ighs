# Islam Ganti High School — Official Website

Full-stack school website: **React + TypeScript + Vite + Tailwind** frontend,
**Node.js + Express + TypeScript** backend, **Oracle Database 12c** (node-oracledb,
connection pooling, bind parameters), JWT auth with role-based access control,
Socket.IO real-time admin notifications, bilingual (English/বাংলা) CMS.

## Project layout

```
├── frontend/          React SPA (public site + /admin CMS)
├── backend/           Express REST API + Socket.IO + Oracle layer
├── database/          Oracle 12c SQL scripts (schema/sequences/triggers/seed)
├── uploads/           uploaded media (served at /uploads)
├── docs/              API docs, deployment & testing guides
├── docker-compose.yml optional local stack (Oracle XE + app)
└── .env.example       environment template
```

## Prerequisites

- Node.js 20+ and npm
- Oracle Database 12c (or XE 18c/21c for development) reachable via TCP
- Oracle client libraries are **not** required — `oracledb` Thin mode is used.

## 1. Database setup (Oracle 12c)

Connect with SQL*Plus / SQLcl / SQL Developer as a privileged user and run, in order:

```sql
@database/sequences.sql
@database/schema.sql
@database/triggers.sql
@database/seed.sql
```

Create an application schema/user first, e.g.:

```sql
CREATE USER IGS_USER IDENTIFIED BY "StrongPassword";
GRANT CONNECT, RESOURCE TO IGS_USER;
GRANT CREATE VIEW TO IGS_USER;
```

Then run the scripts **as IGS_USER** (or run as SYSTEM after `ALTER SESSION SET CURRENT_SCHEMA = IGS_USER;`).

`seed.sql` creates roles (ADMIN/EDITOR/VIEWER), permissions, default classes,
academic sessions, website page slugs, and a default admin user:

- username: `admin`
- password: `ChangeMe123!`  ← **change immediately after first login**

## 2. Backend

```bash
cd backend
cp ../.env.example .env   # then fill in ORACLE_* credentials
npm install
npm run dev               # ts-node-dev, http://localhost:4003
```

Verify: `curl http://localhost:4003/api/health` → `{"status":"ok","db":"connected"}`

Build for production: `npm run build && npm start`

## 3. Frontend

```bash
cd frontend
npm install
npm run dev               # http://localhost:5174 (proxies /api → :4003)
```

Production build: `npm run build` → `frontend/dist`

## 4. Admin panel

- URL: `http://localhost:5174/admin/login`
- Log in with the seeded admin, then manage content under `/admin/*`.

## Environment variables

See `.env.example`. Never commit `.env`. Oracle credentials are only used
server-side; the frontend never sees them.

## Docs

- `docs/API.md` — REST endpoint reference
- `docs/DEPLOYMENT.md` — production deployment guide
- `docs/TESTING.md` — test report & verification checklist
- `database/README.md` — schema notes

## Important notes

- All SQL uses bind parameters (`:1`, `:2`, …) — no string concatenation of user input.
- Passwords are bcrypt-hashed; JWT (8h expiry) guards `/api/admin/*`.
- Unpublished exam results are never exposed publicly.
- Official school details (address, EIIN, establishment year, staff names)
  are **placeholders** — edit them via Admin → Settings / Pages once verified.
