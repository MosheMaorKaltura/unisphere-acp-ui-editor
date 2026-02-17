import { UserAgentCondition } from '@/types/accessControl';
import FormTextarea from '@/components/ui/FormTextarea';
import FormCheckbox from '@/components/ui/FormCheckbox';
import FormInput from '@/components/ui/FormInput';

interface UserAgentConditionFormProps {
  condition: UserAgentCondition;
  onChange: (condition: UserAgentCondition) => void;
}

export default function UserAgentConditionForm({
  condition,
  onChange,
}: UserAgentConditionFormProps) {
  return (
    <div className="space-y-4">
      <FormTextarea
        label="User Agent Patterns (Regex)"
        value={condition.userAgentRegexList || ''}
        onChange={(e) => onChange({ ...condition, userAgentRegexList: e.target.value })}
        placeholder=".*bot.*&#10;.*spider.*&#10;curl/.*"
        rows={4}
        helpText="Enter regex patterns (one per line) to match against User-Agent header"
      />

      <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Common Patterns:</h4>
        <ul className="text-xs text-blue-800 space-y-1">
          <li>
            <code className="bg-blue-100 px-1 rounded">.*bot.*</code> - Block all bots
          </li>
          <li>
            <code className="bg-blue-100 px-1 rounded">.*Mobile.*</code> - Match mobile devices
          </li>
          <li>
            <code className="bg-blue-100 px-1 rounded">curl/.*</code> - Match curl clients
          </li>
          <li>
            <code className="bg-blue-100 px-1 rounded">.*Chrome.*</code> - Match Chrome browsers
          </li>
        </ul>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Match Type</label>
        <select
          value={condition.matchType || 'match'}
          onChange={(e) => onChange({ ...condition, matchType: e.target.value })}
          className="w-full border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="match">Match (Allow matched user agents)</option>
          <option value="not_match">Not Match (Block matched user agents)</option>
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
    </div>
  );
}
