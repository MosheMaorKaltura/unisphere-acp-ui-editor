import { UserRoleCondition } from '@/types/accessControl';
import FormInput from '@/components/ui/FormInput';
import FormCheckbox from '@/components/ui/FormCheckbox';

interface UserRoleConditionFormProps {
  condition: UserRoleCondition;
  onChange: (condition: UserRoleCondition) => void;
}

export default function UserRoleConditionForm({
  condition,
  onChange,
}: UserRoleConditionFormProps) {
  return (
    <div className="space-y-4">
      <div className="bg-purple-50 border border-purple-200 rounded-md p-3">
        <p className="text-sm text-purple-800">
          Control access based on user roles. Requires a valid Kaltura Session (KS) with specific role assignments.
        </p>
      </div>

      <FormInput
        label="Role IDs"
        value={condition.roleIds || ''}
        onChange={(e) => onChange({ ...condition, roleIds: e.target.value })}
        placeholder="1,2,3"
        helpText="Enter comma-separated role IDs to restrict access to specific user roles"
      />

      <FormCheckbox
        label="NOT (Invert condition)"
        checked={condition.not || false}
        onChange={(e) => onChange({ ...condition, not: e.target.checked })}
      />
      <p className="text-xs text-gray-500 ml-5">
        {condition.not
          ? 'Rule applies when user does NOT have these roles'
          : 'Rule applies when user has one of these roles'}
      </p>

      <FormInput
        label="Description (optional)"
        value={condition.description || ''}
        onChange={(e) => onChange({ ...condition, description: e.target.value })}
        placeholder="Brief description of this condition"
      />

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">How to find Role IDs:</h4>
        <ol className="text-xs text-gray-700 space-y-1 list-decimal list-inside">
          <li>Go to Settings → User Settings → Roles & Permissions in KMC</li>
          <li>View the list of roles</li>
          <li>The role ID is typically visible in the URL or can be obtained via API</li>
          <li>Enter the IDs as a comma-separated list</li>
        </ol>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Common Use Cases:</h4>
        <ul className="text-xs text-gray-700 space-y-1 list-disc list-inside">
          <li>Restrict premium content to specific subscriber tiers</li>
          <li>Allow access only to users with administrative roles</li>
          <li>Provide different content libraries based on user role</li>
          <li>Implement role-based content access control</li>
        </ul>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
        <p className="text-xs text-yellow-800">
          <strong>Note:</strong> This condition requires a valid Kaltura Session (KS) with role information. Anonymous users or users without KS will not match this condition.
        </p>
      </div>
    </div>
  );
}

