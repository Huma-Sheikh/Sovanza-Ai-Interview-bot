import { useState } from 'react';
import { Bookmark, Search } from 'lucide-react';

interface Opportunity {
  id: string;
  title: string;
  status: 'ACTIVE' | 'CLIENT' | 'DEMO' | 'TEMPLATE';
  description: string;
  interviews: number;
  details: {
    stage?: string;
    owner?: string;
    program?: string;
    client?: string;
    cluster?: string;
    cohort?: string;
    risk?: string;
    templatePack?: boolean;
    lastUpdated?: string;
    region?: string;
  };
}

const mockOpportunities: Opportunity[] = [
  {
    id: '1',
    title: 'Aurora Mobility Labs',
    status: 'ACTIVE',
    description: 'Urban e-mobility platform for last-mile delivery optimization',
    interviews: 12,
    details: {
      stage: 'Fit testing',
      owner: 'D. Chen',
    },
  },
  {
    id: '2',
    title: 'Northline Retail Cloud',
    status: 'CLIENT',
    description: 'White-labeled decision engine for retail inventory management',
    interviews: 8,
    details: {
      program: 'Q2 Enterprise',
      client: 'Northline Group',
    },
  },
  {
    id: '3',
    title: 'Signal Foundry',
    status: 'DEMO',
    description: 'Internal sandbox for testing new pricing models and features',
    interviews: 5,
    details: {
      cluster: 'PLG SaaS',
      owner: 'A. Singh',
    },
  },
  {
    id: '4',
    title: 'Atlas Health OS',
    status: 'ACTIVE',
    description: 'Modular care navigation stack for healthcare providers',
    interviews: 16,
    details: {
      cohort: 'Healthcare',
      risk: 'Med-high',
    },
  },
  {
    id: '5',
    title: 'Helio Insights Studio',
    status: 'TEMPLATE',
    description: 'Reusable interview script and asset library for research teams',
    interviews: 0,
    details: {
      templatePack: true,
      lastUpdated: '3d ago',
    },
  },
  {
    id: '6',
    title: 'Bluewave Commerce OS',
    status: 'CLIENT',
    description: 'Client-branded experimentation hub for e-commerce platforms',
    interviews: 9,
    details: {
      region: 'APAC',
      client: 'Bluewave Holdings',
    },
  },
];

const getStatusColor = (status: Opportunity['status']) => {
  switch (status) {
    case 'ACTIVE':
      return 'bg-green-100 text-green-700 border-green-200';
    case 'CLIENT':
      return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'DEMO':
      return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'TEMPLATE':
      return 'bg-gray-100 text-gray-700 border-gray-200';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

interface ExploreProps {
  onOpportunityClick?: (opportunityId: string) => void;
}

export function Explore({ onOpportunityClick }: ExploreProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('All roles');
  const [savedFilter, setSavedFilter] = useState(false);

  const filteredOpportunities = mockOpportunities.filter((opp) => {
    const matchesSearch = opp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex items-center gap-4 mb-6 flex-wrap">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Type to search"
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSavedFilter(!savedFilter)}
            className={`px-4 py-2 rounded-lg border transition-colors ${
              savedFilter
                ? 'bg-[#304E77] text-white border-[#304E77]'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4" />
              <span>Saved</span>
            </div>
          </button>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Show</span>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none bg-white"
            >
              <option>All roles</option>
              <option>Active</option>
              <option>Client</option>
              <option>Demo</option>
              <option>Template</option>
            </select>
          </div>
        </div>
      </div>

      {/* Opportunities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredOpportunities.map((opportunity) => (
          <div
            key={opportunity.id}
            onClick={() => onOpportunityClick?.(opportunity.id)}
            className="border-2 border-dashed border-[#87CEEB] rounded-lg p-6 hover:border-solid hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-900 flex-1 mr-2">{opportunity.title}</h3>
              <span
                className={`px-2.5 py-1 text-xs font-medium rounded-full border flex-shrink-0 ${getStatusColor(
                  opportunity.status
                )}`}
              >
                {opportunity.status}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-4 line-clamp-2">{opportunity.description}</p>
            <div className="space-y-2">
              <div className="text-sm text-gray-700">
                <span className="font-medium">{opportunity.interviews}</span> interviews
              </div>
              {opportunity.details.stage && (
                <div className="text-sm text-gray-600">
                  Stage: <span className="font-medium">{opportunity.details.stage}</span>
                </div>
              )}
              {opportunity.details.owner && (
                <div className="text-sm text-gray-600">
                  Owner: <span className="font-medium">{opportunity.details.owner}</span>
                </div>
              )}
              {opportunity.details.program && (
                <div className="text-sm text-gray-600">
                  Program: <span className="font-medium">{opportunity.details.program}</span>
                </div>
              )}
              {opportunity.details.client && (
                <div className="text-sm text-gray-600">
                  Client: <span className="font-medium">{opportunity.details.client}</span>
                </div>
              )}
              {opportunity.details.cluster && (
                <div className="text-sm text-gray-600">
                  Cluster: <span className="font-medium">{opportunity.details.cluster}</span>
                </div>
              )}
              {opportunity.details.cohort && (
                <div className="text-sm text-gray-600">
                  Cohort: <span className="font-medium">{opportunity.details.cohort}</span>
                </div>
              )}
              {opportunity.details.risk && (
                <div className="text-sm text-gray-600">
                  Risk: <span className="font-medium">{opportunity.details.risk}</span>
                </div>
              )}
              {opportunity.details.templatePack && (
                <div className="text-sm text-gray-600">
                  Template pack
                </div>
              )}
              {opportunity.details.lastUpdated && (
                <div className="text-sm text-gray-600">
                  Last updated {opportunity.details.lastUpdated}
                </div>
              )}
              {opportunity.details.region && (
                <div className="text-sm text-gray-600">
                  Region: <span className="font-medium">{opportunity.details.region}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* View More Button */}
      <div className="flex justify-center mt-10">
        <button className="bg-[#304E77] hover:bg-[#2a4268] text-white px-10 py-3 rounded-lg font-bold text-lg transition-colors shadow-lg w-full max-w-4xl">
          View more
        </button>
      </div>
    </div>
  );
}

