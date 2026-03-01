// Access Control Profile Types based on Kaltura API

export enum NullableBoolean {
  NULL_VALUE = -1,
  FALSE_VALUE = 0,
  TRUE_VALUE = 1,
}

export interface AccessControlProfile {
  id?: number;
  partnerId?: number;
  name: string;
  systemName?: string;
  description?: string;
  createdAt?: number;
  updatedAt?: number;
  isDefault?: NullableBoolean;
  rules?: Rule[];
}

// Rule Types
export interface Rule {
  objectType?: string; // Should be 'KalturaRule'
  id?: string;
  description?: string;
  code?: string;
  message?: string;
  actions?: RuleAction[];
  conditions?: RuleCondition[];
  contexts?: RuleContext[]; // Can be strings or KalturaContextTypeHolder objects
  stopProcessing?: boolean;
  forceAdminValidation?: boolean;
  disableCache?: boolean;
}

export enum ContextType {
  PLAY = 'play',
  DOWNLOAD = 'download',
  THUMBNAIL = 'thumbnail',
  METADATA = 'metadata',
  EXPORT = 'export',
  SERVE = 'serve',
}

// KalturaContextTypeHolder structure from API
export interface KalturaContextTypeHolder {
  objectType?: string; // Should be 'KalturaContextTypeHolder'
  type: ContextType | string | number;
}

// Context can be either a string or a KalturaContextTypeHolder object
export type RuleContext = ContextType | string | KalturaContextTypeHolder;

// Condition Types
export enum ConditionType {
  AUTHENTICATED = 'authenticated',
  COUNTRY = 'country',
  IP_ADDRESS = 'ipAddress',
  SITE = 'site',
  USER_AGENT = 'userAgent',
  FIELD_MATCH = 'fieldMatch',
  FIELD_COMPARE = 'fieldCompare',
  METADATA_FIELD = 'metadataField',
  AUTHENTICATED_USER = 'authenticatedUser',
  USER_EMAIL = 'userEmail',
  USER_ROLE = 'userRole',
  GEO_DISTANCE = 'geoDistance',
  OR_CONDITION = 'or',
  HASH = 'hash',
  DELIVERY_PROFILE = 'deliveryProfile',
  ACTIVE_EDGE = 'activeEdge',
  SCHEDULED = 'scheduled',
  ANONYMOUS_IP = 'anonymousIp',
  HTTP_HEADER = 'httpHeader',
  SESSION_TYPE = 'sessionType',
  ACTION_NAME = 'actionName',
}

export interface RuleCondition {
  objectType?: string; // Kaltura class name (e.g., 'KalturaCountryCondition')
  type: ConditionType | string | number;
  not?: boolean;
  description?: string;
  [key: string]: any; // Additional properties specific to each condition type
}

export interface AuthenticatedCondition extends RuleCondition {
  type: ConditionType.AUTHENTICATED;
  privileges?: string[];
}

export interface CountryCondition extends RuleCondition {
  type: ConditionType.COUNTRY;
  geoCoderType?: string;
  countries?: string; // Comma-separated country codes
  matchType?: string; // 'match' or 'not_match'
}

export interface IpAddressCondition extends RuleCondition {
  type: ConditionType.IP_ADDRESS;
  ranges?: string; // Comma-separated IP ranges or newline-separated
  httpHeader?: string;
  acceptInternalIps?: boolean;
  matchType?: string; // 'match' or 'not_match'
}

export interface SiteCondition extends RuleCondition {
  type: ConditionType.SITE;
  domains?: string; // Comma-separated or newline-separated domains
  matchType?: string; // 'match' or 'not_match'
}

export interface UserAgentCondition extends RuleCondition {
  type: ConditionType.USER_AGENT;
  userAgentRegexList?: string; // Comma-separated or newline-separated regex patterns
  matchType?: string; // 'match' or 'not_match'
}

export interface ScheduledCondition extends RuleCondition {
  type: ConditionType.SCHEDULED;
  fromDate?: number; // Unix timestamp
  toDate?: number; // Unix timestamp
}

export interface AnonymousIpCondition extends RuleCondition {
  type: ConditionType.ANONYMOUS_IP;
  geoCoderType?: string; // 'KALTURA' or 'MAXMIND'
}

export interface HttpHeaderCondition extends RuleCondition {
  type: ConditionType.HTTP_HEADER;
  headerName?: string; // The HTTP header name to check
  valueRegex?: string; // Regex pattern to match against the header value
  matchType?: string; // 'match' or 'not_match'
}

export interface UserRoleCondition extends RuleCondition {
  type: ConditionType.USER_ROLE;
  roleIds?: string; // Comma-separated role IDs
}

export interface HashCondition extends RuleCondition {
  type: ConditionType.HASH;
  hashSecret?: string; // The secret key used for hash validation
  hashParameters?: string; // Comma-separated URL parameters to include in hash calculation
}

export interface SessionTypeCondition extends RuleCondition {
  type: ConditionType.SESSION_TYPE;
  sessionTypes?: string; // Comma-separated session types (e.g., "0,2" for USER and ADMIN)
}

export interface ActionNameCondition extends RuleCondition {
  type: ConditionType.ACTION_NAME;
  actionNames?: string; // Comma-separated action names (e.g., "list,get,play")
}

export interface DeliveryProfileCondition extends RuleCondition {
  type: ConditionType.DELIVERY_PROFILE;
  deliveryProfileIds?: string; // Comma-separated delivery profile IDs (e.g., "123,456")
}

export interface ActiveEdgeCondition extends RuleCondition {
  type: ConditionType.ACTIVE_EDGE;
  edgeServerIds?: string; // Comma-separated edge server IDs (e.g., "1,2,3")
}

// Action Types
export enum ActionType {
  BLOCK = 'block',
  PREVIEW = 'preview',
  LIMIT_FLAVORS = 'limitFlavors',
  LIMIT_DELIVERY_PROFILES = 'limitDeliveryProfiles',
  SERVE_FROM_REMOTE_SERVER = 'serveFromRemoteServer',
  REQUEST_HOST_REGEX = 'requestHostRegex',
  LIMIT_THUMBNAIL_CAPTURE = 'limitThumbnailCapture',
  DRM_POLICY = 'drmPolicy',
  LIMIT_TRANSCODING = 'limitTranscoding',
}

export interface RuleAction {
  objectType?: string; // Kaltura class name (e.g., 'KalturaAccessControlBlockAction')
  type: ActionType | string | number;
  [key: string]: any; // Additional properties specific to each action type
}

export interface BlockAction extends RuleAction {
  type: ActionType.BLOCK;
}

export interface PreviewAction extends RuleAction {
  type: ActionType.PREVIEW;
  limit?: number; // Preview duration in seconds
}

export interface LimitFlavorsAction extends RuleAction {
  type: ActionType.LIMIT_FLAVORS;
  flavorParamsIds?: string; // Comma-separated flavor IDs
  isBlockedList?: boolean;
}

export interface LimitDeliveryProfilesAction extends RuleAction {
  type: ActionType.LIMIT_DELIVERY_PROFILES;
  deliveryProfileIds?: string; // Comma-separated delivery profile IDs
  isBlockedList?: boolean;
}

export interface ServeFromRemoteServerAction extends RuleAction {
  type: ActionType.SERVE_FROM_REMOTE_SERVER;
  edgeServerIds?: string; // Comma-separated edge server IDs
  seamlessFallbackEnabled?: NullableBoolean; // Enable seamless fallback to other servers
}

export interface ModifyRequestHostRegexAction extends RuleAction {
  type: ActionType.REQUEST_HOST_REGEX;
  pattern?: string;
  replacement?: string;
  replacementServerNodeId?: number;
  checkAliveTimeoutMs?: number;
}

export interface DrmPolicyAction extends RuleAction {
  type: ActionType.DRM_POLICY;
  policyId?: number;
}

// Filter Types
export interface AccessControlProfileFilter {
  idEqual?: number;
  idIn?: string;
  systemNameEqual?: string;
  systemNameIn?: string;
  createdAtGreaterThanOrEqual?: number;
  createdAtLessThanOrEqual?: number;
  updatedAtGreaterThanOrEqual?: number;
  updatedAtLessThanOrEqual?: number;
}

export interface FilterPager {
  pageSize?: number;
  pageIndex?: number;
}

export interface AccessControlProfileListResponse {
  objects: AccessControlProfile[];
  totalCount: number;
}

// Form Types
export interface AccessControlProfileFormData {
  name: string;
  systemName?: string;
  description?: string;
  isDefault: boolean;
  rules: Rule[];
}

// Rule Categories for UI organization
export enum RuleCategory {
  RESTRICTION = 'restriction',
  ACTION = 'action',
}

// Helper type for rule templates
export interface RuleTemplate {
  type: string;
  category: RuleCategory;
  label: string;
  description: string;
  icon?: string;
}

// Restriction type classification
export const RestrictionConditionTypes = [
  ConditionType.COUNTRY,
  ConditionType.IP_ADDRESS,
  ConditionType.SITE,
  ConditionType.USER_AGENT,
  ConditionType.SCHEDULED,
  ConditionType.AUTHENTICATED,
] as const;

// Action type classification
export const ActionActionTypes = [
  ActionType.BLOCK,
  ActionType.PREVIEW,
  ActionType.LIMIT_FLAVORS,
  ActionType.LIMIT_DELIVERY_PROFILES,
  ActionType.SERVE_FROM_REMOTE_SERVER,
  ActionType.REQUEST_HOST_REGEX,
  ActionType.DRM_POLICY,
] as const;
