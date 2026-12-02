import { get } from '../services/api';

export interface Field {
  name: string;
  label: string;
  type?: 'text' | 'textarea' | 'number' | 'date' | 'select' | 'checkbox' | 'image';
  options?: { value: string; label: string }[] | (() => Promise<{ value: any; label: string }[]>);
  required?: boolean;
  wide?: boolean;
}

export interface ResourceConfig {
  title: string;
  fields: Field[];
  columns: string[]; // keys shown in table
}

// Centralized teacher dropdown — every teacher select in the admin panel
// must use this so new/edited/deactivated teachers appear everywhere at once.
// /public/teachers returns ACTIVE teachers only (deactivated stay in history).
export const teacherOptions = async () =>
  (await fetch('/api/public/teachers').then(r => r.json()))
    .map((t: any) => ({ value: t.TEACHER_ID, label: t.NAME_BN || t.NAME_EN || `Teacher ${t.TEACHER_ID}` }));

export const RESOURCE_CONFIGS: Record<string, ResourceConfig> = {
  notices: {
    title: 'Notices',
    columns: ['TITLE_EN', 'IS_PINNED', 'IS_PUBLISHED', 'PUBLISH_DATE'],
    fields: [
      { name: 'TITLE_EN', label: 'Title (EN)', required: true },
      { name: 'TITLE_BN', label: 'Title (BN)' },
      { name: 'BODY_EN', label: 'Body (EN)', type: 'textarea', wide: true },
      { name: 'BODY_BN', label: 'Body (BN)', type: 'textarea', wide: true },
      { name: 'ATTACHMENT_PATH', label: 'PDF Attachment', type: 'image' },
      { name: 'PUBLISH_DATE', label: 'Publish Date', type: 'date' },
      { name: 'EXPIRE_DATE', label: 'Expire Date', type: 'date' },
      { name: 'IS_PINNED', label: 'Pinned', type: 'checkbox' },
      { name: 'IS_PUBLISHED', label: 'Published', type: 'checkbox' },
    ],
  },
  news: {
    title: 'News & Events',
    columns: ['TITLE_EN', 'EVENT_DATE', 'IS_PUBLISHED'],
    fields: [
      { name: 'TITLE_EN', label: 'Title (EN)', required: true },
      { name: 'TITLE_BN', label: 'Title (BN)' },
      { name: 'BODY_EN', label: 'Body (EN)', type: 'textarea', wide: true },
      { name: 'BODY_BN', label: 'Body (BN)', type: 'textarea', wide: true },
      { name: 'IMAGE_PATH', label: 'Image', type: 'image' },
      { name: 'EVENT_DATE', label: 'Event Date', type: 'date' },
      { name: 'IS_PUBLISHED', label: 'Published', type: 'checkbox' },
    ],
  },
  teachers: {
    title: 'Teachers',
    columns: ['NAME_EN', 'DESIGNATION', 'PHONE', 'IS_ACTIVE'],
    fields: [
      { name: 'NAME_EN', label: 'Name (EN)', required: true },
      { name: 'NAME_BN', label: 'Name (BN)' },
      { name: 'DESIGNATION', label: 'Designation' },
      { name: 'QUALIFICATION', label: 'Qualification' },
      { name: 'PHOTO_PATH', label: 'Photo', type: 'image' },
      { name: 'EMAIL', label: 'Email' },
      { name: 'PHONE', label: 'Phone' },
      { name: 'SORT_ORDER', label: 'Sort Order', type: 'number' },
      { name: 'IS_ACTIVE', label: 'Active', type: 'checkbox' },
    ],
  },
  staff: {
    title: 'Staff',
    columns: ['NAME_EN', 'DESIGNATION', 'DEPARTMENT', 'PHONE', 'IS_ACTIVE'],
    fields: [
      { name: 'NAME_EN', label: 'Name (EN)', required: true },
      { name: 'NAME_BN', label: 'Name (BN)' },
      { name: 'DESIGNATION', label: 'Designation' },
      { name: 'DEPARTMENT', label: 'Department' },
      { name: 'PHOTO_PATH', label: 'Photo', type: 'image' },
      { name: 'PHONE', label: 'Phone' },
      { name: 'IS_ACTIVE', label: 'Active', type: 'checkbox' },
    ],
  },
  committee: {
    title: 'Managing Committee',
    columns: ['NAME_EN', 'DESIGNATION', 'PHONE'],
    fields: [
      { name: 'NAME_EN', label: 'Name (EN)', required: true },
      { name: 'NAME_BN', label: 'Name (BN)' },
      { name: 'DESIGNATION', label: 'Designation', required: true },
      { name: 'PHOTO_PATH', label: 'Photo', type: 'image' },
      { name: 'PHONE', label: 'Phone' },
      { name: 'SORT_ORDER', label: 'Sort Order', type: 'number' },
    ],
  },
  classes: {
    title: 'Classes',
    columns: ['CLASS_CODE', 'NAME_EN', 'NAME_BN', 'CLASS_LEVEL', 'IS_ACTIVE'],
    fields: [
      { name: 'CLASS_CODE', label: 'Code', required: true },
      { name: 'NAME_EN', label: 'Name (EN)', required: true },
      { name: 'NAME_BN', label: 'Name (BN)' },
      { name: 'CLASS_LEVEL', label: 'Level', type: 'number' },
      { name: 'IS_ACTIVE', label: 'Active', type: 'checkbox' },
    ],
  },
  subjects: {
    title: 'Subjects',
    columns: ['NAME_EN', 'NAME_BN', 'CLASS_ID', 'GROUP_NAME', 'IS_OPTIONAL', 'IS_ACTIVE'],
    fields: [
      { name: 'NAME_EN', label: 'Name (EN)', required: true },
      { name: 'NAME_BN', label: 'Name (BN)' },
      { name: 'CODE', label: 'Code' },
      { name: 'CLASS_ID', label: 'Class', type: 'select', required: true,
        options: async () => (await fetch('/api/public/classes').then(r => r.json())).map((c: any) => ({ value: c.CLASS_ID, label: c.NAME_EN })) },
      { name: 'GROUP_NAME', label: 'Group', type: 'select',
        options: [
          { value: 'GENERAL', label: 'General (Class 6-8)' },
          { value: 'COMMON', label: 'Common (Class 9-10)' },
          { value: 'SCIENCE', label: 'Science Group' },
          { value: 'ARTS', label: 'Arts/Humanities Group' },
          { value: 'OPTIONAL', label: 'Optional' },
        ] },
      { name: 'IS_OPTIONAL', label: 'Optional Subject', type: 'checkbox' },
      { name: 'IS_ACTIVE', label: 'Active', type: 'checkbox' },
    ],
  },
  fee_definitions: {
    title: 'Fee Definitions',
    columns: ['NAME_EN', 'FEE_TYPE', 'CLASS_ID', 'AMOUNT', 'FREQUENCY', 'DUE_DATE', 'IS_ACTIVE'],
    fields: [
      { name: 'NAME_EN', label: 'Fee Name (EN)', required: true },
      { name: 'NAME_BN', label: 'Fee Name (BN)' },
      { name: 'FEE_TYPE', label: 'Type', type: 'select', options: [
        { value: 'ADMISSION', label: 'Admission' }, { value: 'TUITION', label: 'Monthly Tuition' },
        { value: 'EXAM', label: 'Examination' }, { value: 'REGISTRATION', label: 'Registration' },
        { value: 'SESSION', label: 'Session' }, { value: 'OTHER', label: 'Other' }] },
      { name: 'CLASS_ID', label: 'Class (blank = all)', type: 'select',
        options: async () => [{ value: '', label: '— All Classes —' }, ...(await fetch('/api/public/classes').then(r => r.json())).map((c: any) => ({ value: c.CLASS_ID, label: c.NAME_EN }))] },
      { name: 'SESSION_ID', label: 'Session', type: 'select',
        options: async () => [{ value: '', label: '— All Sessions —' }, ...(await fetch('/api/public/sessions').then(r => r.json())).map((s: any) => ({ value: s.SESSION_ID, label: s.SESSION_NAME }))] },
      { name: 'AMOUNT', label: 'Amount (৳)', type: 'number', required: true },
      { name: 'FREQUENCY', label: 'Frequency', type: 'select', options: [
        { value: 'ONE_TIME', label: 'One-time' }, { value: 'MONTHLY', label: 'Monthly' },
        { value: 'YEARLY', label: 'Yearly' }, { value: 'CUSTOM', label: 'Custom' }] },
      { name: 'DUE_DATE', label: 'Due Date', type: 'date' },
      { name: 'DISCOUNT', label: 'Discount (৳)', type: 'number' },
      { name: 'LATE_FEE', label: 'Late Fee (৳)', type: 'number' },
      { name: 'IS_ACTIVE', label: 'Active', type: 'checkbox' },
    ],
  },
  fee_payments: {
    title: 'Fee Payments',
    columns: ['TRANSACTION_REF', 'STUDENT_ID', 'AMOUNT', 'METHOD', 'PAID_DATE', 'STATUS'],
    fields: [
      { name: 'STUDENT_ID', label: 'Student ID', type: 'number', required: true },
      { name: 'FEE_ID', label: 'Fee (optional)', type: 'select',
        options: async () => {
          const r: any = await get('/admin/fee_definitions');
          return [{ value: '', label: '— General Payment —' }, ...(r?.data || []).map((f: any) => ({ value: f.FEE_ID, label: f.NAME_EN }))];
        } },
      { name: 'AMOUNT', label: 'Amount (৳)', type: 'number', required: true },
      { name: 'DISCOUNT', label: 'Discount (৳)', type: 'number' },
      { name: 'METHOD', label: 'Method', type: 'select', options: [
        { value: 'CASH', label: 'Cash' }, { value: 'BANK', label: 'Bank Transfer' }, { value: 'MOBILE', label: 'Mobile Banking' }] },
      { name: 'PAID_DATE', label: 'Payment Date', type: 'date' },
      { name: 'STATUS', label: 'Status', type: 'select', options: [
        { value: 'PENDING', label: 'Pending Verification' }, { value: 'VERIFIED', label: 'Verified' }, { value: 'REJECTED', label: 'Rejected' }] },
      { name: 'REMARKS', label: 'Remarks', type: 'textarea' },
    ],
  },
  sections: {
    title: 'Class Sections',
    columns: ['CLASS_ID', 'SECTION_NAME', 'CAPACITY'],
    fields: [
      { name: 'CLASS_ID', label: 'Class', type: 'select', required: true,
        options: async () => (await fetch('/api/public/classes').then(r => r.json())).map((c: any) => ({ value: c.CLASS_ID, label: c.NAME_EN })) },
      { name: 'SECTION_NAME', label: 'Section Name', required: true },
      { name: 'CAPACITY', label: 'Capacity', type: 'number' },
    ],
  },
  class_teachers: {
    title: 'Class Teachers',
    columns: ['CLASS_ID', 'SECTION_ID', 'TEACHER_ID', 'ACADEMIC_SESSION_ID'],
    fields: [
      { name: 'CLASS_ID', label: 'Class', type: 'select', required: true,
        options: async () => (await fetch('/api/public/classes').then(r => r.json())).map((c: any) => ({ value: c.CLASS_ID, label: c.NAME_EN })) },
      { name: 'SECTION_ID', label: 'Section', type: 'select',
        options: async () => (await fetch('/api/public/sections').then(r => r.json())).map((s: any) => ({ value: s.SECTION_ID, label: `${s.CLASS_NAME} - ${s.SECTION_NAME}` })) },
      { name: 'TEACHER_ID', label: 'Class Teacher', type: 'select', required: true,
        options: teacherOptions },
      { name: 'ACADEMIC_SESSION_ID', label: 'Session', type: 'select',
        options: async () => (await fetch('/api/public/sessions').then(r => r.json())).map((s: any) => ({ value: s.SESSION_ID, label: s.SESSION_NAME })) },
    ],
  },
  sessions: {
    title: 'Academic Sessions',
    columns: ['SESSION_NAME', 'START_DATE', 'END_DATE', 'IS_CURRENT'],
    fields: [
      { name: 'SESSION_NAME', label: 'Session Name', required: true },
      { name: 'START_DATE', label: 'Start Date', type: 'date' },
      { name: 'END_DATE', label: 'End Date', type: 'date' },
      { name: 'IS_CURRENT', label: 'Current', type: 'checkbox' },
    ],
  },
  examinations: {
    title: 'Examinations',
    columns: ['NAME_EN', 'EXAM_DATE', 'IS_PUBLISHED'],
    fields: [
      { name: 'NAME_EN', label: 'Name (EN)', required: true },
      { name: 'NAME_BN', label: 'Name (BN)' },
      { name: 'EXAM_DATE', label: 'Exam Date', type: 'date' },
      { name: 'SESSION_ID', label: 'Session', type: 'select',
        options: async () => (await fetch('/api/public/sessions').then(r => r.json())).map((s: any) => ({ value: s.SESSION_ID, label: s.SESSION_NAME })) },
      { name: 'IS_PUBLISHED', label: 'Published', type: 'checkbox' },
    ],
  },
  results: {
    title: 'Exam Results',
    columns: ['STUDENT_NAME', 'STUDENT_ID', 'ROLL_NUMBER', 'SUBJECT_EN', 'MARKS', 'GRADE', 'IS_PUBLISHED'],
    fields: [
      { name: 'EXAM_ID', label: 'Exam', type: 'select', required: true,
        options: async () => (await fetch('/api/public/examinations').then(r => r.json())).map((x: any) => ({ value: x.EXAM_ID, label: x.NAME_EN })) },
      { name: 'STUDENT_ID', label: 'Student ID', required: true },
      { name: 'STUDENT_NAME', label: 'Student Name', required: true },
      { name: 'ROLL_NUMBER', label: 'Roll Number' },
      { name: 'CLASS_ID', label: 'Class', type: 'select',
        options: async () => (await fetch('/api/public/classes').then(r => r.json())).map((c: any) => ({ value: c.CLASS_ID, label: c.NAME_EN })) },
      { name: 'SUBJECT_EN', label: 'Subject' },
      { name: 'MARKS', label: 'Marks', type: 'number' },
      { name: 'GRADE', label: 'Grade' },
      { name: 'IS_PUBLISHED', label: 'Published', type: 'checkbox' },
    ],
  },
  galleries: {
    title: 'Photo Galleries',
    columns: ['TITLE_EN', 'TITLE_BN', 'CREATED_AT'],
    fields: [
      { name: 'TITLE_EN', label: 'Title (EN)', required: true },
      { name: 'TITLE_BN', label: 'Title (BN)' },
      { name: 'DESCRIPTION', label: 'Description', type: 'textarea', wide: true },
    ],
  },
  videos: {
    title: 'Videos',
    columns: ['TITLE_EN', 'VIDEO_URL', 'IS_PUBLISHED'],
    fields: [
      { name: 'TITLE_EN', label: 'Title (EN)', required: true },
      { name: 'TITLE_BN', label: 'Title (BN)' },
      { name: 'VIDEO_URL', label: 'Video URL (YouTube/mp4)', required: true },
      { name: 'THUMBNAIL_PATH', label: 'Thumbnail', type: 'image' },
      { name: 'DESCRIPTION', label: 'Description', type: 'textarea', wide: true },
      { name: 'IS_PUBLISHED', label: 'Published', type: 'checkbox' },
    ],
  },
  menus: {
    title: 'Menus',
    columns: ['LABEL_EN', 'LABEL_BN', 'URL', 'SORT_ORDER', 'IS_ACTIVE'],
    fields: [
      { name: 'PARENT_ID', label: 'Parent Menu ID', type: 'number' },
      { name: 'LABEL_EN', label: 'Label (EN)', required: true },
      { name: 'LABEL_BN', label: 'Label (BN)' },
      { name: 'URL', label: 'URL', required: true },
      { name: 'ICON', label: 'Icon' },
      { name: 'SORT_ORDER', label: 'Sort', type: 'number' },
      { name: 'IS_ACTIVE', label: 'Active', type: 'checkbox' },
    ],
  },
  home_sections: {
    title: 'Homepage Sections',
    columns: ['SECTION_KEY', 'TITLE_EN', 'IS_VISIBLE'],
    fields: [
      { name: 'SECTION_KEY', label: 'Section Key', required: true },
      { name: 'TITLE_EN', label: 'Title (EN)' },
      { name: 'TITLE_BN', label: 'Title (BN)' },
      { name: 'CONTENT_EN', label: 'Content (EN)', type: 'textarea', wide: true },
      { name: 'CONTENT_BN', label: 'Content (BN)', type: 'textarea', wide: true },
      { name: 'IMAGE_PATH', label: 'Image', type: 'image' },
      { name: 'SORT_ORDER', label: 'Sort', type: 'number' },
      { name: 'IS_VISIBLE', label: 'Visible', type: 'checkbox' },
    ],
  },
  sliders: {
    title: 'Hero Sliders',
    columns: ['IMAGE_PATH', 'CAPTION_EN', 'SORT_ORDER', 'IS_ACTIVE'],
    fields: [
      { name: 'IMAGE_PATH', label: 'Image', type: 'image', required: true },
      { name: 'CAPTION_EN', label: 'Caption (EN)' },
      { name: 'CAPTION_BN', label: 'Caption (BN)' },
      { name: 'LINK_URL', label: 'Link URL' },
      { name: 'SORT_ORDER', label: 'Sort', type: 'number' },
      { name: 'IS_ACTIVE', label: 'Active', type: 'checkbox' },
    ],
  },
  headmaster: {
    title: 'Headmaster Profile',
    columns: ['NAME_EN', 'NAME_BN', 'IS_CURRENT'],
    fields: [
      { name: 'NAME_EN', label: 'Name (EN)' }, { name: 'NAME_BN', label: 'Name (BN)' },
      { name: 'DESIGNATION_EN', label: 'Designation (EN)' }, { name: 'DESIGNATION_BN', label: 'Designation (BN)' },
      { name: 'PHOTO_PATH', label: 'Photo', type: 'image' },
      { name: 'SIGNATURE_PATH', label: 'Signature', type: 'image' },
      { name: 'MESSAGE_EN', label: 'Message (EN)', type: 'textarea', wide: true },
      { name: 'MESSAGE_BN', label: 'Message (BN)', type: 'textarea', wide: true },
      { name: 'TENURE_START', label: 'Tenure Start', type: 'date' },
      { name: 'TENURE_END', label: 'Tenure End', type: 'date' },
      { name: 'IS_CURRENT', label: 'Current Headmaster', type: 'checkbox' },
    ],
  },
  achievements: {
    title: 'Achievements',
    columns: ['TITLE_EN', 'CATEGORY', 'ACHIEVEMENT_DATE', 'IS_PUBLISHED'],
    fields: [
      { name: 'TITLE_EN', label: 'Title (EN)', required: true },
      { name: 'TITLE_BN', label: 'Title (BN)' },
      { name: 'DESCRIPTION_EN', label: 'Description (EN)', type: 'textarea', wide: true },
      { name: 'DESCRIPTION_BN', label: 'Description (BN)', type: 'textarea', wide: true },
      { name: 'CATEGORY', label: 'Category', type: 'select', options: [
        { value: 'ACADEMIC', label: 'Academic' }, { value: 'SPORTS', label: 'Sports' },
        { value: 'CULTURAL', label: 'Cultural' }, { value: 'OTHER', label: 'Other' }] },
      { name: 'ACHIEVEMENT_DATE', label: 'Date', type: 'date' },
      { name: 'IMAGE_PATH', label: 'Image', type: 'image' },
      { name: 'SORT_ORDER', label: 'Sort', type: 'number' },
      { name: 'IS_PUBLISHED', label: 'Published', type: 'checkbox' },
    ],
  },
  clubs: {
    title: 'Clubs & Societies',
    columns: ['NAME_EN', 'COORDINATOR', 'SORT_ORDER', 'IS_ACTIVE'],
    fields: [
      { name: 'NAME_EN', label: 'Name (EN)', required: true },
      { name: 'NAME_BN', label: 'Name (BN)' },
      { name: 'DESCRIPTION_EN', label: 'Description (EN)', type: 'textarea', wide: true },
      { name: 'DESCRIPTION_BN', label: 'Description (BN)', type: 'textarea', wide: true },
      { name: 'LOGO_PATH', label: 'Logo/Image', type: 'image' },
      { name: 'COORDINATOR', label: 'Coordinator' },
      { name: 'SORT_ORDER', label: 'Sort', type: 'number' },
      { name: 'IS_ACTIVE', label: 'Active', type: 'checkbox' },
    ],
  },
  club_activities: {
    title: 'Club Activities',
    columns: ['CLUB_ID', 'TITLE_EN', 'EVENT_DATE'],
    fields: [
      { name: 'CLUB_ID', label: 'Club', type: 'select', required: true,
        options: async () => (await get<any[]>('/admin/clubs')).map((c: any) => ({ value: c.CLUB_ID, label: c.NAME_EN })) },
      { name: 'TITLE_EN', label: 'Title (EN)', required: true },
      { name: 'TITLE_BN', label: 'Title (BN)' },
      { name: 'DESCRIPTION', label: 'Description', type: 'textarea', wide: true },
      { name: 'EVENT_DATE', label: 'Event Date', type: 'date' },
      { name: 'IMAGE_PATH', label: 'Image', type: 'image' },
    ],
  },
  calendar: {
    title: 'Academic Calendar',
    columns: ['EVENT_DATE', 'TITLE_EN', 'EVENT_TYPE'],
    fields: [
      { name: 'SESSION_ID', label: 'Session', type: 'select',
        options: async () => (await fetch('/api/public/sessions').then(r => r.json())).map((s: any) => ({ value: s.SESSION_ID, label: s.SESSION_NAME })) },
      { name: 'EVENT_DATE', label: 'Date', type: 'date', required: true },
      { name: 'TITLE_EN', label: 'Title (EN)', required: true },
      { name: 'TITLE_BN', label: 'Title (BN)' },
      { name: 'DESCRIPTION', label: 'Description', type: 'textarea', wide: true },
      { name: 'EVENT_TYPE', label: 'Type', type: 'select', options: [
        { value: 'HOLIDAY', label: 'Holiday' }, { value: 'EXAM', label: 'Exam' },
        { value: 'EVENT', label: 'Event' }, { value: 'OTHER', label: 'Other' }] },
    ],
  },
  routines: {
    title: 'Class Routines',
    columns: ['CLASS_ID', 'DAY_OF_WEEK', 'PERIOD', 'SUBJECT_ID', 'TEACHER_ID'],
    fields: [
      { name: 'CLASS_ID', label: 'Class', type: 'select', required: true,
        options: async () => (await fetch('/api/public/classes').then(r => r.json())).map((c: any) => ({ value: c.CLASS_ID, label: c.NAME_EN })) },
      { name: 'SECTION_ID', label: 'Section', type: 'select',
        options: async () => (await fetch('/api/public/sections').then(r => r.json())).map((s: any) => ({ value: s.SECTION_ID, label: `${s.CLASS_NAME} - ${s.SECTION_NAME}` })) },
      { name: 'GROUP_NAME', label: 'Group', type: 'select',
        options: [
          { value: '', label: '— None —' },
          { value: 'SCIENCE', label: 'Science' },
          { value: 'ARTS', label: 'Arts/Humanities' },
        ] },
      { name: 'DAY_OF_WEEK', label: 'Day (0=Sun)', type: 'number', required: true },
      { name: 'PERIOD', label: 'Period', type: 'number', required: true },
      { name: 'START_TIME', label: 'Start' }, { name: 'END_TIME', label: 'End' },
      { name: 'SUBJECT_ID', label: 'Subject', type: 'select',
        options: async () => (await fetch('/api/public/subjects').then(r => r.json())).map((s: any) => ({ value: s.SUBJECT_ID, label: s.NAME_EN })) },
      { name: 'TEACHER_ID', label: 'Teacher', type: 'select',
        options: teacherOptions },
      { name: 'ROOM', label: 'Room' },
    ],
  },
  exam_routines: {
    title: 'Exam Routines',
    columns: ['EXAM_ID', 'CLASS_ID', 'SUBJECT_ID', 'EXAM_DATE'],
    fields: [
      { name: 'EXAM_ID', label: 'Exam', type: 'select', required: true,
        options: async () => (await get<any[]>('/admin/examinations')).map((x: any) => ({ value: x.EXAM_ID, label: x.NAME_EN })) },
      { name: 'CLASS_ID', label: 'Class', type: 'select', required: true,
        options: async () => (await fetch('/api/public/classes').then(r => r.json())).map((c: any) => ({ value: c.CLASS_ID, label: c.NAME_EN })) },
      { name: 'SUBJECT_ID', label: 'Subject', type: 'select',
        options: async () => (await fetch('/api/public/subjects').then(r => r.json())).map((s: any) => ({ value: s.SUBJECT_ID, label: s.NAME_EN })) },
      { name: 'EXAM_DATE', label: 'Date', type: 'date', required: true },
      { name: 'START_TIME', label: 'Start' }, { name: 'END_TIME', label: 'End' },
      { name: 'MAX_MARKS', label: 'Max Marks', type: 'number' },
      { name: 'PASS_MARKS', label: 'Pass Marks', type: 'number' },
    ],
  },
  admission_sessions: {
    title: 'Admission Sessions',
    columns: ['SESSION_NAME', 'START_DATE', 'END_DATE', 'IS_OPEN'],
    fields: [
      { name: 'SESSION_NAME', label: 'Session Name', required: true },
      { name: 'ACADEMIC_SESSION_ID', label: 'Academic Session', type: 'select',
        options: async () => (await fetch('/api/public/sessions').then(r => r.json())).map((s: any) => ({ value: s.SESSION_ID, label: s.SESSION_NAME })) },
      { name: 'START_DATE', label: 'Start Date', type: 'date' },
      { name: 'END_DATE', label: 'End Date', type: 'date' },
      { name: 'CIRCULAR_PATH', label: 'Circular PDF', type: 'image' },
      { name: 'INSTRUCTIONS_EN', label: 'Instructions (EN)', type: 'textarea', wide: true },
      { name: 'INSTRUCTIONS_BN', label: 'Instructions (BN)', type: 'textarea', wide: true },
      { name: 'IS_OPEN', label: 'Open for Applications', type: 'checkbox' },
    ],
  },
  admission_class_settings: {
    title: 'Admission Class Settings',
    columns: ['ADMISSION_SESSION_ID', 'CLASS_ID', 'IS_ENABLED', 'SEATS'],
    fields: [
      { name: 'ADMISSION_SESSION_ID', label: 'Admission Session', type: 'select', required: true,
        options: async () => (await get<any[]>('/admin/admission_sessions')).map((s: any) => ({ value: s.ADMISSION_SESSION_ID, label: s.SESSION_NAME })) },
      { name: 'CLASS_ID', label: 'Class', type: 'select', required: true,
        options: async () => (await fetch('/api/public/classes').then(r => r.json())).map((c: any) => ({ value: c.CLASS_ID, label: c.NAME_EN })) },
      { name: 'SEATS', label: 'Seats', type: 'number' },
      { name: 'ELIGIBILITY', label: 'Eligibility' },
      { name: 'IS_ENABLED', label: 'Enabled', type: 'checkbox' },
    ],
  },
  merit_list: {
    title: 'Admission Merit List',
    columns: ['ADMISSION_SESSION_ID', 'APPLICATION_ID', 'RANK_NO', 'RESULT_STATUS', 'PUBLISHED'],
    fields: [
      { name: 'ADMISSION_SESSION_ID', label: 'Admission Session', type: 'select', required: true,
        options: async () => (await get<any[]>('/admin/admission_sessions')).map((s: any) => ({ value: s.ADMISSION_SESSION_ID, label: s.SESSION_NAME })) },
      { name: 'APPLICATION_ID', label: 'Application ID', type: 'number', required: true },
      { name: 'RANK_NO', label: 'Rank', type: 'number' },
      { name: 'MERIT_SCORE', label: 'Score', type: 'number' },
      { name: 'RESULT_STATUS', label: 'Status', type: 'select', options: [
        { value: 'SELECTED', label: 'Selected' }, { value: 'WAITING', label: 'Waiting' },
        { value: 'NOT_SELECTED', label: 'Not Selected' }] },
      { name: 'PUBLISHED', label: 'Published', type: 'checkbox' },
    ],
  },
  attendance: {
    title: 'Attendance',
    columns: ['STUDENT_ID', 'ATTENDANCE_DATE', 'STATUS'],
    fields: [
      { name: 'STUDENT_ID', label: 'Student ID', type: 'number', required: true },
      { name: 'CLASS_ID', label: 'Class', type: 'select',
        options: async () => (await fetch('/api/public/classes').then(r => r.json())).map((c: any) => ({ value: c.CLASS_ID, label: c.NAME_EN })) },
      { name: 'ATTENDANCE_DATE', label: 'Date', type: 'date', required: true },
      { name: 'STATUS', label: 'Status', type: 'select', required: true, options: [
        { value: 'PRESENT', label: 'Present' }, { value: 'ABSENT', label: 'Absent' }, { value: 'LATE', label: 'Late' }] },
      { name: 'REMARKS', label: 'Remarks' },
    ],
  },
  students: {
    title: 'Students',
    columns: ['ROLL_NUMBER', 'NAME_EN', 'NAME_BN', 'CLASS_ID'],
    fields: [
      { name: 'ADMISSION_ID', label: 'Admission Application', type: 'select',
        options: async () => {
          const r: any = await get('/admin/applications?limit=200');
          return (r?.data || []).map((a: any) => ({ value: a.APPLICATION_ID, label: `${a.APPLICATION_NO || a.APPLICATION_ID} — ${a.STUDENT_NAME_EN || ''}` }));
        } },
      { name: 'ROLL_NUMBER', label: 'Roll Number' },
      { name: 'CLASS_ID', label: 'Class', type: 'select',
        options: async () => (await fetch('/api/public/classes').then(r => r.json())).map((c: any) => ({ value: c.CLASS_ID, label: c.NAME_EN })) },
      { name: 'SECTION_ID', label: 'Section', type: 'select',
        options: async () => (await fetch('/api/public/sections').then(r => r.json())).map((s: any) => ({ value: s.SECTION_ID, label: `${s.CLASS_NAME} - ${s.SECTION_NAME}` })) },
      { name: 'GROUP_NAME', label: 'Group (9-10)', type: 'select',
        options: [
          { value: '', label: '— None —' },
          { value: 'SCIENCE', label: 'Science' },
          { value: 'ARTS', label: 'Arts/Humanities' },
        ] },
      { name: 'OPTIONAL_SUBJECT_ID', label: 'Optional Subject (ONE only)', type: 'select',
        options: async () => (await fetch('/api/public/subjects?optional=1').then(r => r.json())).map((s: any) => ({ value: s.SUBJECT_ID, label: `${s.NAME_EN} (${s.CLASS_ID <= 3 ? '6-8' : '9-10'})` })) },
      { name: 'NAME_EN', label: 'Full Name (EN)', required: true },
      { name: 'NAME_BN', label: 'Name (BN)' },
      { name: 'FATHER_NAME', label: "Father's Name" },
      { name: 'MOTHER_NAME', label: "Mother's Name" },
      { name: 'DATE_OF_BIRTH', label: 'DOB', type: 'date' },
      { name: 'GENDER', label: 'Gender', type: 'select', options: [
        { value: 'MALE', label: 'Male' }, { value: 'FEMALE', label: 'Female' }, { value: 'OTHER', label: 'Other' }] },
      { name: 'BLOOD_GROUP', label: 'Blood Group', type: 'select', options: [
        'A+','A-','B+','B-','AB+','AB-','O+','O-'].map(v => ({ value: v, label: v })) },
      { name: 'RELIGION', label: 'Religion', type: 'select', options: [
        { value: 'ISLAM', label: 'Islam' }, { value: 'HINDUISM', label: 'Hinduism' },
        { value: 'BUDDHISM', label: 'Buddhism' }, { value: 'CHRISTIANITY', label: 'Christianity' },
        { value: 'OTHER', label: 'Other' }] },
      { name: 'MOBILE', label: 'Mobile' },
      { name: 'EMAIL', label: 'Email' },
      { name: 'ADDRESS', label: 'Address', type: 'textarea', wide: true },
      { name: 'PHOTO_PATH', label: 'Photo', type: 'image' },
      { name: 'ADMISSION_DATE', label: 'Admission Date', type: 'date' },
      { name: 'PREVIOUS_SCHOOL', label: 'Previous School' },
      { name: 'IS_ACTIVE', label: 'Active', type: 'checkbox' },
    ],
  },
  guardians: {
    title: 'Guardians',
    columns: ['STUDENT_ID', 'NAME', 'RELATION', 'PHONE'],
    fields: [
      { name: 'STUDENT_ID', label: 'Student ID', type: 'number', required: true },
      { name: 'NAME', label: 'Name', required: true },
      { name: 'RELATION', label: 'Relation' },
      { name: 'PHONE', label: 'Phone' },
      { name: 'EMAIL', label: 'Email' },
      { name: 'ADDRESS', label: 'Address', type: 'textarea', wide: true },
    ],
  },
  settings: {
    title: 'Website Settings',
    columns: ['SETTING_KEY', 'SETTING_VALUE', 'LANG'],
    fields: [
      { name: 'SETTING_KEY', label: 'Key', required: true },
      { name: 'SETTING_VALUE', label: 'Value', type: 'textarea', wide: true },
      { name: 'LANG', label: 'Lang', type: 'select', options: [
        { value: 'en', label: 'English' }, { value: 'bn', label: 'বাংলা' }] },
    ],
  },
};
