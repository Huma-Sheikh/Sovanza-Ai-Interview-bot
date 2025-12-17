import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { VentureProfilesDashboard } from './ventures/VentureProfilesDashboard';

export function AdminDashboardRoute() {
  const { user, profile, loading } = useAuth();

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

  if (!user || !profile || profile.role !== 'admin') {
    return <Navigate to="/admin/login" replace />;
  }

  return <VentureProfilesDashboard />;
}

