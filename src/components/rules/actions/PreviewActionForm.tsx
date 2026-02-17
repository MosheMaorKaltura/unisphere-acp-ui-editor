import { PreviewAction } from '@/types/accessControl';
import FormInput from '@/components/ui/FormInput';

interface PreviewActionFormProps {
  action: PreviewAction;
  onChange: (action: PreviewAction) => void;
}

export default function PreviewActionForm({ action, onChange }: PreviewActionFormProps) {
  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
        <p className="text-sm text-blue-800">
          Allow users to preview content for a limited duration before requiring authentication.
        </p>
      </div>

      <FormInput
        label="Preview Duration (seconds)"
        type="number"
        value={action.limit?.toString() || ''}
        onChange={(e) => onChange({ ...action, limit: parseInt(e.target.value) || 0 })}
        placeholder="30"
        helpText="How many seconds of preview to allow before requiring full authentication"
        min="0"
      />

      <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Common Values:</h4>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onChange({ ...action, limit: 15 })}
            className="px-3 py-1 text-xs bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            15 seconds
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...action, limit: 30 })}
            className="px-3 py-1 text-xs bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            30 seconds
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...action, limit: 60 })}
            className="px-3 py-1 text-xs bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            1 minute
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...action, limit: 120 })}
            className="px-3 py-1 text-xs bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            2 minutes
          </button>
        </div>
      </div>
    </div>
  );
}
