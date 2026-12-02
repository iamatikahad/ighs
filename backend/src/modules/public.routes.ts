import { Router } from 'express';
import { query, queryOne, execute, B, normDate } from '../database/oracle';
import { emitAdmin } from '../socket';

export const publicRouter = Router();

// ---- Settings ----
publicRouter.get('/settings', async (_req, res) => {
  const rows = await query(`SELECT SETTING_KEY, SETTING_VALUE, LANG FROM SCHOOL_SETTINGS`);
  const out: any = {};
  for (const r of rows) { (out[r.LANG] ||= {})[r.SETTING_KEY] = r.SETTING_VALUE; }
  res.json(out);
});

// ---- Pages (CMS content) ----
publicRouter.get('/pages', async (_req, res) => {
  const rows = await query(`
    SELECT p.PAGE_ID, p.SLUG, p.TITLE_EN, p.TITLE_BN, p.IS_ACTIVE,
           t1.BODY AS BODY_EN, t2.BODY AS BODY_BN
      FROM WEBSITE_PAGES p
      LEFT JOIN PAGE_TRANSLATIONS t1 ON t1.PAGE_ID = p.PAGE_ID AND t1.LANG = 'en'
      LEFT JOIN PAGE_TRANSLATIONS t2 ON t2.PAGE_ID = p.PAGE_ID AND t2.LANG = 'bn'
     WHERE p.IS_ACTIVE = 1`);
  res.json(rows);
});

publicRouter.get('/pages/:slug', async (req, res) => {
  const row = await queryOne(`
    SELECT p.PAGE_ID, p.SLUG, p.TITLE_EN, p.TITLE_BN, p.IS_ACTIVE,
           t1.BODY AS BODY_EN, t2.BODY AS BODY_BN
      FROM WEBSITE_PAGES p
      LEFT JOIN PAGE_TRANSLATIONS t1 ON t1.PAGE_ID = p.PAGE_ID AND t1.LANG = 'en'
      LEFT JOIN PAGE_TRANSLATIONS t2 ON t2.PAGE_ID = p.PAGE_ID AND t2.LANG = 'bn'
     WHERE p.SLUG = :1 AND p.IS_ACTIVE = 1`, [req.params.slug]);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(row);
});

// ---- Notices ----
publicRouter.get('/notices', async (req, res) => {
  const q = String(req.query.q || '');
  const binds: any[] = [];
  let where = `WHERE n.IS_PUBLISHED = 1 AND (n.PUBLISH_DATE IS NULL OR n.PUBLISH_DATE <= SYSDATE)
                AND (n.EXPIRE_DATE IS NULL OR n.EXPIRE_DATE >= SYSDATE)`;
  if (q) { where += ` AND (LOWER(n.TITLE_EN) LIKE LOWER(:1) OR LOWER(n.TITLE_BN) LIKE LOWER(:1))`; binds.push(`%${q}%`); }
  const rows = await query(`
    SELECT n.NOTICE_ID, n.TITLE_EN, n.TITLE_BN, n.BODY_EN, n.BODY_BN,
           n.ATTACHMENT_PATH, n.PUBLISH_DATE, n.EXPIRE_DATE, n.IS_PINNED, n.CREATED_AT
      FROM NOTICES n ${where}
     ORDER BY n.IS_PINNED DESC, n.PUBLISH_DATE DESC NULLS LAST, n.CREATED_AT DESC`, binds);
  res.json(rows);
});

publicRouter.get('/notices/:id', async (req, res) => {
  const row = await queryOne(`SELECT * FROM NOTICES WHERE NOTICE_ID = :1 AND IS_PUBLISHED = 1`, [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(row);
});

// ---- News & events ----
publicRouter.get('/news', async (_req, res) => {
  res.json(await query(`SELECT NEWS_ID, TITLE_EN, TITLE_BN, BODY_EN, BODY_BN, IMAGE_PATH, EVENT_DATE, CREATED_AT
                          FROM NEWS_EVENTS WHERE IS_PUBLISHED = 1 ORDER BY CREATED_AT DESC`));
});
publicRouter.get('/news/:id', async (req, res) => {
  const row = await queryOne(`SELECT * FROM NEWS_EVENTS WHERE NEWS_ID=:1 AND IS_PUBLISHED=1`, [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(row);
});

// ---- People ----
publicRouter.get('/teachers', async (_req, res) => {
  res.json(await query(`SELECT TEACHER_ID, NAME_EN, NAME_BN, DESIGNATION, QUALIFICATION, PHOTO_PATH, EMAIL, PHONE, IS_ACTIVE
                          FROM TEACHERS WHERE IS_ACTIVE=1 ORDER BY SORT_ORDER, NAME_EN`));
});
publicRouter.get('/staff', async (_req, res) => {
  res.json(await query(`SELECT STAFF_ID, NAME_EN, NAME_BN, DESIGNATION, DEPARTMENT, PHOTO_PATH, PHONE
                          FROM STAFF WHERE IS_ACTIVE=1 ORDER BY NAME_EN`));
});
publicRouter.get('/committee', async (_req, res) => {
  res.json(await query(`SELECT MEMBER_ID, NAME_EN, NAME_BN, DESIGNATION, PHOTO_PATH
                          FROM MANAGING_COMMITTEE ORDER BY SORT_ORDER, NAME_EN`));
});

// ---- Academics ----
publicRouter.get('/classes', async (_req, res) => {
  res.json(await query(`SELECT CLASS_ID, CLASS_CODE, NAME_EN, NAME_BN, CLASS_LEVEL FROM CLASSES WHERE IS_ACTIVE=1 ORDER BY CLASS_LEVEL`));
});
publicRouter.get('/sessions', async (_req, res) => {
  res.json(await query(`SELECT SESSION_ID, SESSION_NAME, START_DATE, END_DATE, IS_CURRENT FROM ACADEMIC_SESSIONS ORDER BY SESSION_NAME DESC`));
});
publicRouter.get('/subjects', async (req, res) => {
  const binds: any[] = [];
  let where = 'WHERE IS_ACTIVE = 1';
  if (req.query.classId) { where += ` AND CLASS_ID = :${binds.push(Number(req.query.classId))}`; }
  if (req.query.group) { where += ` AND GROUP_NAME = :${binds.push(String(req.query.group))}`; }
  if (req.query.optional === '1') where += ' AND IS_OPTIONAL = 1';
  res.json(await query(`SELECT SUBJECT_ID, CLASS_ID, NAME_EN, NAME_BN, CODE, GROUP_NAME, IS_OPTIONAL
                          FROM SUBJECTS ${where} ORDER BY GROUP_NAME, NAME_EN`, binds));
});

publicRouter.get('/sections', async (_req, res) => {
  res.json(await query(`SELECT s.SECTION_ID, s.CLASS_ID, s.SECTION_NAME, s.CAPACITY, c.NAME_EN AS CLASS_NAME, c.NAME_BN AS CLASS_NAME_BN
                          FROM SECTIONS s JOIN CLASSES c ON c.CLASS_ID = s.CLASS_ID
                         WHERE c.IS_ACTIVE = 1 ORDER BY s.CLASS_ID, s.SECTION_NAME`));
});

publicRouter.get('/videos', async (_req, res) => {
  res.json(await query(`SELECT VIDEO_ID, TITLE_EN, TITLE_BN, VIDEO_URL, THUMBNAIL_PATH, DESCRIPTION
                          FROM VIDEOS WHERE IS_PUBLISHED=1 ORDER BY CREATED_AT DESC`));
});

// ---- Galleries ----
publicRouter.get('/galleries', async (_req, res) => {
  const galleries = await query(`SELECT GALLERY_ID, TITLE_EN, TITLE_BN, DESCRIPTION, CREATED_AT FROM GALLERIES ORDER BY CREATED_AT DESC`);
  for (const g of galleries) {
    (g as any).IMAGES = await query(
      `SELECT IMAGE_ID, IMAGE_PATH, CAPTION_EN, CAPTION_BN, SORT_ORDER FROM GALLERY_IMAGES
        WHERE GALLERY_ID = :1 ORDER BY SORT_ORDER`, [(g as any).GALLERY_ID]);
  }
  return res.json(galleries);
});

// ---- Menus / homepage / headmaster / achievements / clubs ----
publicRouter.get('/menus', async (_req, res) => {
  res.json(await query(`SELECT MENU_ID, PARENT_ID, LABEL_EN, LABEL_BN, URL, ICON, SORT_ORDER
                          FROM WEBSITE_MENUS WHERE IS_ACTIVE=1 ORDER BY SORT_ORDER, MENU_ID`));
});

publicRouter.get('/homepage', async (_req, res) => {
  const [sections, sliders] = await Promise.all([
    query(`SELECT * FROM HOMEPAGE_SECTIONS WHERE IS_VISIBLE=1 ORDER BY SORT_ORDER`),
    query(`SELECT * FROM SLIDERS WHERE IS_ACTIVE=1 ORDER BY SORT_ORDER`),
  ]);
  res.json({ sections, sliders });
});

publicRouter.get('/headmaster', async (_req, res) => {
  res.json(await query(`SELECT PROFILE_ID, NAME_EN, NAME_BN, DESIGNATION_EN, DESIGNATION_BN,
       PHOTO_PATH, SIGNATURE_PATH, MESSAGE_EN, MESSAGE_BN, TENURE_START, TENURE_END
     FROM HEADMASTER_PROFILES WHERE IS_CURRENT=1 ORDER BY CREATED_AT DESC`));
});

publicRouter.get('/achievements', async (_req, res) => {
  res.json(await query(`SELECT * FROM ACHIEVEMENTS WHERE IS_PUBLISHED=1 ORDER BY SORT_ORDER, ACHIEVEMENT_DATE DESC`));
});

publicRouter.get('/clubs', async (_req, res) => {
  const clubs = await query(`SELECT * FROM CLUBS WHERE IS_ACTIVE=1 ORDER BY SORT_ORDER`);
  for (const c of clubs) {
    (c as any).ACTIVITIES = await query(`SELECT * FROM CLUB_ACTIVITIES WHERE CLUB_ID=:1 ORDER BY EVENT_DATE DESC`, [(c as any).CLUB_ID]);
  }
  res.json(clubs);
});

publicRouter.get('/calendar', async (req, res) => {
  const binds: any[] = [];
  let where = '1=1';
  if (req.query.sessionId) { where += ` AND SESSION_ID = :${binds.push(req.query.sessionId)}`; }
  res.json(await query(`SELECT * FROM ACADEMIC_CALENDAR WHERE ${where} ORDER BY EVENT_DATE`, binds));
});

publicRouter.get('/routines', async (req, res) => {
  const binds: any[] = [];
  let where = '1=1';
  if (req.query.classId) { where += ` AND CLASS_ID = :${binds.push(req.query.classId)}`; }
  if (req.query.day != null) { where += ` AND DAY_OF_WEEK = :${binds.push(Number(req.query.day))}`; }
  res.json(await query(`SELECT * FROM CLASS_ROUTINES WHERE ${where} ORDER BY DAY_OF_WEEK, PERIOD`, binds));
});

publicRouter.get('/exam-routines', async (req, res) => {
  const binds: any[] = [];
  let where = '1=1';
  if (req.query.examId) { where += ` AND EXAM_ID = :${binds.push(req.query.examId)}`; }
  if (req.query.classId) { where += ` AND CLASS_ID = :${binds.push(req.query.classId)}`; }
  res.json(await query(`SELECT * FROM EXAM_ROUTINES WHERE ${where} ORDER BY EXAM_DATE`, binds));
});

// ---- Admission info (open session + enabled classes) ----
publicRouter.get('/admission-info', async (_req, res) => {
  const session = await queryOne(`SELECT * FROM ADMISSION_SESSIONS WHERE IS_OPEN=1
      AND (START_DATE IS NULL OR START_DATE <= SYSDATE)
      AND (END_DATE IS NULL OR END_DATE >= SYSDATE)
      ORDER BY START_DATE DESC`);
  if (!session) return res.json({ open: false });
  const classes = await query(`SELECT c.CLASS_ID, c.NAME_EN, c.NAME_BN, acs.SEATS, acs.ELIGIBILITY
      FROM ADMISSION_CLASS_SETTINGS acs JOIN CLASSES c ON c.CLASS_ID = acs.CLASS_ID
      WHERE acs.ADMISSION_SESSION_ID = :1 AND acs.IS_ENABLED = 1 ORDER BY c.CLASS_LEVEL`,
    [session.ADMISSION_SESSION_ID]);
  res.json({ open: true, session, classes });
});

publicRouter.get('/admission/merit', async (req, res) => {
  const sessionId = String(req.query.sessionId || '');
  if (!sessionId) return res.status(400).json({ error: 'sessionId required' });
  res.json(await query(`SELECT m.RANK_NO, m.MERIT_SCORE, m.RESULT_STATUS,
       a.APPLICATION_NO, a.STUDENT_NAME_EN, a.CLASS_ID
     FROM ADMISSION_MERIT_LIST m JOIN ADMISSION_APPLICATIONS a ON a.APPLICATION_ID = m.APPLICATION_ID
     WHERE m.ADMISSION_SESSION_ID = :1 AND m.PUBLISHED = 1 ORDER BY m.RANK_NO`, [sessionId]));
});

// ---- Admission application (public submit) ----
publicRouter.post('/admission', async (req, res) => {
  const b = req.body || {};
  const required = ['studentNameEn', 'fatherName', 'guardianPhone'];
  for (const r of required) if (!b[r]) return res.status(400).json({ error: `Missing field: ${r}` });

  // Validate against open admission session + enabled class
  let sessionId = b.admissionSessionId || null;
  let classId = b.classId || null;
  if (sessionId) {
    const sess = await queryOne(`SELECT * FROM ADMISSION_SESSIONS WHERE ADMISSION_SESSION_ID=:1 AND IS_OPEN=1
        AND (START_DATE IS NULL OR START_DATE <= SYSDATE) AND (END_DATE IS NULL OR END_DATE >= SYSDATE)`, [sessionId]);
    if (!sess) return res.status(400).json({ error: 'Admission session is closed or invalid' });
    if (classId) {
      const en = await queryOne(`SELECT COUNT(*) C FROM ADMISSION_CLASS_SETTINGS
          WHERE ADMISSION_SESSION_ID=:1 AND CLASS_ID=:2 AND IS_ENABLED=1`, [sessionId, classId]);
      if (Number(en?.C) !== 1) return res.status(400).json({ error: 'This class is not open for admission' });
    }
  }

  const seq = await queryOne<any>(`SELECT APP_NO_SEQ.NEXTVAL N FROM DUAL`);
  const appNo = `IGS-${new Date().getFullYear()}-${String(seq.N).padStart(6, '0')}`;
  await execute(`INSERT INTO ADMISSION_APPLICATIONS (
      APPLICATION_NO, STUDENT_NAME_EN, STUDENT_NAME_BN, FATHER_NAME, MOTHER_NAME,
      DATE_OF_BIRTH, GENDER, PRESENT_ADDRESS, PERMANENT_ADDRESS, CLASS_ID,
      PREVIOUS_SCHOOL, GUARDIAN_PHONE, GUARDIAN_EMAIL, PHOTO_PATH, DOCUMENT_PATH, STATUS,
      ADMISSION_SESSION_ID, SHIFT, VERSION, RELIGION, BLOOD_GROUP, NATIONALITY,
      BIRTH_REG_NO, PREVIOUS_CLASS, PREVIOUS_GPA, FATHER_PHONE, FATHER_OCCUPATION,
      MOTHER_PHONE, MOTHER_OCCUPATION, GUARDIAN_NAME, GUARDIAN_RELATION, EMERGENCY_CONTACT,
      VILLAGE, POST_OFFICE, UPAZILA, DISTRICT, POSTAL_CODE, DECLARED)
    VALUES (:1,:2,:3,:4,:5,TO_DATE(:6,'YYYY-MM-DD'),:7,:8,:9,:10,:11,:12,:13,:14,:15,'SUBMITTED',
      :16,:17,:18,:19,:20,:21,:22,:23,:24,:25,:26,:27,:28,:29,:30,:31,:32,:33,:34,:35,:36,:37)`,
    [appNo, B('STUDENT_NAME_EN', b.studentNameEn), B('STUDENT_NAME_BN', b.studentNameBn || null),
     B('FATHER_NAME', b.fatherName), B('MOTHER_NAME', b.motherName || null),
     normDate(b.dateOfBirth), b.gender || null, B('PRESENT_ADDRESS', b.presentAddress || null), B('PERMANENT_ADDRESS', b.permanentAddress || null),
     classId, B('PREVIOUS_SCHOOL', b.previousSchool || null), b.guardianPhone, b.guardianEmail || null,
     b.photoPath || null, b.documentPath || null,
     sessionId, b.shift || null, b.version || null, b.religion || null, b.bloodGroup || null,
     b.nationality || null, b.birthRegNo || null, b.previousClass || null, b.previousGpa || null,
     b.fatherPhone || null, b.fatherOccupation || null, b.motherPhone || null, b.motherOccupation || null,
     b.guardianName || null, b.guardianRelation || null, b.emergencyContact || null,
     b.village || null, b.postOffice || null, b.upazila || null, b.district || null, b.postalCode || null,
     b.declared ? 1 : 0]);
  const appId = await queryOne<any>(`SELECT APPLICATION_ID ID FROM ADMISSION_APPLICATIONS WHERE APPLICATION_NO=:1`, [appNo]);
  await execute(`INSERT INTO ADMISSION_STATUS_HISTORY (APPLICATION_ID, NEW_STATUS, NOTE) VALUES (:1,'SUBMITTED','Online submission')`,
    [appId?.ID]);
  emitAdmin('new-application', { applicationNo: appNo, student: b.studentNameEn });
  res.status(201).json({ applicationNo: appNo, applicationId: appId?.ID, message: 'Application submitted successfully' });
});

// ---- Track application (limited public info) ----
publicRouter.get('/admission/track/:appNo', async (req, res) => {
  const phone = String(req.query.phone || '');
  if (!phone) return res.status(400).json({ error: 'Guardian phone is required for verification' });
  const row = await queryOne(`SELECT APPLICATION_NO, STUDENT_NAME_EN, CLASS_ID, STATUS, CREATED_AT, ADMIN_NOTE
                                FROM ADMISSION_APPLICATIONS
                               WHERE APPLICATION_NO = :1 AND GUARDIAN_PHONE = :2`, [req.params.appNo, phone]);
  if (!row) return res.status(404).json({ error: 'Application not found' });
  res.json(row);
});

// ---- Contact message ----
publicRouter.post('/contact', async (req, res) => {
  const b = req.body || {};
  if (!b.name || !b.message) return res.status(400).json({ error: 'Name and message are required' });
  await execute(`INSERT INTO CONTACT_MESSAGES (NAME, EMAIL, PHONE, SUBJECT, MESSAGE)
                  VALUES (:1,:2,:3,:4,:5)`,
    [B('NAME', b.name), b.email || null, b.phone || null, B('SUBJECT', b.subject || null), B('MESSAGE', b.message)]);
  emitAdmin('new-message', { name: b.name, subject: b.subject });
  res.status(201).json({ message: 'Message received' });
});

// ---- Public results (published only) ----
publicRouter.get('/results', async (req, res) => {
  const { sessionId, examId, classId, studentId, rollNumber } = req.query as any;
  const binds: any[] = [];
  let where = `WHERE e.IS_PUBLISHED = 1 AND r.IS_PUBLISHED = 1`;
  if (examId) { where += ` AND r.EXAM_ID = :${binds.length + 1}`; binds.push(examId); }
  if (sessionId) { where += ` AND e.SESSION_ID = :${binds.length + 1}`; binds.push(sessionId); }
  if (classId) { where += ` AND r.CLASS_ID = :${binds.length + 1}`; binds.push(classId); }
  if (studentId) { where += ` AND r.STUDENT_ID = :${binds.length + 1}`; binds.push(studentId); }
  if (rollNumber) { where += ` AND r.ROLL_NUMBER = :${binds.length + 1}`; binds.push(rollNumber); }
  const rows = await query(`
    SELECT r.RESULT_ID, r.STUDENT_ID, r.STUDENT_NAME, r.ROLL_NUMBER, r.SUBJECT_EN, r.MARKS, r.GRADE,
           c.NAME_EN AS CLASS_NAME, e.NAME_EN AS EXAM_NAME, e.EXAM_DATE, s.SESSION_NAME
      FROM RESULTS r
      JOIN EXAMINATIONS e ON e.EXAM_ID = r.EXAM_ID
      LEFT JOIN CLASSES c ON c.CLASS_ID = r.CLASS_ID
      LEFT JOIN ACADEMIC_SESSIONS s ON s.SESSION_ID = e.SESSION_ID
      ${where} ORDER BY r.STUDENT_NAME, r.SUBJECT_EN`, binds);
  res.json(rows);
});

publicRouter.get('/examinations', async (_req, res) => {
  res.json(await query(`SELECT e.EXAM_ID, e.NAME_EN, e.NAME_BN, e.EXAM_DATE, s.SESSION_NAME, s.SESSION_ID
                          FROM EXAMINATIONS e LEFT JOIN ACADEMIC_SESSIONS s ON s.SESSION_ID=e.SESSION_ID
                         WHERE e.IS_PUBLISHED = 1 ORDER BY e.EXAM_DATE DESC`));
});
