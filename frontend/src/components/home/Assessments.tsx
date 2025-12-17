import { CheckCircle2 } from 'lucide-react';

export function Assessments() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <div className="space-y-4">
        {/* Assessment Card */}
        <div className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Tool Use Interview</h3>
              <p className="text-sm text-gray-600">Interview - 2 days ago</p>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span className="text-sm font-medium text-green-600">Submitted</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


