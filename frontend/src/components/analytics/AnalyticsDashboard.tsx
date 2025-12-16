import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { apiClient } from '../../lib/api';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  Award,
  Activity,
  Target,
  Zap,
  BarChart3,
} from 'lucide-react';

interface Session {
  _id: string;
  startedAt: string;
  completedAt: string | null;
  durationSeconds: number;
  status: string;
  mode: string;
}

interface Feedback {
  overallScore: number;
  communicationScore: number;
  knowledgeScore: number;
  fluencyScore: number;
  confidenceScore: number;
  createdAt: string;
}

export function AnalyticsDashboard() {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  useEffect(() => {
    loadAnalyticsData();
  }, [user, timeRange]);

  const loadAnalyticsData = async () => {
    if (!user) return;

    try {
      const sessionsData = await apiClient.getSessions();
      const filteredSessions = (sessionsData || []).filter((s: any) => s.status === 'completed');
      setSessions(filteredSessions);

      // Load feedback for completed sessions only
      const feedbackPromises = filteredSessions.map(async (session: any) => {
        try {
          const feedbackData = await apiClient.getFeedback(session._id);
          return feedbackData.map((f: any) => ({
            overallScore: f.overallScore || 0,
            communicationScore: f.communicationScore || 0,
            knowledgeScore: f.knowledgeScore || 0,
            fluencyScore: f.fluencyScore || 0,
            confidenceScore: f.confidenceScore || 0,
            createdAt: session.startedAt,
          }));
        } catch {
          return [];
        }
      });

      const allFeedback = (await Promise.all(feedbackPromises)).flat();
      setFeedback(allFeedback);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterByTimeRange = (data: any[]) => {
    if (timeRange === 'all') return data;
    
    const now = new Date();
    const daysAgo = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
    const cutoff = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

    return data.filter((item) => new Date(item.startedAt || item.createdAt) >= cutoff);
  };

  const getScoreTrendData = () => {
    if (feedback.length === 0) {
      // Return empty data structure
      return [];
    }

    // Group feedback by date
    const feedbackByDate = filterByTimeRange(feedback).reduce((acc: any, f) => {
      const date = new Date(f.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (!acc[date]) acc[date] = [];
      acc[date].push(f.overallScore);
      return acc;
    }, {});

    return Object.entries(feedbackByDate).map(([date, scores]: [string, any]) => ({
      date,
      score: Math.round((scores.reduce((a: number, b: number) => a + b, 0) / scores.length) * 10) / 10,
      sessions: scores.length,
    })).sort((a, b) => {
      // Sort by date
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return dateA.getTime() - dateB.getTime();
    });
  };

  const getActivityData = () => {
    const filtered = filterByTimeRange(sessions);
    const grouped = filtered.reduce((acc: any, session) => {
      const date = new Date(session.startedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(grouped).map(([date, count]) => ({
      date,
      sessions: count,
    })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const getCategoryData = () => {
    const filtered = filterByTimeRange(sessions);
    const categoryCounts = filtered.reduce((acc: any, session: any) => {
      const category = session.templateId?.category || 'general';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(categoryCounts).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
    }));
  };

  const getScoreDistribution = () => {
    const filtered = filterByTimeRange(feedback);
    const ranges = [
      { name: '0-3', min: 0, max: 3 },
      { name: '4-5', min: 4, max: 5 },
      { name: '6-7', min: 6, max: 7 },
      { name: '8-9', min: 8, max: 9 },
      { name: '10', min: 10, max: 10 },
    ];

    return ranges.map((range) => ({
      name: range.name,
      count: filtered.filter((f) => f.overallScore >= range.min && f.overallScore <= range.max).length,
    }));
  };

  const getPerformanceMetrics = () => {
    const filtered = filterByTimeRange(feedback);
    if (filtered.length === 0) {
      return {
        avgOverall: 0,
        avgCommunication: 0,
        avgKnowledge: 0,
        avgFluency: 0,
        avgConfidence: 0,
      };
    }

    return {
      avgOverall: filtered.reduce((sum, f) => sum + f.overallScore, 0) / filtered.length,
      avgCommunication: filtered.reduce((sum, f) => sum + f.communicationScore, 0) / filtered.length,
      avgKnowledge: filtered.reduce((sum, f) => sum + f.knowledgeScore, 0) / filtered.length,
      avgFluency: filtered.reduce((sum, f) => sum + f.fluencyScore, 0) / filtered.length,
      avgConfidence: filtered.reduce((sum, f) => sum + f.confidenceScore, 0) / filtered.length,
    };
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const scoreTrendData = getScoreTrendData();
  const activityData = getActivityData();
  const categoryData = getCategoryData();
  const scoreDistribution = getScoreDistribution();
  const metrics = getPerformanceMetrics();

  const stats = {
    totalSessions: filterByTimeRange(sessions).length,
    totalDuration: filterByTimeRange(sessions).reduce((sum, s) => sum + s.durationSeconds, 0),
    avgScore: metrics.avgOverall,
    completedSessions: filterByTimeRange(sessions).filter((s) => s.status === 'completed').length,
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-slate-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const hasData = sessions.length > 0 || feedback.length > 0;

  return (
    <div className="h-full overflow-y-auto p-8 bg-slate-50">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Analytics Dashboard</h2>
            <p className="text-slate-600">Track your interview performance and progress</p>
          </div>
          <div className="flex items-center gap-2">
            {(['7d', '30d', '90d', 'all'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  timeRange === range
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : range === '90d' ? '90 Days' : 'All'}
              </button>
            ))}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-5 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <Activity className="w-8 h-8 text-blue-600" />
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold text-slate-900 mb-1">{stats.totalSessions}</div>
            <div className="text-sm text-slate-600">Total Sessions</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <Calendar className="w-8 h-8 text-green-600" />
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold text-slate-900 mb-1">
              {Math.floor(stats.totalDuration / 60)}
            </div>
            <div className="text-sm text-slate-600">Minutes Practiced</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <Award className="w-8 h-8 text-orange-600" />
              {metrics.avgOverall > 7 ? (
                <TrendingUp className="w-5 h-5 text-green-500" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-500" />
              )}
            </div>
            <div className="text-3xl font-bold text-slate-900 mb-1">
              {metrics.avgOverall.toFixed(1)}
            </div>
            <div className="text-sm text-slate-600">Average Score</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <Target className="w-8 h-8 text-purple-600" />
              <Zap className="w-5 h-5 text-blue-500" />
            </div>
            <div className="text-3xl font-bold text-slate-900 mb-1">{stats.completedSessions}</div>
            <div className="text-sm text-slate-600">Completed</div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 shadow-sm border-2 border-blue-200">
            <div className="flex items-center justify-between mb-2">
              <Zap className="w-8 h-8 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-slate-900 mb-1">
              {profile?.credits || 0}
            </div>
            <div className="text-sm text-slate-600">Credits Remaining</div>
            <div className="text-xs text-slate-500 mt-1">1 credit = 1 minute</div>
          </div>
        </div>

        {/* Charts Row 1 */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Score Trend */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Score Trend</h3>
            {scoreTrendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={scoreTrendData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" stroke="#64748b" />
                  <YAxis stroke="#64748b" domain={[0, 10]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#3b82f6"
                    fillOpacity={1}
                    fill="url(#colorScore)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-400">
                <p>No score data available</p>
              </div>
            )}
          </div>

          {/* Activity Chart */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Session Activity</h3>
            {activityData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="sessions" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-400">
                <p>No activity data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Category Distribution */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Category Distribution</h3>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-400">
                <p>No category data available</p>
              </div>
            )}
          </div>

          {/* Score Distribution */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Score Distribution</h3>
            {scoreDistribution.some(s => s.count > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={scoreDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-400">
                <p>No score distribution data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Performance Metrics</h3>
          {feedback.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[
                { name: 'Overall', value: metrics.avgOverall },
                { name: 'Communication', value: metrics.avgCommunication },
                { name: 'Knowledge', value: metrics.avgKnowledge },
                { name: 'Fluency', value: metrics.avgFluency },
                { name: 'Confidence', value: metrics.avgConfidence },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" domain={[0, 10]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number) => value.toFixed(1)}
                />
                <Bar dataKey="value" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-slate-400">
              <p>No performance data available</p>
            </div>
          )}
        </div>

        {/* Score Comparison Line Chart */}
        {scoreTrendData.length > 0 && (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Score Breakdown Over Time</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={scoreTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" />
                <YAxis stroke="#64748b" domain={[0, 10]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6', r: 4 }}
                  name="Average Score"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Empty State */}
        {!hasData && (
          <div className="bg-white rounded-xl p-12 shadow-sm border border-slate-200 text-center">
            <BarChart3 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-900 mb-2">No Analytics Data Yet</h3>
            <p className="text-slate-600 mb-4">
              Complete some interview sessions to see your analytics and performance trends.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

