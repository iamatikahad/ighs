import { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useLang } from '../contexts/LangContext';
import { useSettings, getSetting } from '../services/settings';
import { Menu, X, Phone, Mail, MapPin, ChevronDown, ChevronRight, ExternalLink } from 'lucide-react';
import { get, assetUrl } from '../services/api';

const NAV = [
  { to: '/', key: 'home' },
  { to: '/about', key: 'about' },
  { to: '/notices', key: 'notices' },
  { to: '/news', key: 'news' },
  { to: '/gallery', key: 'gallery' },
  { to: '/admission', key: 'admission' },
  { to: '/results', key: 'results' },
  { to: '/contact', key: 'contact' },
];

interface MenuItem { MENU_ID: number; PARENT_ID: number | null; LABEL_EN: string; LABEL_BN: string; URL: string }

const EMERGENCY_NUMBERS = [
  { number: '333', label: 'govInfo', labelBn: 'সরকারি তথ্য সেবা' },
  { number: '999', label: 'emergency', labelBn: 'জরুরি সেবা' },
  { number: '102', label: 'fireService', labelBn: 'ফায়ার সার্ভিস' },
];

function EmergencyContact({ lang }: { lang: 'en' | 'bn' }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 rounded bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700 transition"
      >
        <Phone size={12} />
        <span className="hidden sm:inline">{lang === 'bn' ? 'জরুরি সেবা' : 'Emergency'}</span>
        <ChevronDown size={12} className={open ? 'rotate-180' : ''} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 w-64 rounded-lg border bg-white shadow-lg p-3">
          <h4 className="mb-2 text-xs font-semibold text-gray-700">
            {lang === 'bn' ? 'জরুরি সেবা নম্বর' : 'Emergency Contact'}
          </h4>
          <ul className="space-y-2">
            {EMERGENCY_NUMBERS.map((item) => (
              <li key={item.number} className="flex items-center justify-between">
                <span className="text-xs text-gray-600">
                  {lang === 'bn' ? item.labelBn : item.label}
                </span>
                <a
                  href={`tel:${item.number}`}
                  className="flex items-center gap-1 rounded bg-red-50 px-2 py-0.5 text-xs font-bold text-red-700 hover:bg-red-100"
                >
                  {item.number}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="https://www.gov.bd/emergency"
            target="_blank"
            rel="noreferrer"
            className="mt-2 flex items-center justify-center gap-1 rounded bg-blue-50 px-2 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100"
          >
            {lang === 'bn' ? 'সব সেবা দেখুন' : 'See all services'}
            <ExternalLink size={10} />
          </a>
        </div>
      )}
    </div>
  );
}

function useMenus() {
  const [items, setItems] = useState<MenuItem[]>([]);
  useEffect(() => { get<MenuItem[]>('/public/menus').then(setItems).catch(() => {}); }, []);
  return items;
}

export default function PublicLayout() {
  const { lang, setLang, t } = useLang();
  const { settings } = useSettings();
  const menus = useMenus();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  const schoolName = getSetting(settings, 'school_name', lang) || 'Islam Ganti High School';
  const schoolNameBn = getSetting(settings, 'school_name_bn', 'bn') || 'ইসলাম গাঁতী উচ্চ বিদ্যালয়';
  const eiin = getSetting(settings, 'eiin', 'en') || '125569';
  const estYear = getSetting(settings, 'established', 'en') || '1993';
  const phone = getSetting(settings, 'phone', 'en');
  const email = getSetting(settings, 'email', 'en');
  const address = getSetting(settings, 'address', 'en');

  const displayName = lang === 'bn' && schoolNameBn ? schoolNameBn : schoolName;

  const menuItems = menus.length
    ? menus.filter(m => !m.PARENT_ID)
    : NAV.map((n, i) => ({ MENU_ID: i, PARENT_ID: null, LABEL_EN: t(n.key), LABEL_BN: '', URL: n.to }));
  const childrenOf = (id: number) => menus.filter(m => m.PARENT_ID === id);

  const banner = getSetting(settings, 'banner_path', 'en');
  const logo = getSetting(settings, 'logo_path', 'en');

  return (
    <div className="min-h-screen flex flex-col" dir={lang === 'bn' ? 'rtl' : 'ltr'}>
      {/* Header (topbar + main bar stay fixed together) */}
      <header className="sticky top-0 z-40">
        <div className="bg-[#0b3d6e] text-white text-xs">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5">
            <Link to="/" className="flex items-center gap-2.5">
              {logo
                ? <img src={assetUrl(logo)} alt="logo" className="h-9 w-9 rounded-full object-contain" />
                : <img src="/school-logo.png" alt="Islam Ganti High School" className="h-9 w-9 rounded-full object-contain" />}
              <span className="flex flex-col leading-tight">
                <span className="whitespace-nowrap text-sm font-bold text-white bn">{schoolNameBn}</span>
                <span className="whitespace-nowrap text-[11px] font-semibold text-blue-200">{displayName}</span>
              </span>
            </Link>
            <div className="flex items-center gap-4">
              {phone && <span className="hidden items-center gap-1 md:flex"><Phone size={12} /> {phone}</span>}
              {email && <span className="hidden items-center gap-1 lg:flex"><Mail size={12} /> {email}</span>}
            </div>
            <div className="flex items-center gap-3">
              <EmergencyContact lang={lang} />
              <button onClick={() => setLang('en')} className={`px-2 py-0.5 rounded ${lang === 'en' ? 'bg-white text-brand-blue-dark font-bold' : 'opacity-80'}`}>EN</button>
              <button onClick={() => setLang('bn')} className={`px-2 py-0.5 rounded ${lang === 'bn' ? 'bg-white text-brand-blue-dark font-bold' : 'opacity-80'}`}>বাং</button>
            </div>
          </div>
        </div>
        <div className="border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2">
          <nav className="hidden items-center gap-0.5 whitespace-nowrap lg:flex">
            {menuItems.map((m, idx) => {
              const kids = childrenOf(m.MENU_ID);
              const label = lang === 'bn' && m.LABEL_BN ? m.LABEL_BN : m.LABEL_EN;
              if (kids.length) {
                return (
                  <div key={m.MENU_ID} className="group relative">
                    <NavLink to={m.URL} className="block whitespace-nowrap rounded-md px-2.5 py-1.5 text-[13px] font-medium text-gray-700 transition hover:bg-brand-blue/10 hover:text-brand-blue">
                      {label} ▾
                    </NavLink>
                    <div className={`invisible absolute top-full z-50 w-52 rounded-lg border bg-white py-1 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100 ${idx >= menuItems.length - 3 ? 'right-0' : 'left-0'}`}>
                      {kids.map(k => (
                        <NavLink key={k.MENU_ID} to={k.URL}
                          className={({ isActive }) => `block px-4 py-2 text-sm ${isActive ? 'bg-brand-blue/10 text-brand-blue font-medium' : 'text-gray-700 hover:bg-gray-50'}`}>
                          {lang === 'bn' && k.LABEL_BN ? k.LABEL_BN : k.LABEL_EN}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                );
              }
              return (
                <NavLink key={m.MENU_ID} to={m.URL} end={m.URL === '/'}
                  className={({ isActive }) => `whitespace-nowrap rounded-md px-2.5 py-1.5 text-[13px] font-medium transition ${isActive ? 'bg-brand-blue/10 text-brand-blue' : 'text-gray-700 hover:bg-brand-blue/10 hover:text-brand-blue'}`}>
                  {label}
                </NavLink>
              );
            })}
            <Link to="/apply" className="ml-1 whitespace-nowrap rounded-md bg-brand-green px-3 py-1.5 text-[13px] font-semibold text-white transition hover:bg-brand-green-dark">{t('applyNow')}</Link>
            <Link to="/portal" target="_blank" rel="noreferrer" className="whitespace-nowrap rounded-md bg-brand-blue px-3 py-1.5 text-[13px] font-semibold text-white transition hover:bg-brand-blue-dark">{t('portal')}</Link>
          </nav>
          <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <nav className="border-t bg-white px-4 pb-4 lg:hidden">
            {menuItems.map(m => (
              <div key={m.MENU_ID}>
                <NavLink to={m.URL} end={m.URL === '/'} onClick={() => setOpen(false)}
                  className={({ isActive }) => `block rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-brand-blue/10 text-brand-blue' : 'text-gray-700'}`}>
                  {lang === 'bn' && m.LABEL_BN ? m.LABEL_BN : m.LABEL_EN}
                </NavLink>
                {childrenOf(m.MENU_ID).map(k => (
                  <NavLink key={k.MENU_ID} to={k.URL} onClick={() => setOpen(false)}
                    className="block rounded-md py-1.5 pr-3 pl-6 text-sm text-gray-600">
                    {lang === 'bn' && k.LABEL_BN ? k.LABEL_BN : k.LABEL_EN}
                  </NavLink>
                ))}
              </div>
            ))}
            <div className="mt-2 flex gap-2">
              <Link to="/apply" onClick={() => setOpen(false)} className="flex-1 rounded-md bg-brand-green px-3 py-2 text-center text-sm font-semibold text-white">{t('applyNow')}</Link>
              <Link to="/portal" target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className="flex-1 rounded-md bg-brand-blue px-3 py-2 text-center text-sm font-semibold text-white">{t('portal')}</Link>
            </div>
          </nav>
        )}
        </div>
      </header>

      <main className="flex-1">
        {pathname === '/' ? <Outlet /> : <div className="mx-auto max-w-7xl px-4 py-8"><Outlet /></div>}
      </main>

      {/* Footer — gov.bd style */}
      <footer className="bg-[#0b3d6e] text-white">
        <div className="border-b-4 border-brand-gold">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-4">
            <div className="md:col-span-1">
              <div className="mb-3 flex items-center gap-3">
                <img src={assetUrl(logo) || '/school-logo.png'} alt="logo" className="h-14 w-14 rounded-full border-2 border-brand-gold object-contain" />
                <div>
                  <h3 className="text-base font-bold bn leading-tight">{schoolNameBn}</h3>
                  <p className="text-xs font-semibold text-blue-200">{schoolName}</p>
                </div>
              </div>
              <p className="text-xs text-blue-300">EIIN: {eiin} • Est. {estYear}</p>
              <p className="mt-2 text-sm text-blue-200">{getSetting(settings, 'tagline', lang)}</p>
            </div>
            <div>
              <h4 className="mb-3 border-b border-blue-400/40 pb-1.5 text-sm font-bold uppercase tracking-wide text-brand-gold">{t('quickLinks')}</h4>
              <ul className="space-y-1.5 text-sm text-blue-100">
                <li><Link to="/about" className="flex items-center gap-1.5 hover:text-white"><ChevronRight size={12} className="text-brand-gold" /> {t('about')}</Link></li>
                <li><Link to="/admission" className="flex items-center gap-1.5 hover:text-white"><ChevronRight size={12} className="text-brand-gold" /> {t('admission')}</Link></li>
                <li><Link to="/results" className="flex items-center gap-1.5 hover:text-white"><ChevronRight size={12} className="text-brand-gold" /> {t('results')}</Link></li>
                <li><Link to="/notices" className="flex items-center gap-1.5 hover:text-white"><ChevronRight size={12} className="text-brand-gold" /> {t('notices')}</Link></li>
                <li><Link to="/contact" className="flex items-center gap-1.5 hover:text-white"><ChevronRight size={12} className="text-brand-gold" /> {t('contactUs')}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 border-b border-blue-400/40 pb-1.5 text-sm font-bold uppercase tracking-wide text-brand-gold">{t('contactUs')}</h4>
              <ul className="space-y-2 text-sm text-blue-100">
                <li className="flex items-start gap-2"><MapPin size={15} className="mt-0.5 shrink-0 text-brand-gold" />
                  {lang === 'bn' ? 'গাঁতী, দাপুনিয়া ইউনিয়ন, পাবনা সদর, পাবনা, বাংলাদেশ' : (address || 'Ganti, Dapunia Union, Pabna Sadar, Pabna, Bangladesh')}</li>
                {phone && <li className="flex items-center gap-2"><Phone size={15} className="shrink-0 text-brand-gold" /> {phone}</li>}
                {email && <li className="flex items-center gap-2"><Mail size={15} className="shrink-0 text-brand-gold" /> {email}</li>}
                <li className="pt-1 text-xs">
                  {getSetting(settings, 'map_url', 'en')
                    ? <a href={getSetting(settings, 'map_url', 'en')} target="_blank" rel="noreferrer" className="text-blue-300 underline hover:text-white">{lang === 'bn' ? 'ম্যাপে দেখুন' : 'View on Map'}</a>
                    : <span className="text-blue-300/70">{lang === 'bn' ? 'ম্যাপ লোকেশন প্রশাসক কনফিগার করবেন' : 'Map location configurable by admin'}</span>}
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 border-b border-blue-400/40 pb-1.5 text-sm font-bold uppercase tracking-wide text-brand-gold">{lang === 'bn' ? 'গুরুত্বপূর্ণ লিংক' : 'Important Links'}</h4>
              <ul className="space-y-1.5 text-sm text-blue-100">
                <li><Link to="/teachers" className="flex items-center gap-1.5 hover:text-white"><ChevronRight size={12} className="text-brand-gold" /> {lang === 'bn' ? 'শিক্ষকবৃন্দ' : 'Teachers'}</Link></li>
                <li><Link to="/committee" className="flex items-center gap-1.5 hover:text-white"><ChevronRight size={12} className="text-brand-gold" /> {lang === 'bn' ? 'পরিচালনা পর্ষদ' : 'Committee'}</Link></li>
                <li><Link to="/gallery" className="flex items-center gap-1.5 hover:text-white"><ChevronRight size={12} className="text-brand-gold" /> {lang === 'bn' ? 'গ্যালারি' : 'Gallery'}</Link></li>
                <li><Link to="/portal" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-white"><ChevronRight size={12} className="text-brand-gold" /> {lang === 'bn' ? 'শিক্ষার্থী পোর্টাল' : 'Student Portal'}</Link></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="bg-brand-green-dark py-3 text-center text-xs text-green-100">
          © {new Date().getFullYear()} {displayName}. {t('rights')}
        </div>
      </footer>
    </div>
  );
}
