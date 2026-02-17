import { SiteCondition } from '@/types/accessControl';
import FormTextarea from '@/components/ui/FormTextarea';
import FormCheckbox from '@/components/ui/FormCheckbox';
import FormInput from '@/components/ui/FormInput';

interface SiteConditionFormProps {
  condition: SiteCondition;
  onChange: (condition: SiteCondition) => void;
}

export default function SiteConditionForm({ condition, onChange }: SiteConditionFormProps) {
  return (
    <div className="space-y-4">
      <FormTextarea
        label="Domains"
        value={condition.domains || ''}
        onChange={(e) => onChange({ ...condition, domains: e.target.value })}
        placeholder="example.com&#10;*.example.com&#10;subdomain.example.org"
        rows={4}
        helpText="Enter domains (one per line). Supports wildcards (e.g., *.example.com)"
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Match Type</label>
        <select
          value={condition.matchType || 'match'}
          onChange={(e) => onChange({ ...condition, matchType: e.target.value })}
          className="w-full border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="match">Match (Allow listed domains)</option>
          <option value="not_match">Not Match (Block listed domains)</option>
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
