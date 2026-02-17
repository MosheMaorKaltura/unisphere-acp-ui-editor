import { IpAddressCondition } from '@/types/accessControl';
import FormInput from '@/components/ui/FormInput';
import FormCheckbox from '@/components/ui/FormCheckbox';
import FormTextarea from '@/components/ui/FormTextarea';

interface IpAddressConditionFormProps {
  condition: IpAddressCondition;
  onChange: (condition: IpAddressCondition) => void;
}

export default function IpAddressConditionForm({
  condition,
  onChange,
}: IpAddressConditionFormProps) {
  return (
    <div className="space-y-4">
      <FormTextarea
        label="IP Address Ranges"
        value={condition.ranges || ''}
        onChange={(e) => onChange({ ...condition, ranges: e.target.value })}
        placeholder="192.168.1.1-192.168.1.255&#10;10.0.0.0/8&#10;172.16.0.0/12"
        rows={4}
        helpText="Enter IP ranges (one per line). Supports: single IPs, ranges (A-B), or CIDR notation (A/B)"
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Match Type</label>
        <select
          value={condition.matchType || 'match'}
          onChange={(e) => onChange({ ...condition, matchType: e.target.value })}
          className="w-full border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="match">Match (Allow listed IPs)</option>
          <option value="not_match">Not Match (Block listed IPs)</option>
        </select>
      </div>

      <FormInput
        label="HTTP Header (optional)"
        value={condition.httpHeader || ''}
        onChange={(e) => onChange({ ...condition, httpHeader: e.target.value })}
        placeholder="X-Forwarded-For"
        helpText="HTTP header name to extract IP from (e.g., X-Forwarded-For, X-Real-IP)"
      />

      <FormCheckbox
        label="Accept Internal IPs"
        checked={condition.acceptInternalIps || false}
        onChange={(e) => onChange({ ...condition, acceptInternalIps: e.target.checked })}
      />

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
