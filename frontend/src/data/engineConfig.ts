export interface BrandingConfig {
  logo: {
    initials: string;
    backgroundColor: string;
    imageUrl?: string;
    format: 'PNG' | 'SVG';
  };
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

export interface ToneConfig {
  preset: string;
  keyRules: string[];
  preview: string;
}

export interface IntroOutroConfig {
  introMessage: string;
  outroMessage: string;
  quickPreview: string;
  media: {
    coverImage?: string;
    introVideo?: string;
    thankYouCard?: string;
  };
  activeMediaTab: 'intro' | 'outro';
}

export interface EngineConfig {
  ventureId: string;
  ventureName: string;
  branding: BrandingConfig;
  tone: ToneConfig;
  introOutro: IntroOutroConfig;
  durationMinutes: number;
}

export const engineConfigData: Record<string, EngineConfig> = {
  '1': {
    ventureId: '1',
    ventureName: 'Aurora Mobility Labs',
    branding: {
      logo: {
        initials: 'VP',
        backgroundColor: '#304677',
        format: 'PNG',
      },
      colors: {
        primary: '#304677',
        secondary: '#87CEEB',
        accent: '#1D1F28',
      },
    },
    tone: {
      preset: 'Professional, friendly',
      keyRules: [
        'Short, clear sentences. Avoid jargon.',
        'Warm and respectful. No emojis.',
      ],
      preview: 'To get started, could you briefly describe what your product does and who it is for? We\'ll ask a few follow-up questions after this.',
    },
    introOutro: {
      introMessage: 'Welcome to the [[venture_name]] interview. This will take around [[duration_minutes]] minutes.',
      outroMessage: 'Thank you for sharing your venture, [[founder_first_name]]. We\'ll review your answers and follow up soon.',
      quickPreview: 'Welcome to the [[venture_name]] interview. This should take about [[duration_minutes]] minutes. You can pause and return at any time.',
      media: {
        coverImage: null,
        introVideo: null,
        thankYouCard: null,
      },
      activeMediaTab: 'intro',
    },
    durationMinutes: 10,
  },
  '2': {
    ventureId: '2',
    ventureName: 'Northline Retail Cloud',
    branding: {
      logo: {
        initials: 'NR',
        backgroundColor: '#1E40AF',
        format: 'PNG',
      },
      colors: {
        primary: '#1E40AF',
        secondary: '#60A5FA',
        accent: '#0F172A',
      },
    },
    tone: {
      preset: 'Professional, formal',
      keyRules: [
        'Use clear, business-focused language.',
        'Avoid casual expressions.',
      ],
      preview: 'Thank you for participating in our retail insights program. This interview will help us understand your shopping preferences.',
    },
    introOutro: {
      introMessage: 'Welcome to the [[venture_name]] interview. This will take around [[duration_minutes]] minutes.',
      outroMessage: 'Thank you for your participation, [[founder_first_name]]. We appreciate your time and insights.',
      quickPreview: 'Welcome to the [[venture_name]] interview. This should take about [[duration_minutes]] minutes. You can pause and return at any time.',
      media: {},
      activeMediaTab: 'intro',
    },
    durationMinutes: 12,
  },
  '3': {
    ventureId: '3',
    ventureName: 'Signal Foundry',
    branding: {
      logo: {
        initials: 'SF',
        backgroundColor: '#7C3AED',
        format: 'SVG',
      },
      colors: {
        primary: '#7C3AED',
        secondary: '#A78BFA',
        accent: '#1E1B4B',
      },
    },
    tone: {
      preset: 'Casual, friendly',
      keyRules: [
        'Use conversational, approachable language.',
        'Keep questions engaging and easy to understand.',
      ],
      preview: 'Hey! Thanks for helping us test some new ideas. This should be quick—we\'re just exploring what pricing and features resonate with users like you.',
    },
    introOutro: {
      introMessage: 'Welcome to the [[venture_name]] interview. This will take around [[duration_minutes]] minutes.',
      outroMessage: 'Thanks for your feedback, [[founder_first_name]]! Your insights help us build better products.',
      quickPreview: 'Welcome to the [[venture_name]] interview. This should take about [[duration_minutes]] minutes. You can pause and return at any time.',
      media: {},
      activeMediaTab: 'intro',
    },
    durationMinutes: 8,
  },
  '4': {
    ventureId: '4',
    ventureName: 'Atlas Health OS',
    branding: {
      logo: {
        initials: 'AH',
        backgroundColor: '#059669',
        format: 'PNG',
      },
      colors: {
        primary: '#059669',
        secondary: '#34D399',
        accent: '#064E3B',
      },
    },
    tone: {
      preset: 'Professional, empathetic',
      keyRules: [
        'Use clear, compassionate language.',
        'Show understanding of healthcare challenges.',
      ],
      preview: 'Thank you for taking time to help us improve healthcare navigation. Your insights will help us build better tools for members like you.',
    },
    introOutro: {
      introMessage: 'Welcome to the [[venture_name]] interview. This will take around [[duration_minutes]] minutes.',
      outroMessage: 'Thank you for sharing your experience, [[founder_first_name]]. We\'ll review your answers and follow up soon.',
      quickPreview: 'Welcome to the [[venture_name]] interview. This should take about [[duration_minutes]] minutes. You can pause and return at any time.',
      media: {},
      activeMediaTab: 'intro',
    },
    durationMinutes: 15,
  },
  '5': {
    ventureId: '5',
    ventureName: 'Helio Insights Studio',
    branding: {
      logo: {
        initials: 'HI',
        backgroundColor: '#F59E0B',
        format: 'PNG',
      },
      colors: {
        primary: '#F59E0B',
        secondary: '#FBBF24',
        accent: '#78350F',
      },
    },
    tone: {
      preset: 'Professional',
      keyRules: [
        'Use clear, neutral language.',
        'Focus on gathering actionable insights.',
      ],
      preview: 'Welcome to this research session. We\'re exploring new opportunities and would value your insights.',
    },
    introOutro: {
      introMessage: 'Welcome to the [[venture_name]] interview. This will take around [[duration_minutes]] minutes.',
      outroMessage: 'Thank you for participating, [[founder_first_name]]. We appreciate your valuable insights.',
      quickPreview: 'Welcome to the [[venture_name]] interview. This should take about [[duration_minutes]] minutes. You can pause and return at any time.',
      media: {},
      activeMediaTab: 'intro',
    },
    durationMinutes: 15,
  },
  '6': {
    ventureId: '6',
    ventureName: 'Bluewave Commerce OS',
    branding: {
      logo: {
        initials: 'BC',
        backgroundColor: '#0284C7',
        format: 'PNG',
      },
      colors: {
        primary: '#0284C7',
        secondary: '#7DD3FC',
        accent: '#0C4A6E',
      },
    },
    tone: {
      preset: 'Professional, friendly',
      keyRules: [
        'Use clear, international-friendly language.',
        'Show appreciation for cross-cultural perspectives.',
      ],
      preview: 'Thank you for participating in our commerce research. Your feedback helps us improve cross-border shopping experiences.',
    },
    introOutro: {
      introMessage: 'Welcome to the [[venture_name]] interview. This will take around [[duration_minutes]] minutes.',
      outroMessage: 'Thank you for your participation, [[founder_first_name]]. We\'ll review your answers and follow up soon.',
      quickPreview: 'Welcome to the [[venture_name]] interview. This should take about [[duration_minutes]] minutes. You can pause and return at any time.',
      media: {},
      activeMediaTab: 'intro',
    },
    durationMinutes: 10,
  },
};

