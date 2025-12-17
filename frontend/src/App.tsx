import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { PortalSelection } from './components/PortalSelection';
import { JobPortalLogin } from './components/JobPortalLogin';
import { AdminLogin } from './components/AdminLogin';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminDashboardRoute } from './components/AdminDashboardRoute';
import { VentureDetailPage } from './components/ventures/VentureDetail';
import { EngineBrandingToneIntro } from './components/ventures/EngineBrandingToneIntro';
import { FAQSetPage } from './components/ventures/FAQSet';
import { JobDetailPage } from './components/ventures/JobDetail';
import { JobsListPage } from './components/ventures/JobsList';
import { CallTimelinePage } from './components/ventures/CallTimeline';
import { CallDetailPage } from './components/ventures/CallDetail';
import { WhiteLabelPage } from './components/ventures/WhiteLabel';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Default route - Portal Selection */}
          <Route path="/" element={<PortalSelection />} />
          
          {/* Job Portal Login */}
          <Route path="/login" element={<JobPortalLogin />} />
          
          {/* Admin Login */}
          <Route path="/admin/login" element={<AdminLogin />} />
          
          {/* Admin Dashboard - New dedicated route */}
          <Route path="/admin/dashboard" element={<AdminDashboardRoute />} />
          
          {/* Venture Detail Page */}
          <Route path="/admin/dashboard/venture/:id" element={<VentureDetailPage />} />
          
          {/* Engine - Branding, Tone & Intro Flow */}
          <Route path="/admin/dashboard/engine" element={<EngineBrandingToneIntro />} />
          
          {/* FAQ Set Page */}
          <Route path="/admin/dashboard/faqs" element={<FAQSetPage />} />
          
          {/* Jobs List Page */}
          <Route path="/admin/dashboard/jobs" element={<JobsListPage />} />
          
          {/* Job Detail Page */}
          <Route path="/admin/dashboard/jobs/:id" element={<JobDetailPage />} />
          
          {/* Call Timeline Page */}
          <Route path="/admin/dashboard/calls" element={<CallTimelinePage />} />
          
          {/* Call Detail Page */}
          <Route path="/admin/dashboard/calls/:id" element={<CallDetailPage />} />
          
          {/* White-label Configuration Page */}
          <Route path="/admin/dashboard/white-label" element={<WhiteLabelPage />} />
          
          {/* Protected Routes - Dashboard/Admin Panel */}
          <Route path="/dashboard" element={<ProtectedRoute />} />
          
          {/* Redirect any other routes to portal selection */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
