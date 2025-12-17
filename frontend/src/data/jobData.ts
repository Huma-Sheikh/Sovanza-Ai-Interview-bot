export interface Responsibility {
  id: string;
  title: string;
  description: string;
}

export interface Qualification {
  id: string;
  text: string;
}

export interface OpportunityDetail {
  flexibility: string;
  compensation: string;
  contract: string;
}

export interface ApplicationStep {
  id: string;
  number: number;
  title: string;
  description: string;
}

export interface Job {
  id: string;
  ventureId: string;
  ventureName: string;
  title: string;
  status: 'Open' | 'Closed' | 'Draft';
  roleSummary: string;
  responsibilities: Responsibility[];
  qualifications: Qualification[];
  opportunityDetails: OpportunityDetail;
  applicationSteps: ApplicationStep[];
  hiringManager: string;
  location: string;
  hours: string;
  lastUpdated: string;
}

export const jobData: Record<string, Job[]> = {
  '1': [
    {
      id: '1',
      ventureId: '1',
      ventureName: 'Aurora Mobility Labs',
      title: 'AI Developer Assistant',
      status: 'Open',
      roleSummary: 'As an AI Developer Assistant, you\'ll support engineering teams by reviewing code-related transcripts, structuring feedback, and surfacing insights that improve how we ship AI features.',
      responsibilities: [
        {
          id: '1',
          title: 'Review code transcripts for completeness and clarity.',
          description: 'Spot missing context, flag issues, and tag segments that require developer follow-up.',
        },
        {
          id: '2',
          title: 'Score each transcript using a 10-point rubric.',
          description: 'Apply consistent scoring across calls, highlighting high-risk or low-quality interactions.',
        },
        {
          id: '3',
          title: 'Write concise feedback and summaries for the team.',
          description: 'Distill conversations into short written summaries that developers can scan quickly.',
        },
        {
          id: '4',
          title: 'Collaborate with product and ops on rubric updates.',
          description: 'Suggest rubric changes and examples to keep quality high as the product evolves.',
        },
      ],
      qualifications: [
        {
          id: '1',
          text: 'Experience working with AI tools, developer workflows, or technical support.',
        },
        {
          id: '2',
          text: 'Strong written communication skills and comfort summarizing complex topics.',
        },
        {
          id: '3',
          text: 'Ability to follow structured rubrics while applying sound judgment.',
        },
        {
          id: '4',
          text: 'Reliable internet connection and 8-15 hours per week of availability.',
        },
      ],
      opportunityDetails: {
        flexibility: 'Work asynchronously from anywhere within ±3 hours of CET. Most work is self-paced with optional weekly syncs.',
        compensation: 'Contract-based, hourly compensation with bonuses tied to quality, reliability, and turnaround time.',
        contract: 'Initial 3-month engagement with the option to extend based on mutual fit.',
      },
      applicationSteps: [
        {
          id: '1',
          number: 1,
          title: 'Submit resume and short introduction',
          description: 'Share your background, availability, and tools you\'re comfortable with.',
        },
        {
          id: '2',
          number: 2,
          title: 'Receive rubric documentation',
          description: 'We send a short guide explaining how we score transcripts.',
        },
        {
          id: '3',
          number: 3,
          title: 'Complete a trial transcript set',
          description: 'Score and summarize a small batch of calls using the rubric.',
        },
        {
          id: '4',
          number: 4,
          title: 'Feedback, alignment call, and next steps',
          description: 'We review your work together and, if aligned, move to onboarding.',
        },
      ],
      hiringManager: 'D. Chen',
      location: 'Remote - Flexible hours',
      hours: '8-15 hours per week',
      lastUpdated: 'Today',
    },
    {
      id: '2',
      ventureId: '1',
      ventureName: 'Aurora Mobility Labs',
      title: 'Senior Mobility Engineer',
      status: 'Open',
      roleSummary: 'Lead the development of our urban e-mobility platform, working with OEM partners across EU and LATAM.',
      responsibilities: [
        {
          id: '1',
          title: 'Design and implement mobility solutions.',
          description: 'Build scalable systems for vehicle connectivity and fleet management.',
        },
        {
          id: '2',
          title: 'Collaborate with OEM partners.',
          description: 'Work directly with automotive manufacturers to integrate our platform.',
        },
      ],
      qualifications: [
        {
          id: '1',
          text: '5+ years experience in mobility or automotive technology.',
        },
        {
          id: '2',
          text: 'Strong background in distributed systems and IoT.',
        },
      ],
      opportunityDetails: {
        flexibility: 'Hybrid work model with flexible hours.',
        compensation: 'Competitive salary with equity options.',
        contract: 'Full-time position with benefits.',
      },
      applicationSteps: [
        {
          id: '1',
          number: 1,
          title: 'Submit application',
          description: 'Include your resume and portfolio.',
        },
        {
          id: '2',
          number: 2,
          title: 'Technical interview',
          description: 'Discuss your experience and technical approach.',
        },
      ],
      hiringManager: 'D. Chen',
      location: 'Remote - Flexible hours',
      hours: 'Full-time',
      lastUpdated: '2 days ago',
    },
  ],
  '2': [
    {
      id: '1',
      ventureId: '2',
      ventureName: 'Northline Retail Cloud',
      title: 'Retail Data Analyst',
      status: 'Open',
      roleSummary: 'Analyze retail shopping patterns and help optimize merchandising strategies for Tier-1 retailers.',
      responsibilities: [
        {
          id: '1',
          title: 'Analyze shopping behavior data.',
          description: 'Identify trends and patterns in customer shopping behavior.',
        },
      ],
      qualifications: [
        {
          id: '1',
          text: 'Experience with retail analytics and data science.',
        },
      ],
      opportunityDetails: {
        flexibility: 'Remote work available.',
        compensation: 'Competitive package.',
        contract: 'Full-time position.',
      },
      applicationSteps: [
        {
          id: '1',
          number: 1,
          title: 'Submit application',
          description: 'Include resume and portfolio.',
        },
      ],
      hiringManager: 'Ops Team',
      location: 'Remote',
      hours: 'Full-time',
      lastUpdated: 'Today',
    },
  ],
};

