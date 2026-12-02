import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type Lang = 'en' | 'bn';

const dict: Record<Lang, Record<string, string>> = {
  en: {
    home: 'Home', about: 'About Us', history: 'History', mission: 'Mission & Vision',
    headteacher: "Head Teacher's Message", committee: 'Managing Committee',
    teachers: 'Teachers & Staff', academics: 'Academics', classes: 'Classes',
    admission: 'Admission', apply: 'Apply Online', notices: 'Notice Board',
    news: 'News & Events', gallery: 'Photo Gallery', videos: 'Video Gallery',
    results: 'Results', portal: 'Student Portal', contact: 'Contact Us',
    privacy: 'Privacy Policy', login: 'Admin Login', readMore: 'Read More',
    viewAll: 'View All', search: 'Search', submit: 'Submit', back: 'Back',
    download: 'Download', pinned: 'Pinned', published: 'Published',
    noData: 'No records found', welcome: 'Welcome to',
    heroTitle: 'Empowering Education for a Better Tomorrow',
    heroSub: 'Islam Ganti High School — nurturing knowledge, values and character.',
    admissionsOpen: 'Admissions Open', contactUs: 'Contact Us',
    trackApp: 'Track Application', appNo: 'Application Number',
    latestNotices: 'Latest Notices', latestNews: 'News & Events',
    quickLinks: 'Quick Links', followUs: 'Follow Us',
    rights: 'All rights reserved.', designed: 'Designed for',
    govInfo: 'Gov Info & Services', emergency: 'Emergency Services',
    fireService: 'Fire Service Hotline', applyNow: 'Apply Now',
    welcomeTo: 'Welcome to', aboutSchool: 'About Our School',
    headmasterMessage: "Headmaster's Message", academicsInfo: 'Academics',
    teachersStaff: 'Teachers & Staff', newsEvents: 'News & Events',
    galleryPreview: 'Photo Gallery', latestNotice: 'Latest Notice',
    admissionInfo: 'Admission Information', estLabel: 'Establishment',
    eiinLabel: 'EIIN', noticeTicker: 'Notice', readMessage: 'Read Message',
  },
  bn: {
    home: 'হোম', about: 'আমাদের সম্পর্কে', history: 'ইতিহাস', mission: 'লক্ষ্য ও উদ্দেশ্য',
    headteacher: 'প্রধান শিক্ষকের বার্তা', committee: 'ব্যবস্থাপনা কমিটি',
    teachers: 'শিক্ষক ও কর্মচারী', academics: 'একাডেমিক', classes: 'শ্রেণি',
    admission: 'ভর্তি', apply: 'অনলাইন আবেদন', notices: 'নোটিশ বোর্ড',
    news: 'সংবাদ ও অনুষ্ঠান', gallery: 'ছবি গ্যালারি', videos: 'ভিডিও গ্যালারি',
    results: 'ফলাফল', portal: 'শিক্ষার্থী পোর্টাল', contact: 'যোগাযোগ',
    privacy: 'গোপনীয়তা নীতি', login: 'অ্যাডমিন লগইন', readMore: 'আরও পড়ুন',
    viewAll: 'সব দেখুন', search: 'খুঁজুন', submit: 'জমা দিন', back: 'ফিরে যান',
    download: 'ডাউনলোড', pinned: 'পিন করা', published: 'প্রকাশিত',
    noData: 'কোনো রেকর্ড পাওয়া যায়নি', welcome: 'স্বাগতম',
    heroTitle: 'একটি উজ্জ্বল ভবিষ্যতের জন্য শিক্ষা',
    heroSub: 'ইসলাম গাঁটি উচ্চ বিদ্যালয় — জ্ঞান, মূল্যবোধ ও চরিত্র গঠনে',
    admissionsOpen: 'ভর্তি চলছে', contactUs: 'যোগাযোগ করুন',
    trackApp: 'আবেদনের অবস্থা দেখুন', appNo: 'আবেদন নম্বর',
    latestNotices: 'সর্বশেষ নোটিশ', latestNews: 'সংবাদ ও অনুষ্ঠান',
    quickLinks: 'দ্রুত লিংক', followUs: 'আমাদের অনুসরণ করুন',
    rights: 'সর্বস্বত্ব সংরক্ষিত।', designed: 'প্রণয়ন',
    govInfo: 'সরকারি তথ্য সেবা', emergency: 'জরুরি সেবা',
    fireService: 'ফায়ার সার্ভিস', applyNow: 'এখনই আবেদন করুন',
    welcomeTo: 'স্বাগতম', aboutSchool: 'আমাদের বিদ্যালয়',
    headmasterMessage: 'প্রধান শিক্ষকের বার্তা', academicsInfo: 'একাডেমিক',
    teachersStaff: 'শিক্ষক ও কর্মচারী', newsEvents: 'সংবাদ ও অনুষ্ঠান',
    galleryPreview: 'ছবি গ্যালারি', latestNotice: 'সর্বশেষ নোটিশ',
    admissionInfo: 'ভর্তি তথ্য', estLabel: 'প্রতিষ্ঠিত',
    eiinLabel: 'EIIN', noticeTicker: 'নোটিশ', readMessage: 'বার্তা পড়ুন',
  },
};

interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: string) => string;
  dir: 'ltr' | 'rtl';
}

const Ctx = createContext<LangCtx>({ lang: 'en', setLang: () => {}, t: (k) => k, dir: 'ltr' });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>((localStorage.getItem('igs_lang') as Lang) || 'bn');
  const setLang = (l: Lang) => { setLangState(l); localStorage.setItem('igs_lang', l); };
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const t = (k: string) => dict[lang][k] ?? dict.en[k] ?? k;
  return <Ctx.Provider value={{ lang, setLang, t, dir: lang === 'bn' ? 'rtl' : 'ltr' }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
