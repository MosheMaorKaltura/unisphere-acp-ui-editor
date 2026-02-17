import { AuthenticatedCondition } from '@/types/accessControl';
import FormTextarea from '@/components/ui/FormTextarea';
import FormCheckbox from '@/components/ui/FormCheckbox';
import FormInput from '@/components/ui/FormInput';

interface AuthenticatedConditionFormProps {
  condition: AuthenticatedCondition;
  onChange: (condition: AuthenticatedCondition) => void;
}

export default function AuthenticatedConditionForm({
  condition,
  onChange,
}: AuthenticatedConditionFormProps) {
  // Parse privileges - could be array of strings or array of KalturaStringValue objects
  const privilegesArray = condition.privileges?.map((p: any) => {
    if (typeof p === 'string') {
      return p;
    } else if (p && typeof p === 'object' && p.value) {
      return p.value; // Extract value from KalturaStringValue object
    }
    return String(p);
  }).filter(Boolean) || [];

  const privilegesStr = privilegesArray.join(',');

  const handlePrivilegesChange = (value: string) => {
    const privileges = value
      .split(',')
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
    onChange({ ...condition, privileges });
  };

  return (
    <div className="space-y-4">
      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
        <p className="text-sm text-yellow-800">
          This condition requires a valid Kaltura Session (KS) with specific privileges.
        </p>
      </div>

      <FormTextarea
        label="Required Privileges"
        value={privilegesStr}
        onChange={(e) => handlePrivilegesChange(e.target.value)}
        placeholder="sview:*,download:*"
        rows={3}
        helpText="Enter comma-separated privileges required in the KS (e.g., sview:*, download:*, edit:*)"
      />

      <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Common Privileges:</h4>
        <ul className="text-xs text-blue-800 space-y-1">
          <li>
            <code className="bg-blue-100 px-1 rounded">sview:*</code> - View entry
          </li>
          <li>
            <code className="bg-blue-100 px-1 rounded">download:*</code> - Download entry
          </li>
          <li>
            <code className="bg-blue-100 px-1 rounded">edit:*</code> - Edit entry
          </li>
          <li>
            <code className="bg-blue-100 px-1 rounded">setrole:ROLE_NAME</code> - Specific role
          </li>
        </ul>
      </div>

      <FormCheckbox
        label="NOT (Invert condition - require NO valid session)"
        checked={condition.not || false}
        onChange={(e) => onChange({ ...condition, not: e.target.checked })}
      />

      <FormInput
        label="Description (optional)"
        value={condition.description || ''}
        onChange={(e) => onChange({ ...condition, description: e.target.value })}
        placeholder="Brief description of this condition"
      />
    </div>
  );
}
