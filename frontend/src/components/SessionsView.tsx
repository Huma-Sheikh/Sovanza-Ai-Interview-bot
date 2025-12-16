import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiClient } from '../lib/api';
import {
  ArrowLeft,
  Clock,
  Calendar,
  TrendingUp,
  MessageSquare,
  Award,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface Session {
  _id: string;
  mode: string;
  status: string;
  startedAt: string;
  completedAt: string | null;
  durationSeconds: number;
  templateId: { title: string } | null;
  feedback: Array<{
    overallScore: number;
    communicationScore: number;
    knowledgeScore: number;
    fluencyScore: number;
    confidenceScore: number;
    strengths: string[];
    improvements: string[];
    detailedFeedback: string;
  }>;
}

interface SessionsViewProps {
  onBack: () => void;
}

export function SessionsView({ onBack }: SessionsViewProps) {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedSession, setExpandedSession] = useState<string | null>(null);

  useEffect(() => {
    loadSessions();
  }, [user]);

  const loadSessions = async () => {
    if (!user) return;

    try {
      const sessionsData = await apiClient.getSessions();
      
      const sessionsWithFeedback = await Promise.all(
        sessionsData.map(async (session: any) => {
          const feedback = await apiClient.getFeedback(session._id);
          return {
            _id: session._id,
            mode: session.mode,
            status: session.status,
            startedAt: session.startedAt,
            completedAt: session.completedAt,
            durationSeconds: session.durationSeconds,
            templateId: session.templateId,
            feedback: feedback.map((f: any) => ({
              overallScore: f.overallScore,
              communicationScore: f.communicationScore,
              knowledgeScore: f.knowledgeScore,
              fluencyScore: f.fluencyScore,
              confidenceScore: f.confidenceScore,
              strengths: f.strengths,
              improvements: f.improvements,
              detailedFeedback: f.detailedFeedback,
            })),
          };
        })
      );

      setSessions(sessionsWithFeedback);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getAverageScore = (feedback: Session['feedback']) => {
    if (!feedback.length) return null;
    const scores = feedback.map((f) => f.overallScore).filter((s) => s !== null);
    if (!scores.length) return null;
    return (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 px-4 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back to Dashboard</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Your Sessions</h1>
          <p className="text-lg text-slate-600">
            Review your interview history and track your progress
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="text-slate-600 mt-4">Loading sessions...</p>
          </div>
        ) : sessions.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
            <MessageSquare className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 text-lg mb-4">No sessions yet</p>
            <button
              onClick={onBack}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Start your first interview
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => {
              const avgScore = getAverageScore(session.feedback);
              const isExpanded = expandedSession === session._id;

              return (
                <div
                  key={session._id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div
                    className="p-6 cursor-pointer"
                    onClick={() => setExpandedSession(isExpanded ? null : session._id)}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-1">
                          {session.templateId?.title || `${session.mode} Session`}
                        </h3>
                        <div className="flex items-center gap-4 text-sm text-slate-600">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(session.startedAt)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {formatDuration(session.durationSeconds)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {avgScore && (
                          <div className="text-right">
                            <div className="text-2xl font-bold text-blue-600">{avgScore}</div>
                            <div className="text-xs text-slate-600">Avg Score</div>
                          </div>
                        )}
                        <span
                          className={`text-xs px-3 py-1 rounded-full font-medium ${
                            session.status === 'completed'
                              ? 'bg-green-100 text-green-700'
                              : session.status === 'in_progress'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {session.status}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                    </div>
                  </div>

                  {isExpanded && session.feedback.length > 0 && (
                    <div className="border-t border-slate-200 p-6 bg-slate-50">
                      {session.feedback.map((feedback, idx) => (
                        <div key={idx} className="mb-6 last:mb-0">
                          <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                            <Award className="w-5 h-5 text-blue-600" />
                            Feedback #{idx + 1}
                          </h4>

                          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                            <div className="bg-white rounded-lg p-3 text-center">
                              <div className="text-2xl font-bold text-blue-600">
                                {feedback.overallScore}
                              </div>
                              <div className="text-xs text-slate-600">Overall</div>
                            </div>
                            <div className="bg-white rounded-lg p-3 text-center">
                              <div className="text-2xl font-bold text-green-600">
                                {feedback.communicationScore}
                              </div>
                              <div className="text-xs text-slate-600">Communication</div>
                            </div>
                            <div className="bg-white rounded-lg p-3 text-center">
                              <div className="text-2xl font-bold text-orange-600">
                                {feedback.knowledgeScore}
                              </div>
                              <div className="text-xs text-slate-600">Knowledge</div>
                            </div>
                            <div className="bg-white rounded-lg p-3 text-center">
                              <div className="text-2xl font-bold text-blue-600">
                                {feedback.fluencyScore}
                              </div>
                              <div className="text-xs text-slate-600">Fluency</div>
                            </div>
                            <div className="bg-white rounded-lg p-3 text-center">
                              <div className="text-2xl font-bold text-blue-600">
                                {feedback.confidenceScore}
                              </div>
                              <div className="text-xs text-slate-600">Confidence</div>
                            </div>
                          </div>

                          <div className="bg-white rounded-lg p-4 mb-4">
                            <p className="text-slate-700">{feedback.detailedFeedback}</p>
                          </div>

                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="bg-green-50 rounded-lg p-4">
                              <h5 className="font-bold text-green-900 mb-2">Strengths</h5>
                              <ul className="space-y-1">
                                {feedback.strengths.map((strength, i) => (
                                  <li key={i} className="text-sm text-green-800 flex items-start gap-2">
                                    <span className="text-green-600 mt-1">✓</span>
                                    {strength}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="bg-orange-50 rounded-lg p-4">
                              <h5 className="font-bold text-orange-900 mb-2">Areas to Improve</h5>
                              <ul className="space-y-1">
                                {feedback.improvements.map((improvement, i) => (
                                  <li key={i} className="text-sm text-orange-800 flex items-start gap-2">
                                    <span className="text-orange-600 mt-1">→</span>
                                    {improvement}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
