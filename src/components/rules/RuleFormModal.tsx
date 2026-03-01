import { useState, useEffect } from 'react';
import {
  Rule,
  RuleCondition,
  RuleAction,
  ConditionType,
  ActionType,
  ContextType,
  CountryCondition,
  IpAddressCondition,
  SiteCondition,
  UserAgentCondition,
  AuthenticatedCondition,
  AnonymousIpCondition,
  HttpHeaderCondition,
  UserRoleCondition,
  HashCondition,
  SessionTypeCondition,
  ActionNameCondition,
  DeliveryProfileCondition,
  ActiveEdgeCondition,
  BlockAction,
  PreviewAction,
  LimitFlavorsAction,
  LimitDeliveryProfilesAction,
  ModifyRequestHostRegexAction,
  ServeFromRemoteServerAction,
} from '@/types/accessControl';
import { createEmptyRule, getConditionTypeLabel, getActionTypeLabel } from '@/utils/ruleHelpers';
import Button from '@/components/ui/Button';
import FormInput from '@/components/ui/FormInput';
import FormCheckbox from '@/components/ui/FormCheckbox';
import Tooltip from '@/components/ui/Tooltip';

// Import specialized form components
import CountryConditionForm from './conditions/CountryConditionForm';
import IpAddressConditionForm from './conditions/IpAddressConditionForm';
import SiteConditionForm from './conditions/SiteConditionForm';
import UserAgentConditionForm from './conditions/UserAgentConditionForm';
import AuthenticatedConditionForm from './conditions/AuthenticatedConditionForm';
import AnonymousIpConditionForm from './conditions/AnonymousIpConditionForm';
import UserRoleConditionForm from './conditions/UserRoleConditionForm';
import HttpHeaderConditionForm from './conditions/HttpHeaderConditionForm';
import HashConditionForm from './conditions/HashConditionForm';
import SessionTypeConditionForm from './conditions/SessionTypeConditionForm';
import ActionNameConditionForm from './conditions/ActionNameConditionForm';
import DeliveryProfileConditionForm from './conditions/DeliveryProfileConditionForm';
import ActiveEdgeConditionForm from './conditions/ActiveEdgeConditionForm';
import BlockActionForm from './actions/BlockActionForm';
import PreviewActionForm from './actions/PreviewActionForm';
import LimitFlavorsActionForm from './actions/LimitFlavorsActionForm';
import LimitDeliveryProfilesActionForm from './actions/LimitDeliveryProfilesActionForm';
import ServeFromRemoteServerActionForm from './actions/ServeFromRemoteServerActionForm';
import RequestHostRegexActionForm from './actions/RequestHostRegexActionForm';

// Context descriptions for tooltips
const CONTEXT_DESCRIPTIONS: Record<ContextType, string> = {
  [ContextType.PLAY]: 'Evaluates access during media playback.',
  [ContextType.DOWNLOAD]: 'Applied when a user attempts to download media.',
  [ContextType.THUMBNAIL]: 'Used when requesting thumbnail images.',
  [ContextType.METADATA]: 'Applied when accessing entry metadata.',
  [ContextType.SERVE]: 'Applied when serving specific flavor assets.',
  [ContextType.EXPORT]: 'Applied when exporting to remote storage.',
};

interface RuleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (rule: Rule) => void;
  initialRule?: Rule;
  title?: string;
}

// Ensure rule has all required objectType fields and convert API format to form format
function ensureObjectTypes(rule: Rule): Rule {
const conditionTypeMap: Record<number, string> = {
    6: 'KalturaAuthenticatedCondition',
    7: 'KalturaCountryCondition',
    8: 'KalturaIpAddressCondition',
    9: 'KalturaSiteCondition',
    10: 'KalturaUserAgentCondition',
    14: 'KalturaValidateActiveEdgeCondition',
    15: 'KalturaUserRoleCondition',
    16: 'KalturaHashCondition',
    18: 'KalturaHttpHeaderCondition',
    19: 'KalturaDeliveryProfileCondition',
    21: 'KalturaAnonymousIPCondition',
    23: 'KalturaScheduledCondition',
    24: 'KalturaSessionTypeCondition',
    25: 'KalturaActionNameCondition',
  };

  const actionTypeMap: Record<number, string> = {
    1: 'KalturaAccessControlBlockAction',
    2: 'KalturaAccessControlPreviewAction',
    3: 'KalturaAccessControlLimitFlavorsAction',
    4: 'KalturaAccessControlLimitDeliveryProfilesAction',
    5: 'KalturaAccessControlModifyRequestHostRegexAction',
    6: 'KalturaAccessControlServeRemoteEdgeServerAction',
    7: 'KalturaAccessControlLimitThumbnailCaptureAction',
    8: 'KalturaAccessControlDrmPolicyAction',
  };

  return {
    ...rule,
    objectType: rule.objectType || 'KalturaRule',
    conditions: rule.conditions?.map(c => {
      const transformed: any = {
        ...c,
        objectType: c.objectType || conditionTypeMap[c.type as number] || 'KalturaCondition',
      };

      // Convert values array to comma-separated strings for form editing
      if ((c as any).values && Array.isArray((c as any).values)) {
        const values = (c as any).values.map((v: any) => v.value || v).filter(Boolean);
        const valuesStr = values.join(', ');

        // Use objectType to identify condition type (more reliable than numeric type)
        const objType = transformed.objectType;
        
        // Country condition
        if (objType === 'KalturaCountryCondition' || c.type === 7 || c.type === 'country') {
          transformed.countries = valuesStr;
        }
        // IP Address condition
        else if (objType === 'KalturaIpAddressCondition' || c.type === 8 || c.type === 'ipAddress') {
          transformed.ranges = valuesStr;
        }
        // Site condition
        else if (objType === 'KalturaSiteCondition' || c.type === 9 || c.type === 'site') {
          transformed.domains = valuesStr;
        }
        // User Agent condition
        else if (objType === 'KalturaUserAgentCondition' || c.type === 10 || c.type === 'userAgent') {
          transformed.userAgentRegexList = valuesStr;
        }
        // NOTE: Delivery Profile condition does NOT use values array - it uses deliveryProfileIds directly
      }

      // Also check if the properties already exist (not in values array format)
      // This handles cases where data is already in the correct format
      if (!transformed.countries && (c as any).countries) {
        transformed.countries = (c as any).countries;
      }
      if (!transformed.ranges && (c as any).ranges) {
        transformed.ranges = (c as any).ranges;
      }
      if (!transformed.domains && (c as any).domains) {
        transformed.domains = (c as any).domains;
      }
      if (!transformed.userAgentRegexList && (c as any).userAgentRegexList) {
        transformed.userAgentRegexList = (c as any).userAgentRegexList;
      }
      
      // HTTP Header condition fields
      if ((c as any).headerName) {
        transformed.headerName = (c as any).headerName;
      }
      if ((c as any).valueRegex) {
        transformed.valueRegex = (c as any).valueRegex;
      }
      
      // IP Address condition fields
      if ((c as any).httpHeader) {
        transformed.httpHeader = (c as any).httpHeader;
      }
      if ((c as any).acceptInternalIps !== undefined) {
        transformed.acceptInternalIps = (c as any).acceptInternalIps;
      }
      
      // Authenticated condition fields
      if ((c as any).privileges) {
        transformed.privileges = (c as any).privileges;
      }
      
      // User Role condition fields
      if ((c as any).roleIds) {
        transformed.roleIds = (c as any).roleIds;
      }

      // Active Edge condition fields
      if ((c as any).edgeServerIds) {
        transformed.edgeServerIds = (c as any).edgeServerIds;
      }

      // Delivery Profile condition fields
      // API format: deliveryProfileIds is an array of KalturaIntegerValue objects
      // Form format: deliveryProfileIds is a comma-separated string
      if ((c as any).deliveryProfileIds) {
        const dpIds = (c as any).deliveryProfileIds;

        if (typeof dpIds === 'string') {
          // Already in form format
          transformed.deliveryProfileIds = dpIds;
        } else if (Array.isArray(dpIds)) {
          // API format: array of KalturaIntegerValue objects or plain numbers
          const ids = dpIds.map((item: any) => {
            if (typeof item === 'object' && item.value !== undefined) {
              return String(item.value);
            }
            return String(item);
          }).filter(Boolean);
          transformed.deliveryProfileIds = ids.join(', ');
        } else {
          transformed.deliveryProfileIds = String(dpIds);
        }
      }

      // Convert numeric matchType to string for form
      if (transformed.matchType != null) {
        const matchTypeMap: Record<number, string> = {
          1: 'match',
          2: 'not_match',
        };
        if (typeof transformed.matchType === 'number') {
          transformed.matchType = matchTypeMap[transformed.matchType] || String(transformed.matchType);
        }
      }

      // Convert numeric geoCoderType to string for form
      if (transformed.geoCoderType != null) {
        const geoCoderMap: Record<number, string> = {
          1: 'KALTURA',
          2: 'MAXMIND',
        };
        if (typeof transformed.geoCoderType === 'number') {
          transformed.geoCoderType = geoCoderMap[transformed.geoCoderType] || String(transformed.geoCoderType);
        }
      }

      return transformed;
    }),
    actions: rule.actions?.map(a => ({
      ...a,
      objectType: a.objectType || actionTypeMap[a.type as number] || 'KalturaRuleAction',
    })),
    contexts: rule.contexts?.filter(ctx => ctx != null).map(ctx => {
      // If context is an object with type field, preserve it
      if (typeof ctx === 'object' && Object.prototype.hasOwnProperty.call(ctx, 'type')) {
        return {
          ...ctx,
          objectType: ctx.objectType || 'KalturaContextTypeHolder',
          type: (ctx as any).type // Ensure type is preserved
        };
      }

      // If context is a string or number, wrap it in an object
      return {
        objectType: 'KalturaContextTypeHolder',
        type: ctx
      };
    }),
  };
}

export default function RuleFormModal({
  isOpen,
  onClose,
  onSave,
  initialRule,
  title = 'Add Rule',
}: RuleFormModalProps) {
  // State for the rule being edited
  const [rule, setRule] = useState<Rule>(createEmptyRule());
  const [isInitialized, setIsInitialized] = useState(false);

  // Reset rule state when modal opens or initialRule changes
  useEffect(() => {
    if (isOpen) {
      setIsInitialized(false); // Reset initialization flag
      if (initialRule) {
        const transformed = ensureObjectTypes(initialRule);
        setRule(transformed);
      } else {
        setRule(createEmptyRule());
      }
      setIsInitialized(true); // Mark as initialized
    }
  }, [isOpen, initialRule]);

  if (!isOpen) return null;
  
  // Don't render until rule is initialized
  if (!isInitialized) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="fixed inset-0 bg-black bg-opacity-50" />
        <div className="flex min-h-screen items-center justify-center p-4">
          <div className="bg-white rounded-lg p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-2 text-sm text-gray-500">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  const handleSave = () => {
    // Basic validation
    if (!rule.conditions || rule.conditions.length === 0) {
      alert('Please add at least one condition');
      return;
    }
    if (!rule.actions || rule.actions.length === 0) {
      alert('Please add at least one action');
      return;
    }

    onSave(rule);
    onClose();
  };

  const handleAddCondition = (type: ConditionType) => {
    // Map condition type to Kaltura objectType and numeric type
    const conditionConfig: Record<string, { objectType: string; numericType: number }> = {
      [ConditionType.AUTHENTICATED]: { objectType: 'KalturaAuthenticatedCondition', numericType: 6 },
      [ConditionType.COUNTRY]: { objectType: 'KalturaCountryCondition', numericType: 7 },
      [ConditionType.IP_ADDRESS]: { objectType: 'KalturaIpAddressCondition', numericType: 8 },
      [ConditionType.SITE]: { objectType: 'KalturaSiteCondition', numericType: 9 },
      [ConditionType.USER_AGENT]: { objectType: 'KalturaUserAgentCondition', numericType: 10 },
      [ConditionType.ACTIVE_EDGE]: { objectType: 'KalturaValidateActiveEdgeCondition', numericType: 14 },
      [ConditionType.USER_ROLE]: { objectType: 'KalturaUserRoleCondition', numericType: 15 },
      [ConditionType.HASH]: { objectType: 'KalturaHashCondition', numericType: 16 },
      [ConditionType.HTTP_HEADER]: { objectType: 'KalturaHttpHeaderCondition', numericType: 18 },
      [ConditionType.DELIVERY_PROFILE]: { objectType: 'KalturaDeliveryProfileCondition', numericType: 19 },
      [ConditionType.ANONYMOUS_IP]: { objectType: 'KalturaAnonymousIPCondition', numericType: 21 },
      [ConditionType.SCHEDULED]: { objectType: 'KalturaScheduledCondition', numericType: 23 },
      [ConditionType.SESSION_TYPE]: { objectType: 'KalturaSessionTypeCondition', numericType: 24 },
      [ConditionType.ACTION_NAME]: { objectType: 'KalturaActionNameCondition', numericType: 25 },
    };

    const config = conditionConfig[type] || { objectType: 'KalturaCondition', numericType: type };

    const newCondition: RuleCondition = {
      objectType: config.objectType,
      type: config.numericType,
      not: false,
      description: '',
    };

    setRule({
      ...rule,
      conditions: [...(rule.conditions || []), newCondition],
    });
  };

  const handleAddAction = (type: ActionType) => {
    // Map action type to Kaltura objectType and numeric type
    const actionConfig: Record<string, { objectType: string; numericType: number }> = {
      [ActionType.BLOCK]: { objectType: 'KalturaAccessControlBlockAction', numericType: 1 },
      [ActionType.PREVIEW]: { objectType: 'KalturaAccessControlPreviewAction', numericType: 2 },
      [ActionType.LIMIT_FLAVORS]: { objectType: 'KalturaAccessControlLimitFlavorsAction', numericType: 3 },
      [ActionType.LIMIT_DELIVERY_PROFILES]: { objectType: 'KalturaAccessControlLimitDeliveryProfilesAction', numericType: 4 },
      [ActionType.REQUEST_HOST_REGEX]: { objectType: 'KalturaAccessControlModifyRequestHostRegexAction', numericType: 5 },
      [ActionType.SERVE_FROM_REMOTE_SERVER]: { objectType: 'KalturaAccessControlServeRemoteEdgeServerAction', numericType: 6 },
      [ActionType.LIMIT_THUMBNAIL_CAPTURE]: { objectType: 'KalturaAccessControlLimitThumbnailCaptureAction', numericType: 7 },
      [ActionType.DRM_POLICY]: { objectType: 'KalturaAccessControlDrmPolicyAction', numericType: 8 },
    };

    const config = actionConfig[type] || { objectType: 'KalturaRuleAction', numericType: type };

    const newAction: RuleAction = {
      objectType: config.objectType,
      type: config.numericType,
    };

    setRule({
      ...rule,
      actions: [...(rule.actions || []), newAction],
    });
  };

  const handleRemoveCondition = (index: number) => {
    const newConditions = [...(rule.conditions || [])];
    newConditions.splice(index, 1);
    setRule({ ...rule, conditions: newConditions });
  };

  const handleRemoveAction = (index: number) => {
    const newActions = [...(rule.actions || [])];
    newActions.splice(index, 1);
    setRule({ ...rule, actions: newActions });
  };

  // Map context type to numeric value for API
  const contextTypeMap: Record<string, number> = {
    [ContextType.PLAY]: 1,
    [ContextType.DOWNLOAD]: 2,
    [ContextType.THUMBNAIL]: 3,
    [ContextType.METADATA]: 4,
    [ContextType.EXPORT]: 5,
    [ContextType.SERVE]: 6,
  };

  // Reverse mapping from numeric to string context type (for reference)
  // const numericToContextType: Record<number, ContextType> = {
  //   1: ContextType.PLAY,
  //   2: ContextType.DOWNLOAD,
  //   3: ContextType.THUMBNAIL,
  //   4: ContextType.METADATA,
  //   5: ContextType.EXPORT,
  //   6: ContextType.SERVE,
  // };

// Map condition types for comparison
  const conditionTypeValues: Record<string, number> = {
    [ConditionType.AUTHENTICATED]: 6,
    [ConditionType.COUNTRY]: 7,
    [ConditionType.IP_ADDRESS]: 8,
    [ConditionType.SITE]: 9,
    [ConditionType.USER_AGENT]: 10,
    [ConditionType.ACTIVE_EDGE]: 14,
    [ConditionType.USER_ROLE]: 15,
    [ConditionType.HASH]: 16,
    [ConditionType.HTTP_HEADER]: 18,
    [ConditionType.DELIVERY_PROFILE]: 19,
    [ConditionType.ANONYMOUS_IP]: 21,
    [ConditionType.SCHEDULED]: 23,
    [ConditionType.SESSION_TYPE]: 24,
    [ConditionType.ACTION_NAME]: 25,
  };

  // Map action types for comparison
  const actionTypeValues: Record<string, number> = {
    [ActionType.BLOCK]: 1,
    [ActionType.PREVIEW]: 2,
    [ActionType.LIMIT_FLAVORS]: 3,
    [ActionType.LIMIT_DELIVERY_PROFILES]: 4,
    [ActionType.REQUEST_HOST_REGEX]: 5,
    [ActionType.SERVE_FROM_REMOTE_SERVER]: 6,
    [ActionType.LIMIT_THUMBNAIL_CAPTURE]: 7,
    [ActionType.DRM_POLICY]: 8,
  };

// Helper to check if condition matches a type
  const isConditionType = (condition: RuleCondition, expectedType: ConditionType): boolean => {
    // Prioritize objectType for matching
    const objectTypeMap: Record<string, string> = {
      [ConditionType.AUTHENTICATED]: 'KalturaAuthenticatedCondition',
      [ConditionType.COUNTRY]: 'KalturaCountryCondition',
      [ConditionType.IP_ADDRESS]: 'KalturaIpAddressCondition',
      [ConditionType.SITE]: 'KalturaSiteCondition',
      [ConditionType.USER_AGENT]: 'KalturaUserAgentCondition',
      [ConditionType.ACTIVE_EDGE]: 'KalturaValidateActiveEdgeCondition',
      [ConditionType.USER_ROLE]: 'KalturaUserRoleCondition',
      [ConditionType.ANONYMOUS_IP]: 'KalturaAnonymousIPCondition',
      [ConditionType.SCHEDULED]: 'KalturaScheduledCondition',
      [ConditionType.HTTP_HEADER]: 'KalturaHttpHeaderCondition',
      [ConditionType.HASH]: 'KalturaHashCondition',
      [ConditionType.SESSION_TYPE]: 'KalturaSessionTypeCondition',
      [ConditionType.ACTION_NAME]: 'KalturaActionNameCondition',
      [ConditionType.DELIVERY_PROFILE]: 'KalturaDeliveryProfileCondition',
    };

    const expectedObjectType = objectTypeMap[expectedType];
    if (condition.objectType && expectedObjectType) {
      return condition.objectType === expectedObjectType;
    }

    // Fallback to type field
    const numericExpected = conditionTypeValues[expectedType];
    return condition.type === expectedType || condition.type === numericExpected;
  };

  // Helper to check if action matches a type
  const isActionType = (action: RuleAction, expectedType: ActionType): boolean => {
    // Prioritize objectType for matching
    const objectTypeMap: Record<string, string> = {
      [ActionType.BLOCK]: 'KalturaAccessControlBlockAction',
      [ActionType.PREVIEW]: 'KalturaAccessControlPreviewAction',
      [ActionType.LIMIT_FLAVORS]: 'KalturaAccessControlLimitFlavorsAction',
      [ActionType.LIMIT_DELIVERY_PROFILES]: 'KalturaAccessControlLimitDeliveryProfilesAction',
      [ActionType.SERVE_FROM_REMOTE_SERVER]: 'KalturaAccessControlServeRemoteEdgeServerAction',
      [ActionType.REQUEST_HOST_REGEX]: 'KalturaAccessControlModifyRequestHostRegexAction',
      [ActionType.DRM_POLICY]: 'KalturaAccessControlDrmPolicyAction',
    };

    const expectedObjectType = objectTypeMap[expectedType];
    if (action.objectType && expectedObjectType) {
      return action.objectType === expectedObjectType;
    }

    // Fallback to type field
    const numericExpected = actionTypeValues[expectedType];
    return action.type === expectedType || action.type === numericExpected;
  };

  // Helper function to check if a context is selected
  const isContextSelected = (context: ContextType): boolean => {
    const contexts = rule.contexts || [];
    const numericType = contextTypeMap[context];

    return contexts.some((c) => {
      // Handle null/undefined
      if (c == null) {
        return false;
      }

      // Handle string context (e.g., 'play')
      if (typeof c === 'string') {
        const match = c === context || c.toLowerCase() === context.toLowerCase();
        return match;
      }

      // Handle numeric context (e.g., 1)
      if (typeof c === 'number') {
        return c === numericType;
      }

      // Handle object context with type field
      if (typeof c === 'object') {
        // More robust check for 'type' property
        if (!Object.prototype.hasOwnProperty.call(c, 'type')) {
          return false;
        }

        const cType = (c as any).type;

        // Skip if type is null/undefined
        if (cType == null) {
          return false;
        }

        // Compare with string context
        if (typeof cType === 'string') {
          // First, check if it's a numeric string (e.g., "1", "2", "3")
          // This handles the case where the API returns type as "1" instead of 1
          const numericValue = parseInt(cType, 10);
          if (!isNaN(numericValue) && numericValue === numericType) {
            return true;
          }

          // Otherwise, try string comparison
          return cType === context || cType.toLowerCase() === context.toLowerCase();
        }

        // Compare with numeric type
        if (typeof cType === 'number') {
          return cType === numericType;
        }
      }

      return false;
    });
  };

  const handleContextToggle = (context: ContextType) => {
    const contexts = rule.contexts || [];
    const numericType = contextTypeMap[context];

    if (isContextSelected(context)) {
      // Remove context
      setRule({
        ...rule,
        contexts: contexts.filter((c) => {
          if (typeof c === 'string') return c !== context;
          if (typeof c === 'number') return c !== numericType;
          if (typeof c === 'object' && 'type' in c) {
            return c.type !== context && c.type !== numericType;
          }
          return true;
        }),
      });
    } else {
      // Add context as KalturaContextTypeHolder object with numeric type
      const newContext = {
        objectType: 'KalturaContextTypeHolder',
        type: numericType,
      };
      setRule({
        ...rule,
        contexts: [...contexts, newContext],
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />

      {/* Modal */}
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <div className="space-y-6">
              {/* Basic Info */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Basic Information</h3>
                <div className="space-y-4">
                  <FormInput
                    label="Description"
                    value={rule.description || ''}
                    onChange={(e) => setRule({ ...rule, description: e.target.value })}
                    placeholder="Brief description of this rule"
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormInput
                      label="Code (optional)"
                      value={rule.code || ''}
                      onChange={(e) => setRule({ ...rule, code: e.target.value })}
                      placeholder="Error code"
                    />
                    <FormInput
                      label="Message (optional)"
                      value={rule.message || ''}
                      onChange={(e) => setRule({ ...rule, message: e.target.value })}
                      placeholder="User-facing message"
                    />
                  </div>
                </div>
              </div>

              {/* Contexts */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Contexts</h3>
                <p className="text-sm text-gray-500 mb-3">
                  Select the contexts where this rule should apply
                </p>
                <div className="flex flex-wrap gap-3">
                  {Object.values(ContextType).map((context) => (
                    <Tooltip
                      key={context}
                      content={CONTEXT_DESCRIPTIONS[context]}
                      position="top"
                      maxWidth="280px"
                    >
                      <label className="inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isContextSelected(context)}
                          onChange={() => handleContextToggle(context)}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">{context.toUpperCase()}</span>
                      </label>
                    </Tooltip>
                  ))}
                </div>
              </div>

              {/* Conditions */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-medium text-gray-900">Conditions</h3>
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddCondition(e.target.value as ConditionType);
                        e.target.value = '';
                      }
                    }}
                    className="text-sm border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">+ Add Condition</option>
                    <option value={ConditionType.COUNTRY}>Country</option>
                    <option value={ConditionType.IP_ADDRESS}>IP Address</option>
                    <option value={ConditionType.ANONYMOUS_IP}>Anonymous IP</option>
                    <option value={ConditionType.SITE}>Site/Domain</option>
                    <option value={ConditionType.USER_AGENT}>User Agent</option>
                    <option value={ConditionType.ACTIVE_EDGE}>Active Edge Server</option>
                    <option value={ConditionType.USER_ROLE}>User Role</option>
                    <option value={ConditionType.HTTP_HEADER}>HTTP Header</option>
                    <option value={ConditionType.HASH}>Hash/Secure Token</option>
                    <option value={ConditionType.SCHEDULED}>Scheduled</option>
                    <option value={ConditionType.AUTHENTICATED}>Session/Authentication</option>
                    <option value={ConditionType.SESSION_TYPE}>Session Type</option>
                    <option value={ConditionType.ACTION_NAME}>Action Name</option>
                    <option value={ConditionType.DELIVERY_PROFILE}>Delivery Profile</option>
                  </select>
                </div>

                {rule.conditions && rule.conditions.length > 0 ? (
                  <div className="space-y-3">
                    {rule.conditions.map((condition, index) => {
                      const handleConditionChange = (updatedCondition: RuleCondition) => {
                        const newConditions = [...(rule.conditions || [])];
                        newConditions[index] = updatedCondition;
                        setRule({ ...rule, conditions: newConditions });
                      };

                      return (
                        <div key={index} className="border border-gray-200 rounded-md p-4 bg-gray-50">
                          <div className="flex items-start justify-between mb-3">
                            <span className="text-sm font-semibold text-gray-900">
                              {getConditionTypeLabel(condition.type, condition.objectType)}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveCondition(index)}
                              className="text-red-600 hover:text-red-700"
                            >
                              Remove
                            </Button>
                          </div>

                          {/* Render specialized form based on condition type */}
                          {isConditionType(condition, ConditionType.COUNTRY) && (
                            <CountryConditionForm
                              condition={condition as CountryCondition}
                              onChange={handleConditionChange}
                            />
                          )}
                          {isConditionType(condition, ConditionType.IP_ADDRESS) && (
                            <IpAddressConditionForm
                              condition={condition as IpAddressCondition}
                              onChange={handleConditionChange}
                            />
                          )}
                          {isConditionType(condition, ConditionType.ANONYMOUS_IP) && (
                            <AnonymousIpConditionForm
                              condition={condition as AnonymousIpCondition}
                              onChange={handleConditionChange}
                            />
                          )}
                          {isConditionType(condition, ConditionType.SITE) && (
                            <SiteConditionForm
                              condition={condition as SiteCondition}
                              onChange={handleConditionChange}
                            />
                          )}
                          {isConditionType(condition, ConditionType.USER_AGENT) && (
                            <UserAgentConditionForm
                              condition={condition as UserAgentCondition}
                              onChange={handleConditionChange}
                            />
                          )}
                          {isConditionType(condition, ConditionType.HTTP_HEADER) && (
                            <HttpHeaderConditionForm
                              condition={condition as HttpHeaderCondition}
                              onChange={handleConditionChange}
                            />
                          )}
                          {isConditionType(condition, ConditionType.HASH) && (
                            <HashConditionForm
                              condition={condition as HashCondition}
                              onChange={handleConditionChange}
                            />
                          )}
                          {isConditionType(condition, ConditionType.SESSION_TYPE) && (
                            <SessionTypeConditionForm
                              condition={condition as SessionTypeCondition}
                              onChange={handleConditionChange}
                            />
                          )}
                          {isConditionType(condition, ConditionType.ACTION_NAME) && (
                            <ActionNameConditionForm
                              condition={condition as ActionNameCondition}
                              onChange={handleConditionChange}
                            />
                          )}
                          {isConditionType(condition, ConditionType.USER_ROLE) && (
                            <UserRoleConditionForm
                              condition={condition as UserRoleCondition}
                              onChange={handleConditionChange}
                            />
                          )}
                          {isConditionType(condition, ConditionType.ACTIVE_EDGE) && (
                            <ActiveEdgeConditionForm
                              condition={condition as ActiveEdgeCondition}
                              onChange={handleConditionChange}
                            />
                          )}
                          {isConditionType(condition, ConditionType.AUTHENTICATED) && (
                            <AuthenticatedConditionForm
                              condition={condition as AuthenticatedCondition}
                              onChange={handleConditionChange}
                            />
                          )}
                          {isConditionType(condition, ConditionType.DELIVERY_PROFILE) && (
                            <DeliveryProfileConditionForm
                              condition={condition as DeliveryProfileCondition}
                              onChange={handleConditionChange}
                            />
                          )}
                          {isConditionType(condition, ConditionType.SCHEDULED) && (
                            <div className="text-sm text-gray-600 bg-yellow-50 p-3 rounded border border-yellow-200">
                              Scheduled condition form will be available soon. Please use the API directly for now.
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">
                    No conditions added yet. Add at least one condition.
                  </p>
                )}
              </div>

              {/* Actions */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-medium text-gray-900">Actions</h3>
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddAction(e.target.value as ActionType);
                        e.target.value = '';
                      }
                    }}
                    className="text-sm border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">+ Add Action</option>
                    <option value={ActionType.BLOCK}>Block</option>
                    <option value={ActionType.PREVIEW}>Preview</option>
                    <option value={ActionType.LIMIT_FLAVORS}>Limit Flavors</option>
                    <option value={ActionType.LIMIT_DELIVERY_PROFILES}>
                      Limit Delivery Profiles
                    </option>
                    <option value={ActionType.SERVE_FROM_REMOTE_SERVER}>
                      Serve From Remote Server
                    </option>
                    <option value={ActionType.REQUEST_HOST_REGEX}>Modify Request Host</option>
                    <option value={ActionType.DRM_POLICY}>DRM Policy</option>
                  </select>
                </div>

                {rule.actions && rule.actions.length > 0 ? (
                  <div className="space-y-3">
                    {rule.actions.map((action, index) => {
                      const handleActionChange = (updatedAction: RuleAction) => {
                        const newActions = [...(rule.actions || [])];
                        newActions[index] = updatedAction;
                        setRule({ ...rule, actions: newActions });
                      };

                      return (
                        <div key={index} className="border border-gray-200 rounded-md p-4 bg-gray-50">
                          <div className="flex items-start justify-between mb-3">
                            <span className="text-sm font-semibold text-gray-900">{getActionTypeLabel(action.type, action.objectType)}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveAction(index)}
                              className="text-red-600 hover:text-red-700"
                            >
                              Remove
                            </Button>
                          </div>

                          {/* Render specialized form based on action type */}
                          {isActionType(action, ActionType.BLOCK) && (
                            <BlockActionForm
                              action={action as BlockAction}
                              onChange={handleActionChange}
                            />
                          )}
                          {isActionType(action, ActionType.PREVIEW) && (
                            <PreviewActionForm
                              action={action as PreviewAction}
                              onChange={handleActionChange}
                            />
                          )}
                          {isActionType(action, ActionType.LIMIT_FLAVORS) && (
                            <LimitFlavorsActionForm
                              action={action as LimitFlavorsAction}
                              onChange={handleActionChange}
                            />
                          )}
                          {isActionType(action, ActionType.LIMIT_DELIVERY_PROFILES) && (
                            <LimitDeliveryProfilesActionForm
                              action={action as LimitDeliveryProfilesAction}
                              onChange={handleActionChange}
                            />
                          )}
                          {isActionType(action, ActionType.REQUEST_HOST_REGEX) && (
                            <RequestHostRegexActionForm
                              action={action as ModifyRequestHostRegexAction}
                              onChange={handleActionChange}
                            />
                          )}
                          {isActionType(action, ActionType.SERVE_FROM_REMOTE_SERVER) && (
                            <ServeFromRemoteServerActionForm
                              action={action as ServeFromRemoteServerAction}
                              onChange={handleActionChange}
                            />
                          )}
                          {isActionType(action, ActionType.DRM_POLICY) && (
                            <div className="text-sm text-gray-600 bg-yellow-50 p-3 rounded border border-yellow-200">
                              This action type form will be available soon. Please use the API directly for now.
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">
                    No actions added yet. Add at least one action.
                  </p>
                )}
              </div>

              {/* Configuration Options */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Configuration Options</h3>
                <div className="space-y-3">
                  <div>
                    <FormCheckbox
                      label="Stop Processing"
                      checked={rule.stopProcessing || false}
                      onChange={(e) => setRule({ ...rule, stopProcessing: e.target.checked })}
                    />
                    <p className="text-xs text-gray-500 mt-1 ml-5">
                      Stop evaluating subsequent rules if this rule matches
                    </p>
                  </div>
                  <div>
                    <FormCheckbox
                      label="Force Admin Validation"
                      checked={rule.forceAdminValidation || false}
                      onChange={(e) =>
                        setRule({ ...rule, forceAdminValidation: e.target.checked })
                      }
                    />
                    <p className="text-xs text-gray-500 mt-1 ml-5">
                      Apply this rule even for admin sessions
                    </p>
                  </div>
                  <div>
                    <FormCheckbox
                      label="Disable Cache"
                      checked={rule.disableCache || false}
                      onChange={(e) => setRule({ ...rule, disableCache: e.target.checked })}
                    />
                    <p className="text-xs text-gray-500 mt-1 ml-5">
                      Disable response caching when this rule matches
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave}>
              Save Rule
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
