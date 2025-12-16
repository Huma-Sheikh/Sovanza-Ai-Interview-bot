import { useState, useEffect } from 'react';
import { apiClient } from '../../lib/api';
import { FileText, Search, Download, FileDown } from 'lucide-react';

interface TranscriptEntry {
  role: string;
  content: string;
  timestamp: Date | string;
}

interface Session {
  _id: string;
  transcript: TranscriptEntry[];
  startedAt: string;
  completedAt: string | null;
}

export function Transcript() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const sessionsData = await apiClient.getSessions();
      // Get sessions with transcripts, sorted by most recent
      const sessionsWithTranscripts = sessionsData
        .filter((s: any) => s.transcript && s.transcript.length > 0)
        .sort((a: any, b: any) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
      
      setSessions(sessionsWithTranscripts);
      if (sessionsWithTranscripts.length > 0) {
        setSelectedSession(sessionsWithTranscripts[0]);
      }
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp: Date | string, index: number) => {
    // For display, use relative timestamps starting from 00:00
    // Calculate time from session start
    if (!selectedSession) return '00:00';
    
    try {
      const sessionStart = new Date(selectedSession.startedAt);
      const entryDate = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
      
      // If timestamp is valid, use it
      if (!isNaN(entryDate.getTime())) {
        const diffMs = entryDate.getTime() - sessionStart.getTime();
        const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
      }
    } catch (e) {
      // Fall through to index-based calculation
    }
    
    // Fallback: estimate based on index (assume ~3 seconds per entry)
    const estimatedSeconds = index * 3;
    const minutes = Math.floor(estimatedSeconds / 60);
    const seconds = estimatedSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const getSpeakerLabel = (role: string) => {
    if (role === 'user') return 'Caller';
    if (role === 'interviewer') return 'Agent - D. Chen';
    return role;
  };

  const filteredTranscript = selectedSession?.transcript?.filter((entry) => {
    if (!searchQuery) return true;
    return entry.content.toLowerCase().includes(searchQuery.toLowerCase());
  }) || [];

  const exportTranscript = (format: 'txt' | 'pdf') => {
    if (!selectedSession || !selectedSession.transcript) return;
    
    const text = selectedSession.transcript
      .map((entry, index) => {
        const timestamp = formatTimestamp(entry.timestamp, index);
        return `${timestamp} ${getSpeakerLabel(entry.role)}: ${entry.content}`;
      })
      .join('\n');

    if (format === 'txt') {
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `transcript-${new Date().toISOString()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      // PDF export would require a library like jsPDF
      alert('PDF export coming soon');
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      {/* Transcript Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <FileText className="w-6 h-6 text-[#304E77]" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Transcript</h3>
            <p className="text-sm text-gray-600">Full, time-stamped conversation with speaker labels.</p>
          </div>
        </div>
        <button className="bg-[#B8D4E8] text-[#304E77] px-4 py-2 rounded-lg font-medium hover:bg-[#a8c4d8] transition-colors">
          Search & export
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Q Search transcript by keyword or phrase"
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none"
          />
        </div>
        <button
          onClick={() => exportTranscript('txt')}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Export .txt</span>
        </button>
        <button
          onClick={() => exportTranscript('pdf')}
          className="flex items-center gap-2 px-4 py-2 bg-[#304E77] text-white rounded-lg hover:bg-[#2a4268] transition-colors"
        >
          <FileDown className="w-4 h-4" />
          <span>Export PDF</span>
        </button>
      </div>

      {/* Transcript Content */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#304E77]"></div>
          <p className="mt-2 text-gray-600">Loading transcript...</p>
        </div>
      ) : !selectedSession || filteredTranscript.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600">No transcript data available</p>
        </div>
      ) : (
        <div className="space-y-4 mb-6">
          {filteredTranscript.map((entry, index) => {
            const timestamp = formatTimestamp(entry.timestamp, index);
            const speakerLabel = getSpeakerLabel(entry.role);
            
            return (
              <div
                key={index}
                className="bg-[#B8D4E8] rounded-xl p-4 shadow-sm"
              >
                <p className="text-gray-800">
                  <span className="font-semibold text-[#304E77]">{timestamp} {speakerLabel}:</span>{' '}
                  {entry.content}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <p className="text-sm text-gray-600">
          Transcript generated automatically. Edit in-place to correct names or details.
        </p>
        <div className="flex items-center gap-6">
          <button className="text-sm text-[#304E77] hover:underline">
            Open full transcript view
          </button>
          <button className="text-sm text-[#304E77] hover:underline">
            Get Follow-up Question
          </button>
        </div>
      </div>
    </div>
  );
}

