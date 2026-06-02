import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/Login';
import RegisterPage from './pages/Register';
import AdminDashboard from './pages/admin/Dashboard';
import DoctorDashboard from './pages/doctor/Dashboard';
import PatientDashboard from './pages/patient/Dashboard';
import PharmacyDashboard from './pages/pharmacy/Dashboard';
import BillingDashboard from './pages/billing/Dashboard';

function RoleRouter() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  switch (user?.role) {
    case 'ADMIN': return <Navigate to="/admin" replace />;
    case 'DOCTOR': return <Navigate to="/doctor" replace />;
    case 'PATIENT': return <Navigate to="/patient" replace />;
    case 'PHARMACY': return <Navigate to="/pharmacy" replace />;
    case 'BILLING': return <Navigate to="/billing" replace />;
    default: return <Navigate to="/login" replace />;
  }
}

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles: string[] }) {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!roles.includes(user?.role ?? '')) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<RoleRouter />} />
          <Route path="/admin/*" element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/doctor/*" element={
            <ProtectedRoute roles={['DOCTOR']}>
              <DoctorDashboard />
            </ProtectedRoute>
          } />
          <Route path="/patient/*" element={
            <ProtectedRoute roles={['PATIENT']}>
              <PatientDashboard />
            </ProtectedRoute>
          } />
          <Route path="/pharmacy/*" element={
            <ProtectedRoute roles={['PHARMACY']}>
              <PharmacyDashboard />
            </ProtectedRoute>
          } />
          <Route path="/billing/*" element={
            <ProtectedRoute roles={['BILLING']}>
              <BillingDashboard />
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}