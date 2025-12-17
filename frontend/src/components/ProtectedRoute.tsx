import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { DashboardLayout } from './DashboardLayout';
import { VentureProfilesDashboard } from './ventures/VentureProfilesDashboard';

export function ProtectedRoute() {
  const { user, profile, loading } = useAuth();

  // Show loading while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to portal selection if not authenticated
  if (!user || !profile) {
    return <Navigate to="/" replace />;
  }

  // If user is admin, show venture profiles dashboard
  if (profile.role === 'admin') {
    return <VentureProfilesDashboard />;
  }

  // Regular users see the dashboard
  return <DashboardLayout />;
}


