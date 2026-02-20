import { useState, useEffect, useRef } from 'react';
import { ActionNameCondition } from '@/types/accessControl';
import FormCheckbox from '@/components/ui/FormCheckbox';
import FormInput from '@/components/ui/FormInput';

interface ActionNameConditionFormProps {
  condition: ActionNameCondition;
  onChange: (condition: ActionNameCondition) => void;
}

export default function ActionNameConditionForm({
  condition,
  onChange,
}: ActionNameConditionFormProps) {
  // Parse action names - could be comma-separated string
  const actionNamesArray = condition.actionNames
    ?.split(',')
    .map((s) => s.trim())
    .filter(Boolean) || [];

  // Use local state to preserve the checkbox selections and custom actions
  const [selectedActions, setSelectedActions] = useState<Set<string>>(
    () => new Set(actionNamesArray)
  );

  const [customAction, setCustomAction] = useState('');

  // Track if this is the initial render to properly initialize from props
  const isInitialMount = useRef(true);
  const prevConditionRef = useRef(condition);

  // Update local state when condition changes from external source
  useEffect(() => {
    if (isInitialMount.current || prevConditionRef.current !== condition) {
      isInitialMount.current = false;
      prevConditionRef.current = condition;
      const actions = condition.actionNames
        ?.split(',')
        .map((s) => s.trim())
        .filter(Boolean) || [];
      setSelectedActions(new Set(actions));
    }
  }, [condition]);

  const handleActionToggle = (action: string) => {
    const newSelected = new Set(selectedActions);
    if (newSelected.has(action)) {
      newSelected.delete(action);
    } else {
      newSelected.add(action);
    }
    setSelectedActions(newSelected);

    // Update condition with comma-separated string
    const actionNames = Array.from(newSelected).join(',');
    onChange({ ...condition, actionNames });
  };

  const handleAddCustomAction = () => {
    if (customAction.trim()) {
      const newSelected = new Set(selectedActions);
      newSelected.add(customAction.trim());
      setSelectedActions(newSelected);

      const actionNames = Array.from(newSelected).join(',');
      onChange({ ...condition, actionNames });

      setCustomAction('');
    }
  };

  // Common Kaltura API action names
  const commonActions = [
    { value: 'get', label: 'get', description: 'Get/retrieve entry details' },
    { value: 'list', label: 'list', description: 'List entries or media items' },
    { value: 'play', label: 'play', description: 'Play/stream media content' },
    { value: 'download', label: 'download', description: 'Download media files' },
    { value: 'serve', label: 'serve', description: 'Serve media content or assets' },
    { value: 'thumbnail', label: 'thumbnail', description: 'Access thumbnail images' },
  ];

  // Get custom actions (not in the common list)
  const customActions = Array.from(selectedActions).filter(
    action => !commonActions.some(ca => ca.value === action)
  );

  return (
    <div className="space-y-4">
      <div className="bg-teal-50 border border-teal-200 rounded-md p-3">
        <p className="text-sm text-teal-800">
          Control access based on the API action being performed. This allows you to restrict specific operations like play, download, or list.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Allowed API Actions
        </label>
        <div className="space-y-3">
          {commonActions.map((action) => (
            <div key={action.value} className="flex items-start">
              <div className="flex items-center h-5">
                <input
                  type="checkbox"
                  checked={selectedActions.has(action.value)}
                  onChange={() => handleActionToggle(action.value)}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
              </div>
              <div className="ml-3">
                <label className="font-medium text-sm text-gray-900">
                  {action.label}
                </label>
                <p className="text-xs text-gray-500 mt-1">{action.description}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-3">
          Select one or more API actions that are allowed. If no actions are selected, all actions will be blocked.
        </p>
      </div>

      {/* Custom Actions */}
      {customActions.length > 0 && (
        <div className="border-t border-gray-200 pt-3">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Custom Actions
          </label>
          <div className="flex flex-wrap gap-2">
            {customActions.map((action) => (
              <div
                key={action}
                className="inline-flex items-center gap-2 px-3 py-1 bg-teal-100 text-teal-800 rounded-full text-sm"
              >
                <span className="font-medium">{action}</span>
                <button
                  type="button"
                  onClick={() => handleActionToggle(action)}
                  className="text-teal-600 hover:text-teal-800"
                  aria-label={`Remove ${action}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Custom Action */}
      <div className="border-t border-gray-200 pt-3">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Add Custom Action
        </label>
        <div className="flex gap-2">
          <FormInput
            value={customAction}
            onChange={(e) => setCustomAction(e.target.value)}
            placeholder="e.g., update, delete, export"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCustomAction();
              }
            }}
          />
          <button
            type="button"
            onClick={handleAddCustomAction}
            disabled={!customAction.trim()}
            className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm"
          >
            Add
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Add any custom Kaltura API action name not listed above
        </p>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">How Action Names Work:</h4>
        <ul className="text-xs text-gray-700 space-y-2 list-disc list-inside">
          <li>
            Each API request to Kaltura includes an action name (e.g., "baseEntry.get", "media.list")
          </li>
          <li>
            This condition checks if the current action matches the selected actions
          </li>
          <li>
            Use this to allow/block specific operations while permitting others
          </li>
          <li>
            Combine with other conditions for fine-grained access control
          </li>
        </ul>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Common Use Cases:</h4>
        <ul className="text-xs text-blue-800 space-y-1 list-disc list-inside">
          <li>Allow play but block download (streaming-only access)</li>
          <li>Permit list and get but restrict serve/download</li>
          <li>Enable read operations (get, list) but block write operations</li>
          <li>Restrict thumbnail access for certain users/regions</li>
          <li>Control which operations require authentication</li>
        </ul>
      </div>

      <FormCheckbox
        label="NOT (Invert condition - block selected actions)"
        checked={condition.not || false}
        onChange={(e) => onChange({ ...condition, not: e.target.checked })}
      />

      <FormInput
        label="Description (optional)"
        value={condition.description || ''}
        onChange={(e) => onChange({ ...condition, description: e.target.value })}
        placeholder="Brief description of this condition"
      />

      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
        <p className="text-xs text-yellow-800">
          <strong>Note:</strong> Action names are typically in lowercase (e.g., "get", "list", "play"). Make sure to use the correct action name format as used by the Kaltura API.
        </p>
      </div>
    </div>
  );
}
