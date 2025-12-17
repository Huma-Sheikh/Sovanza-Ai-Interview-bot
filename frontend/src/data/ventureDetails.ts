export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface ColorTheme {
  primary: string;
  secondary: string;
  accent: string;
}

export interface Branding {
  logo: {
    initials: string;
    backgroundColor: string;
  };
  colors: ColorTheme;
  wording: string[];
}

export interface ToneStyle {
  preset: string;
  guidelines: string[];
  livePreview: string;
  voicePrompt?: {
    duration?: string;
    hasRecording?: boolean;
  };
}

export interface KnowledgeFile {
  id: string;
  name: string;
  uploadedBy: string;
  size: string;
  pagesOrRows: string;
  type: 'pdf' | 'xlsx' | 'docx';
}

export interface VentureDetail {
  id: string;
  title: string;
  description: string;
  status: 'ACTIVE' | 'CLIENT' | 'DEMO' | 'TEMPLATE';
  stage?: string;
  owner?: string;
  program?: string;
  client?: string;
  cluster?: string;
  cohort?: string;
  risk?: string;
  region?: string;
  interviews: number;
  branding: Branding;
  faqs: FAQ[];
  tone: ToneStyle;
  systemPrompt: string;
  knowledgeFiles: KnowledgeFile[];
  liveCandidateLink?: string;
}

export const ventureDetailsData: Record<string, VentureDetail> = {
  '1': {
    id: '1',
    title: 'Aurora Mobility Labs',
    description: 'Urban e-mobility platform piloting with three OEM partners across EU and LATAM.',
    status: 'ACTIVE',
    stage: 'Fit testing',
    owner: 'D. Chen',
    interviews: 12,
    branding: {
      logo: {
        initials: 'AM',
        backgroundColor: '#3E630D',
      },
      colors: {
        primary: '#3E630D',
        secondary: '#485563',
        accent: '#87CEEB',
      },
      wording: ['Interview', 'Session', 'Candidate', 'Driver'],
    },
    faqs: [
      {
        id: '1',
        question: 'How is my trip data stored and used?',
        answer: 'Your trip data is encrypted and stored securely. We use it only to improve our mobility services and never share it with third parties without your explicit consent.',
        category: 'Data & privacy',
      },
      {
        id: '2',
        question: 'Which cities are currently supported?',
        answer: 'Aurora is currently available in major cities across the EU (Berlin, Paris, Madrid) and LATAM (São Paulo, Mexico City, Buenos Aires). We\'re expanding to more cities monthly.',
        category: 'Product scope',
      },
    ],
    tone: {
      preset: 'Friendly, professional',
      guidelines: [
        'Use short, concrete questions.',
        'Avoid jargon and emojis.',
        'Prefer bullet points for longer explanations.',
        'Mirror candidate language where possible and keep responses under 3 sentences.',
      ],
      livePreview: 'Hi there—thanks for taking a few minutes to help us improve urban e-mobility. This session should take about 8-10 minutes. We\'ll ask about your routes, charging habits, and what would make Aurora genuinely useful for you.',
      voicePrompt: {
        duration: '00:08',
        hasRecording: true,
      },
    },
    systemPrompt: 'You are the interview assistant for Aurora Mobility Labs. Always: - Explain concepts in clear, non-technical language.- Ask one question at a time. - Tie questions back to how insights will improve urban e-mobility. - Never promise incentives that aren\'t listed in the intro.',
    knowledgeFiles: [
      {
        id: '1',
        name: 'Aurora_Playbook_v3.pdf',
        uploadedBy: 'D. Chen',
        size: '2.4 MB',
        pagesOrRows: '12 pages indexed',
        type: 'pdf',
      },
      {
        id: '2',
        name: 'City_Partnership_FAQ.xlsx',
        uploadedBy: 'Ops workspace',
        size: '320 KB',
        pagesOrRows: '34 rows indexed',
        type: 'xlsx',
      },
    ],
    liveCandidateLink: 'https://aurora.interview.link/candidate',
  },
  '2': {
    id: '2',
    title: 'Northline Retail Cloud',
    description: 'White-labeled decision engine powering merchandising experiments for Tier-1 retailers.',
    status: 'CLIENT',
    program: 'Q2 Client',
    client: 'Northline Group Enterprise',
    interviews: 8,
    branding: {
      logo: {
        initials: 'NR',
        backgroundColor: '#1E40AF',
      },
      colors: {
        primary: '#1E40AF',
        secondary: '#475569',
        accent: '#60A5FA',
      },
      wording: ['Interview', 'Session', 'Candidate', 'Shopper'],
    },
    faqs: [
      {
        id: '1',
        question: 'What types of retail data do you collect?',
        answer: 'We collect anonymized shopping patterns, product preferences, and in-store behavior to help retailers optimize their merchandising strategies.',
        category: 'Data & privacy',
      },
      {
        id: '2',
        question: 'How does the decision engine work?',
        answer: 'Our engine analyzes real-time shopping data to suggest optimal product placements, pricing strategies, and inventory decisions for retail partners.',
        category: 'Product scope',
      },
    ],
    tone: {
      preset: 'Professional, formal',
      guidelines: [
        'Use clear, business-focused language.',
        'Avoid casual expressions.',
        'Provide structured, data-driven responses.',
        'Keep explanations concise and actionable.',
      ],
      livePreview: 'Thank you for participating in our retail insights program. This interview will help us understand your shopping preferences and improve our merchandising strategies.',
      voicePrompt: {
        duration: '00:05',
        hasRecording: false,
      },
    },
    systemPrompt: 'You are the interview assistant for Northline Retail Cloud. Always: - Focus on retail and merchandising insights. - Ask one question at a time. - Use professional, business-appropriate language. - Never discuss pricing or competitive information.',
    knowledgeFiles: [
      {
        id: '1',
        name: 'Retail_Merchandising_Guide.pdf',
        uploadedBy: 'Ops workspace',
        size: '1.8 MB',
        pagesOrRows: '24 pages indexed',
        type: 'pdf',
      },
    ],
    liveCandidateLink: 'https://northline.interview.link/candidate',
  },
  '3': {
    id: '3',
    title: 'Signal Foundry',
    description: 'Internal sandbox for testing new pricing and packaging narratives across segments.',
    status: 'DEMO',
    owner: 'A. Singh',
    cluster: 'PLG SaaS',
    interviews: 5,
    branding: {
      logo: {
        initials: 'SF',
        backgroundColor: '#7C3AED',
      },
      colors: {
        primary: '#7C3AED',
        secondary: '#64748B',
        accent: '#A78BFA',
      },
      wording: ['Interview', 'Session', 'Candidate', 'User'],
    },
    faqs: [
      {
        id: '1',
        question: 'What is Signal Foundry?',
        answer: 'Signal Foundry is an internal testing platform for exploring new pricing models and product packaging strategies.',
        category: 'Product scope',
      },
    ],
    tone: {
      preset: 'Casual, friendly',
      guidelines: [
        'Use conversational, approachable language.',
        'Feel free to use light, professional humor.',
        'Keep questions engaging and easy to understand.',
        'Maintain a helpful, supportive tone.',
      ],
      livePreview: 'Hey! Thanks for helping us test some new ideas. This should be quick—we\'re just exploring what pricing and features resonate with users like you.',
      voicePrompt: {
        duration: '00:06',
        hasRecording: true,
      },
    },
    systemPrompt: 'You are the interview assistant for Signal Foundry. Always: - Keep the tone casual and friendly. - Ask one question at a time. - Focus on pricing and packaging preferences. - Be open to feedback and suggestions.',
    knowledgeFiles: [],
    liveCandidateLink: 'https://signalfoundry.interview.link/candidate',
  },
  '4': {
    id: '4',
    title: 'Atlas Health OS',
    description: 'Modular care navigation stack focused on employer-sponsored health plans in the US.',
    status: 'ACTIVE',
    cohort: 'Healthcare',
    risk: 'Med-high',
    interviews: 16,
    branding: {
      logo: {
        initials: 'AH',
        backgroundColor: '#059669',
      },
      colors: {
        primary: '#059669',
        secondary: '#374151',
        accent: '#34D399',
      },
      wording: ['Interview', 'Session', 'Candidate', 'Member'],
    },
    faqs: [
      {
        id: '1',
        question: 'How does Atlas help with healthcare navigation?',
        answer: 'Atlas provides a comprehensive platform to help members find the right care, understand their benefits, and navigate the healthcare system more effectively.',
        category: 'Product scope',
      },
      {
        id: '2',
        question: 'Is my health information secure?',
        answer: 'Yes, all health information is encrypted and stored in compliance with HIPAA regulations. We never share your data without explicit consent.',
        category: 'Data & privacy',
      },
    ],
    tone: {
      preset: 'Professional, empathetic',
      guidelines: [
        'Use clear, compassionate language.',
        'Avoid medical jargon when possible.',
        'Show understanding of healthcare challenges.',
        'Keep responses supportive and informative.',
      ],
      livePreview: 'Thank you for taking time to help us improve healthcare navigation. Your insights will help us build better tools for members like you. This session takes about 10-12 minutes.',
      voicePrompt: {
        duration: '00:07',
        hasRecording: false,
      },
    },
    systemPrompt: 'You are the interview assistant for Atlas Health OS. Always: - Use empathetic, professional language. - Ask one question at a time. - Focus on healthcare navigation and member experience. - Never provide medical advice or diagnoses.',
    knowledgeFiles: [
      {
        id: '1',
        name: 'Healthcare_Navigation_Guide.pdf',
        uploadedBy: 'Ops workspace',
        size: '3.2 MB',
        pagesOrRows: '45 pages indexed',
        type: 'pdf',
      },
      {
        id: '2',
        name: 'Member_Benefits_Overview.xlsx',
        uploadedBy: 'D. Chen',
        size: '890 KB',
        pagesOrRows: '28 rows indexed',
        type: 'xlsx',
      },
    ],
    liveCandidateLink: 'https://atlas.interview.link/candidate',
  },
  '5': {
    id: '5',
    title: 'Helio Insights Studio',
    description: 'Reusable interview script and asset library for new vertical discovery sprints.',
    status: 'TEMPLATE',
    interviews: 0,
    branding: {
      logo: {
        initials: 'HI',
        backgroundColor: '#F59E0B',
      },
      colors: {
        primary: '#F59E0B',
        secondary: '#6B7280',
        accent: '#FBBF24',
      },
      wording: ['Interview', 'Session', 'Candidate', 'Participant'],
    },
    faqs: [
      {
        id: '1',
        question: 'What is Helio Insights Studio?',
        answer: 'Helio is a template library for creating and managing interview scripts across different verticals and use cases.',
        category: 'Product scope',
      },
    ],
    tone: {
      preset: 'Professional',
      guidelines: [
        'Use clear, neutral language.',
        'Keep questions structured and consistent.',
        'Focus on gathering actionable insights.',
        'Maintain a professional, research-oriented tone.',
      ],
      livePreview: 'Welcome to this research session. We\'re exploring new opportunities and would value your insights. This should take about 15 minutes.',
      voicePrompt: {
        duration: '00:04',
        hasRecording: false,
      },
    },
    systemPrompt: 'You are the interview assistant for Helio Insights Studio. Always: - Use professional, research-focused language. - Ask one question at a time. - Focus on gathering insights and feedback. - Maintain consistency across sessions.',
    knowledgeFiles: [
      {
        id: '1',
        name: 'Template_Guide.pdf',
        uploadedBy: 'Ops workspace',
        size: '1.2 MB',
        pagesOrRows: '18 pages indexed',
        type: 'pdf',
      },
    ],
    liveCandidateLink: 'https://helio.interview.link/candidate',
  },
  '6': {
    id: '6',
    title: 'Bluewave Commerce OS',
    description: 'Client-branded experimentation hub for cross-border e-commerce and payments.',
    status: 'CLIENT',
    client: 'Bluewave Holdings',
    region: 'APAC',
    interviews: 9,
    branding: {
      logo: {
        initials: 'BC',
        backgroundColor: '#0284C7',
      },
      colors: {
        primary: '#0284C7',
        secondary: '#475569',
        accent: '#7DD3FC',
      },
      wording: ['Interview', 'Session', 'Candidate', 'Customer'],
    },
    faqs: [
      {
        id: '1',
        question: 'What regions does Bluewave support?',
        answer: 'Bluewave currently operates across APAC, with active services in Singapore, Hong Kong, Tokyo, and Sydney.',
        category: 'Product scope',
      },
      {
        id: '2',
        question: 'How secure are cross-border payments?',
        answer: 'All payments are processed through encrypted channels and comply with international security standards including PCI DSS.',
        category: 'Data & privacy',
      },
    ],
    tone: {
      preset: 'Professional, friendly',
      guidelines: [
        'Use clear, international-friendly language.',
        'Avoid region-specific slang.',
        'Keep responses concise and helpful.',
        'Show appreciation for cross-cultural perspectives.',
      ],
      livePreview: 'Thank you for participating in our commerce research. Your feedback helps us improve cross-border shopping experiences. This session takes about 10 minutes.',
      voicePrompt: {
        duration: '00:09',
        hasRecording: true,
      },
    },
    systemPrompt: 'You are the interview assistant for Bluewave Commerce OS. Always: - Use professional, international-friendly language. - Ask one question at a time. - Focus on e-commerce and payment experiences. - Respect cultural differences and preferences.',
    knowledgeFiles: [
      {
        id: '1',
        name: 'APAC_Commerce_Guide.pdf',
        uploadedBy: 'Ops workspace',
        size: '2.1 MB',
        pagesOrRows: '31 pages indexed',
        type: 'pdf',
      },
      {
        id: '2',
        name: 'Payment_Processing_Docs.xlsx',
        uploadedBy: 'D. Chen',
        size: '560 KB',
        pagesOrRows: '42 rows indexed',
        type: 'xlsx',
      },
    ],
    liveCandidateLink: 'https://bluewave.interview.link/candidate',
  },
};

