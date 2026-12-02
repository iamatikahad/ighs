import { Link } from 'react-router-dom';
import { useLang } from '../contexts/LangContext';
import { useSettings, getSetting } from '../services/settings';
import { SectionHeading } from '../components/ui';
import { GraduationCap, Target, Eye, Building2, BookOpen, ShieldCheck, ArrowRight, MapPin, ListChecks, Image as ImageIcon } from 'lucide-react';

const OBJECTIVES = [
  'Providing quality education',
  "Developing students' intellectual and moral abilities",
  'Building discipline, honesty, and responsibility',
  'Encouraging creativity and critical thinking',
  'Promoting sports and extracurricular activities',
  'Preparing students for higher education',
  'Developing responsible citizens',
];

const RULES = [
  'Attend school regularly and arrive on time.',
  'Wear the prescribed school uniform.',
  'Respect teachers, staff, and fellow students.',
  'Complete homework and assignments on time.',
  'Maintain cleanliness and discipline.',
  'Protect school property.',
  'Avoid bullying and misconduct.',
  'Follow examination rules and school authority instructions.',
];

const FACILITIES = [
  { icon: Building2, title: 'Classrooms', desc: 'Spacious, well-ventilated classrooms for focused learning.' },
  { icon: BookOpen, title: 'Library', desc: 'A growing collection of textbooks and reference books.' },
  { icon: GraduationCap, title: 'Science Facilities', desc: 'Laboratory space supporting physics, chemistry, and biology study.' },
  { icon: Target, title: 'Computer Facilities', desc: 'ICT laboratory for computer education and digital literacy.' },
  { icon: ShieldCheck, title: 'Playground', desc: 'Open sports area for physical education and games.' },
  { icon: Eye, title: 'Other Facilities', desc: 'Administrative offices and student support spaces.' },
];

function useSchool() {
  const { settings } = useSettings();
  return {
    address: getSetting(settings, 'address', 'en') || 'Ganti, Dapunia Union, Pabna Sadar, Pabna, Bangladesh',
    eiin: getSetting(settings, 'eiin', 'en') || '125569',
  };
}

export function SchoolProfile() {
  const { t } = useLang();
  const { address, eiin } = useSchool();
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="page-title">School Profile</h1>
        <p className="mx-auto mt-2 flex items-center justify-center gap-1.5 text-sm text-gray-500">
          <MapPin size={14} className="text-brand-blue" /> {address} • EIIN: {eiin}
        </p>
      </div>
      <section className="card p-6 md:p-8">
        <p className="leading-relaxed text-gray-700">
          Islam Ganti High School is a secondary educational institution located in Ganti, Dapunia Union,
          Pabna Sadar, Pabna, Bangladesh. Established on <strong>1 January 1993</strong>, the school provides
          education up to the secondary level (Classes 6–10) and is dedicated to quality education in a
          disciplined environment. It focuses on the holistic development of students — nurturing academic
          excellence, moral values, and character alongside classroom learning.
        </p>
      </section>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: GraduationCap, t: 'Est. 1993', d: 'Secondary level (Classes 6–10)' },
          { icon: MapPin, t: 'Location', d: address },
          { icon: ShieldCheck, t: 'EIIN', d: eiin },
        ].map(x => (
          <div key={x.t} className="card card-hover p-5 text-center">
            <x.icon className="mx-auto mb-2 text-brand-blue" size={26} />
            <div className="font-bold text-ink">{x.t}</div>
            <div className="text-xs text-gray-500">{x.d}</div>
          </div>
        ))}
      </div>
      <div className="text-center">
        <Link to="/contact" className="btn-primary inline-flex items-center gap-2">{t('contactUs')} <ArrowRight size={16} /></Link>
      </div>
    </div>
  );
}

export function HistoryPage() {
  return (
    <div className="space-y-8">
      <div className="text-center"><h1 className="page-title">History</h1></div>
      <section className="card border-l-4 border-l-brand-gold p-6 md:p-8">
        <p className="leading-relaxed text-gray-700">
          Islam Ganti High School was founded in 1993 to serve the educational needs of the Ganti community
          and surrounding areas of Pabna. From its modest beginnings, the school has grown into an institution
          committed to accessible, quality secondary education. Over the years it has contributed to the
          educational development of the local community, producing graduates who have gone on to higher
          studies and public service. The school remains dedicated to educating future generations with
          integrity, discipline, and a spirit of lifelong learning.
        </p>
      </section>
    </div>
  );
}

export function ObjectivesPage() {
  return (
    <div className="space-y-8">
      <div className="text-center"><h1 className="page-title">Objectives</h1></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {OBJECTIVES.map((o, i) => (
          <div key={i} className="card card-hover flex items-start gap-3 p-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-sm font-bold text-brand-blue">{i + 1}</span>
            <span className="text-sm leading-relaxed text-gray-700">{o}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function VisionMissionPage() {
  return (
    <div className="space-y-8">
      <div className="text-center"><h1 className="page-title">Vision &amp; Mission</h1></div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card border-t-4 border-t-brand-blue p-6 text-center">
          <Eye className="mx-auto mb-3 text-brand-blue" size={32} />
          <h3 className="text-xl font-bold text-brand-blue-dark">Vision</h3>
          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            To become a leading educational institution that develops knowledgeable, skilled, disciplined,
            and responsible citizens.
          </p>
        </div>
        <div className="card border-t-4 border-t-brand-gold p-6 text-center">
          <Target className="mx-auto mb-3 text-brand-gold-dark" size={32} />
          <h3 className="text-xl font-bold text-brand-blue-dark">Mission</h3>
          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            To provide quality education, develop moral values, encourage creativity, and prepare students
            for the challenges of the modern world.
          </p>
        </div>
      </div>
    </div>
  );
}

export function InfrastructurePage() {
  return (
    <div className="space-y-8">
      <div className="text-center"><h1 className="page-title">Infrastructure</h1></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FACILITIES.map(f => (
          <div key={f.title} className="card card-hover group p-5">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-blue/10 transition group-hover:bg-brand-blue group-hover:text-white">
              <f.icon size={22} className="text-brand-blue transition group-hover:text-white" />
            </div>
            <h4 className="font-semibold text-ink">{f.title}</h4>
            <p className="mt-1 text-sm text-gray-500">{f.desc}</p>
          </div>
        ))}
      </div>
      <p className="flex items-center justify-center gap-2 text-xs text-gray-400"><ImageIcon size={13} /> Photos will be added as facilities are documented.</p>
    </div>
  );
}

export function RulesPage() {
  const { t } = useLang();
  return (
    <div className="space-y-8">
      <div className="text-center"><h1 className="page-title">School Rules &amp; Regulations</h1></div>
      <section className="card p-6 md:p-8">
        <ol className="list-decimal space-y-3 pl-6 text-sm leading-relaxed text-gray-700 marker:font-semibold marker:text-brand-blue md:text-base">
          {RULES.map(r => <li key={r}>{r}</li>)}
        </ol>
      </section>
      <div className="text-center">
        <Link to="/contact" className="btn-primary inline-flex items-center gap-2"><ListChecks size={16} /> {t('contactUs')}</Link>
      </div>
    </div>
  );
}

export default function About() { return <SchoolProfile />; }
