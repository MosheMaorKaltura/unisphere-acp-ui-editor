import { useState, useEffect, useRef } from 'react';
import { SessionTypeCondition } from '@/types/accessControl';
import FormCheckbox from '@/components/ui/FormCheckbox';
import FormInput from '@/components/ui/FormInput';

interface SessionTypeConditionFormProps {
  condition: SessionTypeCondition;
  onChange: (condition: SessionTypeCondition) => void;
}

export default function SessionTypeConditionForm({
  condition,
  onChange,
}: SessionTypeConditionFormProps) {
  // Parse session types - could be comma-separated string
  const sessionTypesArray = condition.sessionTypes
    ?.split(',')
    .map((s) => s.trim())
    .filter(Boolean) || [];

  // Use local state to preserve the checkbox selections
  const [selectedTypes, setSelectedTypes] = useState<Set<string>>(
    () => new Set(sessionTypesArray)
  );

  // Track if this is the initial render to properly initialize from props
  const isInitialMount = useRef(true);
  const prevConditionRef = useRef(condition);

  // Update local state when condition changes from external source
  useEffect(() => {
    if (isInitialMount.current || prevConditionRef.current !== condition) {
      isInitialMount.current = false;
      prevConditionRef.current = condition;
      const types = condition.sessionTypes
        ?.split(',')
        .map((s) => s.trim())
        .filter(Boolean) || [];
      setSelectedTypes(new Set(types));
    }
  }, [condition]);

  const handleTypeToggle = (type: string) => {
    const newSelected = new Set(selectedTypes);
    if (newSelected.has(type)) {
      newSelected.delete(type);
    } else {
      newSelected.add(type);
    }
    setSelectedTypes(newSelected);

    // Update condition with comma-separated string
    const sessionTypes = Array.from(newSelected).join(',');
    onChange({ ...condition, sessionTypes });
  };

  // Session type definitions
  const sessionTypes = [
    { value: '0', label: 'USER', description: 'Regular user session with limited privileges' },
    { value: '2', label: 'ADMIN', description: 'Admin session with full access rights' },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-indigo-50 border border-indigo-200 rounded-md p-3">
        <p className="text-sm text-indigo-800">
          Control access based on the Kaltura Session (KS) type. Different session types have different privilege levels.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Allowed Session Types
        </label>
        <div className="space-y-3">
          {sessionTypes.map((st) => (
            <div key={st.value} className="flex items-start">
              <div className="flex items-center h-5">
                <input
                  type="checkbox"
                  checked={selectedTypes.has(st.value)}
                  onChange={() => handleTypeToggle(st.value)}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
              </div>
              <div className="ml-3">
                <label className="font-medium text-sm text-gray-900">
                  {st.label} (Type {st.value})
                </label>
                <p className="text-xs text-gray-500 mt-1">{st.description}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-3">
          Select one or more session types that are allowed to access content. If no types are selected, all sessions will be blocked.
        </p>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Session Type Details:</h4>
        <ul className="text-xs text-gray-700 space-y-2">
          <li>
            <strong>USER (0):</strong> Standard session generated for end-users with limited privileges. Typically created via user authentication or public KS generation.
          </li>
          <li>
            <strong>ADMIN (2):</strong> Administrative session with full access rights. Used for backend operations, content management, and privileged actions.
          </li>
        </ul>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Common Use Cases:</h4>
        <ul className="text-xs text-blue-800 space-y-1 list-disc list-inside">
          <li>Restrict content to admin-only access (backend preview)</li>
          <li>Allow only user sessions (prevent admin session abuse)</li>
          <li>Differentiate access levels between user types</li>
          <li>Enforce proper session type for sensitive operations</li>
        </ul>
      </div>

      <FormCheckbox
        label="NOT (Invert condition - block selected session types)"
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
          <strong>Note:</strong> Session type is determined when the Kaltura Session (KS) is generated. Make sure to use the appropriate session type when creating KS tokens for different use cases.
        </p>
      </div>
    </div>
  );
}
