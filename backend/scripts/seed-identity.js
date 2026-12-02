// Seed verified school identity + full bilingual menu tree via admin API.
const BASE = 'http://localhost:4003/api';

const SETTINGS = [
  ['school_name', 'Islam Ganti High School', 'en'],
  ['school_name_bn', 'ইসলাম গাঁতী উচ্চ বিদ্যালয়', 'bn'],
  ['school_name_bn', 'Islam Ganti High School', 'en'],
  ['eiin', '125569', 'en'],
  ['established', '1993', 'en'],
  ['established_bn', '১৯৯৩', 'bn'],
  ['address', 'Ganti, Dapunia Union, Pabna Sadar, Pabna, Bangladesh', 'en'],
  ['address_bn', 'গাঁতী, দাপুনিয়া ইউনিয়ন, পাবনা সদর, পাবনা, বাংলাদেশ', 'bn'],
  ['education_board', 'Rajshahi Education Board', 'en'],
  ['education_board_bn', 'রাজশাহী শিক্ষা বোর্ড', 'bn'],
  ['institution_type', 'Non-Government Secondary School', 'en'],
  ['tagline', 'Nurturing Knowledge, Values and Character', 'en'],
  ['tagline_bn', 'জ্ঞান, মূল্যবোধ ও চরিত্র গঠনে', 'bn'],
];

// [labelEn, labelBn, url, parentLabelEn|null]
const MENUS = [
  ['Home', 'প্রচ্ছদ', '/', null],
  ['About Us', 'আমাদের সম্পর্কে', '/about', null],
  ['School Profile', 'বিদ্যালয়ের পরিচিতি', '/about', 'About Us'],
  ['History', 'বিদ্যালয়ের ইতিহাস', '/history', 'About Us'],
  ['Objectives', 'লক্ষ্য ও উদ্দেশ্য', '/mission', 'About Us'],
  ['Vision & Mission', 'ভিশন ও মিশন', '/mission', 'About Us'],
  ['Infrastructure', 'অবকাঠামো', '/academics', 'About Us'],
  ['School Rules', 'বিদ্যালয়ের নিয়মাবলি', '/about', 'About Us'],
  ['Achievements', 'অর্জন ও সাফল্য', '/news', 'About Us'],
  ['News & Events', 'সংবাদ ও অনুষ্ঠান', '/news', 'About Us'],
  ['Administration', 'প্রশাসন', '/committee', null],
  ['Managing Committee', 'পরিচালনা পর্ষদ', '/committee', 'Administration'],
  ['Headmaster', 'প্রধান শিক্ষক', '/headmaster', 'Administration'],
  ['Former Headmasters', 'প্রাক্তন প্রধান শিক্ষকবৃন্দ', '/headteacher', 'Administration'],
  ['Teachers', 'শিক্ষকবৃন্দ', '/teachers', 'Administration'],
  ['Staff', 'কর্মচারীবৃন্দ', '/teachers', 'Administration'],
  ['Academics', 'একাডেমিক', '/academics', null],
  ['Academic Calendar', 'একাডেমিক ক্যালেন্ডার', '/academics', 'Academics'],
  ['Class Routine', 'শ্রেণি রুটিন', '/academics', 'Academics'],
  ['Syllabus', 'পাঠ্যসূচি', '/academics', 'Academics'],
  ['Book List', 'বইয়ের তালিকা', '/academics', 'Academics'],
  ['Exam Routine', 'পরীক্ষার রুটিন', '/results', 'Academics'],
  ['Exam Results', 'পরীক্ষার ফলাফল', '/results', 'Academics'],
  ['Classes & Sections', 'শ্রেণি ও শাখার তথ্য', '/classes', 'Academics'],
  ['Academic Info', 'শিক্ষা কার্যক্রম', '/academics', 'Academics'],
  ['Admission', 'ভর্তি', '/admission', null],
  ['Admission Notice', 'ভর্তি বিজ্ঞপ্তি', '/admission', 'Admission'],
  ['Online Application', 'অনলাইন ভর্তি আবেদন', '/apply', 'Admission'],
  ['Application Rules', 'আবেদনের নিয়মাবলি', '/admission', 'Admission'],
  ['Application Status', 'আবেদনের অবস্থা', '/admission/track', 'Admission'],
  ['Admission Result', 'ভর্তি পরীক্ষার ফলাফল', '/admission', 'Admission'],
  ['Merit List', 'মেধা তালিকা', '/admission', 'Admission'],
  ['Waiting List', 'অপেক্ষমাণ তালিকা', '/admission', 'Admission'],
  ['Download Application', 'আবেদনপত্র ডাউনলোড', '/apply', 'Admission'],
  ['Co-curricular', 'সহশিক্ষা কার্যক্রম', '/clubs', null],
  ['Sports', 'খেলাধুলা', '/clubs', 'Co-curricular'],
  ['Cultural', 'সাংস্কৃতিক অনুষ্ঠান', '/clubs', 'Co-curricular'],
  ['Scout', 'স্কাউট', '/clubs', 'Co-curricular'],
  ['BNCC', 'বিএনসিসি', '/clubs', 'Co-curricular'],
  ['Educational Tours', 'শিক্ষা সফর', '/clubs', 'Co-curricular'],
  ['Annual Events', 'বার্ষিক অনুষ্ঠান', '/news', 'Co-curricular'],
  ['Competitions', 'বিভিন্ন প্রতিযোগিতা', '/news', 'Co-curricular'],
  ['Clubs & Societies', 'ক্লাব ও সংগঠন', '/clubs', null],
  ['Science Club', 'বিজ্ঞান ক্লাব', '/clubs', 'Clubs & Societies'],
  ['ICT Club', 'আইসিটি ক্লাব', '/clubs', 'Clubs & Societies'],
  ['Debate Club', 'বিতর্ক ক্লাব', '/clubs', 'Clubs & Societies'],
  ['Cultural Club', 'সাংস্কৃতিক ক্লাব', '/clubs', 'Clubs & Societies'],
  ['Sports Club', 'ক্রীড়া ক্লাব', '/clubs', 'Clubs & Societies'],
  ['Math Club', 'গণিত ক্লাব', '/clubs', 'Clubs & Societies'],
  ['English Club', 'ইংরেজি ক্লাব', '/clubs', 'Clubs & Societies'],
  ['Environment Club', 'পরিবেশ ক্লাব', '/clubs', 'Clubs & Societies'],
  ['Reading Club', 'পাঠাগার ক্লাব', '/clubs', 'Clubs & Societies'],
  ['Gallery', 'ফটো গ্যালারি', '/gallery', null],
  ['Photos', 'ছবি', '/gallery', 'Gallery'],
  ['Videos', 'ভিডিও', '/videos', 'Gallery'],
  ['Campus', 'ক্যাম্পাস', '/gallery', 'Gallery'],
  ['Events', 'অনুষ্ঠান', '/gallery', 'Gallery'],
  ['Sports Gallery', 'খেলাধুলা', '/gallery', 'Gallery'],
  ['Student Corner', 'শিক্ষার্থী কর্নার', '/portal', null],
  ['Student Login', 'শিক্ষার্থী লগইন', '/portal', 'Student Corner'],
  ['Profile', 'শিক্ষার্থীর প্রোফাইল', '/portal', 'Student Corner'],
  ['Attendance', 'উপস্থিতি', '/portal', 'Student Corner'],
  ['Results', 'পরীক্ষার ফলাফল', '/portal', 'Student Corner'],
  ['Class Routine', 'ক্লাস রুটিন', '/portal', 'Student Corner'],
  ['Notices', 'নোটিশ', '/portal', 'Student Corner'],
  ['Contact', 'যোগাযোগ', '/contact', null],
];

async function main() {
  const login = await fetch(`${BASE}/admin/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'ChangeMe123!' }),
  }).then(r => r.json());
  const token = login.token;
  const H = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  // settings (skip duplicates)
  const existing = await fetch(`${BASE}/admin/settings?limit=500`, { headers: H }).then(r => r.json());
  const keys = new Set((existing.data || existing || []).map((s) => `${s.SETTING_KEY}|${s.LANG}`));
  for (const [k, v, lang] of SETTINGS) {
    if (keys.has(`${k}|${lang}`)) continue;
    const r = await fetch(`${BASE}/admin/settings`, { method: 'POST', headers: H, body: JSON.stringify({ SETTING_KEY: k, SETTING_VALUE: v, LANG: lang }) });
    if (!r.ok) console.log('settings fail', k, await r.text());
  }

  // clear existing menus then insert tree
  const menus = await fetch(`${BASE}/admin/menus?limit=500`, { headers: H }).then(r => r.json());
  for (const m of menus.data || menus || []) {
    await fetch(`${BASE}/admin/menus/${m.MENU_ID}`, { method: 'DELETE', headers: H });
  }
  const idOf = new Map();
  let order = 0;
  for (const [en, bn, url, parent] of MENUS) {
    const body = { LABEL_EN: en, LABEL_BN: bn, URL: url, SORT_ORDER: order++, IS_ACTIVE: 1 };
    if (parent && idOf.has(parent)) body.PARENT_ID = idOf.get(parent);
    const r = await fetch(`${BASE}/admin/menus`, { method: 'POST', headers: H, body: JSON.stringify(body) });
    const j = await r.json();
    if (!r.ok) { console.log('menu fail', en, j); continue; }
    if (!parent) idOf.set(en, j.id);
  }
  console.log('seeded', MENUS.length, 'menus,', SETTINGS.length, 'settings');
}
main().catch(e => { console.error(e); process.exit(1); });
