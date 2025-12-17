import { useState } from 'react';

interface CommunicationSetting {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
}

export function Communications() {
  const [settings, setSettings] = useState<CommunicationSetting[]>([
    { id: 'email', title: 'Email', description: 'Receive important updates and interview details by email.', enabled: true },
    { id: 'sms', title: 'Text message (SMS)', description: 'Get time-sensitive alerts like interview reminders.', enabled: true },
    { id: 'fulltime', title: 'Full-time opportunities', description: 'Contact me about full-time roles.', enabled: true },
    { id: 'parttime', title: 'Part-time opportunities', description: 'Contact me about part-time roles.', enabled: true },
    { id: 'referral', title: 'Referral opportunities', description: 'Contact me about referral opportunities.', enabled: true },
    { id: 'job', title: 'Job opportunities', description: 'Receive notifications about new job openings, interviews, and invitations.', enabled: true },
    { id: 'work', title: 'Work-related updates', description: 'Get updates about offers, contracts, and project status changes.', enabled: true },
    { id: 'unsubscribe', title: 'Unsubscribe from all', description: 'Turn this on to stop all outreach.', enabled: false },
  ]);

  const toggleSetting = (id: string) => {
    setSettings(settings.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Communications</h2>
        <p className="text-gray-600">Choose how and where you'd like to receive updates.</p>
      </div>

      {/* Communication channels */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Communication channels:</h3>
        <div className="space-y-4">
          {settings.slice(0, 2).map((setting) => (
            <div key={setting.id} className="flex items-start justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-1">{setting.title}</h4>
                <p className="text-sm text-gray-600">{setting.description}</p>
              </div>
              <button
                onClick={() => toggleSetting(setting.id)}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  setting.enabled ? 'bg-[#304E77]' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    setting.enabled ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Opportunity types */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Opportunity types:</h3>
        <div className="space-y-4">
          {settings.slice(2, 5).map((setting) => (
            <div key={setting.id} className="flex items-start justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-1">{setting.title}</h4>
                <p className="text-sm text-gray-600">{setting.description}</p>
              </div>
              <button
                onClick={() => toggleSetting(setting.id)}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  setting.enabled ? 'bg-[#304E77]' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    setting.enabled ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* General */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">General:</h3>
        <div className="space-y-4">
          {settings.slice(5).map((setting) => (
            <div key={setting.id} className="flex items-start justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-1">{setting.title}</h4>
                <p className="text-sm text-gray-600">{setting.description}</p>
              </div>
              <button
                onClick={() => toggleSetting(setting.id)}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  setting.enabled ? 'bg-[#304E77]' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    setting.enabled ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


