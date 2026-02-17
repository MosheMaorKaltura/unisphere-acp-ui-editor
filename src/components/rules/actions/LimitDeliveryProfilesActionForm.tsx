import { LimitDeliveryProfilesAction } from '@/types/accessControl';
import FormInput from '@/components/ui/FormInput';
import FormCheckbox from '@/components/ui/FormCheckbox';

interface LimitDeliveryProfilesActionFormProps {
  action: LimitDeliveryProfilesAction;
  onChange: (action: LimitDeliveryProfilesAction) => void;
}

export default function LimitDeliveryProfilesActionForm({
  action,
  onChange,
}: LimitDeliveryProfilesActionFormProps) {
  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
        <p className="text-sm text-blue-800">
          Control which delivery profiles (streaming protocols like HLS, DASH) can be used.
        </p>
      </div>

      <FormInput
        label="Delivery Profile IDs"
        value={action.deliveryProfileIds || ''}
        onChange={(e) => onChange({ ...action, deliveryProfileIds: e.target.value })}
        placeholder="1001,1002,1003"
        helpText="Comma-separated list of delivery profile IDs"
      />

      <div>
        <FormCheckbox
          label="Use as Blocked List"
          checked={action.isBlockedList || false}
          onChange={(e) => onChange({ ...action, isBlockedList: e.target.checked })}
        />
        <p className="text-xs text-gray-500 mt-1 ml-5">
          {action.isBlockedList
            ? 'Block the listed delivery profiles (allow all others)'
            : 'Allow only the listed delivery profiles (block all others)'}
        </p>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Common Use Cases:</h4>
        <ul className="text-xs text-gray-700 space-y-1 list-disc list-inside">
          <li>Restrict to HLS only for mobile devices</li>
          <li>Block RTMP for better security</li>
          <li>Allow only DRM-protected delivery profiles</li>
          <li>Force progressive download for certain regions</li>
        </ul>
      </div>
    </div>
  );
}
