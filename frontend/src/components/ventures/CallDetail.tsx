import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { VentureSidebar } from './VentureSidebar';
import { callDetailData, CallDetail, FollowUpQuestion } from '../../data/callDetailData';
import {
  ArrowLeft,
  Download,
  Search,
  FileText,
  FileDown,
  Edit,
  Check,
  X,
  Play,
  Settings,
  Plus,
} from 'lucide-react';

export function CallDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile, loading } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!profile || profile.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 text-lg mb-4">Access denied</p>
          <button
            onClick={() => navigate('/admin/login')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const callDetail: CallDetail | undefined = id ? callDetailData[id] : undefined;

  if (!callDetail) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 text-lg mb-4">Call not found</p>
          <button
            onClick={() => navigate('/admin/dashboard/calls')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Calls
          </button>
        </div>
      </div>
    );
  }

  const [localCallDetail, setLocalCallDetail] = useState<CallDetail>(callDetail);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-700';
      case 'Missed':
        return 'bg-red-100 text-red-700';
      case 'In progress':
        return 'bg-blue-100 text-blue-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const getIntentColor = (intent: string) => {
    switch (intent) {
      case 'High':
        return 'bg-green-100 text-green-700';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-700';
      case 'Low':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const handleExport = () => {
    console.log('Exporting call:', localCallDetail);
    alert('Export functionality coming soon!');
  };

  const handleQuestionAction = (questionId: string, action: 'approve' | 'reject' | 'edit') => {
    if (action === 'approve') {
      setLocalCallDetail({
        ...localCallDetail,
        followUpQuestions: localCallDetail.followUpQuestions.map((q) =>
          q.id === questionId ? { ...q, status: 'approved' as const } : q
        ),
      });
    } else if (action === 'reject') {
      setLocalCallDetail({
        ...localCallDetail,
        followUpQuestions: localCallDetail.followUpQuestions.map((q) =>
          q.id === questionId ? { ...q, status: 'rejected' as const } : q
        ),
      });
    }
  };

  // Filter transcript by search query
  const filteredTranscript = localCallDetail.transcript.filter((entry) =>
    searchQuery
      ? entry.text.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <VentureSidebar activeItem="calls" />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-8 py-6">
          {/* Breadcrumbs */}
          <div className="mb-4">
            <button
              onClick={() => navigate(`/admin/dashboard/venture/${localCallDetail.ventureId}`)}
              className="text-slate-600 hover:text-slate-900 text-sm"
            >
              {localCallDetail.ventureName}
            </button>
            <span className="text-slate-400 mx-2">/</span>
            <button
              onClick={() => navigate('/admin/dashboard/calls')}
              className="text-slate-600 hover:text-slate-900 text-sm"
            >
              Calls
            </button>
            <span className="text-slate-400 mx-2">/</span>
            <span className="text-slate-900 text-sm font-medium">Call detail</span>
          </div>

          <div className="flex items-start justify-between mb-4">
            <h1 className="text-3xl font-bold text-slate-900">{localCallDetail.ventureName} - Calls - Call detail</h1>
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/admin/dashboard/calls')}
                className="px-4 py-2 text-slate-700 hover:text-slate-900 font-medium"
              >
                <ArrowLeft className="w-4 h-4 inline mr-2" />
                Back to calls
              </button>
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export call
              </button>
            </div>
          </div>

          {/* Banner */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                {localCallDetail.ventureName.split(' ').map((w) => w[0]).join('').slice(0, 2)}
              </div>
              <p className="text-sm text-slate-700">
                Review the full transcript and AI summary in one place, then export or share with your team.
              </p>
            </div>
          </div>

          {/* Call Details Bar */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-4">
                <span className="font-medium text-slate-900">
                  {localCallDetail.date} - {localCallDetail.time} - {localCallDetail.duration}
                </span>
                <span className="text-sm text-slate-600">Agent: {localCallDetail.agentName}</span>
                <span className="text-sm text-slate-600">Call type: {localCallDetail.callType}</span>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(localCallDetail.status)}`}>
                {localCallDetail.status}
              </span>
            </div>
            <div className="text-sm text-slate-600 space-x-4">
              <span>Date: {localCallDetail.date}</span>
              <span>Time: {localCallDetail.time} {localCallDetail.timezone}</span>
              <span>Duration: {localCallDetail.duration}</span>
              <span>Number: {localCallDetail.callerNumber}</span>
              <span>Assigned to: {localCallDetail.assignedTo}</span>
            </div>
          </div>

          {/* Agent Notes */}
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-2">Agent Notes</label>
              <textarea
                value={localCallDetail.agentNotes}
                onChange={(e) => setLocalCallDetail({ ...localCallDetail, agentNotes: e.target.value })}
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                rows={3}
              />
            </div>
            <div className="flex items-center gap-2 mt-8">
              {localCallDetail.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          <div className="grid grid-cols-2 gap-6">
            {/* Left Column - Transcript */}
            <TranscriptSection
              transcript={filteredTranscript}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onExportTxt={handleExport}
              onExportPdf={handleExport}
            />

            {/* Right Column - Summary */}
            <SummarySection summary={localCallDetail.summary} getIntentColor={getIntentColor} />
          </div>

          {/* Bottom Section - Follow-up Questions and Preview */}
          <div className="grid grid-cols-2 gap-6 mt-6">
            {/* Left Column - Follow-up Questions */}
            <FollowUpQuestionsSection
              questions={localCallDetail.followUpQuestions}
              onQuestionAction={handleQuestionAction}
            />

            {/* Right Column - Follow-up Preview */}
            <FollowUpPreviewSection sequence={localCallDetail.followUpSequence} />
          </div>
        </div>
      </div>
    </div>
  );
}

// Transcript Section Component
function TranscriptSection({
  transcript,
  searchQuery,
  onSearchChange,
  onExportTxt,
  onExportPdf,
}: {
  transcript: CallDetail['transcript'];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onExportTxt: () => void;
  onExportPdf: () => void;
}) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Transcript</h2>
          <p className="text-sm text-slate-600">Full, time-stamped conversation with speaker labels.</p>
        </div>
        <button className="px-3 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium flex items-center gap-2">
          <Search className="w-4 h-4" />
          Search & export
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search transcript by keyword or phrase"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          />
        </div>
        <button
          onClick={onExportTxt}
          className="px-3 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium"
        >
          Export .txt
        </button>
        <button
          onClick={onExportPdf}
          className="px-3 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium"
        >
          Export PDF
        </button>
      </div>

      {/* Transcript Content */}
      <div className="border border-slate-200 rounded-lg p-4 max-h-96 overflow-y-auto">
        {transcript.length === 0 ? (
          <p className="text-slate-600 text-sm">No transcript available.</p>
        ) : (
          <div className="space-y-4">
            {transcript.map((entry) => (
              <div key={entry.id} className="border-b border-slate-100 pb-3 last:border-0">
                <div className="flex items-start gap-2 mb-1">
                  <span className="text-xs font-mono text-slate-500">{entry.timestamp}</span>
                  <span className="text-sm font-medium text-slate-900">
                    {entry.speaker === 'Agent' ? `${entry.speaker} - ${entry.agentName}` : entry.speaker}:
                  </span>
                </div>
                <p className="text-sm text-slate-700 ml-16">{entry.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-slate-200">
        <p className="text-xs text-slate-500 mb-2">
          Transcript generated automatically. Edit in-place to correct names or details.
        </p>
        <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
          Open full transcript view
        </button>
      </div>
    </div>
  );
}

// Summary Section Component
function SummarySection({
  summary,
  getIntentColor,
}: {
  summary: CallDetail['summary'];
  getIntentColor: (intent: string) => string;
}) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Summary</h2>
          <p className="text-sm text-slate-600">AI-generated overview of intent, risks, and next steps.</p>
        </div>
        <button className="px-3 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium flex items-center gap-2">
          <Edit className="w-4 h-4" />
          Refine summary
        </button>
      </div>

      {/* Tags */}
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getIntentColor(summary.intent)}`}>
          Intent: {summary.intent}
        </span>
        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
          Stage: {summary.stage}
        </span>
        <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium">
          Channel: {summary.channel}
        </span>
        {summary.region && (
          <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium">
            Region - {summary.region}
          </span>
        )}
        {summary.risks && summary.risks.length > 0 && (
          <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
            Risks - {summary.risks.join(', ')}
          </span>
        )}
      </div>

      {/* Overview */}
      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-2">Overview - Call objective</h3>
          <p className="text-sm text-slate-700">{summary.objective}</p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-2">Overview - Key points</h3>
          <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
            {summary.keyPoints.map((point, index) => (
              <li key={index}>{point}</li>
            ))}
          </ul>
        </div>

        {summary.risksAndBlockers && summary.risksAndBlockers.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-2">Overview - Risks & blockers</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
              {summary.risksAndBlockers.map((risk, index) => (
                <li key={index}>{risk}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="pt-4 border-t border-slate-200">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
              Outcome: {summary.outcome}
            </span>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
              Ready to progress to: {summary.readyToProgress}
            </span>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
              Share: {summary.share}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Follow-up Questions Section Component
function FollowUpQuestionsSection({
  questions,
  onQuestionAction,
}: {
  questions: FollowUpQuestion[];
  onQuestionAction: (questionId: string, action: 'approve' | 'reject' | 'edit') => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-900">Suggested follow-up questions</h2>
        <p className="text-sm text-slate-600">AI generated - editable</p>
        <p className="text-xs text-slate-500 mt-1">Approve, edit, or reject questions before sending them.</p>
      </div>

      <div className="space-y-4">
        {questions.map((question) => (
          <div key={question.id} className="border border-slate-200 rounded-lg p-4">
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-medium text-slate-900">{question.title}</h3>
              <div className="flex items-center gap-2">
                {question.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-sm text-slate-700 mb-3">{question.questionText}</p>
            <div className="flex items-center gap-2 mb-2">
              <button
                onClick={() => onQuestionAction(question.id, 'approve')}
                className={`px-3 py-1.5 rounded text-sm font-medium flex items-center gap-1 ${
                  question.status === 'approved'
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                }`}
              >
                <Check className="w-4 h-4" />
                Approve
              </button>
              <button
                onClick={() => setEditingId(question.id)}
                className="px-3 py-1.5 border border-slate-300 rounded text-sm font-medium hover:bg-slate-50"
              >
                Edit
              </button>
              <button
                onClick={() => onQuestionAction(question.id, 'reject')}
                className="px-3 py-1.5 border border-red-300 text-red-600 rounded text-sm font-medium hover:bg-red-50"
              >
                <X className="w-4 h-4 inline" />
                Reject
              </button>
            </div>
            <p className="text-xs text-slate-500">
              {question.context}
              {question.transcriptSnippets && ` - ${question.transcriptSnippets} transcript snippets`}
              {question.suggestedChannel && ` - ${question.suggestedChannel}`}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-slate-200">
        <p className="text-xs text-slate-500 mb-3">
          Need something bespoke? Start from scratch or let AI draft it.
        </p>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" />
          Add new question
        </button>
      </div>
    </div>
  );
}

// Follow-up Preview Section Component
function FollowUpPreviewSection({ sequence }: { sequence: CallDetail['followUpSequence'] }) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Follow-up preview</h2>
          <p className="text-sm text-slate-600">See how the sequence will feel from the candidate's perspective.</p>
        </div>
        <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
          Open full preview
        </button>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <button className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium flex items-center gap-2">
          <Play className="w-4 h-4" />
          Play voice preview
        </button>
        <button className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium">
          Simulate answers
        </button>
      </div>

      <div className="space-y-2 mb-4">
        {sequence.map((item) => (
          <div key={item.id} className="flex items-center gap-2 text-sm text-slate-700">
            <span className="text-slate-400">•</span>
            <span className="flex-1">{item.title}</span>
            <span className="text-slate-500">({item.duration})</span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 pt-4 border-t border-slate-200">
        <button className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium">
          Save as template
        </button>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm">
          Attach to interview flow
        </button>
      </div>
    </div>
  );
}

