import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../contexts/LangContext';
import { useSettings, getSetting } from '../services/settings';
import { get, assetUrl } from '../services/api';
import { ChevronLeft, ChevronRight, ArrowRight, GraduationCap, Users, BookOpen, Images, Newspaper, Phone, Mail } from 'lucide-react';
import { SectionHeading, NoticeTicker } from '../components/ui';

function stripHtml(html?: string) {
  return (html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export default function Home() {
  const { lang, t } = useLang();
  const { settings } = useSettings();
  const [notices, setNotices] = useState<any[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [slides, setSlides] = useState<any[]>([]);
  const [slide, setSlide] = useState(0);
  const [headmaster, setHeadmaster] = useState<any>(null);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [about, setAbout] = useState<any>(null);
  const [gallery, setGallery] = useState<any>(null);

  useEffect(() => {
    get('/public/notices').then((r: any[]) => setNotices(r.slice(0, 5))).catch(() => {});
    get('/public/news').then((r: any[]) => setNews(r.slice(0, 3))).catch(() => {});
    get('/public/homepage').then((h: any) => setSlides(h.sliders || [])).catch(() => {});
    get('/public/headmaster').then((r: any[]) => setHeadmaster(r[0] || null)).catch(() => {});
    get('/public/teachers').then(setTeachers).catch(() => {});
    get('/public/classes').then(setClasses).catch(() => {});
    get('/public/pages/about').then(setAbout).catch(() => {});
    get('/public/galleries').then((g: any[]) => setGallery(g[0] || null)).catch(() => {});
  }, []);

  useEffect(() => {
    if (slides.length < 2) return;
    const id = setInterval(() => setSlide(s => (s + 1) % slides.length), 6000);
    return () => clearInterval(id);
  }, [slides.length]);

  const name = getSetting(settings, 'school_name', lang);
  const nameBn = getSetting(settings, 'school_name_bn', 'bn') || 'ইসলাম গাঁতী উচ্চ বিদ্যালয়';
  const display = lang === 'bn' && nameBn ? nameBn : name;
  const banner = assetUrl(getSetting(settings, 'banner_path', 'en'));
  const aboutText = about ? stripHtml(lang === 'bn' ? about.BODY_BN : about.BODY_EN) : '';
  const hmName = headmaster ? (lang === 'bn' && headmaster.NAME_BN ? headmaster.NAME_BN : headmaster.NAME_EN) : '';
  const hmDesig = headmaster ? (lang === 'bn' && headmaster.DESIGNATION_BN ? headmaster.DESIGNATION_BN : headmaster.DESIGNATION_EN) : '';
  const hmMsg = headmaster ? stripHtml(lang === 'bn' ? headmaster.MESSAGE_BN : headmaster.MESSAGE_EN) : '';

  const quickLinks = [
    { to: '/about', label: t('about'), icon: BookOpen },
    { to: '/teachers', label: t('teachers'), icon: Users },
    { to: '/academics', label: t('academics'), icon: GraduationCap },
    { to: '/gallery', label: t('gallery'), icon: Images },
    { to: '/news', label: t('news'), icon: Newspaper },
    { to: '/results', label: t('results'), icon: ArrowRight },
  ];

  return (
    <div>
      {/* Hero slider */}
      <section className="relative h-[380px] overflow-hidden bg-brand-blue-dark md:h-[500px]">
        {slides.length === 0 ? (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand-blue-dark via-brand-blue to-brand-green text-white"
            style={banner ? { backgroundImage: `linear-gradient(rgba(16,75,54,.72), rgba(15,74,52,.72)), url(${banner})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}>
            <div className="px-4 text-center">
              <div className="bn mb-2 text-2xl text-brand-gold-light md:text-3xl">{nameBn}</div>
              <h1 className="text-3xl font-bold md:text-5xl">{display}</h1>
              <p className="mx-auto mt-4 max-w-2xl text-lg text-emerald-100">{t('heroSub')}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link to="/admission" className="btn-gold">{t('admission')}</Link>
                <Link to="/apply" className="btn bg-white text-brand-blue-dark hover:bg-mist">{t('applyNow')}</Link>
              </div>
            </div>
          </div>
        ) : slides.map((s, i) => (
          <div key={s.SLIDER_ID} className={`absolute inset-0 transition-opacity duration-700 ${i === slide ? 'opacity-100' : 'opacity-0'}`}
            style={{ backgroundImage: `linear-gradient(rgba(16,75,54,.6), rgba(16,75,54,.6)), url(${assetUrl(s.IMAGE_PATH)})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
          </div>
        ))}
        {slides.length > 1 && (<>
          <button aria-label="previous" onClick={() => setSlide(s => (s - 1 + slides.length) % slides.length)}
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 text-brand-blue-dark hover:bg-white"><ChevronLeft /></button>
          <button aria-label="next" onClick={() => setSlide(s => (s + 1) % slides.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 text-brand-blue-dark hover:bg-white"><ChevronRight /></button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {slides.map((_, i) => (
              <button key={i} aria-label={`slide ${i + 1}`} onClick={() => setSlide(i)}
                className={`h-2.5 w-2.5 rounded-full ${i === slide ? 'bg-brand-gold' : 'bg-white/50'}`} />
            ))}
          </div>
        </>)}
      </section>

      {/* Notice ticker */}
      <NoticeTicker
        label={t('noticeTicker')}
        items={notices.map(n => ({
          id: n.NOTICE_ID,
          title: (n.IS_PINNED === 1 ? '📌 ' : '') + (lang === 'bn' && n.TITLE_BN ? n.TITLE_BN : n.TITLE_EN),
          to: '/notices',
        }))}
      />

      {/* Welcome + About */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="card border-l-4 border-l-brand-gold p-6 lg:col-span-2">
            <SectionHeading title={`${t('welcomeTo')} ${display}`} align="left" />
            <p className="bn text-lg font-medium text-brand-blue-dark">{nameBn}</p>
            <p className="mt-3 leading-relaxed text-gray-700">
              {aboutText ? `${aboutText.slice(0, 400)}${aboutText.length > 400 ? '…' : ''}` : t('heroSub')}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/about" className="btn-outline">{t('about')}</Link>
              <Link to="/contact" className="btn-outline">{t('contactUs')}</Link>
            </div>
          </div>

          {/* Headmaster's message */}
          <div className="card flex flex-col items-center p-6 text-center">
            <SectionHeading title={t('headmasterMessage')} align="center" />
            {headmaster?.PHOTO_PATH ? (
              <img src={assetUrl(headmaster.PHOTO_PATH)} alt={hmName} className="h-24 w-24 rounded-full border-4 border-brand-gold-light object-cover" />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-brand-gold-light bg-brand-blue text-3xl font-bold text-white">
                {hmName ? hmName.charAt(0) : 'প্র'}
              </div>
            )}
            {hmName && <div className="mt-3 font-bold text-ink bn">{hmName}</div>}
            {hmDesig && <div className="text-xs text-gray-500">{hmDesig}</div>}
            {hmMsg && <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-gray-600">{hmMsg}</p>}
            <Link to="/headmaster" className="btn-outline mt-4 !px-4 !py-1.5 text-xs">{t('readMessage')}</Link>
          </div>
        </div>
      </section>

      {/* Admission banner */}
      <section className="mx-auto max-w-7xl px-4 pb-4">
        <div className="card flex flex-col items-center justify-between gap-4 border-brand-gold/50 bg-gradient-to-r from-brand-blue/5 to-brand-gold-light/40 p-6 sm:flex-row">
          <div>
            <h2 className="text-xl font-bold text-brand-blue-dark bn">
              {lang === 'bn' ? 'ষষ্ঠ থেকে দশম শ্রেণিতে অনলাইন ভর্তি আবেদন' : 'Online Admission — Class 6 to Class 10'}
            </h2>
            <p className="mt-1 text-sm text-gray-600">{t('admissionInfo')} — {lang === 'bn' ? 'এখনই আবেদন করুন' : 'Apply now for the new academic session'}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/apply" className="btn-primary">{t('applyNow')}</Link>
            <Link to="/admission" className="btn-gold">{t('admission')}</Link>
            <Link to="/admission/track" className="btn-outline">{lang === 'bn' ? 'আবেদনের অবস্থা' : 'Track Status'}</Link>
          </div>
        </div>
      </section>

      {/* Academics strip */}
      {classes.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10">
          <SectionHeading title={t('academicsInfo')} linkTo="/academics" linkLabel={t('viewAll')} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {classes.slice(0, 5).map(c => (
              <Link key={c.CLASS_ID} to={`/class/${c.CLASS_ID}`} className="card card-hover p-4 text-center">
                <GraduationCap className="mx-auto mb-2 text-brand-blue" size={26} />
                <div className="font-bold text-brand-blue-dark bn">{lang === 'bn' && c.NAME_BN ? c.NAME_BN : c.NAME_EN}</div>
                <div className="text-xs text-gray-500">{c.CLASS_CODE}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Notices + News */}
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-2">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b-2 border-brand-gold/50 bg-paper px-6 py-4">
            <h2 className="flex items-center gap-2 font-bold text-brand-blue-dark"><Newspaper size={18} className="text-brand-gold-dark" /> {t('latestNotices')}</h2>
            <Link to="/notices" className="text-sm font-medium text-brand-blue hover:underline">{t('viewAll')}</Link>
          </div>
          <ul className="divide-y divide-mist p-2">
            {notices.length === 0 && <li className="p-4 text-sm text-gray-500">{t('noData')}</li>}
            {notices.map(n => (
              <li key={n.NOTICE_ID} className="flex items-start gap-3 rounded-lg px-4 py-3 hover:bg-paper">
                <span className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-brand-gold" />
                <div className="min-w-0">
                  <Link to="/notices" className="block truncate text-sm font-medium text-ink hover:text-brand-blue">
                    {n.IS_PINNED === 1 && <span className="mr-1 rounded bg-red-100 px-1.5 py-0.5 text-xs text-red-700">{t('pinned')}</span>}
                    {lang === 'bn' && n.TITLE_BN ? n.TITLE_BN : n.TITLE_EN}
                  </Link>
                  <div className="text-xs text-gray-400">{n.PUBLISH_DATE?.slice(0, 10)}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b-2 border-brand-gold/50 bg-paper px-6 py-4">
            <h2 className="flex items-center gap-2 font-bold text-brand-blue-dark"><Newspaper size={18} className="text-brand-gold-dark" /> {t('newsEvents')}</h2>
            <Link to="/news" className="text-sm font-medium text-brand-blue hover:underline">{t('viewAll')}</Link>
          </div>
          <ul className="divide-y divide-mist p-2">
            {news.length === 0 && <li className="p-4 text-sm text-gray-500">{t('noData')}</li>}
            {news.map(n => (
              <li key={n.NEWS_ID} className="flex items-start gap-3 rounded-lg px-4 py-3 hover:bg-paper">
                <span className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-brand-gold" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-ink">
                    {lang === 'bn' && n.TITLE_BN ? n.TITLE_BN : n.TITLE_EN}
                  </div>
                  <div className="text-xs text-gray-400">{n.CREATED_AT?.slice(0, 10)}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Teachers strip */}
      {teachers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10">
          <SectionHeading title={t('teachersStaff')} linkTo="/teachers" linkLabel={t('viewAll')} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {teachers.slice(0, 4).map(tc => (
              <div key={tc.TEACHER_ID} className="card card-hover flex flex-col items-center gap-3 p-5 text-center">
                {tc.PHOTO_PATH ? (
                  <img src={assetUrl(tc.PHOTO_PATH)} alt={tc.NAME_EN} className="h-28 w-28 rounded-2xl border-2 border-brand-gold-light object-cover" />
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-2xl bg-brand-blue text-3xl font-bold text-white">
                    {(lang === 'bn' && tc.NAME_BN ? tc.NAME_BN : tc.NAME_EN)?.charAt(0)}
                  </div>
                )}
                <div>
                  <div className="font-bold text-ink bn">{lang === 'bn' && tc.NAME_BN ? tc.NAME_BN : tc.NAME_EN}</div>
                  <div className="text-xs text-gray-500">{tc.DESIGNATION}</div>
                  {tc.QUALIFICATION && <div className="text-xs text-gray-400">{tc.QUALIFICATION}</div>}
                </div>
                {(tc.PHONE || tc.EMAIL) && (
                  <div className="w-full space-y-1 border-t border-mist pt-3 text-xs">
                    {tc.PHONE && <div className="flex items-center justify-center gap-1.5 text-gray-600"><Phone size={12} className="text-brand-blue" />{tc.PHONE}</div>}
                    {tc.EMAIL && <div className="flex items-center justify-center gap-1.5 truncate text-gray-600"><Mail size={12} className="shrink-0 text-brand-blue" /><span className="truncate">{tc.EMAIL}</span></div>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery preview */}
      {gallery?.IMAGES?.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10">
          <SectionHeading title={t('galleryPreview')} linkTo="/gallery" linkLabel={t('viewAll')} />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {gallery.IMAGES.slice(0, 4).map((img: any) => (
              <Link key={img.IMAGE_ID} to="/gallery" className="card overflow-hidden card-hover">
                <img src={assetUrl(img.IMAGE_PATH)} alt={img.CAPTION_EN || ''} className="h-40 w-full object-cover" loading="lazy" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Quick links */}
      <section className="mt-6 bg-paper py-12">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading title={t('quickLinks')} align="center" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {quickLinks.map(c => (
              <Link key={c.to} to={c.to} className="card card-hover flex flex-col items-center gap-2 p-5 text-center">
                <c.icon size={24} className="text-brand-blue" />
                <span className="text-sm font-semibold text-brand-blue-dark bn">{c.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
