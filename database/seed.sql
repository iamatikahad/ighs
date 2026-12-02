-- ============================================================
-- Seed data: roles, permissions, default admin, pages, settings.
-- Admin password below is bcrypt hash for 'ChangeMe123!' —
-- MUST be changed after first login.
-- NOTE: run once on a fresh schema (not idempotent).
-- ============================================================

INSERT INTO ROLES (ROLE_CODE, ROLE_NAME) VALUES ('ADMIN', 'Administrator');
INSERT INTO ROLES (ROLE_CODE, ROLE_NAME) VALUES ('EDITOR', 'Content Editor');
INSERT INTO ROLES (ROLE_CODE, ROLE_NAME) VALUES ('VIEWER', 'Viewer');

INSERT INTO PERMISSIONS (PERMISSION_CODE, DESCRIPTION) VALUES ('DASHBOARD_VIEW','View dashboard');
INSERT INTO PERMISSIONS (PERMISSION_CODE, DESCRIPTION) VALUES ('SETTINGS_MANAGE','Manage site settings');
INSERT INTO PERMISSIONS (PERMISSION_CODE, DESCRIPTION) VALUES ('CONTENT_MANAGE','Manage CMS content');
INSERT INTO PERMISSIONS (PERMISSION_CODE, DESCRIPTION) VALUES ('USERS_MANAGE','Manage users and roles');
INSERT INTO PERMISSIONS (PERMISSION_CODE, DESCRIPTION) VALUES ('APPLICATIONS_MANAGE','Manage admission applications');
INSERT INTO PERMISSIONS (PERMISSION_CODE, DESCRIPTION) VALUES ('MEDIA_MANAGE','Manage media uploads');
INSERT INTO PERMISSIONS (PERMISSION_CODE, DESCRIPTION) VALUES ('RESULTS_MANAGE','Manage exam results');

-- grant all to ADMIN
INSERT INTO ROLE_PERMISSIONS (ROLE_ID, PERMISSION_ID)
SELECT r.ROLE_ID, p.PERMISSION_ID FROM ROLES r, PERMISSIONS p
WHERE r.ROLE_CODE='ADMIN';

INSERT INTO ROLE_PERMISSIONS (ROLE_ID, PERMISSION_ID)
SELECT r.ROLE_ID, p.PERMISSION_ID FROM ROLES r, PERMISSIONS p
WHERE r.ROLE_CODE='EDITOR' AND p.PERMISSION_CODE IN ('DASHBOARD_VIEW','CONTENT_MANAGE','MEDIA_MANAGE');

-- Default admin user (username: admin / password: ChangeMe123!)
INSERT INTO USERS (USERNAME, EMAIL, PASSWORD_HASH, FULL_NAME, IS_ACTIVE)
VALUES ('admin', 'admin@islamganti.edu',
        '$2a$10$3JUJekk1KRMlj7I4uHdSS.OfOMKWC0aNk.y8fTC9a6xEAoJLy1z76',
        'School Administrator', 1);

INSERT INTO USER_ROLES (USER_ID, ROLE_ID)
SELECT u.USER_ID, r.ROLE_ID FROM USERS u, ROLES r
WHERE u.USERNAME='admin' AND r.ROLE_CODE='ADMIN';

-- Website pages placeholders (content edited via admin CMS)
INSERT INTO WEBSITE_PAGES (SLUG, TITLE_EN, TITLE_BN) VALUES ('home','Home','হোম');
INSERT INTO WEBSITE_PAGES (SLUG, TITLE_EN, TITLE_BN) VALUES ('about','About Us','আমাদের সম্পর্কে');
INSERT INTO WEBSITE_PAGES (SLUG, TITLE_EN, TITLE_BN) VALUES ('history','History','ইতিহাস');
INSERT INTO WEBSITE_PAGES (SLUG, TITLE_EN, TITLE_BN) VALUES ('mission','Mission & Vision','লক্ষ্য ও উদ্দেশ্য');
INSERT INTO WEBSITE_PAGES (SLUG, TITLE_EN, TITLE_BN) VALUES ('headteacher','Head Teacher''s Message','প্রধান শিক্ষকের বার্তা');
INSERT INTO WEBSITE_PAGES (SLUG, TITLE_EN, TITLE_BN) VALUES ('committee','Managing Committee','ব্যবস্থাপনা কমিটি');
INSERT INTO WEBSITE_PAGES (SLUG, TITLE_EN, TITLE_BN) VALUES ('teachers','Teachers & Staff','শিক্ষক ও কর্মচারী');
INSERT INTO WEBSITE_PAGES (SLUG, TITLE_EN, TITLE_BN) VALUES ('academics','Academic Information','একাডেমিক তথ্য');
INSERT INTO WEBSITE_PAGES (SLUG, TITLE_EN, TITLE_BN) VALUES ('admission','Admission Information','ভর্তি তথ্য');
INSERT INTO WEBSITE_PAGES (SLUG, TITLE_EN, TITLE_BN) VALUES ('privacy','Privacy Policy','গোপনীয়তা নীতি');
INSERT INTO WEBSITE_PAGES (SLUG, TITLE_EN, TITLE_BN) VALUES ('videos','Video Gallery','ভিডিও গ্যালারি');

-- Default settings placeholders (edit via admin; do not invent official data)
INSERT INTO SCHOOL_SETTINGS (SETTING_KEY, SETTING_VALUE, LANG) VALUES ('school_name','Islam Ganti High School','en');
INSERT INTO SCHOOL_SETTINGS (SETTING_KEY, SETTING_VALUE, LANG) VALUES ('school_name_bn','ইসলাম গাঁটি উচ্চ বিদ্যালয়','bn');
INSERT INTO SCHOOL_SETTINGS (SETTING_KEY, SETTING_VALUE, LANG) VALUES ('tagline','Empowering Education for a Better Tomorrow','en');
INSERT INTO SCHOOL_SETTINGS (SETTING_KEY, SETTING_VALUE, LANG) VALUES ('tagline_bn','একটি উজ্জ্বল ভবিষ্যতের জন্য শিক্ষা','bn');
INSERT INTO SCHOOL_SETTINGS (SETTING_KEY, SETTING_VALUE, LANG) VALUES ('address','','en');
INSERT INTO SCHOOL_SETTINGS (SETTING_KEY, SETTING_VALUE, LANG) VALUES ('phone','','en');
INSERT INTO SCHOOL_SETTINGS (SETTING_KEY, SETTING_VALUE, LANG) VALUES ('email','','en');
INSERT INTO SCHOOL_SETTINGS (SETTING_KEY, SETTING_VALUE, LANG) VALUES ('eiin','','en');
INSERT INTO SCHOOL_SETTINGS (SETTING_KEY, SETTING_VALUE, LANG) VALUES ('established_year','','en');
INSERT INTO SCHOOL_SETTINGS (SETTING_KEY, SETTING_VALUE, LANG) VALUES ('facebook_url','','en');
INSERT INTO SCHOOL_SETTINGS (SETTING_KEY, SETTING_VALUE, LANG) VALUES ('youtube_url','','en');

-- Default academic sessions
INSERT INTO ACADEMIC_SESSIONS (SESSION_NAME, IS_CURRENT) VALUES ('2025', 1);

-- Placeholder classes (Bengali school structure)
INSERT INTO CLASSES (CLASS_CODE, NAME_EN, NAME_BN, CLASS_LEVEL) VALUES ('CLASS_6','Class Six','ষষ্ঠ শ্রেণি',6);
INSERT INTO CLASSES (CLASS_CODE, NAME_EN, NAME_BN, CLASS_LEVEL) VALUES ('CLASS_7','Class Seven','সপ্তম শ্রেণি',7);
INSERT INTO CLASSES (CLASS_CODE, NAME_EN, NAME_BN, CLASS_LEVEL) VALUES ('CLASS_8','Class Eight','অষ্টম শ্রেণি',8);
INSERT INTO CLASSES (CLASS_CODE, NAME_EN, NAME_BN, CLASS_LEVEL) VALUES ('CLASS_9','Class Nine','নবম শ্রেণি',9);
INSERT INTO CLASSES (CLASS_CODE, NAME_EN, NAME_BN, CLASS_LEVEL) VALUES ('CLASS_10','Class Ten (SSC)','দশম শ্রেণি (এসএসসি)',10);
INSERT INTO CLASSES (CLASS_CODE, NAME_EN, NAME_BN, CLASS_LEVEL) VALUES ('CLASS_11','Class Eleven (HSC)','একাদশ শ্রেণি (এইচএসসি)',11);
INSERT INTO CLASSES (CLASS_CODE, NAME_EN, NAME_BN, CLASS_LEVEL) VALUES ('CLASS_12','Class Twelve (HSC)','দ্বাদশ শ্রেণি (এইচএসসি)',12);
