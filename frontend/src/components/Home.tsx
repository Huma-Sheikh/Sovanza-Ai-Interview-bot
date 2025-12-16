import { useState } from 'react';
import { HomeHeader } from './home/HomeHeader';
import { Contracts } from './home/Contracts';
import { Transcript } from './home/Transcript';
import { Assessments } from './home/Assessments';
import { Applications } from './home/Applications';
import { Saved } from './home/Saved';

export function Home() {
  const [activeTab, setActiveTab] = useState<'contracts' | 'transcript' | 'applications' | 'assessments' | 'saved'>('transcript');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'contracts':
        return <Contracts />;
      case 'transcript':
        return <Transcript />;
      case 'applications':
        return <Applications />;
      case 'assessments':
        return <Assessments />;
      case 'saved':
        return <Saved />;
      default:
        return null;
    }
  };

  return (
    <div className="h-full flex flex-col max-w-7xl mx-auto">
      {/* Fixed Header Section */}
      <div className="flex-shrink-0">
        <HomeHeader activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
      
      {/* Scrollable Content Area with Invisible Scrollbar */}
      <div className="flex-1 overflow-y-auto pr-2 home-scrollable min-h-0">
        {renderTabContent()}
      </div>
      
      <style>{`
        .home-scrollable {
          scrollbar-width: thin;
          scrollbar-color: transparent transparent;
        }
        .home-scrollable::-webkit-scrollbar {
          width: 8px;
        }
        .home-scrollable::-webkit-scrollbar-track {
          background: transparent;
        }
        .home-scrollable::-webkit-scrollbar-thumb {
          background: transparent;
          border-radius: 4px;
        }
        .home-scrollable::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 0, 0, 0.2);
        }
        .home-scrollable::-webkit-scrollbar-thumb:active {
          background: rgba(0, 0, 0, 0.3);
        }
      `}</style>
    </div>
  );
}

