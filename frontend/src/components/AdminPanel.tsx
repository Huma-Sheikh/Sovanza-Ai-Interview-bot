import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiClient } from '../lib/api';
import { toast } from '../utils/toast';
import {
  Users,
  FileText,
  BarChart3,
  Plus,
  X,
  Search,
  LogOut,
  Shield,
  LayoutDashboard,
  Phone,
  Brain,
  Settings,
} from 'lucide-react';

type AdminView = 'dashboard' | 'users' | 'meetings' | 'ai-usage' | 'billing' | 'subscriptions' | 'invoices' | 'settings';

interface User {
  _id: string;
  email: string;
  fullName: string;
  role: string;
  credits: number;
  subscriptionPlan: string;
  createdAt: string;
  isActive?: boolean;
}

interface Invoice {
  _id: string;
  invoiceNumber: string;
  profileId: {
    _id: string;
    email: string;
    fullName: string;
  };
  planName: string;
  amount: number;
  credits: number;
  status: 'paid' | 'pending' | 'failed';
  createdAt: string;
  paidAt?: string;
}

interface Session {
  _id: string;
  userId: {
    _id: string;
    email: string;
    fullName: string;
  };
  templateId?: {
    _id: string;
  title: string;
  };
  mode: string;
  status: string;
  durationSeconds: number;
  startedAt: string;
  completedAt?: string;
}

interface Subscription {
  _id: string;
  user: {
    email: string;
    fullName: string;
  };
  plan: string;
  status: string;
  credits: number;
  createdAt: string;
}

export function AdminPanel() {
  const { profile, signOut } = useAuth();
  const [activeView, setActiveView] = useState<AdminView>('dashboard');


  if (!profile) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (profile.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Access Denied</h2>
          <p className="text-slate-600 mb-4">You don't have permission to access this page.</p>
          <p className="text-sm text-slate-500">Your role: {profile.role || 'user'}</p>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard' as AdminView, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users' as AdminView, label: 'Users', icon: Users },
    { id: 'meetings' as AdminView, label: 'Meetings', icon: Phone },
    { id: 'ai-usage' as AdminView, label: 'AI Usage', icon: Brain },
    { id: 'billing' as AdminView, label: 'Billing', icon: BarChart3 },
    { id: 'subscriptions' as AdminView, label: 'Subscriptions', icon: Shield },
    { id: 'invoices' as AdminView, label: 'Invoices', icon: FileText },
    { id: 'settings' as AdminView, label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg">InterviewRep</h1>
              <p className="text-xs text-slate-400">Admin Panel</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center gap-3 px-6 py-3 transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600 text-white border-r-4 border-blue-400'
                    : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-slate-700">
          <div className="mb-3">
            <p className="text-sm font-medium text-white">{profile.fullName}</p>
            <p className="text-xs text-slate-400">{profile.email}</p>
          </div>
          <button
            onClick={signOut}
            className="w-full flex items-center gap-2 px-4 py-2 text-slate-300 hover:bg-slate-700 hover:text-white rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {activeView === 'dashboard' && <AdminDashboard onViewChange={setActiveView} />}
        {activeView === 'users' && <AdminUsers onBack={() => setActiveView('dashboard')} />}
        {activeView === 'meetings' && <AdminMeetings onBack={() => setActiveView('dashboard')} />}
        {activeView === 'ai-usage' && <AdminAIUsage onBack={() => setActiveView('dashboard')} />}
        {activeView === 'billing' && <AdminBilling onBack={() => setActiveView('dashboard')} />}
        {activeView === 'subscriptions' && <AdminSubscriptions onBack={() => setActiveView('dashboard')} />}
        {activeView === 'invoices' && <AdminInvoices onBack={() => setActiveView('dashboard')} />}
        {activeView === 'settings' && <AdminSettings onBack={() => setActiveView('dashboard')} />}
      </div>
    </div>
  );
}

// Dashboard Component
function AdminDashboard({ onViewChange }: { onViewChange: (view: AdminView) => void }) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await apiClient.getAdminAnalytics();
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 overflow-y-auto p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-600 mt-1">Centralized view of all platform activity and analytics</p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{analytics?.overview?.totalUsers || 0}</p>
            <p className="text-slate-600 font-medium">Total Users</p>
            <button
              onClick={() => onViewChange('users')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium mt-2"
            >
              Manage all users →
            </button>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <Phone className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{analytics?.overview?.totalSessions || 0}</p>
            <p className="text-slate-600 font-medium">Total Meetings</p>
            <button
              onClick={() => onViewChange('meetings')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium mt-2"
            >
              View all meetings →
            </button>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <Brain className="w-8 h-8 text-purple-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900">0</p>
            <p className="text-slate-600 font-medium">AI Suggestions</p>
            <button
              onClick={() => onViewChange('ai-usage')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium mt-2"
            >
              View AI usage →
            </button>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <Shield className="w-8 h-8 text-orange-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900">
              {analytics?.usersByPlan?.reduce((sum: number, plan: any) => sum + plan.count, 0) || 0}
            </p>
            <p className="text-slate-600 font-medium">Active Subscriptions</p>
            <button
              onClick={() => onViewChange('subscriptions')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium mt-2"
            >
              Manage billing →
            </button>
          </div>
        </div>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <p className="text-2xl font-bold text-slate-900">{analytics?.overview?.totalUsers || 0}</p>
            <p className="text-slate-600 text-sm">21 active</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <p className="text-2xl font-bold text-slate-900">{analytics?.overview?.totalSessions || 0}</p>
            <p className="text-slate-600 text-sm">
              {analytics?.sessionsByStatus?.find((s: any) => s._id === 'completed')?.count || 0} completed
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <p className="text-2xl font-bold text-slate-900">0</p>
            <p className="text-slate-600 text-sm">0% used</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <p className="text-2xl font-bold text-slate-900">
              {analytics?.usersByPlan?.reduce((sum: number, plan: any) => sum + plan.count, 0) || 0}
            </p>
            <p className="text-slate-600 text-sm">10 total</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Subscriptions by Plan
            </h3>
            <div className="space-y-3">
              {analytics?.usersByPlan?.map((plan: any) => (
                <div key={plan._id}>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-700 capitalize">{plan._id || 'Free'}</span>
                    <span className="text-slate-900 font-medium">{plan.count}</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${(plan.count / (analytics?.overview?.totalUsers || 1)) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5" />
              Users by Department
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                <span className="text-slate-700">All Users</span>
                <span className="text-slate-900 font-bold">{analytics?.overview?.totalUsers || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Users Component
function AdminUsers({ onBack }: { onBack: () => void }) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await apiClient.getAdminUsers();
      setUsers(data.users || data); // Handle both paginated and non-paginated responses
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCredits = async (userId: string, credits: number) => {
    try {
      await apiClient.updateUserCredits(userId, credits);
      await loadUsers();
      setShowUserModal(false);
      setSelectedUser(null);
    } catch (error) {
      console.error('Error updating credits:', error);
      alert('Failed to update credits');
    }
  };

  const handleUpdateSubscription = async (userId: string, plan: string, isAdminGranted?: boolean, addCredits?: boolean) => {
    try {
      await apiClient.updateUserSubscription(userId, plan, isAdminGranted, addCredits);
      await loadUsers();
      setShowUserModal(false);
      setSelectedUser(null);
      toast.success('User subscription updated successfully');
    } catch (error) {
      console.error('Error updating subscription:', error);
      toast.error('Failed to update subscription');
    }
  };

  const handleUpdateRole = async (userId: string, role: string) => {
    try {
      await apiClient.updateUserRole(userId, role);
      await loadUsers();
      setShowUserModal(false);
      setSelectedUser(null);
    } catch (error) {
      console.error('Error updating role:', error);
      alert('Failed to update role');
    }
  };

  const handleDeactivate = async (userId: string) => {
    if (!confirm('Are you sure you want to deactivate this user? They will not be able to log in.')) {
      return;
    }

    try {
      await apiClient.deactivateUser(userId);
      await loadUsers();
      toast.success('User deactivated successfully');
    } catch (error: any) {
      console.error('Error deactivating user:', error);
      toast.error(error.message || 'Failed to deactivate user');
    }
  };

  const handleActivate = async (userId: string) => {
    try {
      await apiClient.activateUser(userId);
      await loadUsers();
      toast.success('User activated successfully');
    } catch (error: any) {
      console.error('Error activating user:', error);
      toast.error(error.message || 'Failed to activate user');
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone and will permanently delete all user data.')) {
      return;
    }

    if (!confirm('This will permanently delete the user and all their data. Are you absolutely sure?')) {
      return;
    }

    try {
      await apiClient.deleteUser(userId);
      await loadUsers();
      toast.success('User deleted successfully');
    } catch (error: any) {
      console.error('Error deleting user:', error);
      toast.error(error.message || 'Failed to delete user');
    }
  };

  const filteredUsers = users.filter(
    (user) =>
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.fullName.toLowerCase().includes(searchQuery.toLowerCase())
  );

    return (
    <div className="flex-1 overflow-y-auto bg-slate-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">User Management</h1>
          </div>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-slate-200">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
      </div>
            <select className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
              <option>All Roles</option>
              <option>Admin</option>
              <option>User</option>
            </select>
            <select className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
              <option>All Departments</option>
            </select>
            <select className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
              <option>All Status</option>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">NAME</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">EMAIL</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">CREDITS</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">ROLE</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">PLAN</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">STATUS</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user._id} className="border-b border-slate-100 hover:bg-blue-50 transition-colors">
                      <td className="py-4 px-6 text-slate-900 font-medium">{user.fullName}</td>
                      <td className="py-4 px-6 text-slate-700">{user.email}</td>
                      <td className="py-4 px-6">
                        <span className="px-3 py-1 rounded-full text-sm font-semibold bg-blue-100 text-blue-700">
                          {user.credits?.toLocaleString() || 0}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            user.role === 'admin'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 capitalize">
                          {user.subscriptionPlan || 'free'}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.isActive !== false 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {user.isActive !== false ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex gap-2">
          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setShowUserModal(true);
                            }}
                            className="text-blue-600 hover:text-blue-700 font-medium"
                          >
                            View
          </button>
          <button
            onClick={() => {
                              setSelectedUser(user);
                              setShowUserModal(true);
                            }}
                            className="text-blue-600 hover:text-blue-700 font-medium"
                          >
                            Edit
          </button>
                          {user.isActive !== false ? (
                            <button 
                              onClick={() => handleDeactivate(user._id)}
                              className="text-orange-600 hover:text-orange-700 font-medium"
                            >
                              Deactivate
                            </button>
                          ) : (
                            <button 
                              onClick={() => handleActivate(user._id)}
                              className="text-green-600 hover:text-green-700 font-medium"
                            >
                              Activate
                            </button>
                          )}
                          <button 
                            onClick={() => handleDelete(user._id)}
                            className="text-red-600 hover:text-red-700 font-medium"
                          >
                            Delete
                          </button>
        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* User Edit Modal */}
      {showUserModal && selectedUser && (
        <UserEditModal
          user={selectedUser}
          onClose={() => {
            setShowUserModal(false);
            setSelectedUser(null);
          }}
          onUpdateCredits={handleUpdateCredits}
          onUpdateSubscription={handleUpdateSubscription}
          onUpdateRole={handleUpdateRole}
        />
      )}
    </div>
  );
}

// Meetings Component
function AdminMeetings({ onBack }: { onBack: () => void }) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: 'all', userId: '', mode: 'all' });

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    try {
      const [sessionsData, statsData] = await Promise.all([
        apiClient.getAdminSessions(
          filters.status !== 'all' ? { status: filters.status } : undefined
        ),
        apiClient.getAdminSessionStats(),
      ]);
      setSessions(sessionsData.sessions || sessionsData); // Handle pagination
      setStats(statsData);
    } catch (error) {
      console.error('Error loading meetings:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">All Meetings</h1>
            </div>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
          >
            Back to Dashboard
          </button>
          </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <p className="text-3xl font-bold text-slate-900">{stats?.totalSessions || 0}</p>
            <p className="text-slate-600 font-medium">Total Meetings</p>
            </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <p className="text-3xl font-bold text-green-600">{stats?.completedSessions || 0}</p>
            <p className="text-slate-600 font-medium">Completed</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <p className="text-3xl font-bold text-blue-600">{stats?.activeSessions || 0}</p>
            <p className="text-slate-600 font-medium">Active</p>
            </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <p className="text-3xl font-bold text-slate-900">-</p>
            <p className="text-slate-600 font-medium">Platforms</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-slate-200">
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="User ID"
              value={filters.userId}
              onChange={(e) => setFilters({ ...filters, userId: e.target.value })}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="in_progress">Active</option>
              <option value="abandoned">Abandoned</option>
            </select>
            <select
              value={filters.mode}
              onChange={(e) => setFilters({ ...filters, mode: e.target.value })}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Platforms</option>
              <option value="practice">Practice</option>
              <option value="interview">Interview</option>
            </select>
            <input
              type="date"
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="dd/mm/yyyy"
            />
            <input
              type="date"
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="dd/mm/yyyy"
            />
          </div>
        </div>

        {/* Meetings Table */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">USER</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">TITLE</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">PLATFORM</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">STATUS</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">DURATION</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">SCORE</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">DATE</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((session) => (
                    <tr key={session._id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-4 px-6 text-slate-900">
                        {session.userId?.fullName} {session.userId?.email}
                      </td>
                      <td className="py-4 px-6 text-slate-700">
                        {session.templateId?.title || 'General Interview'} - ID: {session._id.slice(-8)}
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                          {session.mode}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                      <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            session.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                              : session.status === 'in_progress'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-red-100 text-red-700'
                        }`}
                      >
                          {session.status}
                      </span>
                      </td>
                      <td className="py-4 px-6 text-slate-700">{formatDuration(session.durationSeconds)}</td>
                      <td className="py-4 px-6 text-slate-700">-</td>
                      <td className="py-4 px-6 text-slate-600 text-sm">
                        {new Date(session.startedAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// AI Usage Component
function AdminAIUsage({ onBack }: { onBack: () => void }) {
  const [stats, setStats] = useState<any>(null);
  const [aiUsage, setAIUsage] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ userId: '', type: 'all', status: 'all', priority: 'all' });

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Build filters object
      const filterParams: any = {};
      if (filters.userId) filterParams.userId = filters.userId;
      if (filters.type !== 'all') filterParams.type = filters.type;
      if (filters.status !== 'all') filterParams.status = filters.status;
      if (filters.priority !== 'all') filterParams.priority = filters.priority;

      const [statsData, usageData] = await Promise.all([
        apiClient.getAIUsageStats(),
        apiClient.getAIUsage(Object.keys(filterParams).length > 0 ? filterParams : undefined),
      ]);
      setStats(statsData);
      setAIUsage(usageData?.aiUsage || usageData || []); // Handle pagination
    } catch (error) {
      console.error('Error loading AI usage:', error);
      toast.error('Failed to load AI usage data');
      setAIUsage([]);
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">AI Suggestions Usage</h1>
          </div>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <p className="text-3xl font-bold text-slate-900">{stats?.totalSuggestions || 0}</p>
            <p className="text-slate-600 font-medium">Total Suggestions</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <p className="text-3xl font-bold text-green-600">{stats?.usedSuggestions || 0}</p>
            <p className="text-slate-600 font-medium">Used</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <p className="text-3xl font-bold text-slate-900">{stats?.usageRate || 0}%</p>
            <p className="text-slate-600 font-medium">Usage Rate</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <p className="text-3xl font-bold text-slate-900">{stats?.recentSuggestions || 0}</p>
            <p className="text-slate-600 font-medium">Recent (7d)</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-slate-200">
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="User ID"
              value={filters.userId}
              onChange={(e) => setFilters({ ...filters, userId: e.target.value })}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Types</option>
              <option value="suggestion">Suggestion</option>
              <option value="question">Question</option>
              <option value="feedback">Feedback</option>
              <option value="objection_handling">Objection Handling</option>
              <option value="follow_up">Follow Up</option>
            </select>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All</option>
              <option value="used">Used</option>
              <option value="not_used">Not Used</option>
            </select>
            <select
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        {/* AI Usage Table */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">TYPE</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">SUGGESTION</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">CONFIDENCE</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">PRIORITY</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">STATUS</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">DATE</th>
                  </tr>
                </thead>
                <tbody>
                  {aiUsage.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-600">
                        No AI usage data found
                      </td>
                    </tr>
                  ) : (
                    aiUsage.map((usage) => (
                      <tr key={usage._id} className="border-b border-slate-100 hover:bg-blue-50 transition-colors">
                        <td className="py-4 px-6 text-slate-700 capitalize">{usage.type?.replace('_', ' ')}</td>
                        <td className="py-4 px-6 text-slate-700 max-w-md truncate">{usage.suggestion}</td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <span className="text-slate-900 font-medium">{usage.confidence}%</span>
                            <div className="flex-1 bg-slate-200 rounded-full h-2 max-w-24">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${usage.confidence}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              usage.priority === 'high'
                                ? 'bg-red-100 text-red-700'
                                : usage.priority === 'medium'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-green-100 text-green-700'
                            }`}
                          >
                            {usage.priority}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                      <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              usage.status === 'used'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                            {usage.status === 'used' ? 'Used' : 'Not Used'}
                      </span>
                        </td>
                        <td className="py-4 px-6 text-slate-600 text-sm">
                          {new Date(usage.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Billing Component
function AdminBilling({ onBack }: { onBack: () => void }) {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const loadSubscriptions = async () => {
    try {
      const data = await apiClient.getAdminSubscriptions();
      const subs = data.subscriptions || data;
      setSubscriptions(Array.isArray(subs) ? subs : []);
    } catch (error) {
      console.error('Error loading subscriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Billing Management</h1>
          </div>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="flex gap-4 mb-6">
          <select className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
            <option>All Plans</option>
            <option>Free</option>
            <option>Starter</option>
            <option>Professional</option>
            <option>Enterprise</option>
          </select>
          <select className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
            <option>All Status</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">USER</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">PLAN</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">STATUS</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">NEXT BILLING</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {subscriptions.map((sub) => (
                    <tr key={sub._id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-4 px-6 text-slate-900">
                        {sub.user.fullName} {sub.user.email}
                      </td>
                      <td className="py-4 px-6 text-slate-700 capitalize">
                        {sub.plan} ${sub.plan === 'free' ? '0' : sub.plan === 'starter' ? '10' : sub.plan === 'professional' ? '15' : '20'}/mo
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                          {sub.status}
                      </span>
                      </td>
                      <td className="py-4 px-6 text-slate-700">
                        {new Date(sub.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6">
                        <button className="text-red-600 hover:text-red-700 font-medium">Cancel</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
                    </div>
                  </div>
        )}
      </div>
    </div>
  );
}

// Subscriptions Component
function AdminSubscriptions({ onBack }: { onBack: () => void }) {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const loadSubscriptions = async () => {
    try {
      const data = await apiClient.getAdminSubscriptions();
      const subs = data.subscriptions || data;
      setSubscriptions(Array.isArray(subs) ? subs : []);
    } catch (error) {
      console.error('Error loading subscriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Subscription Management</h1>
          </div>
                    <button
            onClick={onBack}
            className="px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
          >
            Back to Dashboard
                    </button>
        </div>

        <div className="flex gap-4 mb-6">
          <select className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
            <option>All Plans</option>
            <option>Free</option>
            <option>Starter</option>
            <option>Professional</option>
            <option>Enterprise</option>
          </select>
          <select className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
            <option>All Status</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">USER</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">PLAN</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">STATUS</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">PERIOD</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {subscriptions.map((sub) => (
                    <tr key={sub._id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-4 px-6 text-slate-900">
                        {sub.user.fullName} {sub.user.email}
                      </td>
                      <td className="py-4 px-6 text-slate-700 capitalize">{sub.plan}</td>
                      <td className="py-4 px-6">
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                          {sub.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-700">
                        {new Date(sub.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6">
                        <button className="text-red-600 hover:text-red-700 font-medium">Cancel</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Invoices Component
function AdminInvoices({ onBack }: { onBack: () => void }) {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  useEffect(() => {
    loadData();
  }, [filterStatus]);

  const loadData = async () => {
    try {
      const [invoicesData, usersData] = await Promise.all([
        apiClient.getAdminInvoices(
          filterStatus !== 'all' ? { status: filterStatus } : undefined
        ),
        apiClient.getAdminUsers(),
      ]);
      setInvoices(invoicesData.invoices || invoicesData);
      setUsers(usersData.users || usersData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateInvoice = async (invoiceData: {
    userId: string;
    planId: string;
    planName: string;
    amount: number;
    credits: number;
  }) => {
    try {
      await apiClient.createInvoice(invoiceData);
      await loadData();
      setShowInvoiceModal(false);
    } catch (error) {
      console.error('Error creating invoice:', error);
      alert('Failed to create invoice');
    }
  };

  const handleUpdateInvoiceStatus = async (invoiceId: string, status: 'paid' | 'pending' | 'failed') => {
    try {
      await apiClient.updateInvoiceStatus(invoiceId, status);
      await loadData();
    } catch (error) {
      console.error('Error updating invoice status:', error);
      alert('Failed to update invoice status');
    }
  };

  const filteredInvoices = invoices.filter(
    (invoice) =>
      invoice.invoiceNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.profileId?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.profileId?.fullName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalInvoices = invoices.length;
  const paidInvoices = invoices.filter((inv) => inv.status === 'paid').length;
  const unpaidInvoices = invoices.filter((inv) => inv.status === 'pending').length;
  const totalAmount = invoices.reduce((sum, inv) => sum + inv.amount, 0);

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Invoice Management</h1>
            <p className="text-slate-600 mt-1">Create, send, and manage invoices.</p>
          </div>
          <div className="flex gap-3">
                    <button
              onClick={onBack}
              className="px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
            >
              Back to Dashboard
            </button>
            <button
              onClick={() => setShowInvoiceModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Invoice
                    </button>
                  </div>
                </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <p className="text-3xl font-bold text-slate-900">{totalInvoices}</p>
            <p className="text-slate-600 font-medium">Total Invoices</p>
              </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <p className="text-3xl font-bold text-green-600">{paidInvoices}</p>
            <p className="text-slate-600 font-medium">Paid</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <p className="text-3xl font-bold text-orange-600">{unpaidInvoices}</p>
            <p className="text-slate-600 font-medium">Unpaid</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <p className="text-3xl font-bold text-slate-900">${totalAmount.toFixed(2)}</p>
            <p className="text-slate-600 font-medium">Total Amount</p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-slate-200">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by invoice number, user name, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>

        {/* Invoices Table */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="bg-white rounded-xl p-12 shadow-sm border border-slate-200 text-center">
            <p className="text-slate-600 text-lg">No invoices found</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">INVOICE #</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">USER</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">AMOUNT</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">STATUS</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">DUE DATE</th>
                    <th className="text-left py-3 px-6 text-slate-600 font-medium">ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice._id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-4 px-6 text-slate-900 font-medium">{invoice.invoiceNumber}</td>
                      <td className="py-4 px-6 text-slate-700">
                        {invoice.profileId?.fullName || invoice.profileId?.email}
                      </td>
                      <td className="py-4 px-6 text-slate-900">${invoice.amount.toFixed(2)}</td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            invoice.status === 'paid'
                              ? 'bg-green-100 text-green-700'
                              : invoice.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {invoice.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-600 text-sm">
                        {new Date(invoice.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex gap-2">
                          {invoice.status !== 'paid' && (
                            <button
                              onClick={() => handleUpdateInvoiceStatus(invoice._id, 'paid')}
                              className="text-green-600 hover:text-green-700 font-medium"
                            >
                              Mark Paid
                            </button>
                          )}
                          <button
                            onClick={() => handleUpdateInvoiceStatus(invoice._id, 'pending')}
                            className="text-blue-600 hover:text-blue-700 font-medium"
                          >
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Create Invoice Modal */}
      {showInvoiceModal && (
        <CreateInvoiceModal
          users={users}
          onClose={() => setShowInvoiceModal(false)}
          onCreate={handleCreateInvoice}
        />
      )}
    </div>
  );
}

// Settings Component
function AdminSettings({ onBack }: { onBack: () => void }) {
  const { profile, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);
      await updateProfile({ fullName });
      alert('Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Admin Settings</h1>
            <p className="text-slate-600 mt-1">Manage your admin profile and preferences</p>
          </div>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Profile Section */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 mb-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Profile Information</h2>
        <div className="space-y-4">
          <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
            <input
              type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
              <input
                type="email"
                value={profile?.email || ''}
                disabled
                className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-500"
              />
              <p className="text-xs text-slate-500 mt-1">Email cannot be changed</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Role</label>
              <input
                type="text"
                value={profile?.role || 'admin'}
                disabled
                className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-500"
              />
            </div>
            <div className="flex justify-end pt-4">
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
          </div>

        {/* Account Info */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Account Information</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-700 font-medium">Credits</span>
              <span className="text-slate-900 font-bold">{profile?.credits || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-700 font-medium">Subscription Plan</span>
              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium capitalize">
                {profile?.subscriptionPlan || 'free'}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-700 font-medium">Account Created</span>
              <span className="text-slate-600 text-sm">-</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// User Edit Modal
function UserEditModal({
  user,
  onClose,
  onUpdateCredits,
  onUpdateSubscription,
  onUpdateRole,
}: {
  user: User;
  onClose: () => void;
  onUpdateCredits: (userId: string, credits: number) => void;
  onUpdateSubscription: (userId: string, plan: string, isAdminGranted?: boolean, addCredits?: boolean) => void;
  onUpdateRole: (userId: string, role: string) => void;
}) {
  const [credits, setCredits] = useState(user.credits || 0);
  const [subscriptionPlan, setSubscriptionPlan] = useState(user.subscriptionPlan || 'free');
  const [role, setRole] = useState(user.role || 'user');
  const [plans, setPlans] = useState<Array<{ id: string; name: string; price: number; credits: number }>>([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [isAdminGranted, setIsAdminGranted] = useState(false);
  const [addCredits, setAddCredits] = useState(true);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const plansData = await apiClient.getBillingPlans();
      // Combine all plans and add 'free' option
      const allPlans = [
        { id: 'free', name: 'Free', price: 0, credits: 0 },
        ...plansData.all,
      ];
      setPlans(allPlans);
    } catch (error) {
      console.error('Error loading plans:', error);
      // Fallback to basic plans if API fails
      setPlans([
        { id: 'free', name: 'Free', price: 0, credits: 0 },
        { id: 'starter-monthly', name: 'Starter Monthly', price: 8.99, credits: 80 },
        { id: 'pro-monthly', name: 'Pro Monthly', price: 14.99, credits: 200 },
        { id: 'elite-monthly', name: 'Elite Monthly', price: 21.99, credits: 400 },
        { id: 'starter-yearly', name: 'Starter Yearly', price: 79, credits: 1200 },
        { id: 'pro-yearly', name: 'Pro Yearly', price: 129, credits: 2400 },
        { id: 'elite-yearly', name: 'Elite Yearly', price: 179, credits: 4800 },
      ]);
    } finally {
      setLoadingPlans(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Edit User</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-slate-700 mb-1">Name</p>
            <p className="text-slate-900">{user.fullName}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700 mb-1">Email</p>
            <p className="text-slate-900">{user.email}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Credits</label>
            <input
              type="number"
              value={credits}
              onChange={(e) => setCredits(Number(e.target.value))}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              min="0"
            />
          </div>
            <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Subscription Plan</label>
              {loadingPlans ? (
                <div className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-500">
                  Loading plans...
                </div>
              ) : (
                <select
                  value={subscriptionPlan}
                  onChange={(e) => setSubscriptionPlan(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  {plans.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name} {plan.price > 0 ? `($${plan.price})` : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>
            {subscriptionPlan !== 'free' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="adminGranted"
                    checked={isAdminGranted}
                    onChange={(e) => setIsAdminGranted(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="adminGranted" className="text-sm font-medium text-slate-700 cursor-pointer">
                    Make this plan free for user (Admin granted)
                  </label>
                </div>
                {isAdminGranted && (
                  <div className="ml-6">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="addCredits"
                        checked={addCredits}
                        onChange={(e) => setAddCredits(e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                      />
                      <label htmlFor="addCredits" className="text-sm text-slate-600 cursor-pointer">
                        Add plan credits to user account
                      </label>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 ml-6">
                      {plans.find(p => p.id === subscriptionPlan)?.credits || 0} credits will be added
                    </p>
                  </div>
                )}
                {!isAdminGranted && (
                  <p className="text-xs text-slate-500 ml-6">
                    User will need to pay for this plan through the billing system
                  </p>
                )}
              </div>
            )}
            <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Role</label>
              <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
              <option value="user">User</option>
              <option value="admin">Admin</option>
              </select>
            </div>
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => {
                onUpdateCredits(user._id, credits);
                onUpdateSubscription(user._id, subscriptionPlan, isAdminGranted, addCredits);
                onUpdateRole(user._id, role);
              }}
              className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Save Changes
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3 border border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Create Invoice Modal
function CreateInvoiceModal({
  users,
  onClose,
  onCreate,
}: {
  users: User[];
  onClose: () => void;
  onCreate: (data: {
    userId: string;
    planId: string;
    planName: string;
    amount: number;
    credits: number;
  }) => void;
}) {
  const [userId, setUserId] = useState('');
  const [planId, setPlanId] = useState('');
  const [amount, setAmount] = useState(0);
  const [credits, setCredits] = useState(0);
  const [plans, setPlans] = useState<Array<{ id: string; name: string; price: number; credits: number }>>([]);
  const [loadingPlans, setLoadingPlans] = useState(true);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const plansData = await apiClient.getBillingPlans();
      // Combine all plans
      const allPlans = [
        ...plansData.all,
      ];
      setPlans(allPlans);
      // Set default to first plan if available
      if (allPlans.length > 0) {
        setPlanId(allPlans[0].id);
        setAmount(allPlans[0].price);
        setCredits(allPlans[0].credits);
      }
    } catch (error) {
      console.error('Error loading plans:', error);
      // Fallback to basic plans if API fails
      const fallbackPlans = [
        { id: 'starter-monthly', name: 'Starter Monthly', price: 8.99, credits: 80 },
        { id: 'pro-monthly', name: 'Pro Monthly', price: 14.99, credits: 200 },
        { id: 'elite-monthly', name: 'Elite Monthly', price: 21.99, credits: 400 },
      ];
      setPlans(fallbackPlans);
      if (fallbackPlans.length > 0) {
        setPlanId(fallbackPlans[0].id);
        setAmount(fallbackPlans[0].price);
        setCredits(fallbackPlans[0].credits);
      }
    } finally {
      setLoadingPlans(false);
    }
  };

  const handlePlanChange = (selectedPlanId: string) => {
    const selectedPlan = plans.find(p => p.id === selectedPlanId);
    if (selectedPlan) {
      setPlanId(selectedPlanId);
      setAmount(selectedPlan.price);
      setCredits(selectedPlan.credits);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Create Invoice</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-4">
            <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">User</label>
              <select
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select a user</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.fullName} ({user.email})
                </option>
              ))}
              </select>
            </div>
            <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Plan</label>
              {loadingPlans ? (
                <div className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-500">
                  Loading plans...
                </div>
              ) : (
                <select
                  value={planId}
                  onChange={(e) => handlePlanChange(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a plan</option>
                  {plans.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name} - ${plan.price} ({plan.credits} credits)
                    </option>
                  ))}
                </select>
              )}
          </div>
            <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Amount ($)</label>
              <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-slate-50"
              min="0"
              step="0.01"
              readOnly={planId !== ''}
              title={planId !== '' ? 'Amount is set based on selected plan' : ''}
            />
            </div>
            <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Credits</label>
              <input
              type="number"
              value={credits}
              onChange={(e) => setCredits(Number(e.target.value))}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-slate-50"
              min="0"
              readOnly={planId !== ''}
              title={planId !== '' ? 'Credits are set based on selected plan' : ''}
            />
            </div>
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => {
                if (!userId || !planId) {
                  toast.error('Please select a user and plan');
                  return;
                }
                const selectedPlan = plans.find(p => p.id === planId);
                if (!selectedPlan) {
                  toast.error('Selected plan not found');
                  return;
                }
                onCreate({
                  userId,
                  planId,
                  planName: selectedPlan.name,
                  amount,
                  credits,
                });
              }}
              disabled={!userId || !planId || loadingPlans}
              className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Create Invoice
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3 border border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
