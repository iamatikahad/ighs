# API Reference — Islam Ganti High School Backend

Base URL: `http://localhost:4003/api`

Auth: `POST /admin/auth/login` returns `{ token, user }`. Send
`Authorization: Bearer <token>` for all `/admin/*` endpoints.

## Public endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/public/settings` | All site settings grouped by lang (`en`, `bn`) |
| GET | `/public/pages` | All active CMS pages with EN/BN bodies |
| GET | `/public/pages/:slug` | Single CMS page by slug |
| GET | `/public/notices?q=` | Published, non-expired notices (search supported) |
| GET | `/public/notices/:id` | Single notice |
| GET | `/public/news` / `/public/news/:id` | News & events |
| GET | `/public/teachers` `/public/staff` `/public/committee` | People directories (active only) |
| GET | `/public/classes` `/public/subjects` `/public/sessions` | Academic structure |
| GET | `/public/galleries` | Galleries with nested images |
| GET | `/public/videos` | Published videos |
| POST | `/public/admission` | Submit admission application → `{ applicationNo }` |
| POST | `/public/admission/upload` | Multipart upload (`photo`, `document` fields) |
| GET | `/public/admission/track/:appNo` | Limited public status lookup |
| POST | `/public/contact` | Submit contact message |
| GET | `/public/results?sessionId=&examId=&classId=&studentId=&rollNumber=` | Published results only |
| GET | `/public/examinations` | Published examinations |
| GET | `/health` (root) | DB connectivity check |

## Admin endpoints (JWT required)

| Method | Path | Description |
|---|---|---|
| POST | `/admin/auth/login` | Login |
| GET | `/admin/auth/me` | Current user |
| GET | `/admin/dashboard` | Analytics + recent activity |
| GET/POST | `/admin/:resource` | List (paged, `?q=`, `?filter_COL=`) / create |
| GET/PUT/DELETE | `/admin/:resource/:id` | Read / update / delete |

Resources: `notices, news, teachers, staff, committee, classes, subjects,
sessions, examinations, results, galleries, videos, settings, pages`

Column whitelists are enforced server-side; unknown fields are ignored.

Special endpoints:

| Method | Path | Description |
|---|---|---|
| GET | `/admin/applications?status=&q=` | Admission applications (paged) |
| PUT | `/admin/applications/:id/status` | `{ status: PENDING\|APPROVED\|REJECTED\|WAITLIST }` |
| DELETE | `/admin/applications/:id` | Delete application |
| GET | `/admin/messages?unread=1` | Contact messages |
| PUT | `/admin/messages/:id/read` | Mark read |
| DELETE | `/admin/messages/:id` | Delete |
| GET/POST | `/admin/users`, PUT/DELETE `/admin/users/:id` | User management |
| GET | `/admin/roles` | Roles + permissions |
| GET | `/admin/galleries/:id/images`, POST same | Gallery image management |
| DELETE | `/admin/gallery-images/:id` | Delete image |
| PUT | `/admin/pages/:id/translations` | `{ lang: en\|bn, body }` CMS body |
| GET | `/admin/audit-logs` | Audit trail (paged) |
| POST | `/upload` | Authenticated file upload (images/PDF) |

## Real-time (Socket.IO)

Connect to the backend origin, emit `join-admin` to receive:

- `new-application` — new admission submitted
- `new-message` — new contact message
- `application-updated` — status change

## Error format

`{ "error": "message" }` with appropriate HTTP status (400/401/403/404/409/500).
