import { useState } from 'react';
import { Code, Pill, Gavel, BarChart3, Building, User, Palette, Type, Sparkles } from 'lucide-react';

interface Domain {
  id: string;
  name: string;
  icon: any;
  selected: boolean;
}

export function WorkPreferences() {
  const [domains, setDomains] = useState<Domain[]>([
    { id: '1', name: 'Software Engineering', icon: Code, selected: true },
    { id: '2', name: 'Medicine', icon: Pill, selected: false },
    { id: '3', name: 'Law', icon: Gavel, selected: false },
    { id: '4', name: 'Data Analysis', icon: BarChart3, selected: false },
    { id: '5', name: 'Finance', icon: Building, selected: false },
    { id: '6', name: 'Business Operations', icon: Building, selected: false },
    { id: '7', name: 'Life, Physical, and Social Science', icon: User, selected: false },
    { id: '8', name: 'Arts & Design', icon: Palette, selected: false },
    { id: '9', name: 'Language and Audio', icon: Type, selected: false },
    { id: '10', name: 'Humanities', icon: Building, selected: false },
    { id: '11', name: 'Miscellaneous', icon: Sparkles, selected: false },
  ]);

  const [fullTimeCompensation, setFullTimeCompensation] = useState('0');
  const [partTimeCompensation, setPartTimeCompensation] = useState('0');
  const [otherDomain, setOtherDomain] = useState('');

  const toggleDomain = (id: string) => {
    setDomains(domains.map(d => d.id === id ? { ...d, selected: !d.selected } : d));
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Work Preferences</h2>
        <p className="text-gray-600">Define how and when you'd like to work.</p>
        <p className="text-gray-600 mt-1">Use these preferences to help match you with roles that fit your interests and compensation goals.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Left Column - Work Preferences */}
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Work Preferences</h3>
            <p className="text-gray-600 text-sm">Define how and when you'd like to work.</p>
            <p className="text-gray-600 text-sm mt-1">Use these preferences to help match you with roles that fit your interests and compensation goals.</p>
          </div>
        </div>

        {/* Right Column - Domain interests */}
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Domain interests</h3>
            <p className="text-gray-600 text-sm">What domains are you interested in? Select all that apply.</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {domains.map((domain) => {
              const Icon = domain.icon;
              return (
                <button
                  key={domain.id}
                  onClick={() => toggleDomain(domain.id)}
                  className={`p-3 rounded-lg border-2 transition-all text-left ${
                    domain.selected
                      ? 'bg-[#B8D4E8] border-[#304E77] text-[#304E77]'
                      : 'bg-gray-50 border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{domain.name}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Others (please specify)
            </label>
            <input
              type="text"
              value={otherDomain}
              onChange={(e) => setOtherDomain(e.target.value)}
              placeholder="Enter other domains"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none"
            />
          </div>
        </div>
      </div>

      {/* Minimum expected compensation */}
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Minimum expected compensation</h3>
          <p className="text-gray-600 text-sm">Share your minimum expectations. This is private and won't impact your visibility to roles.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Full-time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Full-time</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
              <input
                type="text"
                value={fullTimeCompensation}
                onChange={(e) => setFullTimeCompensation(e.target.value)}
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none"
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">We won't reach out about full-time roles below this. This stays private and won't impact your offers.</p>
          </div>

          {/* Part-time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Part-time</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
              <input
                type="text"
                value={partTimeCompensation}
                onChange={(e) => setPartTimeCompensation(e.target.value)}
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none"
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">We won't reach out about part-time roles below this. This stays private and won't impact your offers.</p>
          </div>
        </div>
      </div>
    </div>
  );
}


