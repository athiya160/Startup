import React from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import Layout from './components/Layout.jsx';
import LandingPage from './pages/LandingPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import StartupsPage from './pages/StartupsPage.jsx';
import StartupDetailPage from './pages/StartupDetailPage.jsx';
import FoundersPage from './pages/FoundersPage.jsx';
import MatchingPage from './pages/MatchingPage.jsx';
import EmailGeneratorPage from './pages/EmailGeneratorPage.jsx';
import OutreachTrackerPage from './pages/OutreachTrackerPage.jsx';

function WorkspaceLayoutRoute() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<WorkspaceLayoutRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/startups" element={<StartupsPage />} />
            <Route path="/startups/:id" element={<StartupDetailPage />} />
            <Route path="/founders" element={<FoundersPage />} />
            <Route path="/matching" element={<MatchingPage />} />
            <Route path="/emails" element={<EmailGeneratorPage />} />
            <Route path="/tracker" element={<OutreachTrackerPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
