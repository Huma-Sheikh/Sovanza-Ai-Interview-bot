import React from 'react';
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
} from 'lucide-react';

interface VentureSidebarProps {
  activeItem?: string;
  onItemChange?: (item: string) => void;
}

export function VentureSidebar({ activeItem, onItemChange }: VentureSidebarProps) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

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
    { id: 'ventures', label: '88 Ventures', icon: LayoutGrid },
    { id: 'engine', label: 'Engine', icon: Settings },
    { id: 'faqs', label: 'FAQs', icon: HelpCircle },
    { id: 'jobs', label: 'Jobs', icon: Briefcase },
    { id: 'calls', label: 'Calls', icon: Phone },
    { id: 'white-label', label: 'White-label', icon: Tag },
  ];

  return (
    <div className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen">
      {/* Header */}
      <div className="p-6 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
            <div className="w-3 h-3 bg-white rounded-full"></div>
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">Venture Studio</h2>
            <p className="text-xs text-slate-500">Profiles engine</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-4">
        <div className="px-4 mb-2">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">WORKSPACE</p>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentActiveItem === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigation(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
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
        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-slate-300 rounded-full flex items-center justify-center overflow-hidden">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-slate-600 text-xs font-medium">
                  {profile.fullName?.charAt(0) || 'A'}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">
                {profile.fullName || 'Admin User'}
              </p>
              <p className="text-xs text-slate-500 truncate">
                Partner • Global Ventures
              </p>
            </div>
            <button className="text-slate-400 hover:text-slate-600">
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

