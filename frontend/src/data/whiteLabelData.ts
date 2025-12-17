export interface PlatformBranding {
  primaryLogo: {
    url?: string;
    label: string;
    format: string;
  };
  secondaryLogo: {
    url?: string;
    label: string;
    description: string;
  };
  primaryColor: string;
  secondaryColor: string;
  typography: {
    headingFont: string;
    headingWeight: string;
    bodyFont: string;
    bodyWeight: string;
  };
  brandingUrl: string;
  customCSS?: string;
  customJS?: string;
}

export interface VentureTemplate {
  id: string;
  name: string;
  description: string;
  lastUpdated: string;
  theme: {
    name: string;
    status: 'Live' | 'Draft';
  };
  includes: string[];
}

export interface ThemeTemplate {
  id: string;
  name: string;
  description: string;
  selected: boolean;
}

export interface WhiteLabelConfig {
  platformBranding: PlatformBranding;
  ventureTemplates: VentureTemplate[];
  themeTemplates: ThemeTemplate[];
  buttonStyle: 'Rounded' | 'Sharp' | 'Outline';
  navigationStyle: 'Top navigation' | 'Side navigation';
  allowVentureOverrides: boolean;
  activeTab: 'platform' | 'cloning' | 'theming' | 'preview';
}

export const whiteLabelData: WhiteLabelConfig = {
  platformBranding: {
    primaryLogo: {
      label: 'Header & app icon',
      format: 'PNG, SVG - 512x512 recommended',
    },
    secondaryLogo: {
      label: 'Compact or monochrome',
      description: 'Shown on dark backgrounds and emails',
    },
    primaryColor: '#97CEEB',
    secondaryColor: '#304677',
    typography: {
      headingFont: 'System Sans',
      headingWeight: 'Semi-bold',
      bodyFont: 'System Sans',
      bodyWeight: 'Regular',
    },
    brandingUrl: 'https://interviews.yourbrand.com',
  },
  ventureTemplates: [
    {
      id: '1',
      name: 'Customer Support EU',
      description: 'Branding, flows, tone',
      lastUpdated: '2h ago',
      theme: {
        name: 'Default theme',
        status: 'Live',
      },
      includes: ['Branding', 'flows', 'tone'],
    },
    {
      id: '2',
      name: 'Sales SDR - North America',
      description: 'Custom palette, English & Spanish',
      lastUpdated: '1d ago',
      theme: {
        name: 'Light theme',
        status: 'Draft',
      },
      includes: ['Custom palette', 'English & Spanish'],
    },
    {
      id: '3',
      name: 'Internal HR Interviews',
      description: 'Minimal branding, dark header',
      lastUpdated: '3d ago',
      theme: {
        name: 'Dark theme',
        status: 'Live',
      },
      includes: ['Minimal branding', 'dark header'],
    },
  ],
  themeTemplates: [
    {
      id: '1',
      name: 'Light - Conversion focused',
      description: 'Optimized for conversion',
      selected: true,
    },
    {
      id: '2',
      name: 'Dark - High contrast',
      description: 'High contrast for accessibility',
      selected: false,
    },
    {
      id: '3',
      name: 'Neutral - Minimal',
      description: 'Clean and minimal design',
      selected: false,
    },
    {
      id: '4',
      name: 'Accent - Brand color heavy',
      description: 'Emphasizes brand colors',
      selected: false,
    },
  ],
  buttonStyle: 'Rounded',
  navigationStyle: 'Top navigation',
  allowVentureOverrides: true,
  activeTab: 'platform',
};

