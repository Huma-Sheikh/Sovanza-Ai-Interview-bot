import React, { useState, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { VentureSidebar } from './VentureSidebar';
import { FilterTabs, FilterOption } from './FilterTabs';
import { VentureCard, VentureProfile } from './VentureCard';
import { Search, Plus } from 'lucide-react';
import { ventureProfilesData } from '../../data/ventureProfiles';

interface VentureProfilesDashboardProps {
  ventures?: VentureProfile[];
  filters?: FilterOption[];
  syncStatus?: string;
}

export function VentureProfilesDashboard({
  ventures: propVentures,
  filters: propFilters,
  syncStatus: propSyncStatus,
}: VentureProfilesDashboardProps = {}) {
  const { profile } = useAuth();
  const [activeFilter, setActiveFilter] = useState('allBrands');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(2); // Default to page 2 to match image
  const itemsPerPage = 6;

  // Use props if provided, otherwise use data from TypeScript file
  const ventures = propVentures || ventureProfilesData.ventures;
  const filters: FilterOption[] = propFilters || [
    { id: 'allBrands', label: 'All brands', count: ventureProfilesData.filters.allBrands.count },
    { id: 'liveInterviews', label: 'Live interviews', count: ventureProfilesData.filters.liveInterviews.count },
    { id: 'demoSandbox', label: 'Demo / sandbox', count: ventureProfilesData.filters.demoSandbox.count },
    { id: 'clientWhiteLabel', label: 'Client white label', count: ventureProfilesData.filters.clientWhiteLabel.count },
    { id: 'internalVentures', label: 'Internal ventures', count: ventureProfilesData.filters.internalVentures.count },
  ];
  const syncStatus = propSyncStatus || ventureProfilesData.syncStatus.lastSynced;

  // Filter ventures based on search and active filter
  const filteredVentures = useMemo(() => {
    let filtered = [...ventures];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (venture) =>
          venture.title.toLowerCase().includes(query) ||
          venture.description.toLowerCase().includes(query) ||
          venture.tag.toLowerCase().includes(query)
      );
    }

    // Apply category filter (simplified - in real app, this would filter by actual category)
    // For now, we'll just return all ventures for "allBrands"
    if (activeFilter !== 'allBrands') {
      // In a real implementation, you'd filter by the actual category
      // For demo purposes, we'll show all ventures
    }

    return filtered;
  }, [ventures, searchQuery, activeFilter]);

  // Pagination - use actual data length or show 9 pages for demo (matching image)
  const totalPages = Math.max(Math.ceil(filteredVentures.length / itemsPerPage), 9);
  const paginatedVentures = filteredVentures.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  
  // For demo: if we don't have enough ventures for current page, repeat them
  const displayVentures = paginatedVentures.length > 0 
    ? paginatedVentures.length < itemsPerPage && filteredVentures.length > 0
      ? [...paginatedVentures, ...Array.from({ length: itemsPerPage - paginatedVentures.length }, (_, i) => filteredVentures[i % filteredVentures.length])]
      : paginatedVentures
    : [];

  const handleNewVenture = () => {
    // This will be connected to backend later
    console.log('Create new venture');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <VentureSidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-8 py-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-slate-900 mb-2">Venture Profiles</h1>
              <p className="text-slate-600">
                Curate, compare, and operationalize live venture pipelines in one place. Filter by
                interview stage, client program, or internal sandbox.
              </p>
            </div>
            <button
              onClick={handleNewVenture}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              New Venture
            </button>
          </div>

          {/* Search Bar */}
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search ventures, tags, ir"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1); // Reset to first page on search
                }}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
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

        {/* Filter Tabs */}
        <div className="bg-white border-b border-slate-200 px-8 py-4">
          <FilterTabs
            filters={filters}
            activeFilter={activeFilter}
            onFilterChange={(filterId) => {
              setActiveFilter(filterId);
              setCurrentPage(1); // Reset to first page on filter change
            }}
            syncStatus={syncStatus}
          />
        </div>

        {/* Venture Cards Grid */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          {paginatedVentures.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-600 text-lg">No ventures found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {displayVentures.map((venture, index) => (
                <VentureCard key={`${venture.id}-${currentPage}-${index}`} venture={venture} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-1 mt-8">
              {[1, 2, 3].map((page, index) => {
                if (page > totalPages) return null;
                return (
                  <React.Fragment key={page}>
                    <button
                      onClick={() => setCurrentPage(page)}
                      className={`px-2 py-1 text-sm ${
                        currentPage === page
                          ? 'bg-blue-600 text-white font-medium rounded'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {page}
                    </button>
                    {index < 2 && page < totalPages && (
                      <span className="text-slate-400 px-1">•</span>
                    )}
                  </React.Fragment>
                );
              })}
              {totalPages > 3 && (
                <>
                  <span className="text-slate-400 px-1">—</span>
                  <span className="text-slate-600 text-sm px-2">{totalPages}</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

