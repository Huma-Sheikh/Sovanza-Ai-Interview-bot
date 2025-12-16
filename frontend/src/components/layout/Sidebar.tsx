import { useAuth } from '../../contexts/AuthContext';
import {
  MessageSquare,
  Archive,
  Settings,
  HelpCircle,
  Menu,
  X,
  User,
  LogOut,
  BarChart3,
  FileText,
  CreditCard,
  Receipt,
  Shield,
  Home,
  Bell,
  Target,
} from 'lucide-react';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ activeView, onViewChange, isCollapsed, onToggleCollapse }: SidebarProps) {
  const { profile, signOut } = useAuth();

  const navItems = [
    { id: 'explore', label: 'Explore', icon: Target },
    { id: 'home', label: 'Home', icon: Home },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'transcription', label: 'Live Transcription', icon: MessageSquare },
    { id: 'archive', label: 'Conversation Archive', icon: Archive },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'resume', label: 'Resume & JD', icon: FileText },
    { id: 'billing', label: 'Billing Plans', icon: CreditCard },
    { id: 'invoices', label: 'Invoices', icon: Receipt },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'support', label: 'Support', icon: HelpCircle },
    ...(profile?.role === 'admin' ? [{ id: 'admin', label: 'Admin Panel', icon: Shield }] : []),
  ];

  // Top 4 navigation items to show in sidebar
  const topNavItems = navItems.slice(0, 4);
  
  return (
    <div
      className="w-[100px] bg-[#304E77] border border-[#87CEEB] rounded-[24px] flex flex-col pt-5 pb-4 text-white transition-all duration-300 z-50 flex-shrink-0"
      style={{ 
        alignSelf: 'stretch',
        minHeight: 'calc(100vh - 48px)'
      }}
    >
      {/* Logo/Avatar at top */}
      <div className="w-12 h-12 bg-[#87CEEB] rounded-full flex items-center justify-center mb-6 mx-auto">
        <span className="text-white font-bold text-lg">Ai</span>
      </div>

      {/* Top Navigation - Only first 4 items */}
      <nav className="flex flex-col gap-3 w-full px-2">
        {topNavItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          const isNotifications = item.id === 'notifications';
          
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`flex flex-col items-center gap-1.5 px-2 py-2.5 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-[#87CEEB]'
                  : 'hover:bg-white/10'
              }`}
              title={item.label}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                isActive ? 'bg-[#87CEEB]' : ''
              }`}>
                <Icon className={`w-5 h-5 ${isActive ? 'text-[#304E77]' : 'text-white/70'}`} />
              </div>
              {!isNotifications && (
                <span className={`text-xs text-center ${isActive ? 'text-[#304E77] font-medium' : 'text-white/70'}`}>
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Spacer to push other items down */}
      <div className="flex-1"></div>

      {/* Additional Navigation Items - Collapsed/Icon only */}
      <nav className="flex flex-col gap-2 w-full px-2 mb-4">
        {navItems.slice(4).map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 mx-auto ${
                isActive
                  ? 'bg-[#87CEEB] text-[#304E77]'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
              title={item.label}
            >
              <Icon className="w-5 h-5" />
            </button>
          );
        })}
      </nav>

      {/* User Profile - Bottom */}
      <div className="mt-auto">
        {profile && (
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center overflow-hidden mx-auto">
            {profile.avatarUrl ? (
              <img 
                src={profile.avatarUrl} 
                alt={profile.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-6 h-6 text-white" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

