import React from 'react';

export interface FilterOption {
  id: string;
  label: string;
  count: number;
}

interface FilterTabsProps {
  filters: FilterOption[];
  activeFilter: string;
  onFilterChange: (filterId: string) => void;
  syncStatus?: string;
}

export function FilterTabs({ filters, activeFilter, onFilterChange, syncStatus }: FilterTabsProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {filters.map((filter) => (
        <button
          key={filter.id}
          onClick={() => onFilterChange(filter.id)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            activeFilter === filter.id
              ? 'bg-blue-600 text-white'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          {filter.label} ({filter.count})
        </button>
      ))}
      {syncStatus && (
        <div className="ml-auto text-sm text-slate-500">
          Synced {syncStatus}
        </div>
      )}
    </div>
  );
}

