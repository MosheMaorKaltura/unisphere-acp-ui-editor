import { ModifyRequestHostRegexAction } from '@/types/accessControl';
import FormInput from '@/components/ui/FormInput';

interface RequestHostRegexActionFormProps {
  action: ModifyRequestHostRegexAction;
  onChange: (action: ModifyRequestHostRegexAction) => void;
}

export default function RequestHostRegexActionForm({
  action,
  onChange,
}: RequestHostRegexActionFormProps) {
  return (
    <div className="space-y-4">
      <div className="bg-purple-50 border border-purple-200 rounded-md p-3">
        <p className="text-sm text-purple-800">
          Modify the request host using a regex pattern. This action can redirect requests to different servers based on pattern matching.
        </p>
      </div>

      <FormInput
        label="Pattern (Regex)"
        value={action.pattern || ''}
        onChange={(e) => onChange({ ...action, pattern: e.target.value })}
        placeholder="^(.*)\.example\.com$"
        helpText="Regular expression pattern to match against the request host"
      />

      <FormInput
        label="Replacement"
        value={action.replacement || ''}
        onChange={(e) => onChange({ ...action, replacement: e.target.value })}
        placeholder="$1.cdn.example.com"
        helpText="Replacement string (can use capture groups like $1, $2, etc.)"
      />

      <FormInput
        label="Replacement Server Node ID (optional)"
        type="number"
        value={action.replacementServerNodeId?.toString() || ''}
        onChange={(e) =>
          onChange({
            ...action,
            replacementServerNodeId: e.target.value ? parseInt(e.target.value) : undefined,
          })
        }
        placeholder="12345"
        helpText="ID of the server node to use for replacement (overrides the replacement string)"
      />

      <FormInput
        label="Check Alive Timeout (ms)"
        type="number"
        value={action.checkAliveTimeoutMs?.toString() || ''}
        onChange={(e) =>
          onChange({
            ...action,
            checkAliveTimeoutMs: e.target.value ? parseInt(e.target.value) : undefined,
          })
        }
        placeholder="2000"
        helpText="Timeout in milliseconds for checking if the replacement server is alive"
        min="0"
      />

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Example Use Cases:</h4>
        <ul className="text-xs text-gray-700 space-y-1 list-disc list-inside">
          <li>Redirect requests to a regional CDN server</li>
          <li>Route traffic to specific edge servers based on hostname</li>
          <li>Implement A/B testing by directing requests to different servers</li>
          <li>Fallback to backup servers when primary is unavailable</li>
        </ul>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
        <p className="text-xs text-yellow-800">
          <strong>Note:</strong> Make sure your regex pattern is valid. Invalid patterns may cause request failures. Test patterns thoroughly before deploying to production.
        </p>
      </div>
    </div>
  );
}

