import { AnonymousIpCondition } from '@/types/accessControl';
import FormCheckbox from '@/components/ui/FormCheckbox';
import FormInput from '@/components/ui/FormInput';

interface AnonymousIpConditionFormProps {
  condition: AnonymousIpCondition;
  onChange: (condition: AnonymousIpCondition) => void;
}

export default function AnonymousIpConditionForm({
  condition,
  onChange,
}: AnonymousIpConditionFormProps) {
  return (
    <div className="space-y-4">
      <div className="bg-orange-50 border border-orange-200 rounded-md p-3">
        <p className="text-sm text-orange-800">
          Detect and control access from anonymous IP addresses, including VPNs, proxies, Tor exit nodes, and other anonymizing services.
        </p>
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
          The IP intelligence service to use for detecting anonymous IPs
        </p>
      </div>

      <FormCheckbox
        label="NOT (Invert condition)"
        checked={condition.not || false}
        onChange={(e) => onChange({ ...condition, not: e.target.checked })}
      />
      <p className="text-xs text-gray-500 ml-5">
        {condition.not
          ? 'Rule applies when IP is NOT anonymous (regular users)'
          : 'Rule applies when IP IS anonymous (VPN/proxy users)'}
      </p>

      <FormInput
        label="Description (optional)"
        value={condition.description || ''}
        onChange={(e) => onChange({ ...condition, description: e.target.value })}
        placeholder="Brief description of this condition"
      />

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Detected Anonymous IP Types:</h4>
        <ul className="text-xs text-gray-700 space-y-1 list-disc list-inside">
          <li>VPN services (NordVPN, ExpressVPN, etc.)</li>
          <li>Public proxy servers</li>
          <li>Tor exit nodes</li>
          <li>Data center IPs used for anonymization</li>
          <li>Hosting provider IPs commonly used for bots</li>
        </ul>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
        <p className="text-xs text-yellow-800">
          <strong>Note:</strong> Anonymous IP detection may have false positives for legitimate users on corporate VPNs or certain ISPs. Consider using this condition in combination with other rules for better accuracy.
        </p>
      </div>
    </div>
  );
}

