import { HttpHeaderCondition } from '@/types/accessControl';
import FormInput from '@/components/ui/FormInput';
import FormCheckbox from '@/components/ui/FormCheckbox';

interface HttpHeaderConditionFormProps {
  condition: HttpHeaderCondition;
  onChange: (condition: HttpHeaderCondition) => void;
}

export default function HttpHeaderConditionForm({
  condition,
  onChange,
}: HttpHeaderConditionFormProps) {
  return (
    <div className="space-y-4">
      <div className="bg-cyan-50 border border-cyan-200 rounded-md p-3">
        <p className="text-sm text-cyan-800">
          Control access based on HTTP request headers. Match specific header values using regex patterns.
        </p>
      </div>

      <FormInput
        label="Header Name"
        value={condition.headerName || ''}
        onChange={(e) => onChange({ ...condition, headerName: e.target.value })}
        placeholder="X-Custom-Header"
        helpText="The name of the HTTP header to check (case-insensitive)"
      />

      <FormInput
        label="Value Pattern (Regex)"
        value={condition.valueRegex || ''}
        onChange={(e) => onChange({ ...condition, valueRegex: e.target.value })}
        placeholder="^allowed-value.*$"
        helpText="Regular expression pattern to match against the header value"
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Match Type</label>
        <select
          value={condition.matchType || 'match'}
          onChange={(e) => onChange({ ...condition, matchType: e.target.value })}
          className="w-full border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="match">Match (Allow when header matches)</option>
          <option value="not_match">Not Match (Allow when header doesn't match)</option>
        </select>
      </div>

      <FormCheckbox
        label="NOT (Invert condition)"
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
        <h4 className="text-sm font-medium text-gray-900 mb-2">Common Use Cases:</h4>
        <ul className="text-xs text-gray-700 space-y-1 list-disc list-inside">
          <li>Validate custom authentication tokens in headers</li>
          <li>Check for specific CDN or proxy headers</li>
          <li>Restrict access based on client application identifiers</li>
          <li>Implement custom access control logic via headers</li>
        </ul>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Common Headers:</h4>
        <div className="flex flex-wrap gap-2">
          {['X-Forwarded-For', 'X-Real-IP', 'X-Custom-Token', 'Authorization', 'X-Api-Key'].map((header) => (
            <button
              key={header}
              type="button"
              onClick={() => onChange({ ...condition, headerName: header })}
              className="px-2 py-1 text-xs bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              {header}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
        <p className="text-xs text-yellow-800">
          <strong>Note:</strong> Make sure your regex pattern is valid. The header name is case-insensitive, but the value pattern matching is case-sensitive by default.
        </p>
      </div>
    </div>
  );
}

