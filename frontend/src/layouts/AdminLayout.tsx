import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard, FileText, Newspaper, Users, UserCog, Images, Video,
  ClipboardList, Mail, Settings, LogOut, GraduationCap, BookOpen,
  ClipboardCheck, Building2, Layers, History, Wallet,
} from 'lucide-react';

const MENU = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/notices', icon: FileText, label: 'Notices', resource: 'notices' },
  { to: '/admin/news', icon: Newspaper, label: 'News & Events', resource: 'news' },
  { to: '/admin/teachers', icon: Users, label: 'Teachers', resource: 'teachers' },
  { to: '/admin/staff', icon: Users, label: 'Staff', resource: 'staff' },
  { to: '/admin/committee', icon: Building2, label: 'Committee', resource: 'committee' },
  { to: '/admin/classes', icon: GraduationCap, label: 'Classes', resource: 'classes' },
  { to: '/admin/subjects', icon: BookOpen, label: 'Subjects', resource: 'subjects' },
  { to: '/admin/sections', icon: BookOpen, label: 'Sections', resource: 'sections' },
  { to: '/admin/class-teachers', icon: Users, label: 'Class Teachers', resource: 'class_teachers' },
  { to: '/admin/fee-definitions', icon: Wallet, label: 'Fee Definitions', resource: 'fee_definitions' },
  { to: '/admin/fee-payments', icon: Wallet, label: 'Payments', resource: 'fee_payments' },
  { to: '/admin/sessions', icon: History, label: 'Sessions', resource: 'sessions' },
  { to: '/admin/examinations', icon: ClipboardCheck, label: 'Examinations', resource: 'examinations' },
  { to: '/admin/results', icon: Layers, label: 'Results', resource: 'results' },
  { to: '/admin/galleries', icon: Images, label: 'Galleries', resource: 'galleries' },
  { to: '/admin/videos', icon: Video, label: 'Videos', resource: 'videos' },
  { to: '/admin/settings', icon: Settings, label: 'Settings', resource: 'settings' },
  { to: '/admin/pages', icon: FileText, label: 'Pages', resource: 'pages' },
  { to: '/admin/menus', icon: Layers, label: 'Menus', resource: 'menus' },
  { to: '/admin/home-sections', icon: LayoutDashboard, label: 'Home Sections', resource: 'home_sections' },
  { to: '/admin/sliders', icon: Images, label: 'Sliders', resource: 'sliders' },
  { to: '/admin/headmaster', icon: Users, label: 'Headmaster', resource: 'headmaster' },
  { to: '/admin/achievements', icon: ClipboardCheck, label: 'Achievements', resource: 'achievements' },
  { to: '/admin/clubs', icon: Users, label: 'Clubs', resource: 'clubs' },
  { to: '/admin/club-activities', icon: BookOpen, label: 'Club Activities', resource: 'club_activities' },
  { to: '/admin/calendar', icon: History, label: 'Calendar', resource: 'calendar' },
  { to: '/admin/routines', icon: BookOpen, label: 'Routines', resource: 'routines' },
  { to: '/admin/exam-routines', icon: ClipboardCheck, label: 'Exam Routines', resource: 'exam_routines' },
  { to: '/admin/students', icon: GraduationCap, label: 'Students', resource: 'students' },
  { to: '/admin/guardians', icon: Users, label: 'Guardians', resource: 'guardians' },
  { to: '/admin/attendance', icon: ClipboardList, label: 'Attendance', resource: 'attendance' },
  { to: '/admin/applications', icon: ClipboardList, label: 'Applications' },
  { to: '/admin/admission-sessions', icon: History, label: 'Admission Sessions', resource: 'admission_sessions' },
  { to: '/admin/admission-class-settings', icon: Layers, label: 'Class Settings', resource: 'admission_class_settings' },
  { to: '/admin/merit-list', icon: Layers, label: 'Merit List', resource: 'merit_list' },
  { to: '/admin/messages', icon: Mail, label: 'Messages' },
  { to: '/admin/users', icon: UserCog, label: 'Users' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      <aside className="hidden h-full w-60 shrink-0 flex-col bg-brand-blue-dark text-white md:flex">
        <div className="border-b border-blue-900 p-4">
          <div className="font-bold">Islam Ganti HS</div>
          <div className="text-xs text-blue-300">Admin Panel</div>
        </div>
        <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
          {MENU.map(m => (
            <NavLink key={m.to} to={m.to} end={m.end}
              className={({ isActive }) => `mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-white/15 font-semibold' : 'text-blue-100 hover:bg-white/10'}`}>
              <m.icon size={16} /> {m.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-blue-900 p-3 text-xs text-blue-300">
          {user?.fullName}<br />
          <button onClick={() => { logout(); nav('/admin/login'); }} className="mt-2 flex items-center gap-1 text-red-300 hover:text-red-200">
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b bg-white px-6 py-3 md:hidden">
          <span className="font-bold text-brand-blue-dark">Admin</span>
          <button onClick={() => { logout(); nav('/admin/login'); }} className="text-sm text-red-600">Logout</button>
        </header>
        <main className="flex-1 overflow-y-auto overscroll-contain p-6"><Outlet /></main>
      </div>
    </div>
  );
}
