export interface TranscriptEntry {
  id: string;
  timestamp: string;
  speaker: 'Caller' | 'Agent';
  agentName?: string;
  text: string;
}

export interface CallSummary {
  intent: 'High' | 'Medium' | 'Low';
  stage: string;
  channel: 'Inbound' | 'Outbound';
  region?: string;
  risks?: string[];
  objective: string;
  keyPoints: string[];
  risksAndBlockers?: string[];
  outcome: string;
  readyToProgress: string;
  share: string;
}

export interface FollowUpQuestion {
  id: string;
  title: string;
  tags: string[];
  questionText: string;
  status: 'approved' | 'pending' | 'rejected' | 'draft';
  context: string;
  transcriptSnippets?: number;
  suggestedChannel?: string;
}

export interface FollowUpSequence {
  id: string;
  title: string;
  duration: string;
}

export interface CallDetail {
  id: string;
  ventureId: string;
  ventureName: string;
  date: string;
  time: string;
  timezone: string;
  duration: string;
  callerNumber: string;
  callerName?: string;
  callerLocation?: string;
  agentName: string;
  callType: 'Inbound' | 'Outbound';
  status: 'Completed' | 'Missed' | 'In progress';
  assignedTo: string;
  agentNotes: string;
  tags: string[];
  transcript: TranscriptEntry[];
  summary: CallSummary;
  followUpQuestions: FollowUpQuestion[];
  followUpSequence: FollowUpSequence[];
}

export const callDetailData: Record<string, CallDetail> = {
  '1': {
    id: '1',
    ventureId: '1',
    ventureName: 'Aurora Mobility Labs',
    date: 'Today',
    time: '14:12',
    timezone: 'CET',
    duration: '26 min 04 s',
    callerNumber: '+49 173 555 2019',
    callerName: 'Lena',
    callerLocation: 'Berlin, DE',
    agentName: 'D. Chen',
    callType: 'Inbound',
    status: 'Completed',
    assignedTo: 'D. Chen',
    agentNotes: 'Prospect requested an updated pricing deck and maintenance SLA overview to share with leadership this week.',
    tags: ['High Intent'],
    transcript: [
      {
        id: '1',
        timestamp: '00:05',
        speaker: 'Caller',
        text: 'Hi, this is Lena from UrbanMove Berlin. We\'re looking at e-scooter providers for a pilot and I had a few questions about your pricing and maintenance.',
      },
      {
        id: '2',
        timestamp: '00:18',
        speaker: 'Agent',
        agentName: 'D. Chen',
        text: 'Great to meet you, Lena. I can walk you through pilot pricing, how maintenance works, and what a rollout could look like in Berlin. Does that match what you\'re hoping to cover today?',
      },
      {
        id: '3',
        timestamp: '00:36',
        speaker: 'Caller',
        text: 'Yes, and I\'ll also need something I can send to our COO later today — ideally a short deck with numbers and a few scenarios.',
      },
      {
        id: '4',
        timestamp: '01:00',
        speaker: 'Agent',
        agentName: 'D. Chen',
        text: 'Perfect. I\'ll make sure you leave this call with a clear pilot proposal and a deck we can email right after. Before we dive in, how many vehicles are you planning for the first phase?',
      },
      {
        id: '5',
        timestamp: '01:26',
        speaker: 'Caller',
        text: 'We\'re thinking 30 scooters to start, with the potential to scale to 80-100 if the pilot goes well. But we need to see the numbers first.',
      },
      {
        id: '6',
        timestamp: '01:45',
        speaker: 'Agent',
        agentName: 'D. Chen',
        text: 'That makes sense. Let me break down the pricing structure for a 30-scooter pilot, and then we can discuss what scaling to 80-100 would look like.',
      },
    ],
    summary: {
      intent: 'High',
      stage: 'Pilot scoping',
      channel: 'Inbound',
      region: 'Berlin',
      risks: ['Budget approval'],
      objective: 'Lana, operations lead at UrbanMove Berlin, is evaluating Aurora for a 30-scooter pilot with potential expansion to 80-100 vehicles. She needs clear pilot pricing, maintenance coverage details, and a concise deck for internal decision makers.',
      keyPoints: [
        'Comparing Aurora against two incumbent providers on total cost and support responsiveness.',
        'Interested in a 3-6 month pilot focused on Berlin\'s inner ring with room to scale.',
        'Maintenance SLAs and on-the-ground repair times are critical selection criteria.',
      ],
      risksAndBlockers: [],
      outcome: 'High intent',
      readyToProgress: 'pilot proposal',
      share: 'summary',
    },
    followUpQuestions: [
      {
        id: '1',
        title: 'Pilot pricing guardrails',
        tags: ['Pricing', 'High priority'],
        questionText: 'Can you clarify what your ideal price range is for the 30-scooter pilot, including any budget ceilings we should be aware of?',
        status: 'pending',
        context: 'Based on pricing mentions',
        transcriptSnippets: 5,
      },
      {
        id: '2',
        title: 'Expansion triggers',
        tags: ['Pilot - Scale'],
        questionText: 'What factors will be most critical in deciding whether to expand from 30 scooters to 80-100 vehicles after the initial pilot?',
        status: 'pending',
        context: 'Tags: success criteria - decision readiness',
      },
      {
        id: '3',
        title: 'Service-level guarantees',
        tags: ['SLA', 'Reliability'],
        questionText: 'What service-level guarantees would make you feel confident in signing off on the budget for the pilot (e.g., uptime, response times, on-the-ground repair windows)?',
        status: 'pending',
        context: 'Pending admin review',
      },
      {
        id: '4',
        title: 'Internal decision-makers',
        tags: ['Stakeholders'],
        questionText: 'Are there any other decision-makers involved in evaluating Aurora, and what would you like us to address specifically for them in our next update?',
        status: 'pending',
        context: 'Suggested channel: follow-up email',
        suggestedChannel: 'follow-up email',
      },
    ],
    followUpSequence: [
      {
        id: '1',
        title: 'Intro: thank candidate & set expectations',
        duration: '0:03',
      },
      {
        id: '2',
        title: 'Q1 - Pilot pricing guardrails',
        duration: '0:18',
      },
      {
        id: '3',
        title: 'Q2 - Expansion triggers',
        duration: '0:34',
      },
      {
        id: '4',
        title: 'Q3 - Service-level guarantees',
        duration: '0:49',
      },
    ],
  },
  '2': {
    id: '2',
    ventureId: '1',
    ventureName: 'Aurora Mobility Labs',
    date: 'Today',
    time: '13:45',
    timezone: 'CET',
    duration: '05:12',
    callerNumber: 'Unknown number',
    callerLocation: 'São Paulo, BR',
    agentName: 'D. Chen',
    callType: 'Inbound',
    status: 'Missed',
    assignedTo: 'Unassigned',
    agentNotes: 'Voicemail transcription pending.',
    tags: ['After-hours'],
    transcript: [],
    summary: {
      intent: 'Low',
      stage: 'Initial contact',
      channel: 'Inbound',
      region: 'São Paulo',
      objective: 'Missed call from unknown number. Voicemail left.',
      keyPoints: [],
      outcome: 'Missed',
      readyToProgress: 'callback',
      share: 'voicemail',
    },
    followUpQuestions: [],
    followUpSequence: [],
  },
};

