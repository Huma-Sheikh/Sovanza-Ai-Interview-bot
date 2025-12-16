import { useState } from 'react';
import { Sidebar } from './layout/Sidebar';
import { AppBar } from './layout/AppBar';
import { LiveTranscription } from './transcription/LiveTranscription';
import { ConversationArchive } from './archive/ConversationArchive';
import { AnalyticsDashboard } from './analytics/AnalyticsDashboard';
import { Home } from './Home';
import { Settings } from './settings/Settings';
import { Profile } from './profile/Profile';
import { Support } from './support/Support';
import { ResumeUpload } from './resume/ResumeUpload';
import { BillingPlans } from './billing/BillingPlans';
import { Invoices } from './billing/Invoices';
import { AdminPanel } from './AdminPanel';
import { Explore } from './explore/Explore';

export function DashboardLayout() {
  const [activeView, setActiveView] = useState('explore');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const getViewTitle = () => {
    switch (activeView) {
      case 'explore':
        return 'Explore opportunities';
      case 'home':
        return 'Home';
      case 'profile':
        return 'Profile';
      case 'notifications':
        return 'Notifications';
      case 'transcription':
        return 'Live Transcription';
      case 'archive':
        return 'Conversation Archive';
      case 'analytics':
        return 'Analytics Dashboard';
      case 'resume':
        return 'Resume & Job Description';
      case 'billing':
        return 'Billing Plans';
      case 'invoices':
        return 'Invoices';
      case 'settings':
        return 'Settings';
      case 'support':
        return 'Support';
      case 'admin':
        return 'Admin Panel';
      default:
        return 'Dashboard';
    }
  };

  const handleSearch = (query: string) => {
    if (activeView === 'archive') {
      // Search will be handled by ConversationArchive component
    }
  };

  // Hide sidebar only when recording is active in transcription view
  const shouldHideSidebar = activeView === 'transcription' && isRecording;
  
  // Admin panel should be full page
  if (activeView === 'admin') {
    return <AdminPanel onBack={() => setActiveView('analytics')} />;
  }

  return (
    <div 
      className="bg-gray-50 flex p-6 gap-6"
      style={{ 
        minHeight: '100vh',
        height: 'auto'
      }}
    >
      {!shouldHideSidebar && (
        <Sidebar
          activeView={activeView}
          onViewChange={setActiveView}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
      )}

      <div 
        className="flex-1 rounded-[24px] flex flex-col min-w-0 bg-white pt-6 pr-10 pb-8 pl-8 gap-6 overflow-y-auto"
        style={{ boxShadow: '0px 4px 10px 0px #87CEEB' }}
      >
        {!shouldHideSidebar && activeView !== 'explore' && activeView !== 'home' && (
          <AppBar 
            title={getViewTitle()} 
            onSearch={activeView === 'archive' ? handleSearch : undefined}
            onViewChange={setActiveView}
          />
        )}
        {!shouldHideSidebar && activeView === 'explore' && (
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Explore opportunities</h1>
          </div>
        )}

        <div className="flex-1 min-h-0">
          {activeView === 'explore' && <Explore />}
          {activeView === 'home' && <Home />}
          {activeView === 'profile' && <Profile />}
          {activeView === 'notifications' && <Support />}
          {activeView === 'transcription' && (
            <LiveTranscription 
              onRecordingChange={setIsRecording}
              onNavigateToResume={() => setActiveView('resume')}
            />
          )}
          {activeView === 'archive' && <ConversationArchive />}
          {activeView === 'analytics' && <AnalyticsDashboard />}
          {activeView === 'resume' && <ResumeUpload />}
          {activeView === 'billing' && <BillingPlans />}
          {activeView === 'invoices' && <Invoices />}
          {activeView === 'settings' && <Settings />}
          {activeView === 'support' && <Support />}
        </div>
      </div>
    </div>
  );
}

