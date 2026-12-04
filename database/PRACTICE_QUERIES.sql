---------------------------------------------------------------
-- IGHS — Basic Practice Queries (Oracle SQL)
-- Run with SQL*Plus / SQL Developer as the app user (IGSH_SYS)
-- Every query is safe: SELECT only, nothing changes data.
---------------------------------------------------------------

-- =============================================================
-- 1. BASICS — see everything in a table
-- =============================================================

-- All students
SELECT * FROM STUDENTS;

-- All teachers
SELECT * FROM TEACHERS;

-- All classes
SELECT * FROM CLASSES;

-- All sections
SELECT * FROM SECTIONS;

-- Only pick the columns you need (not *)
SELECT STUDENT_ID, NAME_EN, NAME_BN, ROLL_NUMBER
FROM STUDENTS;

-- =============================================================
-- 2. WHERE — filter rows
-- =============================================================

-- Active students only
SELECT * FROM STUDENTS WHERE IS_ACTIVE = 1;

-- Students of one class (CLASS_ID 2 = Class Seven in this DB)
SELECT * FROM STUDENTS WHERE CLASS_ID = 2;

-- Search a student by name (case-insensitive)
SELECT * FROM STUDENTS WHERE LOWER(NAME_EN) LIKE '%atik%';

-- Teachers of a designation
SELECT * FROM TEACHERS WHERE DESIGNATION LIKE '%Math%';

-- Notices published and not expired
SELECT * FROM NOTICES
WHERE IS_PUBLISHED = 1
  AND (PUBLISH_DATE IS NULL OR PUBLISH_DATE <= SYSDATE)
  AND (EXPIRE_DATE IS NULL OR EXPIRE_DATE >= SYSDATE);

-- =============================================================
-- 3. JOIN — combine tables
-- =============================================================
-- STUDENTS.CLASS_ID -> CLASSES.CLASS_ID
-- STUDENTS.SECTION_ID -> SECTIONS.SECTION_ID
-- =============================================================

-- Student list with class + section names
SELECT s.STUDENT_ID, s.ROLL_NUMBER, s.NAME_EN, s.NAME_BN,
       c.NAME_EN AS CLASS_EN, c.NAME_BN AS CLASS_BN,
       sec.SECTION_NAME
FROM STUDENTS s
JOIN CLASSES c   ON c.CLASS_ID   = s.CLASS_ID
LEFT JOIN SECTIONS sec ON sec.SECTION_ID = s.SECTION_ID
ORDER BY c.CLASS_LEVEL, s.ROLL_NUMBER;

-- All students of a specific class with section
SELECT s.NAME_EN, s.ROLL_NUMBER, sec.SECTION_NAME
FROM STUDENTS s
JOIN CLASSES c ON c.CLASS_ID = s.CLASS_ID
LEFT JOIN SECTIONS sec ON sec.SECTION_ID = s.SECTION_ID
WHERE c.NAME_EN = 'Class Seven';

-- Students who have a portal login (inner join = only matches)
SELECT s.NAME_EN, s.ROLL_NUMBER, a.USERNAME, a.IS_ACTIVE
FROM STUDENTS s
JOIN STUDENT_ACCOUNTS a ON a.STUDENT_ID = s.STUDENT_ID;

-- Students WITHOUT a portal account (left join + IS NULL)
SELECT s.NAME_EN, s.ROLL_NUMBER
FROM STUDENTS s
LEFT JOIN STUDENT_ACCOUNTS a ON a.STUDENT_ID = s.STUDENT_ID
WHERE a.STUDENT_ID IS NULL;

-- Teacher list with how many classes they teach (via CLASS_ROUTINES)
SELECT t.NAME_EN, COUNT(r.ROUTINE_ID) AS PERIODS
FROM TEACHERS t
LEFT JOIN CLASS_ROUTINES r ON r.TEACHER_ID = t.TEACHER_ID
WHERE t.IS_ACTIVE = 1
GROUP BY t.NAME_EN
ORDER BY PERIODS DESC;

-- Class routine: day -> subject -> teacher
SELECT r.DAY_OF_WEEK, r.PERIOD, r.START_TIME, r.END_TIME,
       sub.NAME_EN AS SUBJECT, t.NAME_EN AS TEACHER, r.ROOM
FROM CLASS_ROUTINES r
LEFT JOIN SUBJECTS sub ON sub.SUBJECT_ID = r.SUBJECT_ID
LEFT JOIN TEACHERS t ON t.TEACHER_ID = r.TEACHER_ID
WHERE r.CLASS_ID = 2
ORDER BY r.DAY_OF_WEEK, r.PERIOD;

-- =============================================================
-- 4. GROUP BY — counting / totals
-- =============================================================

-- How many students in each class
SELECT c.NAME_EN AS CLASS, COUNT(s.STUDENT_ID) AS STUDENTS
FROM CLASSES c
LEFT JOIN STUDENTS s ON s.CLASS_ID = c.CLASS_ID AND s.IS_ACTIVE = 1
GROUP BY c.NAME_EN, c.CLASS_LEVEL
ORDER BY c.CLASS_LEVEL;

-- How many students per section
SELECT c.NAME_EN AS CLASS, sec.SECTION_NAME, COUNT(s.STUDENT_ID) AS CNT
FROM SECTIONS sec
JOIN CLASSES c ON c.CLASS_ID = sec.CLASS_ID
LEFT JOIN STUDENTS s ON s.SECTION_ID = sec.SECTION_ID AND s.IS_ACTIVE = 1
GROUP BY c.NAME_EN, sec.SECTION_NAME, c.CLASS_LEVEL, sec.SECTION_ID
ORDER BY c.CLASS_LEVEL, sec.SECTION_NAME;

-- Teacher count
SELECT COUNT(*) AS TOTAL_TEACHERS FROM TEACHERS WHERE IS_ACTIVE = 1;

-- Students by gender
SELECT GENDER, COUNT(*) AS CNT FROM STUDENTS WHERE IS_ACTIVE = 1 GROUP BY GENDER;

-- Fee collection summary
SELECT STATUS, COUNT(*) AS PAYMENTS, SUM(AMOUNT) AS TOTAL_AMOUNT
FROM FEE_PAYMENTS
GROUP BY STATUS;

-- =============================================================
-- 5. RESULTS / EXAMS / ATTENDANCE
-- =============================================================

-- All published results with exam + class names
SELECT r.STUDENT_NAME, r.ROLL_NUMBER, c.NAME_EN AS CLASS,
       e.NAME_EN AS EXAM, r.SUBJECT_EN, r.MARKS, r.GRADE
FROM RESULTS r
JOIN EXAMINATIONS e ON e.EXAM_ID = r.EXAM_ID
LEFT JOIN CLASSES c ON c.CLASS_ID = r.CLASS_ID
WHERE r.IS_PUBLISHED = 1 AND e.IS_PUBLISHED = 1
ORDER BY r.STUDENT_NAME, r.SUBJECT_EN;

-- Attendance summary per student
SELECT s.NAME_EN, s.ROLL_NUMBER,
       COUNT(a.ATTENDANCE_ID) AS DAYS,
       SUM(CASE WHEN a.STATUS = 'PRESENT' THEN 1 ELSE 0 END) AS PRESENT,
       SUM(CASE WHEN a.STATUS = 'ABSENT'  THEN 1 ELSE 0 END) AS ABSENT
FROM STUDENTS s
LEFT JOIN ATTENDANCE a ON a.STUDENT_ID = s.STUDENT_ID
GROUP BY s.NAME_EN, s.ROLL_NUMBER
ORDER BY s.NAME_EN;

-- Upcoming exams
SELECT NAME_EN, EXAM_DATE FROM EXAMINATIONS
WHERE IS_PUBLISHED = 1 AND EXAM_DATE >= TRUNC(SYSDATE)
ORDER BY EXAM_DATE;

-- =============================================================
-- 6. ADMISSION / USERS / SETTINGS
-- =============================================================

-- Admission applications by status
SELECT STATUS, COUNT(*) AS CNT FROM ADMISSION_APPLICATIONS GROUP BY STATUS;

-- Admin users and their roles
SELECT u.USERNAME, u.FULL_NAME, u.IS_ACTIVE,
       (SELECT LISTAGG(r.ROLE_CODE, ',')
          FROM USER_ROLES ur JOIN ROLES r ON r.ROLE_ID = ur.ROLE_ID
         WHERE ur.USER_ID = u.USER_ID) AS ROLES
FROM USERS u;

-- School settings (English)
SELECT SETTING_KEY, SETTING_VALUE FROM SCHOOL_SETTINGS WHERE LANG = 'en';

---------------------------------------------------------------
-- Practice ideas:
--  * Change CLASS_ID / NAME_EN values to explore other classes
--  * Try ORDER BY ... DESC, FETCH FIRST 10 ROWS ONLY
--  * Combine WHERE + JOIN + GROUP BY in one query
---------------------------------------------------------------
