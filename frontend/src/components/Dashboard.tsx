import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiClient } from '../lib/api';
import {
  LogOut,
  Play,
  Clock,
  TrendingUp,
  FileText,
  Settings,
  BarChart3,
} from 'lucide-react';

interface DashboardProps {
  onStartInterview: () => void;
  onViewSessions: () => void;
}

interface Analytics {
  totalSessions: number;
  totalDurationMinutes: number;
  averageScore: number | null;
  completedSessions: number;
}

interface RecentSession {
  _id: string;
  mode: string;
  status: string;
  startedAt: string;
  durationSeconds: number;
  templateId: {
    title: string;
  } | null;
}

export function Dashboard({ onStartInterview, onViewSessions }: DashboardProps) {
  const { user, profile, signOut } = useAuth();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [recentSessions, setRecentSessions] = useState<RecentSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    if (!user) return;

    try {
      const [analyticsData, sessionsData] = await Promise.all([
        apiClient.getAnalytics(),
        apiClient.getSessions(),
      ]);

      if (analyticsData) {
        setAnalytics({
          totalSessions: analyticsData.totalSessions,
          totalDurationMinutes: analyticsData.totalDurationMinutes,
          averageScore: analyticsData.averageScore,
          completedSessions: analyticsData.completedSessions,
        });
      }

      if (sessionsData) {
        setRecentSessions(sessionsData.slice(0, 5).map(session => ({
          _id: session._id,
          mode: session.mode,
          status: session.status,
          startedAt: session.startedAt,
          durationSeconds: session.durationSeconds,
          templateId: session.templateId,
        })));
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    return `${mins} min`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <img 
                src="/logo.png" 
                alt="InterviewRep Logo" 
                className="w-8 h-8 object-contain"
              />
              <span className="text-2xl font-bold text-slate-900">InterviewRep</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-slate-700 font-medium">{profile?.fullName}</span>
              <button
                onClick={signOut}
                className="flex items-center gap-2 text-slate-600 hover:text-slate-900"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Welcome back, {profile?.fullName?.split(' ')[0]}!
          </h1>
          <p className="text-slate-600 text-lg">
            Ready to practice? Start a new interview or review your progress.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <FileText className="w-8 h-8 text-blue-600" />
              <span className="text-3xl font-bold text-slate-900">
                {analytics?.totalSessions || 0}
              </span>
            </div>
            <p className="text-slate-600 font-medium">Total Sessions</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-8 h-8 text-green-600" />
              <span className="text-3xl font-bold text-slate-900">
                {analytics?.totalDurationMinutes || 0}
              </span>
            </div>
            <p className="text-slate-600 font-medium">Minutes Practiced</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-8 h-8 text-orange-600" />
              <span className="text-3xl font-bold text-slate-900">
                {analytics?.averageScore?.toFixed(1) || 'N/A'}
              </span>
            </div>
            <p className="text-slate-600 font-medium">Average Score</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <BarChart3 className="w-8 h-8 text-blue-600" />
              <span className="text-3xl font-bold text-slate-900">
                {analytics?.completedSessions || 0}
              </span>
            </div>
            <p className="text-slate-600 font-medium">Completed</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <button
                onClick={onStartInterview}
                className="w-full bg-blue-600 text-white p-6 rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-between group"
              >
                <div className="text-left">
                  <h3 className="text-xl font-bold mb-1">Start New Interview</h3>
                  <p className="text-blue-100 text-sm">Begin a practice session</p>
                </div>
                <Play className="w-8 h-8 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onViewSessions}
                className="w-full bg-white border-2 border-slate-200 text-slate-900 p-6 rounded-xl hover:border-blue-600 transition-colors flex items-center justify-between group"
              >
                <div className="text-left">
                  <h3 className="text-xl font-bold mb-1">View All Sessions</h3>
                  <p className="text-slate-600 text-sm">Review your history</p>
                </div>
                <FileText className="w-8 h-8 text-slate-400 group-hover:text-blue-600 transition-colors" />
              </button>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Recent Sessions</h2>
            <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
              {loading ? (
                <div className="p-6 text-center text-slate-600">Loading...</div>
              ) : recentSessions.length === 0 ? (
                <div className="p-6 text-center text-slate-600">
                  No sessions yet. Start your first interview!
                </div>
              ) : (
                recentSessions.map((session) => (
                  <div key={session._id} className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-slate-900">
                        {session.templateId?.title || `${session.mode} Mode`}
                      </h3>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          session.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : session.status === 'in_progress'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {session.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-600">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {formatDuration(session.durationSeconds)}
                      </span>
                      <span>{formatDate(session.startedAt)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
