import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AuthModal } from './AuthModal';

export function JobPortalLogin() {
  const navigate = useNavigate();
  const { user, profile, loading } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(true);

  useEffect(() => {
    // If user is authenticated, redirect to dashboard
    if (!loading && user && profile) {
      navigate('/dashboard');
    } else if (!loading && !user) {
      setShowAuthModal(true);
    }
  }, [user, profile, loading, navigate]);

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

  // Show auth modal if not authenticated
  if (!user || !profile) {
    return <AuthModal isOpen={showAuthModal} onClose={() => {}} />;
  }

  // This should not be reached due to useEffect redirect, but just in case
  return null;
}

