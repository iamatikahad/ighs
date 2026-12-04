import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { query, queryOne, execute, withTransaction, B, normDate, isDateCol } from '../database/oracle';
import { login, authRequired, requirePerm } from '../auth/auth';
import { emitAdmin } from '../socket';
import oracledb from 'oracledb';

export const adminRouter = Router();

// ---------- Auth ----------
adminRouter.post('/auth/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
  const result = await login(String(username), String(password));
  if (!result) return res.status(401).json({ error: 'Invalid credentials' });
  res.json(result);
});

adminRouter.get('/auth/me', authRequired, (req, res) => res.json({ user: req.user }));

adminRouter.post('/auth/change-password', authRequired, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || String(newPassword).length < 8)
    return res.status(400).json({ error: 'Current password and new password (min 8 chars) required' });
  const row = await queryOne<any>(`SELECT PASSWORD_HASH FROM USERS WHERE USER_ID=:1`, [req.user!.userId]);
  if (!row || !(await bcrypt.compare(String(currentPassword), row.PASSWORD_HASH)))
    return res.status(401).json({ error: 'Current password incorrect' });
  const hash = await bcrypt.hash(String(newPassword), 10);
  await execute(`UPDATE USERS SET PASSWORD_HASH=:1 WHERE USER_ID=:2`, [hash, req.user!.userId]);
  res.json({ ok: true });
});

adminRouter.get('/login-history', authRequired, async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 100, 500);
  res.json(await query(`SELECT * FROM (SELECT * FROM LOGIN_HISTORY ORDER BY CREATED_AT DESC) WHERE ROWNUM <= :1`, [limit]));
});

// All below require auth
adminRouter.use(authRequired);

// Centralized RBAC: map each admin route prefix to a required permission.
// ADMIN role bypasses all checks; other roles need the listed permission.
const ADMIN_PERMS: [string, string][] = [
  ['/applications', 'APPLICATIONS_MANAGE'], ['/admission', 'APPLICATIONS_MANAGE'],
  ['/merit-list', 'APPLICATIONS_MANAGE'], ['/students', 'APPLICATIONS_MANAGE'],
  ['/guardians', 'APPLICATIONS_MANAGE'], ['/attendance', 'APPLICATIONS_MANAGE'],
  ['/users', 'USERS_MANAGE'], ['/roles', 'USERS_MANAGE'], ['/audit-logs', 'USERS_MANAGE'],
  ['/galleries', 'MEDIA_MANAGE'], ['/gallery-images', 'MEDIA_MANAGE'],
  ['/videos', 'MEDIA_MANAGE'], ['/sliders', 'MEDIA_MANAGE'],
  ['/settings', 'SETTINGS_MANAGE'], ['/pages', 'SETTINGS_MANAGE'],
  ['/menus', 'SETTINGS_MANAGE'], ['/home-sections', 'SETTINGS_MANAGE'],
  ['/results', 'RESULTS_MANAGE'], ['/examinations', 'RESULTS_MANAGE'],
  ['/notices', 'CONTENT_MANAGE'], ['/news', 'CONTENT_MANAGE'], ['/teachers', 'CONTENT_MANAGE'],
  ['/staff', 'CONTENT_MANAGE'], ['/committee', 'CONTENT_MANAGE'], ['/classes', 'CONTENT_MANAGE'],
  ['/subjects', 'CONTENT_MANAGE'], ['/sessions', 'CONTENT_MANAGE'], ['/academics', 'CONTENT_MANAGE'],
  ['/headmaster', 'CONTENT_MANAGE'], ['/achievements', 'CONTENT_MANAGE'], ['/clubs', 'CONTENT_MANAGE'],
  ['/calendar', 'CONTENT_MANAGE'], ['/routines', 'CONTENT_MANAGE'], ['/messages', 'CONTENT_MANAGE'],
  ['/sections', 'CONTENT_MANAGE'], ['/class-teachers', 'CONTENT_MANAGE'], ['/class_teachers', 'CONTENT_MANAGE'],
  ['/fee-definitions', 'SETTINGS_MANAGE'], ['/fee-payments', 'SETTINGS_MANAGE'], ['/fee_definitions', 'SETTINGS_MANAGE'], ['/fee_payments', 'SETTINGS_MANAGE'],
];
adminRouter.use((req, res, next) => {
  const u = req.user!;
  if (u.roles.includes('ADMIN')) return next();
  const m = ADMIN_PERMS.find(([p]) => req.path === p || req.path.startsWith(p + '/'));
  if (!m) return next();
  if (u.permissions.includes(m[1])) return next();
  res.status(403).json({ error: 'Forbidden' });
});

// ---------- Dashboard ----------
adminRouter.get('/dashboard', requirePerm('DASHBOARD_VIEW'), async (_req, res) => {
  const count = async (sql: string, binds: any[] = []) =>
    Number((await queryOne<any>(sql, binds))?.CNT || 0);
  res.json({
    pendingApplications: await count(`SELECT COUNT(*) CNT FROM ADMISSION_APPLICATIONS WHERE STATUS='PENDING'`),
    totalApplications: await count(`SELECT COUNT(*) CNT FROM ADMISSION_APPLICATIONS`),
    unreadMessages: await count(`SELECT COUNT(*) CNT FROM CONTACT_MESSAGES WHERE IS_READ=0`),
    publishedNotices: await count(`SELECT COUNT(*) CNT FROM NOTICES WHERE IS_PUBLISHED=1`),
    teachers: await count(`SELECT COUNT(*) CNT FROM TEACHERS WHERE IS_ACTIVE=1`),
    staff: await count(`SELECT COUNT(*) CNT FROM STAFF WHERE IS_ACTIVE=1`),
    students: await count(`SELECT COUNT(*) CNT FROM STUDENTS WHERE IS_ACTIVE=1`),
    classes: await count(`SELECT COUNT(*) CNT FROM CLASSES WHERE IS_ACTIVE=1`),
    approvedApplications: await count(`SELECT COUNT(*) CNT FROM ADMISSION_APPLICATIONS WHERE STATUS='APPROVED'`),
    news: await count(`SELECT COUNT(*) CNT FROM NEWS_EVENTS WHERE IS_PUBLISHED=1`),
    recentApplications: await query(`SELECT APPLICATION_NO, STUDENT_NAME_EN, STATUS, CREATED_AT
        FROM ADMISSION_APPLICATIONS ORDER BY CREATED_AT DESC FETCH FIRST 5 ROWS ONLY`),
    recentMessages: await query(`SELECT MESSAGE_ID, NAME, SUBJECT, CREATED_AT
        FROM CONTACT_MESSAGES ORDER BY CREATED_AT DESC FETCH FIRST 5 ROWS ONLY`),
  });
});

// ---------- Generic CRUD resource registry ----------
interface Resource {
  table: string;
  pk: string;
  columns: string[];          // whitelist for insert/update
  listSql?: string;
  searchCols?: string[];
  orderBy?: string;
}

const RESOURCES: Record<string, Resource> = {
  notices:    { table: 'NOTICES', pk: 'NOTICE_ID',
    columns: ['TITLE_EN','TITLE_BN','BODY_EN','BODY_BN','ATTACHMENT_PATH','PUBLISH_DATE','EXPIRE_DATE','IS_PINNED','IS_PUBLISHED'],
    searchCols: ['TITLE_EN','TITLE_BN'], orderBy: 'IS_PINNED DESC, CREATED_AT DESC' },
  news:       { table: 'NEWS_EVENTS', pk: 'NEWS_ID',
    columns: ['TITLE_EN','TITLE_BN','BODY_EN','BODY_BN','IMAGE_PATH','EVENT_DATE','IS_PUBLISHED'],
    searchCols: ['TITLE_EN','TITLE_BN'], orderBy: 'CREATED_AT DESC' },
  teachers:   { table: 'TEACHERS', pk: 'TEACHER_ID',
    columns: ['NAME_EN','NAME_BN','DESIGNATION','QUALIFICATION','PHOTO_PATH','EMAIL','PHONE','IS_ACTIVE','SORT_ORDER'],
    searchCols: ['NAME_EN','NAME_BN'], orderBy: 'SORT_ORDER, NAME_EN' },
  staff:      { table: 'STAFF', pk: 'STAFF_ID',
    columns: ['NAME_EN','NAME_BN','DESIGNATION','DEPARTMENT','PHOTO_PATH','PHONE','IS_ACTIVE'],
    searchCols: ['NAME_EN','NAME_BN'], orderBy: 'NAME_EN' },
  committee:  { table: 'MANAGING_COMMITTEE', pk: 'MEMBER_ID',
    columns: ['NAME_EN','NAME_BN','DESIGNATION','PHOTO_PATH','PHONE','SORT_ORDER'],
    searchCols: ['NAME_EN','NAME_BN'], orderBy: 'SORT_ORDER, NAME_EN' },
  classes:    { table: 'CLASSES', pk: 'CLASS_ID',
    columns: ['CLASS_CODE','NAME_EN','NAME_BN','CLASS_LEVEL','IS_ACTIVE'],
    searchCols: ['NAME_EN','NAME_BN','CLASS_CODE'], orderBy: 'CLASS_LEVEL' },
  subjects:   { table: 'SUBJECTS', pk: 'SUBJECT_ID',
    columns: ['CLASS_ID','NAME_EN','NAME_BN','CODE','GROUP_NAME','IS_OPTIONAL','IS_ACTIVE'],
    searchCols: ['NAME_EN','NAME_BN'], orderBy: 'NAME_EN' },
  sessions:   { table: 'ACADEMIC_SESSIONS', pk: 'SESSION_ID',
    columns: ['SESSION_NAME','START_DATE','END_DATE','IS_CURRENT'],
    searchCols: ['SESSION_NAME'], orderBy: 'SESSION_NAME DESC' },
  examinations:{ table: 'EXAMINATIONS', pk: 'EXAM_ID',
    columns: ['SESSION_ID','NAME_EN','NAME_BN','EXAM_DATE','IS_PUBLISHED'],
    searchCols: ['NAME_EN','NAME_BN'], orderBy: 'EXAM_DATE DESC' },
  results:    { table: 'RESULTS', pk: 'RESULT_ID',
    columns: ['EXAM_ID','STUDENT_ID','STUDENT_NAME','CLASS_ID','ROLL_NUMBER','SUBJECT_EN','MARKS','GRADE','IS_PUBLISHED'],
    searchCols: ['STUDENT_NAME','STUDENT_ID','ROLL_NUMBER'], orderBy: 'STUDENT_NAME' },
  videos:      { table: 'VIDEOS', pk: 'VIDEO_ID',
    columns: ['TITLE_EN','TITLE_BN','VIDEO_URL','THUMBNAIL_PATH','DESCRIPTION','IS_PUBLISHED'],
    searchCols: ['TITLE_EN','TITLE_BN'], orderBy: 'CREATED_AT DESC' },
  galleries:  { table: 'GALLERIES', pk: 'GALLERY_ID',
    columns: ['TITLE_EN','TITLE_BN','DESCRIPTION'],
    searchCols: ['TITLE_EN','TITLE_BN'], orderBy: 'CREATED_AT DESC' },
  pages:       { table: 'WEBSITE_PAGES', pk: 'PAGE_ID',
    columns: ['SLUG','TITLE_EN','TITLE_BN','IS_ACTIVE'],
    searchCols: ['SLUG','TITLE_EN'], orderBy: 'SLUG' },
  menus:       { table: 'WEBSITE_MENUS', pk: 'MENU_ID',
    columns: ['PARENT_ID','LABEL_EN','LABEL_BN','URL','ICON','SORT_ORDER','IS_ACTIVE'],
    searchCols: ['LABEL_EN','LABEL_BN'], orderBy: 'SORT_ORDER' },
  home_sections: { table: 'HOMEPAGE_SECTIONS', pk: 'SECTION_ID',
    columns: ['SECTION_KEY','TITLE_EN','TITLE_BN','CONTENT_EN','CONTENT_BN','IMAGE_PATH','SORT_ORDER','IS_VISIBLE'],
    searchCols: ['SECTION_KEY','TITLE_EN'], orderBy: 'SORT_ORDER' },
  sliders:     { table: 'SLIDERS', pk: 'SLIDER_ID',
    columns: ['IMAGE_PATH','CAPTION_EN','CAPTION_BN','LINK_URL','SORT_ORDER','IS_ACTIVE'],
    orderBy: 'SORT_ORDER' },
  headmaster:  { table: 'HEADMASTER_PROFILES', pk: 'PROFILE_ID',
    columns: ['NAME_EN','NAME_BN','DESIGNATION_EN','DESIGNATION_BN','PHOTO_PATH','SIGNATURE_PATH','MESSAGE_EN','MESSAGE_BN','TENURE_START','TENURE_END','IS_CURRENT'],
    orderBy: 'CREATED_AT DESC' },
  achievements:{ table: 'ACHIEVEMENTS', pk: 'ACHIEVEMENT_ID',
    columns: ['TITLE_EN','TITLE_BN','DESCRIPTION_EN','DESCRIPTION_BN','CATEGORY','ACHIEVEMENT_DATE','IMAGE_PATH','IS_PUBLISHED','SORT_ORDER'],
    searchCols: ['TITLE_EN','TITLE_BN'], orderBy: 'SORT_ORDER' },
  clubs:       { table: 'CLUBS', pk: 'CLUB_ID',
    columns: ['NAME_EN','NAME_BN','DESCRIPTION_EN','DESCRIPTION_BN','LOGO_PATH','COORDINATOR','SORT_ORDER','IS_ACTIVE'],
    searchCols: ['NAME_EN','NAME_BN'], orderBy: 'SORT_ORDER' },
  club_activities: { table: 'CLUB_ACTIVITIES', pk: 'ACTIVITY_ID',
    columns: ['CLUB_ID','TITLE_EN','TITLE_BN','DESCRIPTION','EVENT_DATE','IMAGE_PATH'],
    searchCols: ['TITLE_EN','TITLE_BN'], orderBy: 'EVENT_DATE DESC' },
  calendar:    { table: 'ACADEMIC_CALENDAR', pk: 'CALENDAR_ID',
    columns: ['SESSION_ID','EVENT_DATE','TITLE_EN','TITLE_BN','DESCRIPTION','EVENT_TYPE'],
    searchCols: ['TITLE_EN','TITLE_BN'], orderBy: 'EVENT_DATE' },
  routines:    { table: 'CLASS_ROUTINES', pk: 'ROUTINE_ID',
    columns: ['CLASS_ID','SECTION_ID','GROUP_NAME','DAY_OF_WEEK','PERIOD','START_TIME','END_TIME','SUBJECT_ID','TEACHER_ID','ROOM'],
    orderBy: 'CLASS_ID, DAY_OF_WEEK, PERIOD' },
  exam_routines:{ table: 'EXAM_ROUTINES', pk: 'EXAM_ROUTINE_ID',
    columns: ['EXAM_ID','CLASS_ID','SUBJECT_ID','EXAM_DATE','START_TIME','END_TIME','MAX_MARKS','PASS_MARKS'],
    orderBy: 'EXAM_DATE' },
  admission_sessions: { table: 'ADMISSION_SESSIONS', pk: 'ADMISSION_SESSION_ID',
    columns: ['SESSION_NAME','ACADEMIC_SESSION_ID','START_DATE','END_DATE','IS_OPEN','CIRCULAR_PATH','INSTRUCTIONS_EN','INSTRUCTIONS_BN'],
    searchCols: ['SESSION_NAME'], orderBy: 'START_DATE DESC' },
  admission_class_settings: { table: 'ADMISSION_CLASS_SETTINGS', pk: 'SETTING_ID',
    columns: ['ADMISSION_SESSION_ID','CLASS_ID','IS_ENABLED','SEATS','ELIGIBILITY'],
    orderBy: 'CLASS_ID' },
  merit_list:  { table: 'ADMISSION_MERIT_LIST', pk: 'MERIT_ID',
    columns: ['ADMISSION_SESSION_ID','APPLICATION_ID','RANK_NO','MERIT_SCORE','RESULT_STATUS','PUBLISHED'],
    orderBy: 'RANK_NO' },
  attendance:  { table: 'ATTENDANCE', pk: 'ATTENDANCE_ID',
    columns: ['STUDENT_ID','CLASS_ID','ATTENDANCE_DATE','STATUS','REMARKS'],
    searchCols: ['STATUS'], orderBy: 'ATTENDANCE_DATE DESC' },
  students:    { table: 'STUDENTS', pk: 'STUDENT_ID',
    columns: ['ADMISSION_ID','ROLL_NUMBER','CLASS_ID','SECTION_ID','GROUP_NAME','OPTIONAL_SUBJECT_ID','NAME_EN','NAME_BN','DATE_OF_BIRTH','GENDER','IS_ACTIVE','FATHER_NAME','MOTHER_NAME','BLOOD_GROUP','RELIGION','MOBILE','EMAIL','ADDRESS','PHOTO_PATH','ADMISSION_DATE','PREVIOUS_SCHOOL'],
    searchCols: ['NAME_EN','NAME_BN','ROLL_NUMBER'], orderBy: 'NAME_EN' },
  guardians:   { table: 'GUARDIANS', pk: 'GUARDIAN_ID',
    columns: ['STUDENT_ID','NAME','RELATION','PHONE','EMAIL','ADDRESS'],
    searchCols: ['NAME','PHONE'], orderBy: 'NAME' },
  admission_documents: { table: 'ADMISSION_DOCUMENTS', pk: 'DOC_ID',
    columns: ['APPLICATION_ID','DOC_TYPE','FILE_PATH','FILE_NAME','MIME_TYPE','FILE_SIZE'],
    orderBy: 'UPLOADED_AT DESC' },
  sections:    { table: 'SECTIONS', pk: 'SECTION_ID',
    columns: ['CLASS_ID','SECTION_NAME','CAPACITY'],
    searchCols: ['SECTION_NAME'], orderBy: 'CLASS_ID, SECTION_NAME' },
  class_teachers: { table: 'CLASS_TEACHERS', pk: 'CLASS_TEACHER_ID',
    columns: ['CLASS_ID','SECTION_ID','TEACHER_ID','ACADEMIC_SESSION_ID'],
    orderBy: 'CLASS_ID' },
  fee_definitions: { table: 'FEE_DEFINITIONS', pk: 'FEE_ID',
    columns: ['NAME_EN','NAME_BN','FEE_TYPE','CLASS_ID','SESSION_ID','AMOUNT','FREQUENCY','DUE_DATE','DISCOUNT','LATE_FEE','IS_ACTIVE'],
    searchCols: ['NAME_EN'], orderBy: 'FEE_TYPE, NAME_EN' },
  fee_payments: { table: 'FEE_PAYMENTS', pk: 'PAYMENT_ID',
    columns: ['STUDENT_ID','FEE_ID','TRANSACTION_REF','AMOUNT','DISCOUNT','METHOD','PAID_DATE','STATUS','REMARKS','RECORDED_BY'],
    searchCols: ['TRANSACTION_REF','REMARKS'], orderBy: 'PAID_DATE DESC' },
  settings:   { table: 'SCHOOL_SETTINGS', pk: 'ID',
    columns: ['SETTING_KEY','SETTING_VALUE','LANG'],
    searchCols: ['SETTING_KEY'], orderBy: 'SETTING_KEY' },
};

function parseBinds(body: any, cols: string[]): { setSql: string; binds: any[]; ids: any[] } {
  const set: string[] = [];
  const binds: any[] = [];
  const ids: any[] = [];
  for (const c of cols) {
    if (body[c] === undefined) continue;
    let v = body[c];
    // date handling: normalize any common format to YYYY-MM-DD for *_DATE cols
    if (typeof v === 'string' && isDateCol(c)) {
      const d = normDate(v);
      if (d !== null) {
        set.push(`${c} = TO_DATE(:${binds.length + 1},'YYYY-MM-DD')`);
        binds.push(B(c, d));
        continue;
      }
      v = null;
    }
    set.push(`${c} = :${binds.length + 1}`);
    binds.push(B(c, v === '' ? null : v));
  }
  return { setSql: set.join(', '), binds, ids };
}

const RESERVED = new Set(['applications', 'messages', 'users', 'roles', 'audit-logs', 'dashboard', 'auth']);
function isResource(name: string) { return !RESERVED.has(name) && !!RESOURCES[name]; }

adminRouter.get('/:resource', async (req: Request, res: Response, next) => {
  if (!isResource(req.params.resource)) return next();
  const r = RESOURCES[req.params.resource];
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const q = String(req.query.q || '').trim();
  const binds: any[] = [];
  let where = '1=1';
  if (q && r.searchCols?.length) {
    const ors = r.searchCols.map(c => `LOWER(${c}) LIKE LOWER(:${binds.push(`%${q}%`)})`).join(' OR ');
    where += ` AND (${ors})`;
  }
  // extra filters: ?filter_COL=val
  for (const [k, v] of Object.entries(req.query)) {
    if (k.startsWith('filter_') && r.columns.includes(k.slice(7))) {
      where += ` AND ${k.slice(7)} = :${binds.push(v)}`;
    }
  }
  const order = r.orderBy ? `ORDER BY ${r.orderBy}` : '';
  const countRow = await queryOne<any>(`SELECT COUNT(*) CNT FROM ${r.table} WHERE ${where}`, binds);
  const total = Number(countRow?.CNT || 0);
  binds.push((page - 1) * limit, limit);
  const rows = await query(
    `SELECT * FROM ${r.table} WHERE ${where} ${order}
     OFFSET :${binds.length - 1} ROWS FETCH NEXT :${binds.length} ROWS ONLY`, binds);
  res.json({ data: rows, total, page, limit, pages: Math.ceil(total / limit) });
});

adminRouter.get('/:resource/:id', async (req, res, next) => {
  if (!isResource(req.params.resource)) return next();
  const r = RESOURCES[req.params.resource];
  const row = await queryOne(`SELECT * FROM ${r.table} WHERE ${r.pk} = :1`, [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(row);
});

// Record a fee payment — auto-generates unique transaction ref, defaults to PENDING verification
adminRouter.post('/fee_payments', async (req, res, next) => {
  const r = RESOURCES.fee_payments;
  const b = req.body || {};
  if (!b.STUDENT_ID || !b.AMOUNT) return res.status(400).json({ error: 'STUDENT_ID and AMOUNT required' });
  const ref = `PAY-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`;
  const body = { TRANSACTION_REF: ref, STATUS: 'PENDING', METHOD: 'CASH', DISCOUNT: 0, ...b };
  const cols = r.columns.filter(c => body[c] !== undefined && c !== 'RECORDED_BY');
  const vals = cols.map(c => body[c]);
  const ph = cols.map((_, i) => `:${i + 1}`).join(',');
  try {
    await execute(`INSERT INTO ${r.table} (${cols.join(',')}) VALUES (${ph})`, vals);
    res.status(201).json({ ok: true, transactionRef: ref });
  } catch (e) { next(e); }
});

adminRouter.post('/:resource', async (req, res, next) => {
  if (!isResource(req.params.resource)) return next();
  const r = RESOURCES[req.params.resource];
  // Ensure NOT NULL ordering columns always get a value: when the client
  // sends null/'' for SORT_ORDER, assign the next available position.
  if (req.body && r.columns.includes('SORT_ORDER') && (req.body.SORT_ORDER === null || req.body.SORT_ORDER === '' || req.body.SORT_ORDER === undefined)) {
    const mx = await queryOne<any>(`SELECT NVL(MAX(SORT_ORDER),0)+1 N FROM ${r.table}`);
    req.body.SORT_ORDER = mx?.N ?? 0;
  }
  const cols = r.columns.filter(c => (req.body || {})[c] !== undefined);
  if (!cols.length) return res.status(400).json({ error: 'No valid fields' });
  // Class 9-10 (CLASS_ID 4,5) must have a group on students & routines
  if ((r.table === 'STUDENTS' || r.table === 'CLASS_ROUTINES') && [4, 5].includes(Number(req.body.CLASS_ID)) && !req.body.GROUP_NAME)
    return res.status(400).json({ error: 'Group (Science / Arts) is required for Class 9-10' });
  const dateCols = cols.filter(c => isDateCol(c) && typeof req.body[c] === 'string');
  const outBinds: any[] = cols.map(c => {
    const v = req.body[c];
    if (dateCols.includes(c)) return B(c, normDate(v));
    return B(c, v === '' ? null : v);
  });
  const insertSql = `INSERT INTO ${r.table} (${cols.join(', ')}) VALUES (${cols.map((c, i) => dateCols.includes(c) ? `TO_DATE(:${i + 1},'YYYY-MM-DD')` : `:${i + 1}`).join(', ')})`;
  await execute(insertSql, outBinds);
  const newId = await queryOne<any>(`SELECT ${r.pk} AS ID FROM ${r.table} WHERE ROWNUM = 1 ORDER BY ${r.pk} DESC`);
  res.status(201).json({ ok: true, id: newId?.ID });
});

adminRouter.put('/:resource/:id', async (req, res, next) => {
  if (!isResource(req.params.resource)) return next();
  const r = RESOURCES[req.params.resource];
  if (req.body && r.columns.includes('SORT_ORDER') && (req.body.SORT_ORDER === null || req.body.SORT_ORDER === '')) {
    const mx = await queryOne<any>(`SELECT NVL(MAX(SORT_ORDER),0)+1 N FROM ${r.table}`);
    req.body.SORT_ORDER = mx?.N ?? 0;
  }
  if ((r.table === 'STUDENTS' || r.table === 'CLASS_ROUTINES') && req.body.CLASS_ID !== undefined && [4, 5].includes(Number(req.body.CLASS_ID)) && req.body.GROUP_NAME !== undefined && !req.body.GROUP_NAME)
    return res.status(400).json({ error: 'Group (Science / Arts) is required for Class 9-10' });
  const { setSql, binds } = parseBinds(req.body || {}, r.columns);
  if (!setSql) return res.status(400).json({ error: 'No valid fields' });
  binds.push(req.params.id);
  await execute(`UPDATE ${r.table} SET ${setSql} WHERE ${r.pk} = :${binds.length}`, binds);
  res.json({ ok: true });
});

adminRouter.delete('/:resource/:id', async (req, res, next) => {
  if (!isResource(req.params.resource)) return next();
  const r = RESOURCES[req.params.resource];
  await execute(`DELETE FROM ${r.table} WHERE ${r.pk} = :1`, [req.params.id]);
  res.json({ ok: true });
});

// ---------- Admission applications ----------
adminRouter.get('/applications', async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Number(req.query.limit) || 20);
  const status = String(req.query.status || '');
  const q = String(req.query.q || '').trim();
  const binds: any[] = [];
  let where = '1=1';
  if (status) { where += ` AND a.STATUS = :${binds.push(status)}`; }
  if (q) {
    where += ` AND (LOWER(a.STUDENT_NAME_EN) LIKE LOWER(:${binds.push(`%${q}%`)})
               OR LOWER(a.APPLICATION_NO) LIKE LOWER(:${binds.length})
               OR LOWER(a.FATHER_NAME) LIKE LOWER(:${binds.length}))`;
  }
  const total = Number((await queryOne<any>(`SELECT COUNT(*) CNT FROM ADMISSION_APPLICATIONS a WHERE ${where}`, binds))?.CNT || 0);
  binds.push((page - 1) * limit, limit);
  const rows = await query(`SELECT a.* FROM ADMISSION_APPLICATIONS a WHERE ${where}
      ORDER BY a.CREATED_AT DESC OFFSET :${binds.length - 1} ROWS FETCH NEXT :${binds.length} ROWS ONLY`, binds);
  res.json({ data: rows, total, page, limit, pages: Math.ceil(total / limit) });
});

adminRouter.put('/applications/:id/status', async (req, res) => {
  const { status, adminNote } = req.body || {};
  if (!['PENDING','APPROVED','REJECTED','WAITLIST'].includes(status))
    return res.status(400).json({ error: 'Invalid status' });
  const old = await queryOne<any>(`SELECT STATUS FROM ADMISSION_APPLICATIONS WHERE APPLICATION_ID=:1`, [req.params.id]);
  await execute(`UPDATE ADMISSION_APPLICATIONS SET STATUS=:1, ADMIN_NOTE=:2 WHERE APPLICATION_ID=:3`,
    [status, adminNote || null, req.params.id]);
  await execute(`INSERT INTO ADMISSION_STATUS_HISTORY (APPLICATION_ID, OLD_STATUS, NEW_STATUS, NOTE, CHANGED_BY)
                  VALUES (:1,:2,:3,:4,:5)`,
    [req.params.id, old?.STATUS || null, status, adminNote || null, req.user?.userId || null]);
  emitAdmin('application-updated', { id: req.params.id, status });
  res.json({ ok: true });
});

adminRouter.delete('/applications/:id', async (req, res) => {
  await execute(`DELETE FROM ADMISSION_APPLICATIONS WHERE APPLICATION_ID=:1`, [req.params.id]);
  res.json({ ok: true });
});

// ---------- Contact messages ----------
adminRouter.get('/messages', async (req, res) => {
  const unread = req.query.unread === '1';
  res.json(await query(`SELECT * FROM CONTACT_MESSAGES ${unread ? 'WHERE IS_READ=0' : ''} ORDER BY CREATED_AT DESC`));
});
adminRouter.put('/messages/:id/read', async (req, res) => {
  await execute(`UPDATE CONTACT_MESSAGES SET IS_READ=1 WHERE MESSAGE_ID=:1`, [req.params.id]);
  res.json({ ok: true });
});
adminRouter.delete('/messages/:id', async (req, res) => {
  await execute(`DELETE FROM CONTACT_MESSAGES WHERE MESSAGE_ID=:1`, [req.params.id]);
  res.json({ ok: true });
});

// ---------- Users / roles (permission-protected) ----------
adminRouter.get('/users', requirePerm('USERS_MANAGE'), async (_req, res) => {
  res.json(await query(`SELECT u.USER_ID, u.USERNAME, u.EMAIL, u.FULL_NAME, u.IS_ACTIVE, u.CREATED_AT, u.LAST_LOGIN,
       (SELECT LISTAGG(r.ROLE_CODE, ',') WITHIN GROUP (ORDER BY r.ROLE_CODE) FROM USER_ROLES ur JOIN ROLES r ON r.ROLE_ID=ur.ROLE_ID WHERE ur.USER_ID=u.USER_ID) ROLES
     FROM USERS u ORDER BY u.USERNAME`));
});

adminRouter.post('/users', requirePerm('USERS_MANAGE'), async (req, res) => {
  const { username, email, password, fullName, roleCodes = [] } = req.body || {};
  if (!username || !email || !password || !fullName)
    return res.status(400).json({ error: 'username, email, password, fullName required' });
  const hash = await bcrypt.hash(password, 10);
  const conn = await (await import('../database/oracle')).getPool().getConnection();
  try {
    const r: any = await conn.execute(
      `INSERT INTO USERS (USERNAME, EMAIL, PASSWORD_HASH, FULL_NAME) VALUES (:1,:2,:3,:4)
       RETURNING USER_ID INTO :5`,
      [username, email, hash, B('FULL_NAME', fullName), { type: oracledb.NUMBER, dir: oracledb.BIND_OUT }],
      { autoCommit: false }
    );
    const userId = r.outBinds[0];
    for (const code of roleCodes) {
      await conn.execute(
        `INSERT INTO USER_ROLES (USER_ID, ROLE_ID)
         SELECT :1, ROLE_ID FROM ROLES WHERE ROLE_CODE = :2`, [userId, code]);
    }
    await conn.commit();
    res.status(201).json({ userId });
  } catch (e: any) {
    await conn.rollback();
    if (e?.errorNum === 1) return res.status(409).json({ error: 'Username or email already exists' });
    throw e;
  } finally { await conn.close(); }
});

adminRouter.put('/users/:id', requirePerm('USERS_MANAGE'), async (req, res) => {
  const { fullName, email, isActive, password, roleCodes } = req.body || {};
  if (password) {
    const hash = await bcrypt.hash(password, 10);
    await execute(`UPDATE USERS SET PASSWORD_HASH=:1 WHERE USER_ID=:2`, [hash, req.params.id]);
  }
  if (fullName !== undefined || email !== undefined || isActive !== undefined) {
    await execute(`UPDATE USERS SET FULL_NAME=NVL(:1,FULL_NAME), EMAIL=NVL(:2,EMAIL), IS_ACTIVE=NVL(:3,IS_ACTIVE)
                    WHERE USER_ID=:4`, [fullName != null ? B('FULL_NAME', fullName) : null, email ?? null, isActive ?? null, req.params.id]);
  }
  if (Array.isArray(roleCodes)) {
    await execute(`DELETE FROM USER_ROLES WHERE USER_ID=:1`, [req.params.id]);
    for (const code of roleCodes) {
      await execute(`INSERT INTO USER_ROLES (USER_ID, ROLE_ID) SELECT :1, ROLE_ID FROM ROLES WHERE ROLE_CODE=:2`,
        [req.params.id, code]);
    }
  }
  res.json({ ok: true });
});

adminRouter.delete('/users/:id', requirePerm('USERS_MANAGE'), async (req, res) => {
  if (Number(req.params.id) === req.user?.userId)
    return res.status(400).json({ error: 'Cannot delete your own account' });
  await execute(`DELETE FROM USERS WHERE USER_ID=:1`, [req.params.id]);
  res.json({ ok: true });
});

adminRouter.get('/roles', requirePerm('USERS_MANAGE'), async (_req, res) => {
  res.json(await query(`SELECT r.*, (SELECT LISTAGG(p.PERMISSION_CODE, ',') WITHIN GROUP (ORDER BY p.PERMISSION_CODE)
      FROM ROLE_PERMISSIONS rp JOIN PERMISSIONS p ON p.PERMISSION_ID=rp.PERMISSION_ID
      WHERE rp.ROLE_ID=r.ROLE_ID) PERMISSIONS
    FROM ROLES r`));
});

// ---------- Pages with translations ----------
adminRouter.put('/pages/:id/translations', async (req, res) => {
  const { lang, body } = req.body || {};
  if (!['en','bn'].includes(lang)) return res.status(400).json({ error: 'lang must be en|bn' });
  await execute(`MERGE INTO PAGE_TRANSLATIONS t
    USING (SELECT :1 PAGE_ID, :2 LANG FROM DUAL) s
    ON (t.PAGE_ID = s.PAGE_ID AND t.LANG = s.LANG)
    WHEN MATCHED THEN UPDATE SET t.BODY = :3
    WHEN NOT MATCHED THEN INSERT (PAGE_ID, LANG, BODY) VALUES (:1, :2, :3)`,
    [req.params.id, lang, B('BODY', body ?? null)]);
  res.json({ ok: true });
});

// ---------- Gallery images ----------
adminRouter.get('/galleries/:id/images', async (req, res) => {
  res.json(await query(`SELECT * FROM GALLERY_IMAGES WHERE GALLERY_ID=:1 ORDER BY SORT_ORDER`, [req.params.id]));
});
adminRouter.post('/galleries/:id/images', async (req, res) => {
  const { imagePath, captionEn, captionBn, sortOrder } = req.body || {};
  if (!imagePath) return res.status(400).json({ error: 'imagePath required' });
  await execute(`INSERT INTO GALLERY_IMAGES (GALLERY_ID, IMAGE_PATH, CAPTION_EN, CAPTION_BN, SORT_ORDER)
                  VALUES (:1,:2,:3,:4,:5)`,
    [req.params.id, imagePath, B('CAPTION_EN', captionEn || null), B('CAPTION_BN', captionBn || null), sortOrder || 0]);
  res.status(201).json({ ok: true });
});
adminRouter.delete('/gallery-images/:id', async (req, res) => {
  await execute(`DELETE FROM GALLERY_IMAGES WHERE IMAGE_ID=:1`, [req.params.id]);
  res.json({ ok: true });
});

// ---------- Applications: CSV export ----------
adminRouter.get('/applications/export', async (req, res) => {
  const status = String(req.query.status || '');
  const binds: any[] = [];
  let where = '1=1';
  if (status) { where += ` AND STATUS = :${binds.push(status)}`; }
  const rows = await query(`SELECT * FROM ADMISSION_APPLICATIONS WHERE ${where} ORDER BY CREATED_AT DESC`, binds);
  const cols = Object.keys(rows[0] || {});
  const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [cols.join(','), ...rows.map(r => cols.map(c => esc(r[c])).join(','))].join('\r\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="applications.csv"');
  res.send(csv);
});

// ---------- Merit list generation ----------
adminRouter.post('/merit-list/generate', async (req, res) => {
  const { admissionSessionId } = req.body || {};
  if (!admissionSessionId) return res.status(400).json({ error: 'admissionSessionId required' });
  const apps = await query(`SELECT APPLICATION_ID, STUDENT_NAME_EN FROM ADMISSION_APPLICATIONS
      WHERE ADMISSION_SESSION_ID = :1 AND STATUS = 'APPROVED' ORDER BY CREATED_AT`, [admissionSessionId]);
  await execute(`DELETE FROM ADMISSION_MERIT_LIST WHERE ADMISSION_SESSION_ID = :1`, [admissionSessionId]);
  let rank = 1;
  for (const a of apps) {
    await execute(`INSERT INTO ADMISSION_MERIT_LIST (ADMISSION_SESSION_ID, APPLICATION_ID, RANK_NO, MERIT_SCORE)
                    VALUES (:1,:2,:3,NULL)`, [admissionSessionId, a.APPLICATION_ID, rank++]);
  }
  res.json({ generated: apps.length });
});

adminRouter.put('/merit-list/:id/publish', async (req, res) => {
  await execute(`UPDATE ADMISSION_MERIT_LIST SET PUBLISHED=1 WHERE ADMISSION_SESSION_ID=:1`, [req.params.id]);
  res.json({ ok: true });
});

// ---------- Student portal accounts ----------
adminRouter.get('/students/:id/account', async (req, res) => {
  const row = await queryOne(`SELECT USERNAME, IS_ACTIVE FROM STUDENT_ACCOUNTS WHERE STUDENT_ID=:1`, [req.params.id]);
  res.json(row || null);
});

adminRouter.post('/students/:id/account', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });
  const hash = await bcrypt.hash(password, 10);
  try {
    await execute(`INSERT INTO STUDENT_ACCOUNTS (STUDENT_ID, USERNAME, PASSWORD_HASH) VALUES (:1,:2,:3)`,
      [req.params.id, username, hash]);
    res.status(201).json({ ok: true });
  } catch (e: any) {
    if (e?.errorNum === 1) return res.status(409).json({ error: 'Username already exists' });
    throw e;
  }
});

// reset password / activate / deactivate a student account
adminRouter.put('/students/:id/account', async (req, res) => {
  const { password, isActive } = req.body || {};
  if (password) {
    const hash = await bcrypt.hash(String(password), 10);
    await execute(`UPDATE STUDENT_ACCOUNTS SET PASSWORD_HASH=:1 WHERE STUDENT_ID=:2`, [hash, req.params.id]);
  }
  if (isActive !== undefined) {
    await execute(`UPDATE STUDENT_ACCOUNTS SET IS_ACTIVE=:1 WHERE STUDENT_ID=:2`, [Number(isActive) ? 1 : 0, req.params.id]);
  }
  res.json({ ok: true });
});

adminRouter.delete('/students/:id/account', async (req, res) => {
  await execute(`DELETE FROM STUDENT_ACCOUNTS WHERE STUDENT_ID=:1`, [req.params.id]);
  res.json({ ok: true });
});

// ---------- Audit logs ----------
adminRouter.get('/audit-logs', requirePerm('USERS_MANAGE'), async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = 50;
  const total = Number((await queryOne<any>(`SELECT COUNT(*) CNT FROM AUDIT_LOGS`))?.CNT || 0);
  const rows = await query(`SELECT * FROM AUDIT_LOGS ORDER BY CREATED_AT DESC
      OFFSET :1 ROWS FETCH NEXT :2 ROWS ONLY`, [(page - 1) * limit, limit]);
  res.json({ data: rows, total, page, limit, pages: Math.ceil(total / limit) });
});
