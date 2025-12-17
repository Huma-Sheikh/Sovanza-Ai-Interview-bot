import { HelpCircle, Settings } from 'lucide-react';

interface HomeHeaderProps {
  activeTab: 'contracts' | 'transcript' | 'applications' | 'assessments' | 'saved';
  onTabChange: (tab: 'contracts' | 'transcript' | 'applications' | 'assessments' | 'saved') => void;
}

export function HomeHeader({ activeTab, onTabChange }: HomeHeaderProps) {
  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back!</h1>
          <p className="text-gray-600">Continue where you left off with your contracts and offers.</p>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <HelpCircle className="w-5 h-5 text-gray-600" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Settings className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Important Tasks Section */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Important Tasks (2)</h2>
        <div className="bg-[#B8D4E8] rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Complete Your Profile</h3>
          <p className="text-gray-700 mb-4">Completed profiles are more likely to be discovered and hired by companies.</p>
          <button className="bg-[#304E77] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#2a4268] transition-colors">
            Complete now
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="flex gap-1 border-b border-gray-300">
          <button
            onClick={() => onTabChange('contracts')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'contracts'
                ? 'text-[#304E77] border-b-2 border-[#304E77]'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Contracts
          </button>
          <button
            onClick={() => onTabChange('transcript')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'transcript'
                ? 'text-[#304E77] border-b-2 border-[#304E77]'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Transcript
          </button>
          <button
            onClick={() => onTabChange('applications')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'applications'
                ? 'text-[#304E77] border-b-2 border-[#304E77]'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Applications
          </button>
          <button
            onClick={() => onTabChange('assessments')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'assessments'
                ? 'text-[#304E77] border-b-2 border-[#304E77]'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Assessments
          </button>
          <button
            onClick={() => onTabChange('saved')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'saved'
                ? 'text-[#304E77] border-b-2 border-[#304E77]'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Saved
          </button>
        </div>
      </div>
    </>
  );
}


