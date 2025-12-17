export interface Call {
  id: string;
  ventureId: string;
  date: string;
  time: string;
  caller: string;
  location?: string;
  duration: string;
  status: 'Completed' | 'Missed' | 'In progress' | 'Queued';
  assignedTo: string;
  tags: string[];
  notes?: string;
  callerInitials: string;
  callerIcon?: string;
}

export interface CallStats {
  totalCalls: number;
  completionRate: number;
  avgDuration: string;
  changeVsYesterday?: {
    calls: number;
    completionRate: number;
  };
}

export interface CallTimelineData {
  ventureId: string;
  ventureName: string;
  owner: string;
  voiceBotLive: boolean;
  callsToday: number;
  stats: CallStats;
  calls: Call[];
}

export const callTimelineData: Record<string, CallTimelineData> = {
  '1': {
    ventureId: '1',
    ventureName: 'Aurora Mobility Labs',
    owner: 'D. Chen',
    voiceBotLive: true,
    callsToday: 36,
    stats: {
      totalCalls: 132,
      completionRate: 82,
      avgDuration: '07:24',
      changeVsYesterday: {
        calls: 18,
        completionRate: 6,
      },
    },
    calls: [
      {
        id: '1',
        ventureId: '1',
        date: 'Today',
        time: '14:12',
        caller: '+49 173 556 2019',
        location: 'Berlin, DE',
        duration: '12:43',
        status: 'Completed',
        assignedTo: 'D. Chen',
        tags: ['Test drive', 'High intent'],
        notes: 'Wants pricing deck emailed.',
        callerInitials: 'AM',
      },
      {
        id: '2',
        ventureId: '1',
        date: 'Today',
        time: '13:45',
        caller: 'Unknown number',
        location: 'São Paulo, BR',
        duration: '05:12',
        status: 'Missed',
        assignedTo: 'Unassigned',
        tags: ['After-hours'],
        notes: 'Voicemail transcription pending.',
        callerInitials: 'UN',
      },
      {
        id: '3',
        ventureId: '1',
        date: 'Today',
        time: '13:22',
        caller: 'Routing bot',
        location: 'Queue handoff',
        duration: '02:15',
        status: 'In progress',
        assignedTo: 'Routing bot',
        tags: ['Queue'],
        notes: 'Waiting for agent pickup.',
        callerInitials: 'RB',
      },
      {
        id: '4',
        ventureId: '1',
        date: 'Yesterday',
        time: '18:14',
        caller: '+33 1 42 36 70 00',
        location: 'Paris, FR',
        duration: '15:30',
        status: 'Completed',
        assignedTo: 'D. Chen',
        tags: ['Follow-up', 'OEM partner'],
        notes: 'Shared pilot performance summary.',
        callerInitials: 'MS',
      },
      {
        id: '5',
        ventureId: '1',
        date: 'Yesterday',
        time: '16:45',
        caller: '+44 20 7946 0958',
        location: 'London, UK',
        duration: '08:22',
        status: 'Completed',
        assignedTo: 'D. Chen',
        tags: ['Renewal', 'Strategic'],
        notes: 'Agreed on Q4 expansion trial.',
        callerInitials: 'DC',
      },
      {
        id: '6',
        ventureId: '1',
        date: 'Yesterday',
        time: '15:30',
        caller: '+34 91 123 4567',
        location: 'Madrid, ES',
        duration: '06:18',
        status: 'Completed',
        assignedTo: 'D. Chen',
        tags: ['Inquiry'],
        notes: 'Requested demo scheduling.',
        callerInitials: 'ES',
      },
      {
        id: '7',
        ventureId: '1',
        date: 'Yesterday',
        time: '14:20',
        caller: 'Unknown number',
        location: 'Berlin, DE',
        duration: '03:45',
        status: 'Missed',
        assignedTo: 'Unassigned',
        tags: ['After-hours'],
        notes: 'No voicemail left.',
        callerInitials: 'UN',
      },
      {
        id: '8',
        ventureId: '1',
        date: 'Yesterday',
        time: '12:10',
        caller: '+49 30 12345678',
        location: 'Berlin, DE',
        duration: '09:55',
        status: 'Completed',
        assignedTo: 'D. Chen',
        tags: ['Test drive', 'High intent'],
        notes: 'Interested in fleet pricing.',
        callerInitials: 'TD',
      },
    ],
  },
  '2': {
    ventureId: '2',
    ventureName: 'Northline Retail Cloud',
    owner: 'Ops Team',
    voiceBotLive: true,
    callsToday: 24,
    stats: {
      totalCalls: 89,
      completionRate: 75,
      avgDuration: '06:15',
      changeVsYesterday: {
        calls: 12,
        completionRate: 3,
      },
    },
    calls: [
      {
        id: '1',
        ventureId: '2',
        date: 'Today',
        time: '13:30',
        caller: '+1 212 555 1234',
        location: 'New York, US',
        duration: '10:20',
        status: 'Completed',
        assignedTo: 'Ops Team',
        tags: ['Retail inquiry'],
        notes: 'Interested in merchandising solutions.',
        callerInitials: 'NY',
      },
    ],
  },
};

