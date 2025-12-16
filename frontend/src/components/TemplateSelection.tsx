import { useEffect, useState } from 'react';
import { apiClient } from '../lib/api';
import { ArrowLeft, Briefcase, Code, Languages, Star, Play } from 'lucide-react';

interface Template {
  _id: string;
  title: string;
  description: string;
  category: 'tech' | 'business' | 'language' | 'other';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

interface TemplateSelectionProps {
  onBack: () => void;
  onSelectTemplate: (templateId: string, mode: 'practice' | 'interview') => void;
}

const categoryIcons = {
  tech: Code,
  business: Briefcase,
  language: Languages,
  other: Star,
};

const difficultyColors = {
  beginner: 'bg-green-100 text-green-700',
  intermediate: 'bg-orange-100 text-orange-700',
  advanced: 'bg-red-100 text-red-700',
};

export function TemplateSelection({ onBack, onSelectTemplate }: TemplateSelectionProps) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMode, setSelectedMode] = useState<'practice' | 'interview'>('practice');

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const data = await apiClient.getTemplates({ isActive: true });
      setTemplates(data || []);
    } catch (error) {
      console.error('Error loading templates:', error);
    } finally {
      setLoading(false);
    }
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
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Choose Your Interview</h1>
          <p className="text-lg text-slate-600 mb-6">
            Select a template and practice mode to begin your session
          </p>

          <div className="flex gap-4">
            <button
              onClick={() => setSelectedMode('practice')}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                selectedMode === 'practice'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-600'
              }`}
            >
              Practice Mode
            </button>
            <button
              onClick={() => setSelectedMode('interview')}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                selectedMode === 'interview'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-600'
              }`}
            >
              Interview Mode
            </button>
          </div>
          <p className="text-sm text-slate-600 mt-3">
            {selectedMode === 'practice'
              ? 'Casual practice with no time limits and helpful feedback'
              : 'Structured interview with 5 questions and formal evaluation'}
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="text-slate-600 mt-4">Loading templates...</p>
          </div>
        ) : templates.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
            <p className="text-slate-600 text-lg">No templates available yet.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => {
              const Icon = categoryIcons[template.category];
              return (
                <div
                  key={template._id}
                  className="bg-white rounded-xl p-6 border border-slate-200 hover:border-blue-600 hover:shadow-lg transition-all cursor-pointer group"
                  onClick={() => onSelectTemplate(template._id, selectedMode)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                      <Icon className="w-6 h-6 text-blue-600 group-hover:text-white transition-colors" />
                    </div>
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-medium ${
                        difficultyColors[template.difficulty]
                      }`}
                    >
                      {template.difficulty}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{template.title}</h3>
                  <p className="text-slate-600 text-sm mb-4">{template.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 capitalize">
                      {template.category}
                    </span>
                    <Play className="w-5 h-5 text-blue-600 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="text-lg font-bold text-blue-900 mb-2">Quick Start</h3>
          <p className="text-blue-800">
            Don't see what you're looking for? You can start a general practice session without
            selecting a specific template.
          </p>
          <button
            onClick={() => onSelectTemplate('', selectedMode)}
            className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Start General Session
          </button>
        </div>
      </div>
    </div>
  );
}
