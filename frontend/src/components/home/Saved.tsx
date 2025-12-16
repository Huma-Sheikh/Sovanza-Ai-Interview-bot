import { Bookmark } from 'lucide-react';

export function Saved() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <div className="flex flex-col items-center justify-center py-16">
        <div className="w-20 h-20 border-2 border-gray-300 rounded-lg flex items-center justify-center mb-6">
          <Bookmark className="w-12 h-12 text-gray-400" strokeWidth={1.5} />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-3">You don't have anything saved</h3>
        <p className="text-gray-600 text-center max-w-md mb-8 text-base">
          Save listings or assessments to easily find them later.
        </p>
        <button className="bg-[#304E77] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#2a4268] transition-colors">
          Explore opportunities
        </button>
      </div>
    </div>
  );
}

