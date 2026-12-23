import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './lib/auth';
import Layout from './components/Layout';
import { ProjectProvider } from './contexts/ProjectContext';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const NewIncident = lazy(() => import('./pages/NewIncident'));
const InvestigationView = lazy(() => import('./pages/InvestigationView'));
const History = lazy(() => import('./pages/History'));
const ConnectSources = lazy(() => import('./pages/ConnectSources'));
const Settings = lazy(() => import('./pages/Settings'));
const LoginPage = lazy(() => import('./pages/Login'));
const AcceptInvitation = lazy(() => import('./pages/AcceptInvitation'));

const PageFallback = () => (
  <div className="empty-state" style={{ padding: '4rem 1rem' }}>
    Loading view...
  </div>
);

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  return user ? <ProjectProvider>{children}</ProjectProvider> : <Navigate to="/login" replace />;
};

function App() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/invites/:token" element={<AcceptInvitation />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="incidents/new" element={<NewIncident />} />
          <Route path="incidents/:id" element={<InvestigationView />} />
          <Route path="incidents" element={<History />} />
          <Route path="sources" element={<ConnectSources />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
