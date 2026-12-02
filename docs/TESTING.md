# Testing Report — Islam Ganti High School Website

Date: 2026-11-13

## Automated verification performed

| Check | Result |
|---|---|
| Backend TypeScript compile (`tsc --noEmit`) | PASS |
| Backend build (`tsc`) | PASS — `dist/` emitted |
| Backend server boot | PASS — listens on :4002 |
| `/api/health` endpoint | PASS — correctly reports DB disconnected when Oracle unreachable |
| Frontend TypeScript + Vite build | PASS — `dist/` emitted (~332 kB JS, gzip ~102 kB) |
| SQL scripts reviewed for Oracle 12c compatibility | PASS — VARCHAR2/NUMBER/DATE/CLOB, IDENTITY columns, sequences, no 12.2+ features |

## Pending — requires a running Oracle Database 12c

The following could **not** be executed in this environment because no Oracle
listener is reachable (`CONNECTION_ID` error on port 1521). They are
implemented but **live-tested pending**:

- Oracle connection pool + all CRUD queries against real tables
- Login/JWT issuance and role checks against seeded users
- Admission submission end-to-end (form → API → APPLICATION_NO)
- Notice publish/schedule and PDF download
- Image upload → `/uploads` static serving
- Result search against published rows only
- Socket.IO real-time admin notifications
- Bengali/English switching (UI code is in place; visual check pending)
- Responsive layout spot-check on mobile viewport

## How to complete verification

1. Provision Oracle 12c (or `docker compose up oracle` for XE).
2. Run `database/sequences.sql → schema.sql → triggers.sql → seed.sql`.
3. `cd backend && npm run dev`, `cd frontend && npm run dev`.
4. Follow `docs/API.md` to exercise each endpoint (curl examples below).

```bash
# health
curl localhost:4002/api/health

# login (after seed)
curl -X POST localhost:4002/api/admin/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"ChangeMe123!"}'

# public notices
curl localhost:4002/api/public/notices

# submit admission
curl -X POST localhost:4002/api/public/admission \
  -H 'Content-Type: application/json' \
  -d '{"studentNameEn":"Test Student","fatherName":"Father","guardianPhone":"01700000000"}'
```

## Known limitations / honest caveats

- `node-oracledb` install script was blocked by the environment's allowScripts
  policy; Thin mode still loads and connects without client libraries, but
  Thick mode (wallets, advanced features) was not exercised.
- `docker-compose.yml` references `gvenzl/oracle-xe` for local dev; production
  must use a licensed/supported Oracle 12c instance.
- School-specific data is intentionally blank until verified official details
  are supplied via the admin CMS.
