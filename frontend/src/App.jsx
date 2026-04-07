// frontend/src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardLayout from './pages/dashboard/DashboardLayout';
import HQDashboard from './pages/dashboard/HQDashboard';
import StationDashboard from './pages/dashboard/StationDashboard';
import AlertsPage from './pages/alerts/AlertsPage';
import AlertDetailPage from './pages/alerts/AlertDetailPage';
import SuspectsPage from './pages/investigation/SuspectsPage';
import SuspectDetailPage from './pages/investigation/SuspectDetailPage';
import StationsPage from './pages/stations/StationsPage';
import AnalyticsPage from './pages/dashboard/AnalyticsPage';
import ReportsPage from './pages/dashboard/ReportsPage';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-slate-50">
      <div className="animate-spin w-8 h-8 border-2 border-slate-700 border-t-transparent rounded-full" />
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

function RoleRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to="/dashboard" replace />;
}

function DashboardIndex() {
  const { isHQ } = useAuth();
  return isHQ ? <HQDashboard /> : <StationDashboard />;
}

function AppRoutes() {
  return (
    <SocketProvider>
      <Routes>
        {/* Public routes */}
        <Route path="/"         element={<RoleRedirect />} />
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected dashboard routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index                element={<DashboardIndex />} />
          <Route path="alerts"        element={<AlertsPage />} />
          <Route path="alerts/:id"    element={<AlertDetailPage />} />
          <Route path="suspects"      element={<SuspectsPage />} />
          <Route path="suspects/:id"  element={<SuspectDetailPage />} />
          <Route path="analytics"     element={<AnalyticsPage />} />
          <Route path="reports"       element={<ReportsPage />} />
          <Route
            path="stations"
            element={
              <ProtectedRoute roles={['hq_admin']}>
                <StationsPage />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </SocketProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e293b',
              color: '#f1f5f9',
              border: '1px solid #334155',
              fontSize: '13px',
              borderRadius: '10px',
            },
            duration: 4000,
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}