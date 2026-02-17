import { CountryCondition } from '@/types/accessControl';
import FormInput from '@/components/ui/FormInput';
import FormCheckbox from '@/components/ui/FormCheckbox';

interface CountryConditionFormProps {
  condition: CountryCondition;
  onChange: (condition: CountryCondition) => void;
}

export default function CountryConditionForm({ condition, onChange }: CountryConditionFormProps) {
  return (
    <div className="space-y-4">
      <FormInput
        label="Country Codes"
        value={condition.countries || ''}
        onChange={(e) => onChange({ ...condition, countries: e.target.value })}
        placeholder="US,GB,CA (comma-separated ISO country codes)"
        helpText="Enter comma-separated two-letter ISO country codes (e.g., US,GB,CA,DE)"
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Match Type</label>
        <select
          value={condition.matchType || 'match'}
          onChange={(e) => onChange({ ...condition, matchType: e.target.value })}
          className="w-full border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="match">Match (Allow listed countries)</option>
          <option value="not_match">Not Match (Block listed countries)</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Geo Coder Type</label>
        <select
          value={condition.geoCoderType || 'KALTURA'}
          onChange={(e) => onChange({ ...condition, geoCoderType: e.target.value })}
          className="w-full border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="KALTURA">Kaltura</option>
          <option value="MAXMIND">MaxMind</option>
        </select>
        <p className="mt-1 text-xs text-gray-500">
          The IP geo-location service to use for determining country
        </p>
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
