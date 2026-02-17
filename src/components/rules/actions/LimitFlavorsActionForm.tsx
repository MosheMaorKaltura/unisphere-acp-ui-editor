import { LimitFlavorsAction } from '@/types/accessControl';
import FormInput from '@/components/ui/FormInput';
import FormCheckbox from '@/components/ui/FormCheckbox';

interface LimitFlavorsActionFormProps {
  action: LimitFlavorsAction;
  onChange: (action: LimitFlavorsAction) => void;
}

export default function LimitFlavorsActionForm({
  action,
  onChange,
}: LimitFlavorsActionFormProps) {
  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
        <p className="text-sm text-blue-800">
          Control which video quality flavors (transcoding profiles) are available for playback.
        </p>
      </div>

      <FormInput
        label="Flavor Params IDs"
        value={action.flavorParamsIds || ''}
        onChange={(e) => onChange({ ...action, flavorParamsIds: e.target.value })}
        placeholder="487041,487061,487071"
        helpText="Comma-separated list of flavor parameter IDs"
      />

      <div>
        <FormCheckbox
          label="Use as Blocked List"
          checked={action.isBlockedList || false}
          onChange={(e) => onChange({ ...action, isBlockedList: e.target.checked })}
        />
        <p className="text-xs text-gray-500 mt-1 ml-5">
          {action.isBlockedList
            ? 'Block the listed flavors (allow all others)'
            : 'Allow only the listed flavors (block all others)'}
        </p>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">How to find Flavor IDs:</h4>
        <ol className="text-xs text-gray-700 space-y-1 list-decimal list-inside">
          <li>Go to Settings → Transcoding Settings in KMC</li>
          <li>View your transcoding profiles</li>
          <li>Copy the ID from each flavor you want to restrict</li>
          <li>Enter them as a comma-separated list above</li>
        </ol>
      </div>
    </div>
  );
}
