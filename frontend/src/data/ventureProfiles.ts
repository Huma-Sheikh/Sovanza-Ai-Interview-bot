import { VentureProfile } from '../components/ventures/VentureCard';
import { FilterOption } from '../components/ventures/FilterTabs';

export interface VentureProfilesData {
  ventures: VentureProfile[];
  filters: {
    allBrands: { label: string; count: number };
    liveInterviews: { label: string; count: number };
    demoSandbox: { label: string; count: number };
    clientWhiteLabel: { label: string; count: number };
    internalVentures: { label: string; count: number };
  };
  syncStatus: {
    lastSynced: string;
  };
}

export const ventureProfilesData: VentureProfilesData = {
  ventures: [
    {
      id: '1',
      title: 'Aurora Mobility Labs',
      tag: 'ACTIVE',
      tagColor: 'green',
      description: 'Urban e-mobility platform piloting with three OEM partners across EU and LATAM.',
      interviews: 12,
      stage: 'Fit testing',
      owner: 'D. Chen',
      program: null,
      client: null,
      cluster: null,
      cohort: null,
      risk: null,
      region: null,
      isTemplate: false,
      lastUpdated: null,
    },
    {
      id: '2',
      title: 'Northline Retail Cloud',
      tag: 'CLIENT',
      tagColor: 'blue',
      description: 'White-labeled decision engine powering merchandising experiments for Tier-1 retailers.',
      interviews: 8,
      stage: null,
      owner: null,
      program: 'Q2 Client',
      client: 'Northline Group Enterprise',
      cluster: null,
      cohort: null,
      risk: null,
      region: null,
      isTemplate: false,
      lastUpdated: null,
    },
    {
      id: '3',
      title: 'Signal Foundry',
      tag: 'DEMO',
      tagColor: 'blue',
      description: 'Internal sandbox for testing new pricing and packaging narratives across segments.',
      interviews: 5,
      stage: null,
      owner: 'A. Singh',
      program: null,
      client: null,
      cluster: 'PLG SaaS',
      cohort: null,
      risk: null,
      region: null,
      isTemplate: false,
      lastUpdated: null,
    },
    {
      id: '4',
      title: 'Atlas Health OS',
      tag: 'ACTIVE',
      tagColor: 'green',
      description: 'Modular care navigation stack focused on employer-sponsored health plans in the US.',
      interviews: 16,
      stage: null,
      owner: null,
      program: null,
      client: null,
      cluster: null,
      cohort: 'Healthcare',
      risk: 'Med-high',
      region: null,
      isTemplate: false,
      lastUpdated: null,
    },
    {
      id: '5',
      title: 'Helio Insights Studio',
      tag: 'TEMPLATE',
      tagColor: 'blue',
      description: 'Reusable interview script and asset library for new vertical discovery sprints.',
      interviews: 0,
      stage: null,
      owner: null,
      program: null,
      client: null,
      cluster: null,
      cohort: null,
      risk: null,
      region: null,
      isTemplate: true,
      lastUpdated: '3d ago',
    },
    {
      id: '6',
      title: 'Bluewave Commerce OS',
      tag: 'CLIENT',
      tagColor: 'blue',
      description: 'Client-branded experimentation hub for cross-border e-commerce and payments.',
      interviews: 9,
      stage: null,
      owner: null,
      program: null,
      client: 'Bluewave Holdings',
      cluster: null,
      cohort: null,
      risk: null,
      region: 'APAC',
      isTemplate: false,
      lastUpdated: null,
    },
  ],
  filters: {
    allBrands: {
      label: 'All brands',
      count: 182,
    },
    liveInterviews: {
      label: 'Live interviews',
      count: 36,
    },
    demoSandbox: {
      label: 'Demo / sandbox',
      count: 24,
    },
    clientWhiteLabel: {
      label: 'Client white label',
      count: 11,
    },
    internalVentures: {
      label: 'Internal ventures',
      count: 9,
    },
  },
  syncStatus: {
    lastSynced: '12 min ago',
  },
};

