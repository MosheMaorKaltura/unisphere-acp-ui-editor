import { ServeFromRemoteServerAction } from '@/types/accessControl';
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
          Serve content from remote edge servers. This action directs playback requests to specific server nodes for optimized delivery.
        </p>
      </div>

      <FormInput
        label="Server Node IDs"
        value={action.serverNodeIds || ''}
        onChange={(e) => onChange({ ...action, serverNodeIds: e.target.value })}
        placeholder="1001,1002,1003"
        helpText="Comma-separated list of server node IDs to serve content from"
      />

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">How to find Server Node IDs:</h4>
        <ol className="text-xs text-gray-700 space-y-1 list-decimal list-inside">
          <li>Go to Settings → Integration Settings in KMC</li>
          <li>Navigate to the Server Nodes section</li>
          <li>Copy the ID from each server node you want to use</li>
          <li>Enter them as a comma-separated list above</li>
        </ol>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Common Use Cases:</h4>
        <ul className="text-xs text-gray-700 space-y-1 list-disc list-inside">
          <li>Direct traffic to geographically closer edge servers</li>
          <li>Load balancing across multiple server nodes</li>
          <li>Serve premium content from dedicated servers</li>
          <li>Route requests to servers with specific capabilities</li>
        </ul>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
        <p className="text-xs text-yellow-800">
          <strong>Note:</strong> Ensure the specified server nodes are active and properly configured. Using invalid or offline server node IDs may cause playback failures.
        </p>
      </div>
    </div>
  );
}

