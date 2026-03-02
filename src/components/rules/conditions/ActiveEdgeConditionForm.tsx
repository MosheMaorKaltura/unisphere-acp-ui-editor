import { ActiveEdgeCondition } from '@/types/accessControl';
import FormInput from '@/components/ui/FormInput';
import FormCheckbox from '@/components/ui/FormCheckbox';

interface ActiveEdgeConditionFormProps {
  condition: ActiveEdgeCondition;
  onChange: (condition: ActiveEdgeCondition) => void;
}

export default function ActiveEdgeConditionForm({
  condition,
  onChange,
}: ActiveEdgeConditionFormProps) {
  return (
    <div className="space-y-4">
      <div className="bg-cyan-50 border border-cyan-200 rounded-md p-3">
        <p className="text-sm text-cyan-800">
          Validate that specific edge servers are active before allowing access. This ensures content is only served from operational edge nodes.
        </p>
      </div>

      <FormInput
        label="Edge Server IDs"
        value={condition.edgeServerIds || ''}
        onChange={(e) => onChange({ ...condition, edgeServerIds: e.target.value })}
        placeholder="1,2,3"
        helpText="Enter comma-separated edge server IDs to validate they are active"
      />

      <FormCheckbox
        label="NOT (Invert condition)"
        checked={condition.not || false}
        onChange={(e) => onChange({ ...condition, not: e.target.checked })}
      />
      <p className="text-xs text-gray-500 ml-5">
        {condition.not
          ? 'Rule applies when edge servers are NOT active'
          : 'Rule applies when edge servers are active'}
      </p>

      <FormInput
        label="Description (optional)"
        value={condition.description || ''}
        onChange={(e) => onChange({ ...condition, description: e.target.value })}
        placeholder="Brief description of this condition"
      />

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">How to find Edge Server IDs:</h4>
        <ol className="text-xs text-gray-700 space-y-1 list-decimal list-inside">
          <li>Go to Settings → Integration Settings → Edge Servers in KMC</li>
          <li>View the list of edge servers or server nodes</li>
          <li>The server ID is visible in the list or URL</li>
          <li>Enter the IDs as a comma-separated list</li>
        </ol>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Common Use Cases:</h4>
        <ul className="text-xs text-gray-700 space-y-1 list-disc list-inside">
          <li>Ensure content only serves from active/healthy edge servers</li>
          <li>Implement failover logic based on edge server availability</li>
          <li>Validate specific CDN nodes are operational before serving</li>
          <li>Prevent serving from edge servers under maintenance</li>
          <li>Enforce geographic-specific edge server requirements</li>
        </ul>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
        <p className="text-xs text-yellow-800">
          <strong>Note:</strong> This condition validates edge server health in real-time. Inactive or unreachable edge servers will fail the condition.
        </p>
      </div>
    </div>
  );
}
