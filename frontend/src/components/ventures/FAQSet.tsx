import React, { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { VentureSidebar } from './VentureSidebar';
import { faqData, FAQ, faqCategories } from '../../data/faqData';
import { Search, Plus, Edit, Trash2, HelpCircle, X } from 'lucide-react';

export function FAQSetPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { profile, loading } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All FAQs');
  const [editingFAQ, setEditingFAQ] = useState<FAQ | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Get venture ID from URL params or default to '1'
  const ventureId = searchParams.get('ventureId') || '1';
  const faqSet = faqData[ventureId];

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

  if (!faqSet) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 text-lg mb-4">FAQ set not found</p>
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

  const [localFAQs, setLocalFAQs] = useState<FAQ[]>(faqSet.faqs);

  // Filter FAQs based on category and search query
  const filteredFAQs = useMemo(() => {
    let filtered = [...localFAQs];

    // Filter by category
    if (activeCategory !== 'All FAQs') {
      filtered = filtered.filter((faq) => faq.category === activeCategory);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (faq) =>
          faq.question.toLowerCase().includes(query) ||
          faq.answer.toLowerCase().includes(query) ||
          faq.searchTags.some((tag) => tag.toLowerCase().includes(query))
      );
    }

    return filtered;
  }, [localFAQs, activeCategory, searchQuery]);

  const handleDelete = (faqId: string) => {
    if (window.confirm('Are you sure you want to delete this FAQ?')) {
      setLocalFAQs(localFAQs.filter((faq) => faq.id !== faqId));
    }
  };

  const handleSave = () => {
    // This will be connected to backend later
    console.log('Saving FAQs:', localFAQs);
    alert('FAQs saved successfully!');
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'General':
        return 'text-blue-600';
      case 'Process':
        return 'text-orange-600';
      case 'Technical':
        return 'text-green-600';
      case 'Logistics':
        return 'text-blue-500';
      default:
        return 'text-slate-600';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <VentureSidebar activeItem="faqs" />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-8 py-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-slate-900 mb-2">FAQ set</h1>
              <p className="text-slate-600">
                Manage the FAQs used for this venture's candidates. Add common questions, organize them by category, and keep everything searchable for quick reference.
              </p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add FAQ
            </button>
          </div>

          {/* Filter and Search */}
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-2">Filter by category</label>
              <div className="flex items-center gap-2 flex-wrap">
                {faqCategories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      activeCategory === category
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search FAQs by question or keyword"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          {/* FAQs for this venture Section */}
          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">FAQs for this venture</h2>
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                {localFAQs.length} FAQs
              </span>
            </div>
            <p className="text-sm text-slate-600 mb-6">
              These questions appear in the candidate help panel and search results during the interview experience.
            </p>

            {/* FAQ Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900">Question</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900">Category</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900">Search tags</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-slate-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFAQs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-600">
                        No FAQs found. {searchQuery || activeCategory !== 'All FAQs' ? 'Try adjusting your filters.' : 'Click "Add FAQ" to create one.'}
                      </td>
                    </tr>
                  ) : (
                    filteredFAQs.map((faq) => (
                      <tr key={faq.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-4 px-4">
                          <div>
                            <p className="font-medium text-slate-900 mb-1">{faq.question}</p>
                            <p className="text-sm text-slate-600">{faq.answer}</p>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`text-sm font-medium ${getCategoryColor(faq.category)}`}>
                            {faq.category}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2 flex-wrap">
                            {faq.searchTags.map((tag, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center justify-end gap-3">
                            <button
                              onClick={() => setEditingFAQ(faq)}
                              className="text-blue-600 hover:text-blue-700 transition-colors"
                              title="Edit"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(faq.id)}
                              className="text-red-600 hover:text-red-700 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Info Text */}
            <div className="mt-6 pt-6 border-t border-slate-200">
              <p className="text-sm text-slate-600 mb-2">
                <strong>Need more coverage?</strong> Add FAQs for edge-cases like accessibility, data handling, or scheduling conflicts.
              </p>
              <p className="text-sm text-slate-600">
                <strong>SEARCHABLE</strong> Categories and tags make these FAQs instantly searchable from the candidate help drawer.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-white border-t border-slate-200 px-8 py-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Step 2. FAQ set <span className="text-slate-400">Next: Interview flows</span>
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/admin/dashboard')}
                className="px-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                Back
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Save & continue
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit FAQ Modal */}
      {(showAddModal || editingFAQ) && (
        <FAQModal
          faq={editingFAQ}
          onClose={() => {
            setShowAddModal(false);
            setEditingFAQ(null);
          }}
          onSave={(faq) => {
            if (editingFAQ) {
              // Update existing FAQ
              setLocalFAQs(localFAQs.map((f) => (f.id === faq.id ? faq : f)));
              setEditingFAQ(null);
            } else {
              // Add new FAQ
              const newFAQ: FAQ = {
                ...faq,
                id: Date.now().toString(),
                ventureId: ventureId,
              };
              setLocalFAQs([...localFAQs, newFAQ]);
              setShowAddModal(false);
            }
          }}
        />
      )}
    </div>
  );
}

// FAQ Modal Component
function FAQModal({
  faq,
  onClose,
  onSave,
}: {
  faq: FAQ | null;
  onClose: () => void;
  onSave: (faq: Omit<FAQ, 'ventureId'>) => void;
}) {
  const [question, setQuestion] = useState(faq?.question || '');
  const [answer, setAnswer] = useState(faq?.answer || '');
  const [category, setCategory] = useState<FAQ['category']>(faq?.category || 'General');
  const [searchTags, setSearchTags] = useState<string>(faq?.searchTags.join(', ') || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) {
      alert('Please fill in both question and answer.');
      return;
    }

    onSave({
      id: faq?.id || '',
      question: question.trim(),
      answer: answer.trim(),
      category,
      searchTags: searchTags
        .split(',')
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0),
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-slate-900">
            {faq ? 'Edit FAQ' : 'Add FAQ'}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Question</label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter the question"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Answer</label>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={4}
              placeholder="Enter the answer"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FAQ['category'])}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="General">General</option>
              <option value="Process">Process</option>
              <option value="Technical">Technical</option>
              <option value="Logistics">Logistics</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Search tags</label>
            <input
              type="text"
              value={searchTags}
              onChange={(e) => setSearchTags(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter tags separated by commas (e.g., overview, purpose, interview)"
            />
            <p className="text-xs text-slate-500 mt-1">Separate multiple tags with commas</p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-700 hover:text-slate-900 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              {faq ? 'Update FAQ' : 'Add FAQ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


