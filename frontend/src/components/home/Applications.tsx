import { ArrowRight } from 'lucide-react';

interface Application {
  id: string;
  companyName: string;
  description: string;
  startDate: string;
  progress: string;
  stepsCompleted: number;
  totalSteps: number;
}

const mockApplications: Application[] = [
  {
    id: '1',
    companyName: 'Aurora Mobility Labs',
    description: '12 interviews - Hourly contract - Ai interview',
    startDate: 'Started on 12/04/25',
    progress: '1 of 2 steps completed',
    stepsCompleted: 1,
    totalSteps: 2,
  },
  {
    id: '2',
    companyName: 'Northline Retail Cloud',
    description: '8 interviews - Full-time contract - Ai interview',
    startDate: 'Started on 12/02/25',
    progress: '2 of 3 steps completed',
    stepsCompleted: 2,
    totalSteps: 3,
  },
  {
    id: '3',
    companyName: 'Signal Foundry',
    description: '5 interviews - Part-time contract - Ai interview',
    startDate: 'Started on 11/28/25',
    progress: '1 of 2 steps completed',
    stepsCompleted: 1,
    totalSteps: 2,
  },
];

export function Applications() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <div className="space-y-4">
        {mockApplications.map((application) => (
          <div
            key={application.id}
            className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-2">{application.companyName}</h3>
                <p className="text-sm text-gray-600 mb-2">{application.description}</p>
                <p className="text-sm text-gray-600 mb-3">{application.startDate}</p>
                <div className="inline-flex items-center px-3 py-1 bg-[#B8D4E8] rounded-full">
                  <span className="text-sm font-medium text-[#304E77]">{application.progress}</span>
                </div>
              </div>
              <div className="flex items-center ml-4">
                <ArrowRight className="w-5 h-5 text-gray-400" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

