import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { VentureSidebar } from './VentureSidebar';
import { ventureDetailsData, VentureDetail } from '../../data/ventureDetails';
import { Search, Link, Edit, Mic, Upload, Type, X, Plus, Check } from 'lucide-react';

export function VentureDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile, loading } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  // Show loading while checking auth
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

  // Redirect if not admin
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

  const venture: VentureDetail | undefined = id ? ventureDetailsData[id] : undefined;

  if (!venture) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 text-lg mb-4">Venture not found</p>
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const getInitials = (title: string) => {
    return title
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-700';
      case 'CLIENT':
        return 'bg-blue-100 text-blue-700';
      case 'DEMO':
        return 'bg-blue-100 text-blue-700';
      case 'TEMPLATE':
        return 'bg-blue-100 text-blue-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <VentureSidebar activeItem="ventures" />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-8 py-4">
          {/* Breadcrumbs */}
          <div className="mb-4">
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="text-slate-600 hover:text-slate-900 text-sm"
            >
              Venture profiles
            </button>
            <span className="text-slate-400 mx-2">/</span>
            <span className="text-slate-900 text-sm font-medium">{venture.title}</span>
          </div>

          {/* Search and Action */}
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search within venture"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2">
              <Link className="w-4 h-4" />
              Live candidate link
            </button>
            {profile && (
              <div className="w-10 h-10 bg-slate-300 rounded-full flex items-center justify-center overflow-hidden">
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
            )}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          {/* Venture Overview */}
          <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
            <div className="flex items-start gap-4 mb-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-xl"
                style={{ backgroundColor: venture.branding.logo.backgroundColor }}
              >
                {venture.branding.logo.initials}
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-slate-900 mb-2">{venture.title}</h1>
                <p className="text-slate-600 mb-4">{venture.description}</p>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(venture.status)}`}>
                    {venture.status}
                  </span>
                  {venture.stage && (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                      Stage: {venture.stage}
                    </span>
                  )}
                  {venture.owner && (
                    <span className="text-sm text-slate-600">
                      Owner: <span className="font-medium">{venture.owner}</span>
                    </span>
                  )}
                  <span className="text-sm text-slate-600">
                    <span className="font-medium">{venture.interviews}</span> interviews
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Branding Card */}
          <BrandingCard branding={venture.branding} ventureTitle={venture.title} />

          {/* FAQs Card */}
          <FAQsCard faqs={venture.faqs} />

          {/* Tone & Writing Style Card */}
          <ToneCard tone={venture.tone} />

          {/* System Prompt Card */}
          <SystemPromptCard systemPrompt={venture.systemPrompt} />

          {/* Knowledge Files Card */}
          <KnowledgeFilesCard knowledgeFiles={venture.knowledgeFiles} />

          {/* Bottom Info and Actions */}
          <div className="mt-8 mb-6">
            <p className="text-sm text-slate-600 mb-6">
              Branding, tone, FAQs, system prompt, and knowledge were initially set on creation and remain fully editable.
            </p>
            <div className="flex items-center justify-between">
              <button className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium">
                Config on venture
              </button>
              <div className="flex items-center gap-3">
                <button className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium">
                  Discard unsaved changes
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                  Save & open interview preview
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Branding Card Component
function BrandingCard({ branding, ventureTitle }: { branding: VentureDetail['branding']; ventureTitle: string }) {
  const [isEditable, setIsEditable] = useState(false);

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
            <span className="text-slate-600 font-semibold">B</span>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Branding</h2>
            <p className="text-sm text-slate-600">Logo, colors, and wording applied to this venture.</p>
          </div>
        </div>
        <button
          onClick={() => setIsEditable(!isEditable)}
          className={`px-3 py-1 rounded text-sm font-medium ${
            isEditable
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          {isEditable ? <Check className="w-4 h-4 inline mr-1" /> : <Edit className="w-4 h-4 inline mr-1" />}
          {isEditable ? 'Done' : 'Editable'}
        </button>
      </div>

      {/* Logo */}
      <div className="mb-6">
        <div className="flex items-center gap-4 mb-2">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold"
            style={{ backgroundColor: branding.logo.backgroundColor }}
          >
            {branding.logo.initials}
          </div>
          <div>
            <p className="text-sm text-slate-600">
              Shown on all candidate-facing screens and emails.
            </p>
          </div>
        </div>
      </div>

      {/* Color Theme */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-900 mb-3">Color Theme</h3>
        <div className="flex items-center gap-4 mb-2">
          <div className="flex items-center gap-2">
            <div
              className="w-12 h-12 rounded border-2 border-slate-300 cursor-pointer hover:border-blue-500"
              style={{ backgroundColor: branding.colors.primary }}
              title="Primary"
            />
            <span className="text-sm text-slate-700">Primary</span>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="w-12 h-12 rounded border-2 border-slate-300 cursor-pointer hover:border-blue-500"
              style={{ backgroundColor: branding.colors.secondary }}
              title="Secondary"
            />
            <span className="text-sm text-slate-700">Secondary</span>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="w-12 h-12 rounded border-2 border-slate-300 cursor-pointer hover:border-blue-500"
              style={{ backgroundColor: branding.colors.accent }}
              title="Accent"
            />
            <span className="text-sm text-slate-700">Accent</span>
          </div>
        </div>
        <p className="text-xs text-slate-500">
          Click any color chip to adjust the picker used for this venture.
        </p>
      </div>

      {/* Wording & Labels */}
      <div>
        <h3 className="text-sm font-semibold text-slate-900 mb-3">Wording & Labels</h3>
        <textarea
          className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          rows={2}
          defaultValue={branding.wording.map(w => `"${w}"`).join(' ')}
          readOnly={!isEditable}
        />
        <p className="text-xs text-slate-500 mt-2">
          Update headings, button labels, and static helper copy to match {ventureTitle}'s language.
        </p>
        <p className="text-xs text-slate-500 mt-1">
          This wording is used across the entire interview experience.
        </p>
      </div>
    </div>
  );
}

// FAQs Card Component
function FAQsCard({ faqs }: { faqs: VentureDetail['faqs'] }) {
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
            <span className="text-slate-600 font-semibold">?</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900">FAQs</h2>
              <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs font-medium">
                {faqs.length} items
              </span>
            </div>
            <p className="text-sm text-slate-600">Venture-specific questions candidates can search.</p>
          </div>
        </div>
      </div>

      <div className="space-y-4 mb-4">
        {faqs.map((faq) => (
          <div key={faq.id} className="border border-slate-200 rounded-lg p-4">
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-sm font-semibold text-slate-900 flex-1">{faq.question}</h3>
              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium ml-2">
                {faq.category}
              </span>
            </div>
            <p className="text-sm text-slate-600 mb-3">{faq.answer}</p>
            <div className="flex items-center gap-3 text-xs">
              <button className="text-blue-600 hover:text-blue-700 font-medium">Edit</button>
              <button className="text-blue-600 hover:text-blue-700 font-medium">Change category</button>
              <button className="text-red-600 hover:text-red-700 font-medium">Delete</button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add FAQ
        </button>
        <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
          Manage categories
        </button>
      </div>
    </div>
  );
}

// Tone & Writing Style Card Component
function ToneCard({ tone }: { tone: VentureDetail['tone'] }) {
  const [isSetOnCreation, setIsSetOnCreation] = useState(false);

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
            <Type className="w-5 h-5 text-slate-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Tone & writing style</h2>
            <p className="text-sm text-slate-600">How Aurora speaks to candidates.</p>
          </div>
        </div>
        <button
          onClick={() => setIsSetOnCreation(!isSetOnCreation)}
          className={`px-3 py-1 rounded text-sm font-medium ${
            isSetOnCreation
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Set on creation
        </button>
      </div>

      {/* Tone Preset */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-slate-900 mb-2">Tone Preset</label>
        <select className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm">
          <option>{tone.preset}</option>
        </select>
        <p className="text-xs text-slate-500 mt-2">
          Choose from formal, casual, professional, friendly, or a custom mix.
        </p>
      </div>

      {/* Writing Style Guidelines */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-slate-900 mb-2">Writing Style Guidelines</label>
        <textarea
          className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          rows={5}
          defaultValue={tone.guidelines.join('\n')}
        />
        <p className="text-xs text-slate-500 mt-2">
          Used to steer the assistant's wording across the full interview.
        </p>
      </div>

      {/* Live Preview */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-slate-900 mb-2">Live Preview</label>
        <textarea
          className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-slate-50"
          rows={3}
          defaultValue={tone.livePreview}
          readOnly
        />
        <div className="flex items-center gap-3 mt-2">
          <button className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded text-sm font-medium hover:bg-slate-200">
            Regenerate preview
          </button>
          <button className="px-3 py-1.5 border border-slate-300 text-slate-700 rounded text-sm font-medium hover:bg-slate-50">
            Reset to default tone
          </button>
        </div>
      </div>

      {/* Voice Prompt */}
      <div>
        <label className="block text-sm font-semibold text-slate-900 mb-2">Voice Prompt</label>
        <div className="flex items-center gap-3 mb-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2">
            <Mic className="w-4 h-4" />
            Record
          </button>
          <button className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Upload
          </button>
          <button className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium flex items-center gap-2">
            <Type className="w-4 h-4" />
            Text to speech
          </button>
        </div>
        {tone.voicePrompt?.hasRecording && (
          <p className="text-sm text-slate-600">
            Recording - {tone.voicePrompt.duration}
          </p>
        )}
      </div>
    </div>
  );
}

// System Prompt Card Component
function SystemPromptCard({ systemPrompt }: { systemPrompt: string }) {
  const [isApplied, setIsApplied] = useState(true);

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
            <span className="text-slate-600 font-semibold">S</span>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">System prompt</h2>
            <p className="text-sm text-slate-600">Global instructions that drive assistant behaviour.</p>
          </div>
        </div>
        <button
          onClick={() => setIsApplied(!isApplied)}
          className={`px-3 py-1 rounded text-sm font-medium ${
            isApplied
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Applied to all steps
        </button>
      </div>

      <textarea
        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
        rows={6}
        defaultValue={systemPrompt}
      />
      <p className="text-xs text-slate-500 mt-2">
        This was set when the venture was created and can be edited safely here.
      </p>
    </div>
  );
}

// Knowledge Files Card Component
function KnowledgeFilesCard({ knowledgeFiles }: { knowledgeFiles: VentureDetail['knowledgeFiles'] }) {
  const [isLinked, setIsLinked] = useState(true);

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
            <span className="text-slate-600 font-semibold">K</span>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Knowledge files</h2>
            <p className="text-sm text-slate-600">Docs the assistant can reference during the interview.</p>
          </div>
        </div>
        <button
          onClick={() => setIsLinked(!isLinked)}
          className={`px-3 py-1 rounded text-sm font-medium ${
            isLinked
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Linked
        </button>
      </div>

      <div className="space-y-4 mb-4">
        {knowledgeFiles.map((file) => (
          <div key={file.id} className="border border-slate-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-slate-900 mb-1">{file.name}</h3>
                <p className="text-xs text-slate-600">
                  Uploaded by {file.uploadedBy} - {file.size} - {file.pagesOrRows}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <button className="text-blue-600 hover:text-blue-700 font-medium">Replace</button>
                <button className="text-red-600 hover:text-red-700 font-medium">Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2">
        <Upload className="w-4 h-4" />
        Upload knowledge file
      </button>
    </div>
  );
}

