import { useState } from 'react';
import { Clock, Globe, CheckCircle2, Circle, ChevronRight, Search } from 'lucide-react';

interface OpportunityDetailProps {
  opportunityId: string;
  onBack: () => void;
  onStartApplication?: () => void;
}

interface ApplicationStep {
  id: string;
  label: string;
  completed: boolean;
}

export function OpportunityDetail({ opportunityId, onBack, onStartApplication }: OpportunityDetailProps) {
  const [activeTab, setActiveTab] = useState<'best-match' | 'trending' | 'newest'>('best-match');
  const [selectedOpportunity, setSelectedOpportunity] = useState(opportunityId);
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data for the opportunity - in real app, this would come from API
  const opportunity = {
    id: opportunityId,
    title: 'Senior/Staff Code Review Experts',
    contractType: 'Hourly contract',
    location: 'Remote',
    postedBy: 'Ai interview',
    website: 'Aiinterview.com',
    applicationSteps: [
      { id: '1', label: 'Resume', completed: false },
      { id: '2', label: 'Code Review Session', completed: false },
    ] as ApplicationStep[],
  };

  const completedSteps = opportunity.applicationSteps.filter(step => step.completed).length;
  const totalSteps = opportunity.applicationSteps.length;

  // Mock opportunities list (left sidebar)
  const mockOpportunities = [
    { id: '1', title: 'Aurora Mobility Labs', interviews: 12, selected: selectedOpportunity === '1' },
    { id: '2', title: 'Northline Retail Cloud', interviews: 8, selected: selectedOpportunity === '2' },
    { id: '3', title: 'Signal Foundry', interviews: 5, selected: selectedOpportunity === '3' },
    { id: '4', title: 'Atlas Health OS', interviews: 16, selected: selectedOpportunity === '4' },
  ];

  return (
    <div className="flex gap-6 h-full">
      {/* Left Box - Explore Opportunities List */}
      <div className="w-[400px] flex-shrink-0 flex flex-col border border-[#87CEEB] rounded-[24px] bg-white p-6">
        {/* Title */}
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Explore opportunities</h1>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Type to search"
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('best-match')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeTab === 'best-match'
                ? 'bg-[#304E77] text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Best match
          </button>
          <button
            onClick={() => setActiveTab('trending')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeTab === 'trending'
                ? 'bg-[#304E77] text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Trending
          </button>
          <button
            onClick={() => setActiveTab('newest')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeTab === 'newest'
                ? 'bg-[#304E77] text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Newest
          </button>
        </div>

        {/* Opportunity Cards List */}
        <div className="flex-1 overflow-y-auto space-y-3">
          {mockOpportunities.map((opp) => (
            <div
              key={opp.id}
              onClick={() => setSelectedOpportunity(opp.id)}
              className={`border-2 rounded-2xl p-4 cursor-pointer transition-all ${
                opp.selected
                  ? 'border-[#87CEEB] bg-blue-50/50'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className="flex items-start justify-between">
                <h4 className="font-semibold text-gray-900 text-sm flex-1">{opp.title}</h4>
                <div className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full ml-2">
                  <span>{opp.interviews}</span>
                  <span className="text-[10px]">interviews</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Box - Opportunity Detail View */}
      <div className="flex-1 flex flex-col border border-[#87CEEB] rounded-[24px] bg-white p-8 overflow-y-auto">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
          <button onClick={onBack} className="hover:text-gray-900">
            Explore opportunities
          </button>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-900 font-medium">{opportunity.title}</span>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-500">Application</span>
        </div>

        {/* Title Section */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{opportunity.title}</h1>
          <div className="flex items-center gap-2 mb-4">
            <span className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm font-medium flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {opportunity.contractType}
            </span>
            <span className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm font-medium flex items-center gap-1.5">
              <Globe className="w-4 h-4" />
              {opportunity.location}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#87CEEB] rounded-full flex items-center justify-center">
                <span className="text-[#304E77] font-bold text-sm">Ai</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Posted by {opportunity.postedBy}</p>
                <p className="text-xs text-gray-500">{opportunity.website}</p>
              </div>
            </div>
            <span className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-sm font-medium">
              Open to applications
            </span>
          </div>
        </div>

        {/* Application Status Section */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Application</h2>
            <span className="text-sm text-gray-600">
              {completedSteps} of {totalSteps} steps completed
            </span>
          </div>

          <div className="space-y-4 mb-6">
            {opportunity.applicationSteps.map((step) => (
              <div key={step.id} className="flex items-center gap-3">
                {step.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-300 flex-shrink-0" />
                )}
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{step.label}</p>
                  <p className="text-sm text-gray-500">
                    {step.completed ? 'Done' : 'Not started'}
                  </p>
                </div>
                {!step.completed && (
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                    Not done
                  </span>
                )}
              </div>
            ))}
          </div>

          <button 
            onClick={onStartApplication}
            className="w-full bg-[#304E77] hover:bg-[#253A5C] text-white py-3 px-4 rounded-lg font-semibold transition-colors"
          >
            Start Application
          </button>
        </div>

        {/* Role Overview */}
        <div className="mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-2">Role overview</h3>
          <p className="text-gray-600" style={{ lineHeight: '1.4' }}>
            We are seeking experienced Senior or Staff-level engineers to join our code review team. 
            This is a short-term, fully remote engagement where you'll evaluate code transcripts and 
            provide structured feedback based on our rubric.
          </p>
        </div>

        {/* Key Responsibilities */}
        <div className="mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-2">Key responsibilities</h3>
          <ul className="space-y-0.5 text-gray-600 list-none pl-0" style={{ lineHeight: '1.4' }}>
            <li className="flex">
              <span className="text-[#304E77] mr-2 flex-shrink-0 mt-0.5">•</span>
              <span>Review code transcripts and assess code quality, best practices, and technical accuracy</span>
            </li>
            <li className="flex">
              <span className="text-[#304E77] mr-2 flex-shrink-0 mt-0.5">•</span>
              <span>Score each transcript based on a detailed rubric provided</span>
            </li>
            <li className="flex">
              <span className="text-[#304E77] mr-2 flex-shrink-0 mt-0.5">•</span>
              <span>Provide constructive feedback and identify areas for improvement</span>
            </li>
            <li className="flex">
              <span className="text-[#304E77] mr-2 flex-shrink-0 mt-0.5">•</span>
              <span>Complete reviews within specified timeframes</span>
            </li>
          </ul>
        </div>

        {/* Ideal Qualifications */}
        <div className="mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-2">Ideal qualifications</h3>
          <ul className="space-y-0.5 text-gray-600 list-none pl-0" style={{ lineHeight: '1.4' }}>
            <li className="flex">
              <span className="text-[#304E77] mr-2 flex-shrink-0 mt-0.5">•</span>
              <span>Senior or Staff engineers with 5+ years of professional experience</span>
            </li>
            <li className="flex">
              <span className="text-[#304E77] mr-2 flex-shrink-0 mt-0.5">•</span>
              <span>Strong written communication skills</span>
            </li>
            <li className="flex">
              <span className="text-[#304E77] mr-2 flex-shrink-0 mt-0.5">•</span>
              <span>Experience with code reviews and technical evaluations</span>
            </li>
            <li className="flex">
              <span className="text-[#304E77] mr-2 flex-shrink-0 mt-0.5">•</span>
              <span>Familiarity with modern software development practices</span>
            </li>
          </ul>
        </div>

        {/* More About the Opportunity */}
        <div className="mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-2">More about the opportunity</h3>
          <ul className="space-y-0.5 text-gray-600 list-none pl-0" style={{ lineHeight: '1.4' }}>
            <li className="flex">
              <span className="text-[#304E77] mr-2 flex-shrink-0 mt-0.5">•</span>
              <span>Flexible schedule - work on your own time</span>
            </li>
            <li className="flex">
              <span className="text-[#304E77] mr-2 flex-shrink-0 mt-0.5">•</span>
              <span>Remote work from anywhere</span>
            </li>
            <li className="flex">
              <span className="text-[#304E77] mr-2 flex-shrink-0 mt-0.5">•</span>
              <span>Complete 10-15 reviews per week (approximately 5-10 hours)</span>
            </li>
            <li className="flex">
              <span className="text-[#304E77] mr-2 flex-shrink-0 mt-0.5">•</span>
              <span>Competitive hourly rate based on experience</span>
            </li>
          </ul>
        </div>

        {/* Compensation & Contract Terms */}
        <div className="mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-2">Compensation & contract terms</h3>
          <p className="text-gray-600" style={{ lineHeight: '1.4' }}>
            This is an hourly contractor position with rates ranging from $75-$150 per hour, 
            depending on experience level. You'll be classified as an independent contractor 
            and responsible for your own taxes.
          </p>
        </div>

        {/* Application Process */}
        <div className="mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-2">Application process</h3>
          <ul className="space-y-0.5 text-gray-600 list-none pl-0" style={{ lineHeight: '1.4' }}>
            <li className="flex">
              <span className="text-[#304E77] mr-2 flex-shrink-0 mt-0.5">•</span>
              <span>Submit your resume through this platform</span>
            </li>
            <li className="flex">
              <span className="text-[#304E77] mr-2 flex-shrink-0 mt-0.5">•</span>
              <span>Receive rubric documentation and sample transcripts</span>
            </li>
            <li className="flex">
              <span className="text-[#304E77] mr-2 flex-shrink-0 mt-0.5">•</span>
              <span>Complete a code review session to demonstrate your evaluation approach</span>
            </li>
            <li className="flex">
              <span className="text-[#304E77] mr-2 flex-shrink-0 mt-0.5">•</span>
              <span>If selected, begin reviewing code transcripts on an ongoing basis</span>
            </li>
          </ul>
        </div>

        {/* FAQ Section */}
        <div className="mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Friendly Ask</h3>
          <div className="space-y-4">
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-medium text-gray-900">How is my trip data stored and used?</h4>
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                  Data & privacy
                </span>
              </div>
              <p className="text-sm text-gray-600">Your trip data is encrypted and stored securely...</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-medium text-gray-900">Which cities are currently supported?</h4>
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                  Product scope
                </span>
              </div>
              <p className="text-sm text-gray-600">We currently support major cities across North America...</p>
            </div>
          </div>
        </div>

        {/* Bottom Start Application Button */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <button 
            onClick={onStartApplication}
            className="w-full bg-[#304E77] hover:bg-[#253A5C] text-white py-4 px-6 rounded-lg font-semibold text-lg transition-colors"
          >
            Start Application
          </button>
        </div>
      </div>
    </div>
  );
}

