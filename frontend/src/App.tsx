import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { PortalSelection } from './components/PortalSelection';
import { JobPortalLogin } from './components/JobPortalLogin';
import { AdminLogin } from './components/AdminLogin';
import { ProtectedRoute } from './components/ProtectedRoute';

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
