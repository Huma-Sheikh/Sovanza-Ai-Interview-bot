import { FileText } from 'lucide-react';

export function Contracts() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <div className="flex flex-col items-center justify-center py-16">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <FileText className="w-8 h-8 text-gray-400" />
        </div>
        <p className="text-gray-500 text-center max-w-md text-base">
          You don't have any contracts yet. You will be notified when companies reach out to you.
        </p>
      </div>
    </div>
  );
}

