export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: 'General' | 'Process' | 'Technical' | 'Logistics';
  searchTags: string[];
  ventureId: string;
}

export interface FAQSet {
  ventureId: string;
  ventureName: string;
  faqs: FAQ[];
}

export const faqData: Record<string, FAQSet> = {
  '1': {
    ventureId: '1',
    ventureName: 'Aurora Mobility Labs',
    faqs: [
      {
        id: '1',
        question: 'What is this interview about?',
        answer: 'Short overview of the venture profile interview and what we use it for.',
        category: 'General',
        searchTags: ['overview', 'purpose', 'interview'],
        ventureId: '1',
      },
      {
        id: '2',
        question: 'How long does the interview take?',
        answer: 'Give candidates a realistic time estimate so they can plan ahead.',
        category: 'Logistics',
        searchTags: ['duration', 'timing'],
        ventureId: '1',
      },
      {
        id: '3',
        question: 'What do I need to prepare?',
        answer: 'Outline any materials, documents, or setup recommended before starting.',
        category: 'Process',
        searchTags: ['prep', 'requirements'],
        ventureId: '1',
      },
      {
        id: '4',
        question: 'What if I lose connection during the interview?',
        answer: 'Explain how answers are saved and how to resume if something goes wrong.',
        category: 'Technical',
        searchTags: ['connection', 'network', 'error'],
        ventureId: '1',
      },
      {
        id: '5',
        question: 'How is my data stored and used?',
        answer: 'Your trip data is encrypted and stored securely. We use it only to improve our mobility services.',
        category: 'General',
        searchTags: ['data', 'privacy', 'security'],
        ventureId: '1',
      },
      {
        id: '6',
        question: 'Which cities are currently supported?',
        answer: 'Aurora is currently available in major cities across the EU and LATAM regions.',
        category: 'General',
        searchTags: ['cities', 'locations', 'coverage'],
        ventureId: '1',
      },
      {
        id: '7',
        question: 'Can I pause and resume the interview?',
        answer: 'Yes, you can pause at any time and return to complete the interview later.',
        category: 'Process',
        searchTags: ['pause', 'resume', 'continue'],
        ventureId: '1',
      },
      {
        id: '8',
        question: 'What accessibility options are available?',
        answer: 'Our platform supports screen readers, keyboard navigation, and multiple language options.',
        category: 'Technical',
        searchTags: ['accessibility', 'a11y', 'support'],
        ventureId: '1',
      },
    ],
  },
  '2': {
    ventureId: '2',
    ventureName: 'Northline Retail Cloud',
    faqs: [
      {
        id: '1',
        question: 'What is this interview about?',
        answer: 'This interview helps us understand your retail shopping preferences and experiences.',
        category: 'General',
        searchTags: ['overview', 'purpose', 'retail'],
        ventureId: '2',
      },
      {
        id: '2',
        question: 'How long does the interview take?',
        answer: 'The interview typically takes 10-12 minutes to complete.',
        category: 'Logistics',
        searchTags: ['duration', 'time'],
        ventureId: '2',
      },
      {
        id: '3',
        question: 'What information will you collect?',
        answer: 'We collect anonymized shopping patterns and product preferences.',
        category: 'Process',
        searchTags: ['data', 'collection', 'privacy'],
        ventureId: '2',
      },
      {
        id: '4',
        question: 'Is my payment information secure?',
        answer: 'We do not collect or store any payment information during this interview.',
        category: 'Technical',
        searchTags: ['payment', 'security', 'privacy'],
        ventureId: '2',
      },
    ],
  },
  '3': {
    ventureId: '3',
    ventureName: 'Signal Foundry',
    faqs: [
      {
        id: '1',
        question: 'What is this interview about?',
        answer: 'We\'re testing new pricing and packaging ideas to better serve users like you.',
        category: 'General',
        searchTags: ['overview', 'testing', 'pricing'],
        ventureId: '3',
      },
      {
        id: '2',
        question: 'How long does the interview take?',
        answer: 'This quick session should take about 8 minutes.',
        category: 'Logistics',
        searchTags: ['duration', 'time'],
        ventureId: '3',
      },
      {
        id: '3',
        question: 'Will my feedback be used?',
        answer: 'Yes, your feedback directly influences our product development decisions.',
        category: 'Process',
        searchTags: ['feedback', 'impact', 'development'],
        ventureId: '3',
      },
    ],
  },
  '4': {
    ventureId: '4',
    ventureName: 'Atlas Health OS',
    faqs: [
      {
        id: '1',
        question: 'What is this interview about?',
        answer: 'This interview helps us understand your healthcare navigation needs and experiences.',
        category: 'General',
        searchTags: ['overview', 'healthcare', 'navigation'],
        ventureId: '4',
      },
      {
        id: '2',
        question: 'How long does the interview take?',
        answer: 'The interview typically takes 12-15 minutes to complete.',
        category: 'Logistics',
        searchTags: ['duration', 'time'],
        ventureId: '4',
      },
      {
        id: '3',
        question: 'Is my health information secure?',
        answer: 'All information is encrypted and stored in compliance with HIPAA regulations.',
        category: 'Technical',
        searchTags: ['security', 'HIPAA', 'privacy'],
        ventureId: '4',
      },
      {
        id: '4',
        question: 'What do I need to prepare?',
        answer: 'No preparation needed. Just share your honest experiences and thoughts.',
        category: 'Process',
        searchTags: ['prep', 'requirements'],
        ventureId: '4',
      },
    ],
  },
  '5': {
    ventureId: '5',
    ventureName: 'Helio Insights Studio',
    faqs: [
      {
        id: '1',
        question: 'What is this interview about?',
        answer: 'This is a research session exploring new opportunities and gathering insights.',
        category: 'General',
        searchTags: ['overview', 'research', 'insights'],
        ventureId: '5',
      },
      {
        id: '2',
        question: 'How long does the interview take?',
        answer: 'The research session typically takes about 15 minutes.',
        category: 'Logistics',
        searchTags: ['duration', 'time'],
        ventureId: '5',
      },
    ],
  },
  '6': {
    ventureId: '6',
    ventureName: 'Bluewave Commerce OS',
    faqs: [
      {
        id: '1',
        question: 'What is this interview about?',
        answer: 'This interview helps us understand your cross-border shopping and payment experiences.',
        category: 'General',
        searchTags: ['overview', 'commerce', 'payments'],
        ventureId: '6',
      },
      {
        id: '2',
        question: 'How long does the interview take?',
        answer: 'The interview typically takes 10 minutes to complete.',
        category: 'Logistics',
        searchTags: ['duration', 'time'],
        ventureId: '6',
      },
      {
        id: '3',
        question: 'Which regions are supported?',
        answer: 'We currently support APAC regions including Singapore, Hong Kong, Tokyo, and Sydney.',
        category: 'General',
        searchTags: ['regions', 'locations', 'APAC'],
        ventureId: '6',
      },
      {
        id: '4',
        question: 'Is my payment information secure?',
        answer: 'All payments are processed through encrypted channels and comply with international security standards.',
        category: 'Technical',
        searchTags: ['payment', 'security', 'encryption'],
        ventureId: '6',
      },
    ],
  },
};

export const faqCategories = ['All FAQs', 'General', 'Process', 'Technical', 'Logistics'] as const;

