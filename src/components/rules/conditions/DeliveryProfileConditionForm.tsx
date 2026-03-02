import { DeliveryProfileCondition } from '@/types/accessControl';
import FormInput from '@/components/ui/FormInput';
import FormCheckbox from '@/components/ui/FormCheckbox';

interface DeliveryProfileConditionFormProps {
  condition: DeliveryProfileCondition;
  onChange: (condition: DeliveryProfileCondition) => void;
}

export default function DeliveryProfileConditionForm({
  condition,
  onChange,
}: DeliveryProfileConditionFormProps) {
  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
        <p className="text-sm text-blue-800">
          Control access based on delivery profiles. Restrict or allow specific streaming delivery methods (HLS, DASH, progressive download, etc.).
        </p>
      </div>

      <FormInput
        label="Delivery Profile IDs"
        value={condition.deliveryProfileIds || ''}
        onChange={(e) => onChange({ ...condition, deliveryProfileIds: e.target.value })}
        placeholder="123,456,789"
        helpText="Enter comma-separated delivery profile IDs to restrict access to specific delivery methods"
      />

      <FormCheckbox
        label="NOT (Invert condition)"
        checked={condition.not || false}
        onChange={(e) => onChange({ ...condition, not: e.target.checked })}
      />
      <p className="text-xs text-gray-500 ml-5">
        {condition.not
          ? 'Rule applies when delivery profile does NOT match these IDs'
          : 'Rule applies when delivery profile matches one of these IDs'}
      </p>

      <FormInput
        label="Description (optional)"
        value={condition.description || ''}
        onChange={(e) => onChange({ ...condition, description: e.target.value })}
        placeholder="Brief description of this condition"
      />

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">How to find Delivery Profile IDs:</h4>
        <ol className="text-xs text-gray-700 space-y-1 list-decimal list-inside">
          <li>Go to Settings → Integration Settings → Delivery Profiles in KMC</li>
          <li>View the list of delivery profiles</li>
          <li>The profile ID is visible in the list or URL</li>
          <li>Enter the IDs as a comma-separated list</li>
        </ol>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Common Use Cases:</h4>
        <ul className="text-xs text-gray-700 space-y-1 list-disc list-inside">
          <li>Block specific delivery protocols (e.g., disable progressive download)</li>
          <li>Restrict high-quality streaming to premium users</li>
          <li>Enforce specific delivery methods for compliance requirements</li>
          <li>Control bandwidth usage by limiting delivery profiles</li>
          <li>Redirect traffic to specific CDN configurations</li>
        </ul>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
        <p className="text-xs text-yellow-800">
          <strong>Note:</strong> This condition evaluates which delivery profile is being requested. Use this with "Limit Delivery Profiles" action for complete control over streaming methods.
        </p>
      </div>
    </div>
  );
}
