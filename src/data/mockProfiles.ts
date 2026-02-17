import { AccessControlProfile, NullableBoolean, ContextType } from '@/types/accessControl';

export const mockProfiles: AccessControlProfile[] = [
  {
    id: 1,
    partnerId: 12345,
    name: 'Default Access Control',
    systemName: 'default_access',
    description: 'Default access control profile for all content',
    createdAt: 1704067200, // Jan 1, 2024
    updatedAt: 1704153600,
    isDefault: NullableBoolean.TRUE_VALUE,
    rules: [],
  },
  {
    id: 2,
    partnerId: 12345,
    name: 'Premium Content Access',
    systemName: 'premium_access',
    description: 'Access control for premium subscribers only',
    createdAt: 1704240000,
    updatedAt: 1704326400,
    isDefault: NullableBoolean.FALSE_VALUE,
    rules: [
      {
        description: 'Require premium subscription',
        contexts: [ContextType.PLAY],
        conditions: [
          {
            type: 'authenticated' as any,
            privileges: ['premium_subscriber'],
          },
        ],
        actions: [
          {
            type: 'block' as any,
          },
        ],
      },
    ],
  },
  {
    id: 3,
    partnerId: 12345,
    name: 'Geographic Restriction - US Only',
    systemName: 'us_only_access',
    description: 'Content available only in the United States',
    createdAt: 1704412800,
    updatedAt: 1704499200,
    isDefault: NullableBoolean.FALSE_VALUE,
    rules: [
      {
        description: 'Allow only US traffic',
        contexts: [ContextType.PLAY, ContextType.DOWNLOAD],
        conditions: [
          {
            type: 'country' as any,
            countries: 'US',
          },
        ],
        actions: [],
      },
    ],
  },
  {
    id: 4,
    partnerId: 12345,
    name: 'Corporate Network Access',
    systemName: 'corporate_ip_access',
    description: 'Access restricted to corporate IP ranges',
    createdAt: 1704585600,
    updatedAt: 1704672000,
    isDefault: NullableBoolean.FALSE_VALUE,
    rules: [
      {
        description: 'Allow corporate IPs only',
        contexts: [ContextType.PLAY],
        conditions: [
          {
            type: 'ipAddress' as any,
            ranges: '192.168.1.0/24,10.0.0.0/8',
          },
        ],
        actions: [
          {
            type: 'block' as any,
          },
        ],
      },
    ],
  },
  {
    id: 5,
    partnerId: 12345,
    name: 'Scheduled Content',
    systemName: 'scheduled_access',
    description: 'Content available only during specific time windows',
    createdAt: 1704758400,
    updatedAt: 1704844800,
    isDefault: NullableBoolean.FALSE_VALUE,
    rules: [
      {
        description: 'Available Jan 15-30, 2024',
        contexts: [ContextType.PLAY],
        conditions: [
          {
            type: 'scheduled' as any,
            fromDate: 1705276800, // Jan 15, 2024
            toDate: 1706572800, // Jan 30, 2024
          },
        ],
        actions: [],
      },
    ],
  },
];

export const getMockProfile = (id: number): AccessControlProfile | undefined => {
  return mockProfiles.find((p) => p.id === id);
};

export const getMockProfiles = () => {
  return {
    objects: mockProfiles,
    totalCount: mockProfiles.length,
  };
};
