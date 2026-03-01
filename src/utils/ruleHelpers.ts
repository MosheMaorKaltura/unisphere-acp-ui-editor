import {
  Rule,
  RuleCondition,
  RuleAction,
  ConditionType,
  ActionType,
  RuleTemplate,
  RuleContext,
} from '@/types/accessControl';

// Re-export RuleCategory enum
export enum RuleCategory {
  RESTRICTION = 'restriction',
  ACTION = 'action',
}

// Numeric mappings for Kaltura API enum values
// Context Type mappings (KalturaContextType enum)
const CONTEXT_TYPE_MAP: Record<string | number, string> = {
  1: 'PLAY',
  2: 'DOWNLOAD',
  3: 'THUMBNAIL',
  4: 'METADATA',
  5: 'EXPORT',
  6: 'SERVE',
  'play': 'PLAY',
  'download': 'DOWNLOAD',
  'thumbnail': 'THUMBNAIL',
  'metadata': 'METADATA',
  'export': 'EXPORT',
  'serve': 'SERVE',
};

// Condition Type mappings (KalturaConditionType enum)
const CONDITION_TYPE_MAP: Record<string | number, string> = {
  1: 'Event Notification Field',
  2: 'Event Notification Object Changed',
  3: 'Metadata Field Changed',
  4: 'Metadata Field Compare',
  5: 'Metadata Field Match',
  6: 'Authenticated',
  7: 'Country',
  8: 'IP Address',
  9: 'Site',
  10: 'User Agent',
  11: 'Field Match',
  12: 'Field Compare',
  13: 'Asset Properties Compare',
  14: 'Active Edge Validate',
  15: 'User Role',
  16: 'Geo Distance',
  17: 'Or Condition',
  18: 'HTTP Header',
  19: 'Delivery Profile',
  20: 'Active Edge Validate', // Legacy mapping, correct value is 14
  21: 'Anonymous IP',
  'authenticated': 'Authenticated',
  'country': 'Country',
  'ipAddress': 'IP Address',
  'site': 'Site',
  'userAgent': 'User Agent',
  'activeEdge': 'Active Edge Server',
  'userRole': 'User Role',
  'anonymousIp': 'Anonymous IP',
  'httpHeader': 'HTTP Header',
  'scheduled': 'Scheduled',
};

// Action Type mappings (KalturaRuleActionType enum)
const ACTION_TYPE_MAP: Record<string | number, string> = {
  1: 'Block',
  2: 'Preview',
  3: 'Limit Flavors',
  4: 'Limit Delivery Profiles',
  5: 'Request Host Regex',
  6: 'Serve From Remote Server',
  7: 'Limit Thumbnail Capture',
  8: 'DRM Policy',
  9: 'Limit Transcoding',
  'block': 'Block',
  'preview': 'Preview',
  'limitFlavors': 'Limit Flavors',
  'limitDeliveryProfiles': 'Limit Delivery Profiles',
  'requestHostRegex': 'Request Host Regex',
  'serveFromRemoteServer': 'Serve From Remote Server',
  'limitThumbnailCapture': 'Limit Thumbnail Capture',
  'drmPolicy': 'DRM Policy',
};

// Helper to extract context type from RuleContext (handles both strings and objects)
export function extractContextType(context: RuleContext): string {
  // Handle null or undefined
  if (context == null) {
    return 'UNKNOWN';
  }

  let typeValue: string | number | undefined;

  // Handle object with type property
  if (typeof context === 'object' && 'type' in context) {
    typeValue = (context as any).type;
  } else {
    // Handle direct value (string or number)
    typeValue = context as any;
  }

  // Look up in mapping
  if (typeValue != null) {
    const mapped = CONTEXT_TYPE_MAP[typeValue];
    if (mapped) {
      return mapped;
    }
  }

  // Fallback - try to convert to string
  try {
    const str = String(typeValue || context);
    return str && str !== '[object Object]' ? str.toUpperCase() : 'UNKNOWN';
  } catch (e) {
    return 'UNKNOWN';
  }
}

// Rule templates for creating new rules
export const RULE_TEMPLATES: RuleTemplate[] = [
  // Restrictions
  {
    type: 'country',
    category: RuleCategory.RESTRICTION,
    label: 'Country Restriction',
    description: 'Block or allow access based on geographic location',
    icon: '🌍',
  },
  {
    type: 'ipAddress',
    category: RuleCategory.RESTRICTION,
    label: 'IP Address Restriction',
    description: 'Control access based on client IP addresses',
    icon: '🖥️',
  },
  {
    type: 'site',
    category: RuleCategory.RESTRICTION,
    label: 'Site/Domain Restriction',
    description: 'Limit where content can be embedded or accessed',
    icon: '🌐',
  },
  {
    type: 'userAgent',
    category: RuleCategory.RESTRICTION,
    label: 'User Agent Restriction',
    description: 'Block specific browsers, bots, or client applications',
    icon: '🤖',
  },
  {
    type: 'scheduled',
    category: RuleCategory.RESTRICTION,
    label: 'Schedule Restriction',
    description: 'Control access based on date/time windows',
    icon: '📅',
  },
  {
    type: 'authenticated',
    category: RuleCategory.RESTRICTION,
    label: 'Session Restriction',
    description: 'Require valid Kaltura session with specific privileges',
    icon: '🔐',
  },
  // Actions
  {
    type: 'block',
    category: RuleCategory.ACTION,
    label: 'Block Action',
    description: 'Completely deny access when conditions are met',
    icon: '🚫',
  },
  {
    type: 'preview',
    category: RuleCategory.ACTION,
    label: 'Preview Action',
    description: 'Allow limited preview duration before requiring authentication',
    icon: '👁️',
  },
  {
    type: 'limitFlavors',
    category: RuleCategory.ACTION,
    label: 'Limit Flavors',
    description: 'Control which video quality flavors are available',
    icon: '🎬',
  },
  {
    type: 'limitDeliveryProfiles',
    category: RuleCategory.ACTION,
    label: 'Limit Delivery Profiles',
    description: 'Restrict which streaming delivery profiles can be used',
    icon: '📡',
  },
  {
    type: 'serveFromRemoteServer',
    category: RuleCategory.ACTION,
    label: 'Serve From Server Node',
    description: 'Direct traffic to specific edge servers',
    icon: '🖥️',
  },
  {
    type: 'requestHostRegex',
    category: RuleCategory.ACTION,
    label: 'Modify Request Host',
    description: 'Rewrite request hostnames using regex patterns',
    icon: '🔧',
  },
  {
    type: 'drmPolicy',
    category: RuleCategory.ACTION,
    label: 'DRM Policy',
    description: 'Apply specific DRM licensing policies',
    icon: '🔒',
  },
];

// Get human-readable label for condition type
export function getConditionTypeLabel(type: ConditionType | string | number, objectType?: string): string {
  // ALWAYS prefer objectType if available, as the type field may not match expected enum
  if (objectType) {
    const objectTypeLabels: Record<string, string> = {
      'KalturaAuthenticatedCondition': 'Session/Authentication',
      'KalturaCountryCondition': 'Country',
      'KalturaHttpHeaderCondition': 'HTTP Header',
      'KalturaIpAddressCondition': 'IP Address',
      'KalturaAnonymousIPCondition': 'Anonymous IP',
      'KalturaSiteCondition': 'Site/Domain',
      'KalturaUserAgentCondition': 'User Agent',
      'KalturaScheduledCondition': 'Scheduled',
      'KalturaFieldMatchCondition': 'Field Match',
      'KalturaFieldCompareCondition': 'Field Compare',
      'KalturaMetadataFieldCondition': 'Metadata Field',
      'KalturaAuthenticatedUserCondition': 'Authenticated User',
      'KalturaUserEmailCondition': 'User Email',
      'KalturaUserRoleCondition': 'User Role',
      'KalturaGeoDistanceCondition': 'Geo Distance',
      'KalturaOrCondition': 'OR Condition',
      'KalturaHashCondition': 'Hash',
      'KalturaSessionTypeCondition': 'Session Type',
      'KalturaActionNameCondition': 'Action Name',
      'KalturaDeliveryProfileCondition': 'Delivery Profile',
      'KalturaValidateActiveEdgeCondition': 'Active Edge Server',
    };

    const label = objectTypeLabels[objectType];
    if (label) return label;
  }

  if (type == null && !objectType) return 'Unknown Condition';

  // Fallback to type-based lookup
  const mapped = CONDITION_TYPE_MAP[type];
  if (mapped) return mapped;

  // Try enum mapping
  const labels: Record<string, string> = {
    [ConditionType.AUTHENTICATED]: 'Session/Authentication',
    [ConditionType.HTTP_HEADER]: 'HTTP Header',
    [ConditionType.COUNTRY]: 'Country',
    [ConditionType.IP_ADDRESS]: 'IP Address',
    [ConditionType.ANONYMOUS_IP]: 'Anonymous IP',
    [ConditionType.SITE]: 'Site/Domain',
    [ConditionType.USER_AGENT]: 'User Agent',
    [ConditionType.FIELD_MATCH]: 'Field Match',
    [ConditionType.FIELD_COMPARE]: 'Field Compare',
    [ConditionType.METADATA_FIELD]: 'Metadata Field',
    [ConditionType.AUTHENTICATED_USER]: 'Authenticated User',
    [ConditionType.USER_EMAIL]: 'User Email',
    [ConditionType.USER_ROLE]: 'User Role',
    [ConditionType.GEO_DISTANCE]: 'Geo Distance',
    [ConditionType.OR_CONDITION]: 'OR Condition',
    [ConditionType.HASH]: 'Hash',
    [ConditionType.SESSION_TYPE]: 'Session Type',
    [ConditionType.ACTION_NAME]: 'Action Name',
    [ConditionType.DELIVERY_PROFILE]: 'Delivery Profile',
    [ConditionType.ACTIVE_EDGE]: 'Active Edge Server',
    [ConditionType.SCHEDULED]: 'Scheduled',
  };

  const label = labels[type as string];
  return label || `Condition Type ${type}`;
}

// Get human-readable label for action type
export function getActionTypeLabel(type: ActionType | string | number, objectType?: string): string {
  // ALWAYS prefer objectType if available, as the type field may not match expected enum
  if (objectType) {
    const objectTypeLabels: Record<string, string> = {
      'KalturaAccessControlBlockAction': 'Block Access',
      'KalturaAccessControlPreviewAction': 'Preview',
      'KalturaAccessControlLimitFlavorsAction': 'Limit Flavors',
      'KalturaAccessControlLimitDeliveryProfilesAction': 'Limit Delivery Profiles',
      'KalturaAccessControlServeRemoteEdgeServerAction': 'Serve From Remote Server',
      'KalturaAccessControlModifyRequestHostRegexAction': 'Modify Request Host',
      'KalturaAccessControlLimitThumbnailCaptureAction': 'Limit Thumbnail Capture',
      'KalturaAccessControlDrmPolicyAction': 'DRM Policy',
      'KalturaAccessControlLimitTranscodingAction': 'Limit Transcoding',
    };

    const label = objectTypeLabels[objectType];
    if (label) return label;
  }

  if (type == null && !objectType) return 'Unknown Action';

  // Fallback to type-based lookup
  const mapped = ACTION_TYPE_MAP[type];
  if (mapped) return mapped;

  // Try enum mapping
  const labels: Record<string, string> = {
    [ActionType.BLOCK]: 'Block Access',
    [ActionType.PREVIEW]: 'Preview',
    [ActionType.LIMIT_FLAVORS]: 'Limit Flavors',
    [ActionType.LIMIT_DELIVERY_PROFILES]: 'Limit Delivery Profiles',
    [ActionType.SERVE_FROM_REMOTE_SERVER]: 'Serve From Remote Server',
    [ActionType.REQUEST_HOST_REGEX]: 'Modify Request Host',
    [ActionType.LIMIT_THUMBNAIL_CAPTURE]: 'Limit Thumbnail Capture',
    [ActionType.DRM_POLICY]: 'DRM Policy',
    [ActionType.LIMIT_TRANSCODING]: 'Limit Transcoding',
  };

  const label = labels[type as string];
  return label || `Action Type ${type}`;
}

// Get summary text for a condition
export function getConditionSummary(condition: RuleCondition): string {
  if (!condition) return 'No details available';

  const objectType = (condition as any).objectType;

  // Get the readable condition type to determine what it is
  const readableType = getConditionTypeLabel(condition.type, objectType).toLowerCase();

  // Country condition
  if (readableType.includes('country') || objectType === 'KalturaCountryCondition') {
    const countryCondition = condition as any;
    const parts: string[] = [];

    // Parse countries from values array (API format) or countries string (form format)
    let countriesStr = '';
    if (countryCondition.values && Array.isArray(countryCondition.values)) {
      // API format: values array with KalturaStringValue objects
      const codes = countryCondition.values
        .map((v: any) => v.value || v)
        .filter(Boolean)
        .join(', ');
      countriesStr = codes;
    } else if (countryCondition.countries) {
      // Form format: comma-separated string
      countriesStr = countryCondition.countries;
    }

    if (countriesStr) {
      parts.push(`Countries: ${countriesStr}`);
    }

    // Parse geoCoderType (numeric or string)
    if (countryCondition.geoCoderType != null) {
      const geoCoderMap: Record<string | number, string> = {
        1: 'KALTURA',
        2: 'MAXMIND',
        'KALTURA': 'KALTURA',
        'MAXMIND': 'MAXMIND',
      };
      const geoCoderLabel = geoCoderMap[countryCondition.geoCoderType] || String(countryCondition.geoCoderType);
      parts.push(`Geo coder: ${geoCoderLabel}`);
    }

    // Parse matchType (numeric or string)
    if (countryCondition.matchType != null) {
      const matchTypeMap: Record<string | number, string> = {
        1: 'Allow listed',
        2: 'Block listed',
        'match': 'Allow listed',
        'not_match': 'Block listed',
      };
      const matchLabel = matchTypeMap[countryCondition.matchType] || String(countryCondition.matchType);
      parts.push(`Mode: ${matchLabel}`);
    }

    return parts.length > 0 ? parts.join(' • ') : 'Country restriction';
  }

  // IP Address condition
  // Anonymous IP condition (must check before IP Address since both contain 'ip')
  if (readableType.includes('anonymous') || objectType === 'KalturaAnonymousIPCondition') {
    const anonCondition = condition as any;
    const parts: string[] = [];

    // Parse geoCoderType (numeric or string)
    if (anonCondition.geoCoderType != null) {
      const geoCoderMap: Record<string | number, string> = {
        1: 'Kaltura',
        2: 'MaxMind',
        'KALTURA': 'Kaltura',
        'MAXMIND': 'MaxMind',
      };
      const geoCoderLabel = geoCoderMap[anonCondition.geoCoderType] || String(anonCondition.geoCoderType);
      parts.push(`Detection: ${geoCoderLabel}`);
    }

    if (anonCondition.not) {
      parts.push('Inverted (non-anonymous IPs)');
    }
  // HTTP Header condition
  if (readableType.includes('http') || readableType.includes('header') || objectType === 'KalturaHttpHeaderCondition') {
    const headerCondition = condition as any;
    const parts: string[] = [];

    if (headerCondition.headerName) {
      parts.push(`Header: ${headerCondition.headerName}`);
    }

    if (headerCondition.valueRegex) {
      const patternPreview = headerCondition.valueRegex.substring(0, 30);
      parts.push(`Pattern: ${patternPreview}${headerCondition.valueRegex.length > 30 ? '...' : ''}`);
    }

    // Parse matchType
    if (headerCondition.matchType != null) {
      const matchTypeMap: Record<string | number, string> = {
        1: 'Must match',
        2: 'Must not match',
        'match': 'Must match',
        'not_match': 'Must not match',
      };
      const matchLabel = matchTypeMap[headerCondition.matchType] || String(headerCondition.matchType);
      parts.push(`Mode: ${matchLabel}`);
    }

    if (headerCondition.not) {
      parts.push('Inverted');
    }

    return parts.length > 0 ? parts.join(' • ') : 'HTTP header restriction';
  }


    return parts.length > 0 ? `Anonymous IP detection • ${parts.join(' • ')}` : 'Anonymous IP detection (VPN/Proxy/Tor)';
  }

  // IP Address condition
  if (readableType.includes('ip') || objectType === 'KalturaIpAddressCondition') {
    const ipCondition = condition as any;
    const parts: string[] = [];

    // Parse IP ranges from values array or ranges string
    let rangesStr = '';
    if (ipCondition.values && Array.isArray(ipCondition.values)) {
      // API format: values array with KalturaStringValue objects
      const ranges = ipCondition.values
        .map((v: any) => v.value || v)
        .filter(Boolean)
        .join(', ');
      rangesStr = ranges;
    } else if (ipCondition.ranges) {
      // Form format: string
      rangesStr = ipCondition.ranges;
    }

    if (rangesStr) {
      const rangePreview = rangesStr.substring(0, 50);
      parts.push(`IPs: ${rangePreview}${rangesStr.length > 50 ? '...' : ''}`);
    }

    if (ipCondition.httpHeader) {
      parts.push(`Header: ${ipCondition.httpHeader}`);
    }
    if (ipCondition.acceptInternalIps) {
      parts.push('Accepts internal IPs');
    }

    // Parse matchType
    if (ipCondition.matchType != null) {
      const matchTypeMap: Record<string | number, string> = {
        1: 'Allow listed',
        2: 'Block listed',
        'match': 'Allow listed',
        'not_match': 'Block listed',
      };
      const matchLabel = matchTypeMap[ipCondition.matchType] || String(ipCondition.matchType);
      parts.push(`Mode: ${matchLabel}`);
    }

    return parts.length > 0 ? parts.join(' • ') : 'IP address restriction';
  }

  // Site condition
  if (readableType.includes('site') || readableType.includes('domain') || objectType === 'KalturaSiteCondition') {
    const siteCondition = condition as any;
    const parts: string[] = [];

    // Parse domains from values array or domains string
    let domainsStr = '';
    if (siteCondition.values && Array.isArray(siteCondition.values)) {
      // API format: values array with KalturaStringValue objects
      const domains = siteCondition.values
        .map((v: any) => v.value || v)
        .filter(Boolean)
        .join(', ');
      domainsStr = domains;
    } else if (siteCondition.domains) {
      // Form format: string
      domainsStr = siteCondition.domains;
    }

    if (domainsStr) {
      parts.push(`Domains: ${domainsStr}`);
    }

    // Parse matchType
    if (siteCondition.matchType != null) {
      const matchTypeMap: Record<string | number, string> = {
        1: 'Allow listed',
        2: 'Block listed',
        'match': 'Allow listed',
        'not_match': 'Block listed',
      };
      const matchLabel = matchTypeMap[siteCondition.matchType] || String(siteCondition.matchType);
      parts.push(`Mode: ${matchLabel}`);
    }

    return parts.length > 0 ? parts.join(' • ') : 'Site restriction';
  }

  // User Agent condition
  if (readableType.includes('agent') || objectType === 'KalturaUserAgentCondition') {
    const uaCondition = condition as any;

    // Parse user agent patterns from values array or userAgentRegexList string
    let patternsStr = '';
    if (uaCondition.values && Array.isArray(uaCondition.values)) {
      // API format: values array with KalturaStringValue objects
      const patterns = uaCondition.values
        .map((v: any) => v.value || v)
        .filter(Boolean)
        .join(', ');
      patternsStr = patterns;
    } else if (uaCondition.userAgentRegexList) {
      // Form format: string
      patternsStr = uaCondition.userAgentRegexList;
    }

    if (patternsStr) {
      const patternPreview = patternsStr.substring(0, 50);
      return `Patterns: ${patternPreview}${patternsStr.length > 50 ? '...' : ''}`;
    }

    return 'User agent restriction';
  }

  // Scheduled condition
  if (readableType.includes('sched') || objectType === 'KalturaScheduledCondition') {
    const scheduledCondition = condition as any;
    const fromDate = scheduledCondition.fromDate
      ? new Date(scheduledCondition.fromDate * 1000).toLocaleDateString()
      : 'N/A';
    const toDate = scheduledCondition.toDate
      ? new Date(scheduledCondition.toDate * 1000).toLocaleDateString()
      : 'N/A';
    return `${fromDate} to ${toDate}`;
  }

  // Authenticated condition
  if (readableType.includes('auth') || objectType === 'KalturaAuthenticatedCondition') {
    const authCondition = condition as any;
    if (authCondition.privileges && authCondition.privileges.length > 0) {
      // Parse privileges - could be array of strings or array of KalturaStringValue objects
      const privilegesList = authCondition.privileges.map((p: any) => {
        if (typeof p === 'string') {
          return p;
        } else if (p && typeof p === 'object' && p.value) {
          return p.value; // Extract value from KalturaStringValue object
        }
        return String(p);
      }).filter(Boolean);

      if (privilegesList.length > 0) {
        return `Requires privileges: ${privilegesList.join(', ')}`;
      }
    }
    return 'Valid session required';
  }

  // User Role condition
  if (readableType.includes('role') || objectType === 'KalturaUserRoleCondition') {
    const roleCondition = condition as any;
    if (roleCondition.roleIds) {
      return `User must have role(s): ${roleCondition.roleIds}`;
    }
    return 'User role restriction';
  }

  // Hash condition
  if (readableType.includes('hash') || objectType === 'KalturaHashCondition') {
    const hashCondition = condition as any;
    const parts: string[] = [];

    if (hashCondition.hashSecret) {
      // Don't display the full secret for security, just indicate it's set
      parts.push('Secret: ***configured***');
    }

    if (hashCondition.hashParameters) {
      parts.push(`Parameters: ${hashCondition.hashParameters}`);
    }

    return parts.length > 0 ? parts.join(' • ') : 'Secure hash token validation';
  }

  // Session Type condition
  if (readableType.includes('session') && readableType.includes('type') || objectType === 'KalturaSessionTypeCondition') {
    const sessionTypeCondition = condition as any;
    if (sessionTypeCondition.sessionTypes) {
      const types = sessionTypeCondition.sessionTypes.split(',').map((t: string) => t.trim());
      const typeLabels = types.map((t: string) => {
        if (t === '0') return 'USER';
        if (t === '2') return 'ADMIN';
        return `Type ${t}`;
      });
      return `Allowed session types: ${typeLabels.join(', ')}`;
    }
    return 'Session type restriction';
  }

  // Action Name condition
  if (readableType.includes('action') && readableType.includes('name') || objectType === 'KalturaActionNameCondition') {
    const actionNameCondition = condition as any;
    if (actionNameCondition.actionNames) {
      const actions = actionNameCondition.actionNames.split(',').map((a: string) => a.trim()).filter(Boolean);
      if (actions.length > 0) {
        const displayActions = actions.length > 3
          ? `${actions.slice(0, 3).join(', ')}... (+${actions.length - 3} more)`
          : actions.join(', ');
        return `Allowed actions: ${displayActions}`;
      }
    }
    return 'API action name restriction';
  }

  // Active Edge condition
  if (readableType.includes('edge') || objectType === 'KalturaValidateActiveEdgeCondition') {
    const activeEdgeCondition = condition as any;
    if (activeEdgeCondition.edgeServerIds) {
      const ids = activeEdgeCondition.edgeServerIds.split(',').map((id: string) => id.trim()).filter(Boolean);
      if (ids.length > 0) {
        const displayIds = ids.length > 3
          ? `${ids.slice(0, 3).join(', ')}... (+${ids.length - 3} more)`
          : ids.join(', ');
        return `Edge server IDs: ${displayIds}`;
      }
    }
    return 'Active edge server validation';
  }

  // Delivery Profile condition
  if (readableType.includes('delivery') || objectType === 'KalturaDeliveryProfileCondition') {
    const deliveryProfileCondition = condition as any;

    // Parse delivery profile IDs
    // API format: deliveryProfileIds is an array of KalturaIntegerValue objects
    // Form format: deliveryProfileIds is a comma-separated string
    let idsArray: string[] = [];

    if (deliveryProfileCondition.deliveryProfileIds) {
      const dpIds = deliveryProfileCondition.deliveryProfileIds;

      if (typeof dpIds === 'string') {
        // Form format: comma-separated string
        idsArray = dpIds.split(',').map((id: string) => id.trim()).filter(Boolean);
      } else if (Array.isArray(dpIds)) {
        // API format: array of KalturaIntegerValue objects or plain numbers
        idsArray = dpIds.map((item: any) => {
          if (typeof item === 'object' && item.value !== undefined) {
            return String(item.value);
          }
          return String(item);
        }).filter(Boolean);
      } else {
        idsArray = [String(dpIds)];
      }
    }

    if (idsArray.length > 0) {
      const displayIds = idsArray.length > 3
        ? `${idsArray.slice(0, 3).join(', ')}... (+${idsArray.length - 3} more)`
        : idsArray.join(', ');
      return `Delivery profile IDs: ${displayIds}`;
    }

    return 'Delivery profile restriction';
  }

  // Generic fallback - show all non-type properties
  const props = Object.keys(condition)
    .filter(key => key !== 'type' && key !== 'objectType' && key !== 'not' && key !== 'description')
    .map(key => {
      const value = (condition as any)[key];
      if (value != null && value !== '' && value !== false) {
        return `${key}: ${JSON.stringify(value)}`;
      }
      return null;
    })
    .filter(Boolean);

  if (props.length > 0) {
    return props.join(' • ');
  }

  return getConditionTypeLabel(condition.type, objectType);
}

// Get summary text for an action
export function getActionSummary(action: RuleAction): string {
  if (!action) return 'No details available';

  const objectType = (action as any).objectType;

  // Get the readable action type to determine what it is
  const readableType = getActionTypeLabel(action.type, objectType).toLowerCase();
  const actionObj = action as any;

  // Block action
  if (readableType.includes('block') || objectType === 'KalturaAccessControlBlockAction') {
    return 'Completely blocks access';
  }

  // Preview action
  if (readableType.includes('preview') || objectType === 'KalturaAccessControlPreviewAction') {
    const limit = actionObj.limit;
    return limit ? `Allow ${limit} seconds preview` : 'Allow preview';
  }

  // Limit Flavors action
  if (readableType.includes('flavor') || objectType === 'KalturaAccessControlLimitFlavorsAction') {
    const mode = actionObj.isBlockedList ? 'Block' : 'Allow only';
    const ids = actionObj.flavorParamsIds || 'none specified';
    return `${mode} flavors: ${ids}`;
  }

  // Limit Delivery Profiles action
  if (readableType.includes('delivery') || objectType === 'KalturaAccessControlLimitDeliveryProfilesAction') {
    const mode = actionObj.isBlockedList ? 'Block' : 'Allow only';
    const ids = actionObj.deliveryProfileIds || 'none specified';
    return `${mode} delivery profiles: ${ids}`;
  }

  // Serve from remote server
  if (readableType.includes('server') || readableType.includes('edge') || objectType === 'KalturaAccessControlServeRemoteEdgeServerAction') {
    const parts: string[] = [];
    const edgeServers = actionObj.edgeServerIds || actionObj.serverNodeIds; // Support both old and new field names

    if (edgeServers) {
      parts.push(`Edge servers: ${edgeServers}`);
    }

    if (actionObj.seamlessFallbackEnabled != null) {
      const fallbackLabels: Record<number, string> = {
        [-1]: 'Default',
        [0]: 'Disabled',
        [1]: 'Enabled',
      };
      const fallbackLabel = fallbackLabels[actionObj.seamlessFallbackEnabled] || String(actionObj.seamlessFallbackEnabled);
      parts.push(`Fallback: ${fallbackLabel}`);
    }

    return parts.length > 0 ? parts.join(' • ') : 'Serve from remote edge servers';
  }

  // Modify request host
  if (readableType.includes('host') || readableType.includes('regex') || objectType === 'KalturaAccessControlModifyRequestHostRegexAction') {
    const pattern = actionObj.pattern || 'N/A';
    const replacement = actionObj.replacement || 'N/A';
    return `Regex: ${pattern} → ${replacement}`;
  }

  // DRM Policy
  if (readableType.includes('drm') || objectType === 'KalturaAccessControlDrmPolicyAction') {
    const policyId = actionObj.policyId || 'N/A';
    return `Apply DRM policy: ${policyId}`;
  }

  // Generic fallback - show all non-type properties
  const props = Object.keys(action)
    .filter(key => key !== 'type' && key !== 'objectType')
    .map(key => {
      const value = actionObj[key];
      if (value != null && value !== '' && value !== false) {
        const displayValue = typeof value === 'string' && value.length > 50
          ? value.substring(0, 50) + '...'
          : JSON.stringify(value);
        return `${key}: ${displayValue}`;
      }
      return null;
    })
    .filter(Boolean);

  if (props.length > 0) {
    return props.join(' • ');
  }

  return getActionTypeLabel(action.type, objectType);
}

// Get rule category based on its conditions and actions
export function getRuleCategory(rule: Rule): RuleCategory {
  // If rule has block action or restriction conditions, it's likely a restriction
  if (rule.actions?.some((a) => {
    const actionType = getActionTypeLabel(a.type, (a as any).objectType).toLowerCase();
    return actionType.includes('block') || (a as any).objectType === 'KalturaAccessControlBlockAction';
  })) {
    return RuleCategory.RESTRICTION;
  }

  // Check if it has restriction-type conditions
  const restrictionConditions = [
    ConditionType.COUNTRY,
    ConditionType.IP_ADDRESS,
    ConditionType.SITE,
    ConditionType.USER_AGENT,
    ConditionType.SCHEDULED,
    ConditionType.AUTHENTICATED,
  ];

  // Also check for numeric types (6=Authenticated, 7=Country, 8=IP, 9=Site, 10=UserAgent, 23=Scheduled)
  const restrictionNumericTypes = [6, 7, 8, 9, 10, 23];

  if (rule.conditions?.some((c) => {
    const typeNum = typeof c.type === 'number' ? c.type : parseInt(String(c.type), 10);
    return restrictionConditions.includes(c.type as ConditionType) || restrictionNumericTypes.includes(typeNum);
  })) {
    return RuleCategory.RESTRICTION;
  }

  return RuleCategory.ACTION;
}

// Transform rule from form format to API format
export function transformRuleForApi(rule: Rule): Rule {
  return {
    ...rule,
    conditions: rule.conditions?.map((condition) => {
      const transformed = { ...condition };
      const objType = condition.objectType;

      // Country condition: convert countries string to values array
      if ((objType === 'KalturaCountryCondition' || condition.type === 7 || condition.type === 'country') && (condition as any).countries) {
        const countries = (condition as any).countries;
        const codes = countries.split(',').map((c: string) => c.trim()).filter(Boolean);
        transformed.values = codes.map((code: string) => ({
          objectType: 'KalturaStringValue',
          value: code,
        }));
        delete transformed.countries; // Remove form field
      }

      // IP Address condition: convert ranges string to values array
      if ((objType === 'KalturaIpAddressCondition' || condition.type === 8 || condition.type === 'ipAddress') && (condition as any).ranges) {
        const ranges = (condition as any).ranges;
        const rangeList = ranges.split(/[,\n]/).map((r: string) => r.trim()).filter(Boolean);
        transformed.values = rangeList.map((range: string) => ({
          objectType: 'KalturaStringValue',
          value: range,
        }));
        delete transformed.ranges; // Remove form field
      }

      // Site condition: convert domains string to values array
      if ((objType === 'KalturaSiteCondition' || condition.type === 9 || condition.type === 'site') && (condition as any).domains) {
        const domains = (condition as any).domains;
        const domainList = domains.split(/[,\n]/).map((d: string) => d.trim()).filter(Boolean);
        transformed.values = domainList.map((domain: string) => ({
          objectType: 'KalturaStringValue',
          value: domain,
        }));
        delete transformed.domains; // Remove form field
      }

      // User Agent condition: convert regex list string to values array
      if ((objType === 'KalturaUserAgentCondition' || condition.type === 10 || condition.type === 'userAgent') && (condition as any).userAgentRegexList) {
        const patterns = (condition as any).userAgentRegexList;
        const patternList = patterns.split(/[,\n]/).map((p: string) => p.trim()).filter(Boolean);
        transformed.values = patternList.map((pattern: string) => ({
          objectType: 'KalturaStringValue',
          value: pattern,
        }));
        delete transformed.userAgentRegexList; // Remove form field
      }

      // Delivery Profile condition: convert deliveryProfileIds string to KalturaIntegerValueArray
      // NOTE: Unlike other conditions, deliveryProfileIds is a direct property, not a values array
      if ((objType === 'KalturaDeliveryProfileCondition' || condition.type === 19 || condition.type === 'deliveryProfile') && (condition as any).deliveryProfileIds) {
        const ids = (condition as any).deliveryProfileIds;

        // If it's already an array of KalturaIntegerValue objects, keep it
        if (Array.isArray(ids) && ids.length > 0 && typeof ids[0] === 'object' && ids[0].objectType === 'KalturaIntegerValue') {
          transformed.deliveryProfileIds = ids;
        } else if (typeof ids === 'string') {
          // Convert comma-separated string to array of KalturaIntegerValue objects
          const idList = ids.split(/[,\n]/).map((id: string) => id.trim()).filter(Boolean);
          transformed.deliveryProfileIds = idList.map((id: string) => ({
            objectType: 'KalturaIntegerValue',
            value: parseInt(id, 10),
          }));
        }
      }

      // Authenticated condition: convert privileges array to KalturaStringValue objects
      if ((objType === 'KalturaAuthenticatedCondition' || condition.type === 6 || condition.type === 'authenticated') && (condition as any).privileges) {
        const privileges = (condition as any).privileges;
        
        // Always convert to ensure proper format
        if (Array.isArray(privileges)) {
          transformed.privileges = privileges
            .map((p: any) => {
              // If already a KalturaStringValue object, return as-is
              if (typeof p === 'object' && p.objectType === 'KalturaStringValue' && p.value) {
                return p;
              }
              // If string, convert to KalturaStringValue
              if (typeof p === 'string' && p.length > 0) {
                return {
                  objectType: 'KalturaStringValue',
                  value: p,
                };
              }
              return null;
            })
            .filter(Boolean); // Remove nulls
        }
      }

      // Convert matchType string to numeric
      if (transformed.matchType != null) {
        const matchTypeMap: Record<string, number> = {
          'match': 1,
          'not_match': 2,
        };
        if (typeof transformed.matchType === 'string') {
          transformed.matchType = matchTypeMap[transformed.matchType] || transformed.matchType;
        }
      }

      // Convert geoCoderType string to numeric
      if (transformed.geoCoderType != null) {
        const geoCoderMap: Record<string, number> = {
          'KALTURA': 1,
          'MAXMIND': 2,
        };
        if (typeof transformed.geoCoderType === 'string') {
          transformed.geoCoderType = geoCoderMap[transformed.geoCoderType] || transformed.geoCoderType;
        }
      }

      return transformed;
    }),
  };
}

// Create an empty rule template
export function createEmptyRule(): Rule {
  return {
    objectType: 'KalturaRule',
    description: '',
    code: '',
    message: '',
    actions: [],
    conditions: [],
    contexts: [],
    stopProcessing: false,
    forceAdminValidation: false,
    disableCache: false,
  };
}

// Validate rule
export function validateRule(rule: Rule): string[] {
  const errors: string[] = [];

  if (!rule.conditions || rule.conditions.length === 0) {
    errors.push('At least one condition is required');
  }

  if (!rule.actions || rule.actions.length === 0) {
    errors.push('At least one action is required');
  }

  return errors;
}

// Generate a human-readable description of what a rule does
export function generateRuleDescription(rule: Rule): string {
  if (!rule.conditions || !rule.actions || rule.conditions.length === 0 || rule.actions.length === 0) {
    return 'Incomplete rule - missing conditions or actions';
  }

  // Extract the primary action
  const primaryAction = rule.actions[0];
  const actionTypeLabel = getActionTypeLabel(primaryAction.type, (primaryAction as any).objectType).toLowerCase();
  let actionText = '';

  // Use type label matching instead of enum comparison
  if (actionTypeLabel.includes('block')) {
    actionText = 'Block access';
  } else if (actionTypeLabel.includes('preview')) {
    const previewLimit = (primaryAction as any).limit;
    actionText = previewLimit ? `Allow ${previewLimit} second preview` : 'Allow preview';
  } else if (actionTypeLabel.includes('flavor')) {
    const flavorMode = (primaryAction as any).isBlockedList ? 'Block' : 'Restrict to';
    const flavorIds = (primaryAction as any).flavorParamsIds || 'specified';
    actionText = `${flavorMode} flavors: ${flavorIds}`;
  } else if (actionTypeLabel.includes('delivery')) {
    const deliveryMode = (primaryAction as any).isBlockedList ? 'Block' : 'Restrict to';
    const deliveryIds = (primaryAction as any).deliveryProfileIds || 'specified';
    actionText = `${deliveryMode} delivery profiles: ${deliveryIds}`;
  } else if (actionTypeLabel.includes('server') || actionTypeLabel.includes('remote') || actionTypeLabel.includes('edge')) {
    actionText = 'Serve from specific edge servers';
  } else if (actionTypeLabel.includes('host') || actionTypeLabel.includes('regex')) {
    actionText = 'Modify request host';
  } else if (actionTypeLabel.includes('drm')) {
    const policyId = (primaryAction as any).policyId;
    actionText = policyId ? `Apply DRM policy #${policyId}` : 'Apply DRM policy';
  } else {
    actionText = getActionTypeLabel(primaryAction.type, (primaryAction as any).objectType);
  }

  // Extract primary condition details
  const primaryCondition = rule.conditions[0];
  const conditionTypeLabel = getConditionTypeLabel(primaryCondition.type, (primaryCondition as any).objectType).toLowerCase();
  let conditionText = '';

  // Use type label matching instead of enum comparison
  if (conditionTypeLabel.includes('country')) {
    // Parse countries from values array (API format) or countries string (form format)
    let countriesStr = '';
    if ((primaryCondition as any).values && Array.isArray((primaryCondition as any).values)) {
      const codes = (primaryCondition as any).values
        .map((v: any) => v.value || v)
        .filter(Boolean)
        .join(', ');
      countriesStr = codes;
    } else if ((primaryCondition as any).countries) {
      countriesStr = (primaryCondition as any).countries;
    }
    const countryNot = primaryCondition.not ? 'not in' : 'from';
    conditionText = countriesStr ? `${countryNot} ${countriesStr}` : 'based on country';
  } else if (conditionTypeLabel.includes('ip')) {
    const ipNot = primaryCondition.not ? 'not from' : 'from';
    conditionText = `${ipNot} specific IP addresses`;
  } else if (conditionTypeLabel.includes('site') || conditionTypeLabel.includes('domain')) {
    // Parse domains from values array (API format) or domains string (form format)
    let domainsStr = '';
    if ((primaryCondition as any).values && Array.isArray((primaryCondition as any).values)) {
      const domains = (primaryCondition as any).values
        .map((v: any) => v.value || v)
        .filter(Boolean)
        .join(', ');
      domainsStr = domains;
    } else if ((primaryCondition as any).domains) {
      domainsStr = (primaryCondition as any).domains;
    }
    const siteNot = primaryCondition.not ? 'not from' : 'on';
    conditionText = domainsStr ? `${siteNot} ${domainsStr}` : 'based on domain';
  } else if (conditionTypeLabel.includes('agent')) {
    const uaNot = primaryCondition.not ? 'not matching' : 'matching';
    conditionText = `for user agents ${uaNot} specified patterns`;
  } else if (conditionTypeLabel.includes('sched')) {
    conditionText = 'during scheduled time window';
  } else if (conditionTypeLabel.includes('auth')) {
    const privileges = (primaryCondition as any).privileges;
    if (primaryCondition.not) {
      conditionText = 'for unauthenticated users';
    } else if (privileges && privileges.length > 0) {
      // Parse privileges - could be array of strings or array of KalturaStringValue objects
      const privilegesList = privileges.map((p: any) => {
        if (typeof p === 'string') {
          return p;
        } else if (p && typeof p === 'object' && p.value) {
          return p.value; // Extract value from KalturaStringValue object
        }
        return String(p);
      }).filter(Boolean);

      conditionText = privilegesList.length > 0
        ? `for users with privileges: ${privilegesList.join(', ')}`
        : 'for authenticated users';
    } else {
      conditionText = 'for authenticated users';
    }
  } else if (conditionTypeLabel.includes('edge')) {
    const edgeServerIds = (primaryCondition as any).edgeServerIds;
    const edgeNot = primaryCondition.not ? 'when edge servers NOT active' : 'when edge servers active';
    conditionText = edgeServerIds ? `${edgeNot}: ${edgeServerIds}` : 'based on active edge servers';
  } else if (conditionTypeLabel.includes('delivery')) {
    // Parse delivery profile IDs
    // API format: deliveryProfileIds is an array of KalturaIntegerValue objects
    // Form format: deliveryProfileIds is a comma-separated string
    let deliveryIdsStr = '';

    if ((primaryCondition as any).deliveryProfileIds) {
      const dpIds = (primaryCondition as any).deliveryProfileIds;

      if (typeof dpIds === 'string') {
        deliveryIdsStr = dpIds;
      } else if (Array.isArray(dpIds)) {
        const ids = dpIds.map((item: any) => {
          if (typeof item === 'object' && item.value !== undefined) {
            return String(item.value);
          }
          return String(item);
        }).filter(Boolean);
        deliveryIdsStr = ids.join(', ');
      } else {
        deliveryIdsStr = String(dpIds);
      }
    }

    const deliveryNot = primaryCondition.not ? 'not using' : 'using';
    conditionText = deliveryIdsStr ? `${deliveryNot} delivery profiles: ${deliveryIdsStr}` : 'based on delivery profile';
  } else {
    conditionText = `when ${getConditionTypeLabel(primaryCondition.type, (primaryCondition as any).objectType)}`;
  }

  // Add context information if available
  let contextText = '';
  if (rule.contexts && rule.contexts.length > 0) {
    const contextTypes = rule.contexts.map(c => extractContextType(c)).filter(c => c && c !== 'unknown');
    if (contextTypes.length > 0) {
      contextText = ` (${contextTypes.join(', ').toUpperCase()})`;
    }
  }

  // Add multiple conditions note
  let additionalNote = '';
  if (rule.conditions.length > 1) {
    additionalNote = ` +${rule.conditions.length - 1} more condition${rule.conditions.length > 2 ? 's' : ''}`;
  }
  if (rule.actions.length > 1) {
    additionalNote += ` +${rule.actions.length - 1} more action${rule.actions.length > 2 ? 's' : ''}`;
  }

  return `${actionText} ${conditionText}${contextText}${additionalNote}`;
}
