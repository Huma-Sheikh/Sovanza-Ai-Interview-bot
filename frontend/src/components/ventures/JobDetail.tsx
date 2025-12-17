import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { VentureSidebar } from './VentureSidebar';
import { jobData, Job, Responsibility, Qualification } from '../../data/jobData';
import { ArrowLeft, Eye, FileCheck, Lightbulb, FileText, DollarSign, ListChecks, Plus, Edit, ChevronUp, Info } from 'lucide-react';

export function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile, loading } = useAuth();
  const [expandedOpportunity, setExpandedOpportunity] = useState(true);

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

  // Find the job - search through all ventures
  let job: Job | undefined;
  let ventureId = '1';

  for (const [vid, jobs] of Object.entries(jobData)) {
    const found = jobs.find((j) => j.id === id);
    if (found) {
      job = found;
      ventureId = vid;
      break;
    }
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 text-lg mb-4">Job not found</p>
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

  const [localJob, setLocalJob] = useState<Job>(job);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Open':
        return 'bg-green-100 text-green-700';
      case 'Closed':
        return 'bg-red-100 text-red-700';
      case 'Draft':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const handleSave = () => {
    // This will be connected to backend later
    console.log('Saving job:', localJob);
    alert('Job saved successfully!');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <VentureSidebar activeItem="jobs" />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-8 py-6">
          {/* Breadcrumbs */}
          <div className="mb-4">
            <button
              onClick={() => navigate(`/admin/dashboard/venture/${ventureId}`)}
              className="text-slate-600 hover:text-slate-900 text-sm"
            >
              {job.ventureName}
            </button>
            <span className="text-slate-400 mx-2">/</span>
            <button
              onClick={() => navigate('/admin/dashboard/jobs')}
              className="text-slate-600 hover:text-slate-900 text-sm"
            >
              Jobs
            </button>
            <span className="text-slate-400 mx-2">/</span>
            <span className="text-slate-900 text-sm font-medium">{localJob.title}</span>
          </div>

          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-slate-900">{localJob.title}</h1>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(localJob.status)}`}>
                  {localJob.status}
                </span>
              </div>
              <p className="text-slate-600 mb-4">
                Configure a clear, candidate-facing overview of this role, including responsibilities, qualifications, and how to apply.
              </p>
              <div className="flex items-center gap-6 text-sm text-slate-600">
                <span>{localJob.location}</span>
                <span>Hiring manager - {localJob.hiringManager}</span>
                <span>Last updated - {localJob.lastUpdated}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/admin/dashboard/jobs')}
                className="px-4 py-2 text-slate-700 hover:text-slate-900 font-medium"
              >
                <ArrowLeft className="w-4 h-4 inline mr-2" />
                Back to roles
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Preview job page
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          {/* Role Overview Section */}
          <RoleOverviewSection
            roleSummary={localJob.roleSummary}
            onChange={(roleSummary) => setLocalJob({ ...localJob, roleSummary })}
          />

          {/* Key Responsibilities Section */}
          <ResponsibilitiesSection
            responsibilities={localJob.responsibilities}
            onChange={(responsibilities) => setLocalJob({ ...localJob, responsibilities })}
          />

          {/* Ideal Qualifications Section */}
          <QualificationsSection
            qualifications={localJob.qualifications}
            onChange={(qualifications) => setLocalJob({ ...localJob, qualifications })}
          />

          {/* Opportunity Details Section */}
          <OpportunityDetailsSection
            details={localJob.opportunityDetails}
            expanded={expandedOpportunity}
            onToggleExpanded={() => setExpandedOpportunity(!expandedOpportunity)}
            onChange={(details) => setLocalJob({ ...localJob, opportunityDetails: details })}
          />

          {/* Application Process Section */}
          <ApplicationProcessSection
            steps={localJob.applicationSteps}
            onChange={(steps) => setLocalJob({ ...localJob, applicationSteps: steps })}
          />
        </div>

        {/* Footer */}
        <div className="bg-white border-t border-slate-200 px-8 py-4 sticky bottom-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                {localJob.title}
              </span>
              <p className="text-sm text-slate-600">
                Review responsibilities and qualifications, then save or preview the candidate-facing page.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleSave}
                className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
              >
                Save
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                Preview
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Role Overview Section Component
function RoleOverviewSection({
  roleSummary,
  onChange,
}: {
  roleSummary: string;
  onChange: (roleSummary: string) => void;
}) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <FileCheck className="w-5 h-5 text-slate-600" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Role overview</h2>
            <p className="text-sm text-slate-600">Concise summary that candidates see first.</p>
          </div>
        </div>
        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
          Candidate-facing
        </span>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">Role summary</label>
        <textarea
          value={roleSummary}
          onChange={(e) => onChange(e.target.value)}
          className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          rows={3}
        />
        <p className="text-xs text-slate-500 mt-2">
          Ideal: 1-2 sentences, under 280 characters.
        </p>
        <p className="text-xs text-slate-500">Shown on job card</p>
      </div>
    </div>
  );
}

// Key Responsibilities Section Component
function ResponsibilitiesSection({
  responsibilities,
  onChange,
}: {
  responsibilities: Responsibility[];
  onChange: (responsibilities: Responsibility[]) => void;
}) {
  const handleAdd = () => {
    const newResp: Responsibility = {
      id: Date.now().toString(),
      title: '',
      description: '',
    };
    onChange([...responsibilities, newResp]);
  };

  const handleUpdate = (id: string, field: 'title' | 'description', value: string) => {
    onChange(
      responsibilities.map((resp) =>
        resp.id === id ? { ...resp, [field]: value } : resp
      )
    );
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this responsibility?')) {
      onChange(responsibilities.filter((resp) => resp.id !== id));
    }
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <FileCheck className="w-5 h-5 text-slate-600" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Key responsibilities</h2>
            <p className="text-sm text-slate-600">Track and check off core tasks for this role.</p>
          </div>
        </div>
        <button
          onClick={handleAdd}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          Add responsibility
        </button>
      </div>

      <div className="space-y-4">
        {responsibilities.map((resp) => (
          <div key={resp.id} className="border border-slate-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="w-5 h-5 rounded-full border-2 border-slate-300 mt-1 flex-shrink-0"></div>
              <div className="flex-1">
                <input
                  type="text"
                  value={resp.title}
                  onChange={(e) => handleUpdate(resp.id, 'title', e.target.value)}
                  className="w-full font-medium text-slate-900 mb-2 px-2 py-1 border border-transparent hover:border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  placeholder="Enter responsibility title"
                />
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <textarea
                    value={resp.description}
                    onChange={(e) => handleUpdate(resp.id, 'description', e.target.value)}
                    className="flex-1 text-sm text-slate-600 px-2 py-1 border border-transparent hover:border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    rows={2}
                    placeholder="Enter description"
                  />
                </div>
              </div>
              <button
                onClick={() => handleDelete(resp.id)}
                className="text-red-600 hover:text-red-700 text-sm font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-slate-200">
        <p className="text-xs text-slate-500 mb-1">
          Use checkboxes during onboarding to confirm coverage.
        </p>
        <p className="text-xs text-slate-500">
          {responsibilities.length} responsibilities listed
        </p>
      </div>
    </div>
  );
}

// Ideal Qualifications Section Component
function QualificationsSection({
  qualifications,
  onChange,
}: {
  qualifications: Qualification[];
  onChange: (qualifications: Qualification[]) => void;
}) {
  const [newQualification, setNewQualification] = useState('');

  const handleAdd = () => {
    if (newQualification.trim()) {
      const newQual: Qualification = {
        id: Date.now().toString(),
        text: newQualification.trim(),
      };
      onChange([...qualifications, newQual]);
      setNewQualification('');
    }
  };

  const handleUpdate = (id: string, text: string) => {
    onChange(
      qualifications.map((qual) => (qual.id === id ? { ...qual, text } : qual))
    );
  };

  const handleDelete = (id: string) => {
    onChange(qualifications.filter((qual) => qual.id !== id));
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Lightbulb className="w-5 h-5 text-slate-600" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Ideal qualifications</h2>
            <p className="text-sm text-slate-600">What makes a strong fit for this role.</p>
          </div>
        </div>
        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
          Candidate-facing
        </span>
      </div>

      <div className="space-y-3 mb-4">
        {qualifications.map((qual) => (
          <div key={qual.id} className="flex items-center gap-3">
            <span className="text-slate-400">•</span>
            <input
              type="text"
              value={qual.text}
              onChange={(e) => handleUpdate(qual.id, e.target.value)}
              className="flex-1 px-2 py-1 border border-transparent hover:border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm"
            />
            <button
              onClick={() => handleDelete(qual.id)}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Edit
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 mb-4">
        <input
          type="text"
          value={newQualification}
          onChange={(e) => setNewQualification(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="Add another qualification..."
          className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
        />
        <button
          onClick={handleAdd}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>

      <div className="pt-4 border-t border-slate-200">
        <p className="text-xs text-slate-500 mb-1">
          Use short, scannable bullets (4-7 total).
        </p>
        <p className="text-xs text-slate-500">Shown in job description</p>
      </div>
    </div>
  );
}

// Opportunity Details Section Component
function OpportunityDetailsSection({
  details,
  expanded,
  onToggleExpanded,
  onChange,
}: {
  details: Job['opportunityDetails'];
  expanded: boolean;
  onToggleExpanded: () => void;
  onChange: (details: Job['opportunityDetails']) => void;
}) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <FileText className="w-5 h-5 text-slate-600" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Opportunity details</h2>
            <p className="text-sm text-slate-600">Flexible hours, compensation, and contract terms.</p>
          </div>
        </div>
        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
          Accordion
        </span>
      </div>

      <div className="border border-slate-200 rounded-lg">
        <button
          onClick={onToggleExpanded}
          className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
        >
          <h3 className="font-medium text-slate-900">More about the opportunity</h3>
          <ChevronUp
            className={`w-5 h-5 text-slate-600 transition-transform ${expanded ? '' : 'rotate-180'}`}
          />
        </button>

        {expanded && (
          <div className="p-4 pt-0 space-y-4 border-t border-slate-200">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Flexibility</label>
              <textarea
                value={details.flexibility}
                onChange={(e) => onChange({ ...details, flexibility: e.target.value })}
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                rows={2}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Compensation</label>
              <textarea
                value={details.compensation}
                onChange={(e) => onChange({ ...details, compensation: e.target.value })}
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                rows={2}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Contract</label>
              <textarea
                value={details.contract}
                onChange={(e) => onChange({ ...details, contract: e.target.value })}
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                rows={2}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Application Process Section Component
function ApplicationProcessSection({
  steps,
  onChange,
}: {
  steps: Job['applicationSteps'];
  onChange: (steps: Job['applicationSteps']) => void;
}) {
  const handleAdd = () => {
    const newStep = {
      id: Date.now().toString(),
      number: steps.length + 1,
      title: '',
      description: '',
    };
    onChange([...steps, newStep]);
  };

  const handleUpdate = (id: string, field: 'title' | 'description', value: string) => {
    onChange(
      steps.map((step) => (step.id === id ? { ...step, [field]: value } : step))
    );
  };

  const handleDelete = (id: string) => {
    const updated = steps.filter((step) => step.id !== id);
    // Renumber steps
    const renumbered = updated.map((step, index) => ({ ...step, number: index + 1 }));
    onChange(renumbered);
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <ListChecks className="w-5 h-5 text-slate-600" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Application process</h2>
            <p className="text-sm text-slate-600">Simple, step-by-step path from apply to offer.</p>
          </div>
        </div>
        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
          Visible to candidates
        </span>
      </div>

      <div className="space-y-4">
        {steps.map((step) => (
          <div key={step.id} className="border border-slate-200 rounded-lg p-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold flex-shrink-0">
                {step.number}
              </div>
              <div className="flex-1">
                <input
                  type="text"
                  value={step.title}
                  onChange={(e) => handleUpdate(step.id, 'title', e.target.value)}
                  className="w-full font-medium text-slate-900 mb-2 px-2 py-1 border border-transparent hover:border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  placeholder="Enter step title"
                />
                <textarea
                  value={step.description}
                  onChange={(e) => handleUpdate(step.id, 'description', e.target.value)}
                  className="w-full text-sm text-slate-600 px-2 py-1 border border-transparent hover:border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  rows={2}
                  placeholder="Enter step description"
                />
              </div>
              <button
                onClick={() => handleDelete(step.id)}
                className="text-red-600 hover:text-red-700 text-sm font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button
          onClick={handleAdd}
          className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          Add step
        </button>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-200">
        <p className="text-xs text-slate-500 mb-1">
          Keep 3-5 clear steps to set expectations.
        </p>
        <p className="text-xs text-slate-500">Progress bar auto-generates from steps</p>
      </div>
    </div>
  );
}

