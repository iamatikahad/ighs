import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LangProvider } from './contexts/LangContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import Home from './pages/Home';
import About, { HistoryPage, ObjectivesPage, VisionMissionPage, InfrastructurePage, RulesPage } from './pages/About';
import InfoPage from './pages/InfoPage';
import ClassSubjects from './pages/ClassSubjects';
import CmsPage from './components/CmsPage';
import Notices from './pages/Notices';
import News from './pages/News';
import Gallery from './pages/Gallery';
import Videos from './pages/Videos';
import Results from './pages/Results';
import Apply from './pages/Apply';
import Contact from './pages/Contact';
import Portal from './pages/Portal';
import DemoPortal from './pages/DemoPortal';
import Teachers from './pages/Teachers';
import Committee from './pages/Committee';
import Academics from './pages/Academics';
import AdminLogin from './admin/Login';
import Dashboard from './admin/Dashboard';
import ResourcePage from './admin/ResourcePage';
import Applications from './admin/Applications';
import Messages from './admin/Messages';
import Users from './admin/Users';
import PagesAdmin from './admin/PagesAdmin';
import GalleriesAdmin from './admin/GalleriesAdmin';
import SettingsPage from './admin/SettingsPage';
import Headmaster from './pages/Headmaster';
import Clubs from './pages/Clubs';
import Admission from './pages/Admission';
import Track from './pages/Track';

function RequireAuth({ children }: { children: JSX.Element }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/admin/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <LangProvider>
        <AuthProvider>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="history" element={<HistoryPage />} />
              <Route path="mission" element={<VisionMissionPage />} />
              <Route path="objectives" element={<ObjectivesPage />} />
              <Route path="vision-mission" element={<VisionMissionPage />} />
              <Route path="infrastructure" element={<InfrastructurePage />} />
              <Route path="rules" element={<RulesPage />} />
              <Route path="p/:slug" element={<InfoPage />} />
              <Route path="class/:classId" element={<ClassSubjects />} />
              <Route path="headteacher" element={<CmsPage />} />
              <Route path="headmaster" element={<Headmaster />} />
              <Route path="clubs" element={<Clubs />} />
              <Route path="committee" element={<Committee />} />
              <Route path="teachers" element={<Teachers />} />
              <Route path="academics" element={<Academics />} />
              <Route path="classes" element={<Academics />} />
              <Route path="admission" element={<Admission />} />
              <Route path="admission/track" element={<Track />} />
              <Route path="apply" element={<Apply />} />
              <Route path="notices" element={<Notices />} />
              <Route path="news" element={<News />} />
              <Route path="gallery" element={<Gallery />} />
              <Route path="videos" element={<Videos />} />
              <Route path="results" element={<Results />} />
              <Route path="portal" element={<Portal />} />
              <Route path="demo-portal" element={<DemoPortal />} />
              <Route path="contact" element={<Contact />} />
              <Route path="privacy" element={<CmsPage />} />
              <Route path="*" element={<CmsPage />} />
            </Route>

            <Route path="admin/login" element={<AdminLogin />} />
            <Route path="admin" element={<RequireAuth><AdminLayout /></RequireAuth>}>
              <Route index element={<Dashboard />} />
              <Route path="notices" element={<ResourcePage resource="notices" />} />
              <Route path="news" element={<ResourcePage resource="news" />} />
              <Route path="teachers" element={<ResourcePage resource="teachers" />} />
              <Route path="staff" element={<ResourcePage resource="staff" />} />
              <Route path="committee" element={<ResourcePage resource="committee" />} />
              <Route path="classes" element={<ResourcePage resource="classes" />} />
              <Route path="subjects" element={<ResourcePage resource="subjects" />} />
              <Route path="sections" element={<ResourcePage resource="sections" />} />
              <Route path="class-teachers" element={<ResourcePage resource="class_teachers" />} />
              <Route path="fee-definitions" element={<ResourcePage resource="fee_definitions" />} />
              <Route path="fee-payments" element={<ResourcePage resource="fee_payments" />} />
              <Route path="sessions" element={<ResourcePage resource="sessions" />} />
              <Route path="examinations" element={<ResourcePage resource="examinations" />} />
              <Route path="results" element={<ResourcePage resource="results" />} />
              <Route path="videos" element={<ResourcePage resource="videos" />} />
              <Route path="galleries" element={<GalleriesAdmin />} />
              <Route path="settings" element={<><SettingsPage /><ResourcePage resource="settings" /></>} />
              <Route path="pages" element={<PagesAdmin />} />
              <Route path="applications" element={<Applications />} />
              <Route path="messages" element={<Messages />} />
              <Route path="users" element={<Users />} />
              <Route path="menus" element={<ResourcePage resource="menus" />} />
              <Route path="home-sections" element={<ResourcePage resource="home_sections" />} />
              <Route path="sliders" element={<ResourcePage resource="sliders" />} />
              <Route path="headmaster" element={<ResourcePage resource="headmaster" />} />
              <Route path="achievements" element={<ResourcePage resource="achievements" />} />
              <Route path="clubs" element={<ResourcePage resource="clubs" />} />
              <Route path="club-activities" element={<ResourcePage resource="club_activities" />} />
              <Route path="calendar" element={<ResourcePage resource="calendar" />} />
              <Route path="routines" element={<ResourcePage resource="routines" />} />
              <Route path="exam-routines" element={<ResourcePage resource="exam_routines" />} />
              <Route path="admission-sessions" element={<ResourcePage resource="admission_sessions" />} />
              <Route path="admission-class-settings" element={<ResourcePage resource="admission_class_settings" />} />
              <Route path="merit-list" element={<ResourcePage resource="merit_list" />} />
              <Route path="students" element={<ResourcePage resource="students" />} />
              <Route path="guardians" element={<ResourcePage resource="guardians" />} />
              <Route path="attendance" element={<ResourcePage resource="attendance" />} />
            </Route>
          </Routes>
        </AuthProvider>
      </LangProvider>
    </BrowserRouter>
  );
}
