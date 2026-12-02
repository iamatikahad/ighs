import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { query, queryOne, execute, B } from '../database/oracle';
import { config } from '../config';

export const studentRouter = Router();

interface StudentCtx { studentId: number; username: string; name: string }
declare global { namespace Express { interface Request { student?: StudentCtx } } }

studentRouter.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
  const row = await queryOne<any>(`
    SELECT a.ACCOUNT_ID, a.STUDENT_ID, a.USERNAME, a.PASSWORD_HASH, a.IS_ACTIVE,
           s.NAME_EN, s.ROLL_NUMBER, s.CLASS_ID, c.NAME_EN AS CLASS_NAME, c.NAME_BN AS CLASS_NAME_BN,
           sec.SECTION_NAME
      FROM STUDENT_ACCOUNTS a
      JOIN STUDENTS s ON s.STUDENT_ID = a.STUDENT_ID
      LEFT JOIN CLASSES c ON c.CLASS_ID = s.CLASS_ID
      LEFT JOIN SECTIONS sec ON sec.SECTION_ID = s.SECTION_ID
     WHERE UPPER(a.USERNAME) = UPPER(:1)`, [username]);
  if (!row || row.IS_ACTIVE !== 1) return res.status(401).json({ error: 'Invalid credentials' });
  if (!(await bcrypt.compare(password, row.PASSWORD_HASH))) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ sub: row.STUDENT_ID, username: row.USERNAME, type: 'student' }, config.jwtSecret, { expiresIn: '8h' });
  res.json({ token, student: { id: row.STUDENT_ID, name: row.NAME_EN, roll: row.ROLL_NUMBER, className: row.CLASS_NAME, classNameBn: row.CLASS_NAME_BN, section: row.SECTION_NAME } });
});

function studentAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try {
    const p: any = jwt.verify(token, config.jwtSecret);
    if (p.type !== 'student') return res.status(403).json({ error: 'Not a student token' });
    req.student = { studentId: p.sub, username: p.username, name: p.name };
    next();
  } catch { res.status(401).json({ error: 'Invalid or expired token' }); }
}
studentRouter.use(studentAuth);

// Passport-size photo upload — images only, stored alongside other uploads
const IMG_ALLOWED = /^image\/(jpeg|png|webp|gif)$/;
const studentUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(config.uploadDir, { recursive: true });
      cb(null, config.uploadDir);
    },
    filename: (_req, file, cb) => {
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${path.extname(file.originalname).toLowerCase()}`);
    },
  }),
  limits: { fileSize: config.uploadMaxMb * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, IMG_ALLOWED.test(file.mimetype)),
});

studentRouter.get('/me', async (req, res) => {
  const s = await queryOne(`SELECT s.*, c.NAME_EN CLASS_NAME, c.NAME_BN CLASS_NAME_BN, sec.SECTION_NAME
      FROM STUDENTS s LEFT JOIN CLASSES c ON c.CLASS_ID=s.CLASS_ID LEFT JOIN SECTIONS sec ON sec.SECTION_ID=s.SECTION_ID
      WHERE s.STUDENT_ID=:1`, [req.student!.studentId]);
  res.json(s);
});

// Student self-service profile photo (passport size)
studentRouter.post('/me/photo', studentUpload.single('photo'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded or disallowed file type' });
  const rel = `/uploads/${req.file.filename}`;
  await execute(`UPDATE STUDENTS SET PHOTO_PATH=:1 WHERE STUDENT_ID=:2`, [rel, req.student!.studentId]);
  res.json({ path: rel });
});

// Student self-service profile update — only safe personal fields
const PROFILE_FIELDS = ['NAME_BN', 'MOBILE', 'EMAIL', 'ADDRESS', 'BLOOD_GROUP'];
studentRouter.put('/me', async (req, res) => {
  const b = req.body || {};
  const sets: string[] = [];
  const binds: any[] = [];
  for (const c of PROFILE_FIELDS) {
    if (b[c] === undefined) continue;
    sets.push(`${c} = :${binds.push(B(c, b[c] === '' ? null : b[c]))}`);
  }
  if (!sets.length) return res.status(400).json({ error: 'No valid fields' });
  binds.push(req.student!.studentId);
  await execute(`UPDATE STUDENTS SET ${sets.join(', ')} WHERE STUDENT_ID=:${binds.length}`, binds);
  res.json({ ok: true });
});

studentRouter.get('/results', async (req, res) => {
  res.json(await query(`SELECT r.*, e.NAME_EN EXAM_NAME, e.EXAM_DATE FROM RESULTS r
      JOIN EXAMINATIONS e ON e.EXAM_ID=r.EXAM_ID
      WHERE r.STUDENT_ID = :1 AND r.IS_PUBLISHED=1 AND e.IS_PUBLISHED=1
      ORDER BY e.EXAM_DATE DESC`, [String(req.student!.studentId)]));
});

studentRouter.get('/attendance', async (req, res) => {
  const month = String(req.query.month || '');
  const binds: any[] = [req.student!.studentId];
  let where = 'WHERE STUDENT_ID = :1';
  if (/^\d{4}-\d{2}$/.test(month)) { where += ` AND TO_CHAR(ATTENDANCE_DATE,'YYYY-MM') = :2`; binds.push(month); }
  const summary = await queryOne(`SELECT COUNT(*) TOTAL,
      SUM(CASE WHEN STATUS='PRESENT' THEN 1 ELSE 0 END) PRESENT,
      SUM(CASE WHEN STATUS='ABSENT' THEN 1 ELSE 0 END) ABSENT,
      SUM(CASE WHEN STATUS='LATE' THEN 1 ELSE 0 END) LATE
    FROM ATTENDANCE ${where}`, binds);
  const records = await query(`SELECT * FROM ATTENDANCE ${where} ORDER BY ATTENDANCE_DATE DESC FETCH FIRST 60 ROWS ONLY`, binds);
  res.json({ summary, records });
});

studentRouter.post('/change-password', async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || String(newPassword).length < 8)
    return res.status(400).json({ error: 'Current password and new password (min 8 chars) required' });
  const row = await queryOne<any>(`SELECT PASSWORD_HASH FROM STUDENT_ACCOUNTS WHERE STUDENT_ID=:1`, [req.student!.studentId]);
  if (!row || !(await bcrypt.compare(String(currentPassword), row.PASSWORD_HASH)))
    return res.status(401).json({ error: 'Current password incorrect' });
  const hash = await bcrypt.hash(String(newPassword), 10);
  await execute(`UPDATE STUDENT_ACCOUNTS SET PASSWORD_HASH=:1 WHERE STUDENT_ID=:2`, [hash, req.student!.studentId]);
  res.json({ ok: true });
});

studentRouter.get('/routine', async (req, res) => {
  const s = await queryOne<any>(`SELECT CLASS_ID, SECTION_ID, GROUP_NAME FROM STUDENTS WHERE STUDENT_ID=:1`, [req.student!.studentId]);
  if (!s) return res.json([]);
  const binds: any[] = [s.CLASS_ID];
  let where = 'WHERE r.CLASS_ID = :1 AND (r.SECTION_ID IS NULL OR r.SECTION_ID = :2)';
  binds.push(s.SECTION_ID ?? -1);
  if (s.GROUP_NAME) { where += ' AND (r.GROUP_NAME IS NULL OR r.GROUP_NAME = :3)'; binds.push(s.GROUP_NAME); }
  res.json(await query(`SELECT r.DAY_OF_WEEK, r.PERIOD, r.START_TIME, r.END_TIME, r.ROOM,
        sub.NAME_EN AS SUBJECT_NAME, sub.NAME_BN AS SUBJECT_NAME_BN, t.NAME_EN AS TEACHER_NAME
      FROM CLASS_ROUTINES r
      LEFT JOIN SUBJECTS sub ON sub.SUBJECT_ID = r.SUBJECT_ID
      LEFT JOIN TEACHERS t ON t.TEACHER_ID = r.TEACHER_ID
      ${where} ORDER BY r.DAY_OF_WEEK, r.PERIOD`, binds));
});

studentRouter.get('/upcoming-exams', async (_req, res) => {
  res.json(await query(`SELECT EXAM_ID, NAME_EN, NAME_BN, EXAM_DATE
      FROM EXAMINATIONS WHERE IS_PUBLISHED=1 AND EXAM_DATE >= TRUNC(SYSDATE)
      ORDER BY EXAM_DATE FETCH FIRST 10 ROWS ONLY`));
});

studentRouter.get('/fees', async (req, res) => {
  const s = await queryOne<any>(`SELECT CLASS_ID FROM STUDENTS WHERE STUDENT_ID=:1`, [req.student!.studentId]);
  if (!s) return res.json({ definitions: [], payments: [], summary: { total: 0, paid: 0, due: 0 } });
  // STUDENTS has no SESSION_ID — fee defs are scoped by class + current session
  const sess = await queryOne<any>(`SELECT SESSION_ID FROM ACADEMIC_SESSIONS WHERE IS_CURRENT=1`);
  const sessionId = sess?.SESSION_ID ?? -1;
  const defs = await query(`SELECT FEE_ID, NAME_EN, NAME_BN, FEE_TYPE, AMOUNT, DISCOUNT, FREQUENCY, DUE_DATE
      FROM FEE_DEFINITIONS WHERE IS_ACTIVE=1 AND (CLASS_ID IS NULL OR CLASS_ID=:1)
        AND (SESSION_ID IS NULL OR SESSION_ID=:2)`, [s.CLASS_ID ?? -1, sessionId]);
  const pays = await query(`SELECT PAYMENT_ID, FEE_ID, TRANSACTION_REF, AMOUNT, DISCOUNT, METHOD, PAID_DATE, STATUS
      FROM FEE_PAYMENTS WHERE STUDENT_ID=:1 ORDER BY PAID_DATE DESC`, [req.student!.studentId]);
  const total = defs.reduce((a: number, d: any) => a + Number(d.AMOUNT) - Number(d.DISCOUNT || 0), 0);
  const paid = pays.filter((p: any) => p.STATUS === 'VERIFIED').reduce((a: number, p: any) => a + Number(p.AMOUNT), 0);
  res.json({ definitions: defs, payments: pays, summary: { total, paid, due: Math.max(0, total - paid) } });
});

studentRouter.get('/notices', async (_req, res) => {
  res.json(await query(`SELECT NOTICE_ID, TITLE_EN, TITLE_BN, PUBLISH_DATE FROM NOTICES
      WHERE IS_PUBLISHED=1 AND (PUBLISH_DATE IS NULL OR PUBLISH_DATE<=SYSDATE)
      ORDER BY IS_PINNED DESC, PUBLISH_DATE DESC FETCH FIRST 10 ROWS ONLY`));
});
