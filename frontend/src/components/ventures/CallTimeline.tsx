import { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { VentureSidebar } from './VentureSidebar';
import { callTimelineData, Call } from '../../data/callData';
import { Search, Download, Phone, Filter, ChevronLeft, ChevronRight } from 'lucide-react';


export function CallTimelinePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { profile, loading } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('Last 7 days');
  const [statusFilter, setStatusFilter] = useState('Completed & missed');
  const [ownerFilter, setOwnerFilter] = useState('Any assignee');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 25;

  // Get venture ID from URL params or default to '1'
  const ventureId = searchParams.get('ventureId') || '1';
  const timelineData = callTimelineData[ventureId];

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

  if (!timelineData) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 text-lg mb-4">Call timeline not found</p>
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

  // Filter calls based on search and filters
  const filteredCalls = useMemo(() => {
    let filtered = [...timelineData.calls];

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (call) =>
          call.caller.toLowerCase().includes(query) ||
          call.tags.some((tag) => tag.toLowerCase().includes(query)) ||
          call.notes?.toLowerCase().includes(query) ||
          call.location?.toLowerCase().includes(query)
      );
    }

    // Filter by status
    if (statusFilter !== 'Completed & missed') {
      if (statusFilter === 'Completed') {
        filtered = filtered.filter((call) => call.status === 'Completed');
      } else if (statusFilter === 'Missed') {
        filtered = filtered.filter((call) => call.status === 'Missed');
      } else if (statusFilter === 'In progress') {
        filtered = filtered.filter((call) => call.status === 'In progress');
      }
    }

    // Filter by owner
    if (ownerFilter !== 'Any assignee') {
      filtered = filtered.filter((call) => call.assignedTo === ownerFilter);
    }

    return filtered;
  }, [timelineData.calls, searchQuery, statusFilter, ownerFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredCalls.length / itemsPerPage);
  const paginatedCalls = filteredCalls.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-700';
      case 'Missed':
        return 'bg-red-100 text-red-700';
      case 'In progress':
        return 'bg-blue-100 text-blue-700';
      case 'Queued':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const handleExport = () => {
    // This will be connected to backend later
    console.log('Exporting calls:', filteredCalls);
    alert('Export functionality coming soon!');
  };

  const handleSaveFilters = () => {
    // This will be connected to backend later
    console.log('Saving filters as default');
    alert('Filters saved as default!');
  };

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
            <span className="text-slate-600 text-sm">
              {timelineData.ventureName} - Calls
            </span>
          </div>

          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-slate-900 mb-2">Call timeline</h1>
              <p className="text-slate-600 mb-4">
                A focused, visual stream of every call for this venture. Scan patterns at a glance and open individual records in one click.
              </p>
              <div className="flex items-center gap-3 flex-wrap">
                {timelineData.voiceBotLive && (
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                    Voice bot live
                  </span>
                )}
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                  {timelineData.callsToday} calls today
                </span>
                <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium">
                  Owner: {timelineData.owner}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search calls by phone, tag, or note"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export logs
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          {/* Today's Activity Section */}
          <TodayActivitySection
            stats={timelineData.stats}
            dateFilter={dateFilter}
            statusFilter={statusFilter}
            ownerFilter={ownerFilter}
            onDateFilterChange={setDateFilter}
            onStatusFilterChange={setStatusFilter}
            onOwnerFilterChange={setOwnerFilter}
            onSearchChange={setSearchQuery}
            searchQuery={searchQuery}
          />

          {/* Call List */}
          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Call records</h2>
              <span className="text-sm text-slate-600">
                Showing {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, filteredCalls.length)} of {filteredCalls.length}
              </span>
            </div>

            <div className="space-y-4">
              {paginatedCalls.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-slate-600">No calls found matching your filters.</p>
                </div>
              ) : (
                paginatedCalls.map((call) => (
                  <CallRecordCard key={call.id} call={call} getStatusColor={getStatusColor} onNavigate={navigate} />
                ))
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-end gap-2 mt-6">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                >
                  <ChevronLeft className="w-4 h-4 inline" />
                  Prev
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white'
                          : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                >
                  Next
                  <ChevronRight className="w-4 h-4 inline" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-white border-t border-slate-200 px-8 py-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Calls workspace A unique, timeline-style view of every call, designed for fast scanning and deep dives.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={handleExport}
                className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
              >
                Export current view
              </button>
              <button
                onClick={handleSaveFilters}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Save filters as default
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Today's Activity Section Component
function TodayActivitySection({
  stats,
  dateFilter,
  statusFilter,
  ownerFilter,
  onDateFilterChange,
  onStatusFilterChange,
  onOwnerFilterChange,
  onSearchChange,
  searchQuery,
}: {
  stats: any;
  dateFilter: string;
  statusFilter: string;
  ownerFilter: string;
  onDateFilterChange: (filter: string) => void;
  onStatusFilterChange: (filter: string) => void;
  onOwnerFilterChange: (filter: string) => void;
  onSearchChange: (query: string) => void;
  searchQuery: string;
}) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Phone className="w-5 h-5 text-slate-600" />
        <h2 className="text-lg font-semibold text-slate-900">Today's activity</h2>
        <span className="text-sm text-slate-600">Live view of calls across bots and agents.</span>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-600">Total calls</span>
            {stats.changeVsYesterday && (
              <span className="text-xs text-green-600 font-medium">
                +{stats.changeVsYesterday.calls}% vs. yesterday
              </span>
            )}
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats.totalCalls}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-600">Completion rate</span>
            {stats.changeVsYesterday && (
              <span className="text-xs text-green-600 font-medium">
                +{stats.changeVsYesterday.completionRate} pts
              </span>
            )}
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats.completionRate}%</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="mb-2">
            <span className="text-sm text-slate-600">Avg. duration</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats.avgDuration}</p>
          <p className="text-xs text-slate-500 mt-1">Last 24 hours</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 mb-4">
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
            <select
              value={dateFilter}
              onChange={(e) => onDateFilterChange(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            >
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Today</option>
              <option>Yesterday</option>
              <option>This week</option>
              <option>This month</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            >
              <option>Completed & missed</option>
              <option>Completed</option>
              <option>Missed</option>
              <option>In progress</option>
              <option>Queued</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Owner</label>
            <select
              value={ownerFilter}
              onChange={(e) => onOwnerFilterChange(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            >
              <option>Any assignee</option>
              <option>D. Chen</option>
              <option>Ops Team</option>
              <option>Unassigned</option>
              <option>Routing bot</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search within results"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>
          <button className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors font-medium flex items-center gap-2 text-sm">
            <Filter className="w-4 h-4" />
            Filter
          </button>
        </div>
      </div>
    </div>
  );
}

// Call Record Card Component
function CallRecordCard({
  call,
  getStatusColor,
  onNavigate,
}: {
  call: Call;
  getStatusColor: (status: string) => string;
  onNavigate: (path: string) => void;
}) {
  const handleClick = () => {
    onNavigate(`/admin/dashboard/calls/${call.id}`);
  };

  return (
    <div
      onClick={handleClick}
      className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
    >
      <div className="flex items-start gap-4">
        {/* Caller Icon */}
        <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
          {call.callerInitials}
        </div>

        {/* Call Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-2">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium text-slate-900">
                  {call.date} - {call.time}
                </span>
              </div>
              <p className="text-sm text-slate-700">
                {call.caller} {call.location && `- ${call.location}`}
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(call.status)}`}>
              {call.status}
            </span>
          </div>

          <div className="flex items-center gap-4 text-sm text-slate-600 mb-2">
            <span>Duration - {call.duration}</span>
            <span>Assigned - {call.assignedTo}</span>
          </div>

          {/* Tags and Notes */}
          <div className="mt-3 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              {call.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs"
                >
                  {tag}
                </span>
              ))}
            </div>
            {call.notes && (
              <p className="text-sm text-slate-600">
                <span className="font-medium">Notes -</span> {call.notes}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

