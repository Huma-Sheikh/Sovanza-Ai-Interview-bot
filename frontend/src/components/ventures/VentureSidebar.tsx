import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  LayoutGrid,
  Settings,
  HelpCircle,
  Briefcase,
  Phone,
  Tag,
  ChevronUp,
  ChevronDown,
  LogOut,
} from 'lucide-react';

interface VentureSidebarProps {
  activeItem?: string;
  onItemChange?: (item: string) => void;
}

export function VentureSidebar({ activeItem, onItemChange }: VentureSidebarProps) {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isProfileExpanded, setIsProfileExpanded] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileExpanded(false);
      }
    };

    if (isProfileExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isProfileExpanded]);

  // Determine active item from location
  const getActiveItem = () => {
    if (activeItem) return activeItem;
    if (location.pathname.includes('/white-label')) return 'white-label';
    if (location.pathname.includes('/calls')) return 'calls';
    if (location.pathname.includes('/jobs')) return 'jobs';
    if (location.pathname.includes('/faqs')) return 'faqs';
    if (location.pathname.includes('/engine')) return 'engine';
    if (location.pathname.includes('/admin/dashboard')) return 'ventures';
    return 'ventures';
  };

  const currentActiveItem = getActiveItem();

  const handleNavigation = (itemId: string) => {
    if (onItemChange) {
      onItemChange(itemId);
    }
    
    switch (itemId) {
      case 'ventures':
        navigate('/admin/dashboard');
        break;
      case 'engine':
        navigate('/admin/dashboard/engine');
        break;
      case 'faqs':
        navigate('/admin/dashboard/faqs');
        break;
      case 'jobs':
        navigate('/admin/dashboard/jobs');
        break;
      case 'calls':
        navigate('/admin/dashboard/calls');
        break;
      case 'white-label':
        navigate('/admin/dashboard/white-label');
        break;
      default:
        // For other items, you can add routes later
        break;
    }
  };

  const navItems = [
    { id: 'ventures', label: 'Ventures', icon: LayoutGrid },
    { id: 'engine', label: 'Engine', icon: Settings },
    { id: 'faqs', label: 'FAQs', icon: HelpCircle },
    { id: 'jobs', label: 'Jobs', icon: Briefcase },
    { id: 'calls', label: 'Calls', icon: Phone },
    { id: 'white-label', label: 'White-label', icon: Tag },
  ];

  return (
    <div className="w-64 bg-slate-50/50 flex flex-col h-screen">
      <div className="bg-white rounded-2xl shadow-lg flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-[#304E77] rounded-full flex items-center justify-center flex-shrink-0">
          </div>
          <div>
            <h2 className="font-semibold text-slate-900 text-lg">Venture Studio</h2>
            <p className="text-xs text-slate-500">Profiles engine</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-4">
        <div className="px-6 mb-2">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">WORKSPACE</p>
        </div>
        <nav className="space-y-1 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentActiveItem === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigation(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                  isActive
                    ? 'bg-[#304E77] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Profile */}
      {profile && (
        <div className="p-4 border-t border-slate-100 relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-300 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-slate-600 text-sm font-medium">
                  {profile.fullName?.charAt(0) || 'A'}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {profile.fullName || 'Admin User'}
              </p>
              <p className="text-xs text-slate-500 truncate">
                Partner • Global Ventures
              </p>
            </div>
            <div className="flex-shrink-0 relative" ref={dropdownRef}>
              <button
                onClick={() => setIsProfileExpanded(!isProfileExpanded)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1"
              >
                {isProfileExpanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
              
              {isProfileExpanded && (
                <div className="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-2 z-50">
                  <button
                    onClick={async () => {
                      await signOut();
                      navigate('/admin/login');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-700 hover:bg-slate-100 transition-colors font-medium text-left"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

