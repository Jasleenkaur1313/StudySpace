import { useEffect } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import { ToastHost } from './components/UI.jsx';
import LandingPage from './pages/LandingPage.jsx';
import { LoginPage, RegisterPage } from './pages/AuthPages.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import SubjectsPage from './pages/SubjectsPage.jsx';
import SubjectDetailsPage from './pages/SubjectDetailsPage.jsx';
import ResourceLibraryPage from './pages/ResourceLibraryPage.jsx';
import MyUploadsPage from './pages/MyUploadsPage.jsx';
import TrainYourBrainPage from './pages/TrainYourBrainPage.jsx';
import PracticeSessionPage from './pages/PracticeSessionPage.jsx';
import PracticeResultsPage from './pages/PracticeResultsPage.jsx';
import StudyPlannerPage from './pages/StudyPlannerPage.jsx';
import SavedResourcesPage from './pages/SavedResourcesPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

// Only logged-in users can open the pages inside Guard (Protected Route).
function Guard() {
  const { user, checking } = useApp();
  if (checking) return <p className="muted pad">Loading…</p>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
// Login / Register / Landing: if the user is already logged in, go straight to the dashboard.
function Public({ children }) {
  const { user, checking } = useApp();
  if (checking) return <p className="muted pad">Loading…</p>;
  return user ? <Navigate to="/dashboard" replace /> : children;
}
function Shell() {
  const { prefs } = useApp();
  useEffect(() => { document.documentElement.dataset.theme = prefs.theme; }, [prefs.theme]);
  return (
    <>
      <Routes>
        <Route path="/" element={<Public><LandingPage /></Public>} />
        <Route path="/login" element={<Public><LoginPage /></Public>} />
        <Route path="/register" element={<Public><RegisterPage /></Public>} />
        <Route element={<Guard />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/subjects" element={<SubjectsPage />} />
            <Route path="/subjects/:id" element={<SubjectDetailsPage />} />
            <Route path="/library" element={<ResourceLibraryPage />} />
            <Route path="/uploads" element={<MyUploadsPage />} />
            <Route path="/practice" element={<TrainYourBrainPage />} />
            <Route path="/practice/session" element={<PracticeSessionPage />} />
            <Route path="/practice/results/:id" element={<PracticeResultsPage />} />
            <Route path="/planner" element={<StudyPlannerPage />} />
            <Route path="/saved" element={<SavedResourcesPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastHost />
    </>
  );
}
export default function App() { return <AppProvider><Shell /></AppProvider>; }
