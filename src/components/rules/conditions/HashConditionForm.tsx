import { HashCondition } from '@/types/accessControl';
import FormInput from '@/components/ui/FormInput';
import FormCheckbox from '@/components/ui/FormCheckbox';

interface HashConditionFormProps {
  condition: HashCondition;
  onChange: (condition: HashCondition) => void;
}

export default function HashConditionForm({
  condition,
  onChange,
}: HashConditionFormProps) {
  return (
    <div className="space-y-4">
      <div className="bg-purple-50 border border-purple-200 rounded-md p-3">
        <p className="text-sm text-purple-800">
          Validate secure hash tokens to prevent unauthorized access and deep-linking. This condition checks if the request includes a valid hash signature.
        </p>
      </div>

      <FormInput
        label="Hash Secret"
        value={condition.hashSecret || ''}
        onChange={(e) => onChange({ ...condition, hashSecret: e.target.value })}
        placeholder="your-secret-key-here"
        type="password"
        helpText="The secret key used to generate and validate hash signatures (keep this secure!)"
      />

      <FormInput
        label="Hash Parameters"
        value={condition.hashParameters || ''}
        onChange={(e) => onChange({ ...condition, hashParameters: e.target.value })}
        placeholder="entryId,ks,timestamp"
        helpText="Comma-separated list of URL parameters to include in the hash calculation (e.g., entryId, ks, timestamp)"
      />

      <FormCheckbox
        label="NOT (Invert condition - allow only without valid hash)"
        checked={condition.not || false}
        onChange={(e) => onChange({ ...condition, not: e.target.checked })}
      />

      <FormInput
        label="Description (optional)"
        value={condition.description || ''}
        onChange={(e) => onChange({ ...condition, description: e.target.value })}
        placeholder="Brief description of this condition"
      />

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">How Hash Validation Works:</h4>
        <ol className="text-xs text-gray-700 space-y-2 list-decimal list-inside">
          <li>
            <strong>Client generates hash:</strong> Concatenates specified parameters with the secret, then creates an MD5/SHA hash
          </li>
          <li>
            <strong>Client includes hash:</strong> Adds the hash as a URL parameter (typically <code className="bg-gray-100 px-1 rounded">hash=...</code>)
          </li>
          <li>
            <strong>Server validates:</strong> Kaltura recalculates the hash using the same secret and parameters
          </li>
          <li>
            <strong>Access decision:</strong> If hashes match, request is allowed; otherwise, it's blocked
          </li>
        </ol>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Common Use Cases:</h4>
        <ul className="text-xs text-gray-700 space-y-1 list-disc list-inside">
          <li>Prevent unauthorized deep-linking to media files</li>
          <li>Time-limited access with expiring hash tokens</li>
          <li>Secure CDN delivery with signed URLs</li>
          <li>Anti-hotlinking protection</li>
          <li>Pay-per-view or premium content access control</li>
        </ul>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-blue-900 mb-2">💡 Example Implementation:</h4>
        <div className="text-xs text-blue-800 space-y-2">
          <p><strong>Setup:</strong></p>
          <ul className="list-disc list-inside ml-2 space-y-1">
            <li>Hash Secret: <code className="bg-blue-100 px-1 rounded">my-secret-key-123</code></li>
            <li>Hash Parameters: <code className="bg-blue-100 px-1 rounded">entryId,timestamp</code></li>
          </ul>
          <p className="mt-2"><strong>Client generates URL:</strong></p>
          <code className="block bg-blue-100 p-2 rounded text-xs overflow-x-auto mt-1">
            https://example.com/play?entryId=0_abc123&timestamp=1640000000&hash=md5(entryId0_abc123timestamp1640000000my-secret-key-123)
          </code>
          <p className="mt-2"><strong>Kaltura validates:</strong> Recalculates hash and compares with the provided hash parameter</p>
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
        <p className="text-xs text-yellow-800">
          <strong>Security Note:</strong> Keep your hash secret confidential and never expose it in client-side code. Consider rotating secrets periodically and implementing expiration timestamps in your hash calculation.
        </p>
      </div>
    </div>
  );
}
