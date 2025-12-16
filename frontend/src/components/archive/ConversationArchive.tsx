import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { apiClient } from '../../lib/api';
import {
  Search,
  Filter,
  Download,
  Trash2,
  Star,
  StarOff,
  Calendar,
  Clock,
  Users,
  FileText,
  ChevronRight,
  X,
} from 'lucide-react';
import { toast } from '../../utils/toast';

interface Session {
  _id: string;
  mode: string;
  status: string;
  startedAt: string;
  completedAt: string | null;
  durationSeconds: number;
  templateId: { title: string } | null;
  transcript: Array<{ role: string; content: string; timestamp: Date }>;
}

export function ConversationArchive() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [filteredSessions, setFilteredSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [filter, setFilter] = useState<'all' | 'completed' | 'in_progress'>('all');

  useEffect(() => {
    loadSessions();
  }, [user]);

  useEffect(() => {
    filterSessions();
  }, [sessions, searchQuery, filter]);

  const loadSessions = async () => {
    if (!user) return;

    try {
      const data = await apiClient.getSessions();
      setSessions(data || []);
    } catch (error) {
      console.error('Error loading sessions:', error);
      toast.error('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  const filterSessions = () => {
    let filtered = sessions;

    // Status filter
    if (filter !== 'all') {
      filtered = filtered.filter((s) => s.status === filter);
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((s) => {
        const title = s.templateId?.title || `${s.mode} Session`;
        const transcriptText = s.transcript
          ?.map((t) => t.content)
          .join(' ')
          .toLowerCase() || '';
        return title.toLowerCase().includes(query) || transcriptText.includes(query);
      });
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());

    setFilteredSessions(filtered);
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

  const downloadTranscript = (session: Session, format: 'txt' | 'pdf') => {
    const text = session.transcript
      ?.map((t) => `${t.role}: ${t.content}`)
      .join('\n\n') || 'No transcript available';

    if (format === 'txt') {
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `transcript-${session._id}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Transcript downloaded');
    } else {
      toast.info('PDF export coming soon');
    }
  };

  const deleteSession = async (sessionId: string) => {
    if (!confirm('Are you sure you want to delete this conversation?')) return;

    try {
      // Note: You'll need to add a delete endpoint to your API
      toast.info('Delete functionality coming soon');
      // await apiClient.deleteSession(sessionId);
      // await loadSessions();
      // toast.success('Conversation deleted');
    } catch (error) {
      console.error('Error deleting session:', error);
      toast.error('Failed to delete conversation');
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-slate-600">Loading conversations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header with Search and Filters */}
      <div className="bg-white border-b border-slate-200 p-4">
        <div className="flex items-center gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-slate-600" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Conversations</option>
              <option value="completed">Completed</option>
              <option value="in_progress">In Progress</option>
            </select>
          </div>
        </div>
        <div className="text-sm text-slate-600">
          {filteredSessions.length} {filteredSessions.length === 1 ? 'conversation' : 'conversations'} found
        </div>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredSessions.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 text-lg mb-2">No conversations found</p>
              <p className="text-slate-400 text-sm">
                {searchQuery ? 'Try a different search term' : 'Start a new transcription to see it here'}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 max-w-6xl mx-auto">
            {filteredSessions.map((session) => (
              <div
                key={session._id}
                className="bg-white rounded-lg border border-slate-200 hover:shadow-lg transition-shadow p-6 cursor-pointer"
                onClick={() => setSelectedSession(session)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-slate-900">
                        {session.templateId?.title || `${session.mode} Session`}
                      </h3>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          session.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {session.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-600 mb-3">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {formatDate(session.startedAt)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {formatDuration(session.durationSeconds)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {new Set(session.transcript?.map((t) => t.role)).size || 1} speakers
                      </span>
                    </div>
                    <p className="text-slate-600 text-sm line-clamp-2">
                      {session.transcript?.[0]?.content || 'No transcript available'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadTranscript(session, 'txt');
                      }}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Download"
                    >
                      <Download className="w-5 h-5 text-slate-600" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSession(session._id);
                      }}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-5 h-5 text-red-600" />
                    </button>
                    <ChevronRight className="w-5 h-5 text-slate-400" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Session Detail Modal */}
      {selectedSession && (
        <SessionDetailModal
          session={selectedSession}
          onClose={() => setSelectedSession(null)}
          onDownload={downloadTranscript}
        />
      )}
    </div>
  );
}

function SessionDetailModal({
  session,
  onClose,
  onDownload,
}: {
  session: Session;
  onClose: () => void;
  onDownload: (session: Session, format: 'txt' | 'pdf') => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {session.templateId?.title || `${session.mode} Session`}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {new Date(session.startedAt).toLocaleString()}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onDownload(session, 'txt')}
              className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Download
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-4">
            {session.transcript?.map((line, idx) => (
              <div key={idx} className="bg-slate-50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">
                      {line.role.charAt(0)}
                    </span>
                  </div>
                  <span className="font-semibold text-slate-900">{line.role}</span>
                  <span className="text-xs text-slate-400">
                    {new Date(line.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-slate-700">{line.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

