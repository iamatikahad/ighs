# Deployment Guide — Production

## Backend (Node.js)

1. `cd backend && npm ci --omit=dev && npm run build`
2. Set environment variables (see `.env.example`):
   - `NODE_ENV=production`
   - `PORT=4002`
   - `ORACLE_USER / ORACLE_PASSWORD / ORACLE_CONNECT_STRING`
   - `JWT_SECRET` — long random string (`openssl rand -hex 32`)
   - `CORS_ORIGIN` — your frontend origin (e.g. `https://school.edu.bd`)
   - `PUBLIC_DIR` — absolute path to uploads dir
3. Run under a process manager: `pm2 start dist/main.js --name igs-backend`
4. Put nginx in front for TLS termination; proxy `/api` and `/uploads`.

Example nginx:

```nginx
location /api/ { proxy_pass http://127.0.0.1:4002; }
location /uploads/ { proxy_pass http://127.0.0.1:4002; }
```

## Frontend

1. `cd frontend && npm ci && npm run build`
2. Serve `dist/` statically (nginx). For SPA routing add:
   `try_files $uri $uri/ /index.html;`
3. Point the dev proxy equivalent in production: either serve frontend and
   backend on the same origin via nginx paths, or set the API base URL.
   Currently the frontend uses relative `/api` — host it behind the same
   domain or configure your reverse proxy accordingly.

## Oracle

- Run `database/*.sql` once per environment.
- Ensure the app user has quotas for tables/indexes it creates
  (`RESOURCE` role covers this).
- Schedule backups per your DBA policy; `AUDIT_LOGS` captures CUD on
  admissions and notice updates.

## Security checklist

- [ ] Change default admin password
- [ ] Strong `JWT_SECRET`
- [ ] HTTPS only
- [ ] Restrict `/uploads` to read-only static serving
- [ ] Review `CORS_ORIGIN`
- [ ] OS-level firewall: only 443/80 public
- [ ] Rotate DB credentials; never commit `.env`
