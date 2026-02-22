import { Rule } from '@/types/accessControl';
import {
  getConditionTypeLabel,
  getActionTypeLabel,
  getConditionSummary,
  getActionSummary,
  getRuleCategory,
  extractContextType,
  generateRuleDescription,
  RuleCategory,
} from '@/utils/ruleHelpers';
import Button from '@/components/ui/Button';

interface RulesListProps {
  rules: Rule[];
  onEdit?: (rule: Rule, index: number) => void;
  onDelete?: (index: number) => void;
  onMoveUp?: (index: number) => void;
  onMoveDown?: (index: number) => void;
  readOnly?: boolean;
}

export default function RulesList({ rules, onEdit, onDelete, onMoveUp, onMoveDown, readOnly = false }: RulesListProps) {
  if (!rules || rules.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
        <div className="text-gray-400 text-5xl mb-4">📋</div>
        <p className="text-gray-500 text-lg font-medium">No Rules Configured</p>
        <p className="text-gray-400 text-sm mt-2">
          {readOnly
            ? 'This profile has no access control rules'
            : 'Add your first rule to start controlling access'}
        </p>
      </div>
    );
  }

  // Group rules by category with their original indices
  const restrictionRules = rules
    .map((rule, index) => ({ rule, index }))
    .filter(({ rule }) => getRuleCategory(rule) === RuleCategory.RESTRICTION);
  
  const actionRules = rules
    .map((rule, index) => ({ rule, index }))
    .filter(({ rule }) => getRuleCategory(rule) === RuleCategory.ACTION);

  const renderRule = (rule: Rule, index: number) => {
    const category = getRuleCategory(rule);

    return (
      <div
        key={index}
        className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
      >
        {/* Rule Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            {/* Category and Settings Badges */}
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  category === RuleCategory.RESTRICTION
                    ? 'bg-red-100 text-red-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {category === RuleCategory.RESTRICTION ? '🛡️ Restriction' : '⚡ Action'}
              </span>
              {rule.stopProcessing && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                  Stop Processing
                </span>
              )}
              {rule.forceAdminValidation && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                  Force Admin
                </span>
              )}
              {rule.disableCache && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                  No Cache
                </span>
              )}
            </div>

            {/* Generated Description - Primary Information */}
            <h4 className="text-base font-semibold text-gray-900 mb-1">
              {generateRuleDescription(rule)}
            </h4>

            {/* User-provided description (if any) */}
            {rule.description && (
              <p className="text-sm text-gray-600 italic">{rule.description}</p>
            )}
          </div>

          {!readOnly && (
            <div className="flex gap-2 ml-4">
              {/* Reorder buttons */}
              <div className="flex flex-col gap-1 mr-2">
                {onMoveUp && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onMoveUp(index)}
                    disabled={index === 0}
                    className="text-gray-600 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed px-2 py-0.5 h-6"
                    title="Move rule up"
                  >
                    ▲
                  </Button>
                )}
                {onMoveDown && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onMoveDown(index)}
                    disabled={index === rules.length - 1}
                    className="text-gray-600 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed px-2 py-0.5 h-6"
                    title="Move rule down"
                  >
                    ▼
                  </Button>
                )}
              </div>
              {onEdit && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(rule, index)}
                  className="text-blue-600 hover:text-blue-700"
                >
                  Edit
                </Button>
              )}
              {onDelete && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  Delete
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Contexts */}
        {rule.contexts && rule.contexts.length > 0 && (
          <div className="mb-3">
            <span className="text-xs font-semibold text-gray-500 uppercase">Contexts:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {rule.contexts.map((context, idx) => {
                try {
                  const contextStr = extractContextType(context);
                  const displayText =
                    typeof contextStr === 'string' && contextStr
                      ? contextStr.toUpperCase()
                      : 'UNKNOWN';
                  return (
                    <span
                      key={idx}
                      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700"
                    >
                      {displayText}
                    </span>
                  );
                } catch (error) {
                  console.error('Error rendering context:', context, error);
                  return (
                    <span
                      key={idx}
                      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700"
                    >
                      ERROR
                    </span>
                  );
                }
              })}
            </div>
          </div>
        )}

        {/* Conditions */}
        {rule.conditions && rule.conditions.length > 0 && (
          <div className="mb-3">
            <span className="text-xs font-semibold text-gray-500 uppercase">Conditions:</span>
            <div className="mt-1 space-y-1">
              {rule.conditions.filter(c => c).map((condition, idx) => (
                <div key={idx} className="text-sm">
                  <span className="font-medium text-gray-700">
                    {condition.not && <span className="text-red-600">NOT </span>}
                    {getConditionTypeLabel(condition?.type, (condition as any)?.objectType)}:
                  </span>
                  <span className="text-gray-600 ml-2">{getConditionSummary(condition)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        {rule.actions && rule.actions.length > 0 && (
          <div>
            <span className="text-xs font-semibold text-gray-500 uppercase">Actions:</span>
            <div className="mt-1 space-y-1">
              {rule.actions.filter(a => a).map((action, idx) => (
                <div key={idx} className="text-sm">
                  <span className="font-medium text-gray-700">
                    {getActionTypeLabel(action?.type, (action as any)?.objectType)}:
                  </span>
                  <span className="text-gray-600 ml-2">{getActionSummary(action)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Code and Message */}
        {(rule.code || rule.message) && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            {rule.code && (
              <div className="text-xs text-gray-500">
                <span className="font-semibold">Code:</span> {rule.code}
              </div>
            )}
            {rule.message && (
              <div className="text-xs text-gray-500 mt-1">
                <span className="font-semibold">Message:</span> {rule.message}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Summary Statistics */}
      {rules.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div>
                <div className="text-2xl font-bold text-gray-900">{rules.length}</div>
                <div className="text-sm text-gray-600">Total Rules</div>
              </div>
              {restrictionRules.length > 0 && (
                <div className="border-l border-gray-300 pl-6">
                  <div className="text-xl font-semibold text-red-700">{restrictionRules.length}</div>
                  <div className="text-xs text-gray-600">🛡️ Restrictions</div>
                </div>
              )}
              {actionRules.length > 0 && (
                <div className="border-l border-gray-300 pl-6">
                  <div className="text-xl font-semibold text-blue-700">{actionRules.length}</div>
                  <div className="text-xs text-gray-600">⚡ Actions</div>
                </div>
              )}
            </div>
            <div className="text-xs text-gray-500">
              Rules are evaluated in order from top to bottom
            </div>
          </div>
        </div>
      )}

      {/* Restriction Rules */}
      {restrictionRules.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            🛡️ Restriction Rules
            <span className="text-sm font-normal text-gray-500">({restrictionRules.length})</span>
          </h3>
          <div className="space-y-3">
            {restrictionRules.map(({ rule, index }) => renderRule(rule, index))}
          </div>
        </div>
      )}

      {/* Action Rules */}
      {actionRules.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            ⚡ Action Rules
            <span className="text-sm font-normal text-gray-500">({actionRules.length})</span>
          </h3>
          <div className="space-y-3">
            {actionRules.map(({ rule, index }) => renderRule(rule, index))}
          </div>
        </div>
      )}
    </div>
  );
}
