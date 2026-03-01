import { ServeFromRemoteServerAction, NullableBoolean } from '@/types/accessControl';
import FormInput from '@/components/ui/FormInput';

interface ServeFromRemoteServerActionFormProps {
  action: ServeFromRemoteServerAction;
  onChange: (action: ServeFromRemoteServerAction) => void;
}

export default function ServeFromRemoteServerActionForm({
  action,
  onChange,
}: ServeFromRemoteServerActionFormProps) {
  return (
    <div className="space-y-4">
      <div className="bg-indigo-50 border border-indigo-200 rounded-md p-3">
        <p className="text-sm text-indigo-800">
          Serve content from remote edge servers. This action directs playback requests to specific edge server nodes for optimized delivery.
        </p>
      </div>

      <FormInput
        label="Edge Server IDs"
        value={action.edgeServerIds || ''}
        onChange={(e) => onChange({ ...action, edgeServerIds: e.target.value })}
        placeholder="1001,1002,1003"
        helpText="Comma-separated list of edge server IDs to serve content from"
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Seamless Fallback
        </label>
        <select
          value={action.seamlessFallbackEnabled ?? NullableBoolean.NULL_VALUE}
          onChange={(e) => onChange({ ...action, seamlessFallbackEnabled: parseInt(e.target.value) as NullableBoolean })}
          className="w-full border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
        >
          <option value={NullableBoolean.NULL_VALUE}>Not Set (Use Default)</option>
          <option value={NullableBoolean.TRUE_VALUE}>Enabled</option>
          <option value={NullableBoolean.FALSE_VALUE}>Disabled</option>
        </select>
        <p className="text-xs text-gray-500 mt-1">
          Enable seamless fallback to other servers if specified edge servers are unavailable
        </p>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">How to find Edge Server IDs:</h4>
        <ol className="text-xs text-gray-700 space-y-1 list-decimal list-inside">
          <li>Go to Settings → Integration Settings → Edge Servers in KMC</li>
          <li>Navigate to the Edge Server Nodes section</li>
          <li>Copy the ID from each edge server you want to use</li>
          <li>Enter them as a comma-separated list above</li>
        </ol>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Common Use Cases:</h4>
        <ul className="text-xs text-gray-700 space-y-1 list-disc list-inside">
          <li>Direct traffic to geographically closer edge servers</li>
          <li>Load balancing across multiple edge server nodes</li>
          <li>Serve premium content from dedicated edge servers</li>
          <li>Route requests to edge servers with specific capabilities</li>
          <li>Enable seamless fallback for high availability</li>
        </ul>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
        <p className="text-xs text-yellow-800">
          <strong>Note:</strong> Ensure the specified edge servers are active and properly configured. Using invalid or offline edge server IDs may cause playback failures unless seamless fallback is enabled.
        </p>
      </div>
    </div>
  );
}

