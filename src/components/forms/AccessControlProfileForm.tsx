import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import {
  accessControlProfileSchema,
  AccessControlProfileFormSchema,
} from '@/schemas/accessControlProfile.schema';
import { AccessControlProfile, NullableBoolean, Rule } from '@/types/accessControl';
import FormInput from '@/components/ui/FormInput';
import FormTextarea from '@/components/ui/FormTextarea';
import FormCheckbox from '@/components/ui/FormCheckbox';
import Button from '@/components/ui/Button';
import RulesList from '@/components/rules/RulesList';
import RuleFormModal from '@/components/rules/RuleFormModal';
import { PlusIcon } from '@/components/icons';

interface AccessControlProfileFormProps {
  profile?: AccessControlProfile;
  onSubmit: (data: AccessControlProfileFormSchema) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function AccessControlProfileForm({
  profile,
  onSubmit,
  onCancel,
  isLoading = false,
}: AccessControlProfileFormProps) {
  const isEditMode = !!profile?.id;
  const [rules, setRules] = useState<Rule[]>(profile?.rules || []);
  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
  const [editingRuleIndex, setEditingRuleIndex] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
    watch,
    setValue,
    control,
  } = useForm<AccessControlProfileFormSchema>({
    resolver: zodResolver(accessControlProfileSchema),
    defaultValues: {
      name: profile?.name || '',
      systemName: profile?.systemName || '',
      description: profile?.description || '',
      isDefault: profile?.isDefault === NullableBoolean.TRUE_VALUE || false,
      rules: profile?.rules || [],
    },
  });

  // Reset form when profile changes
  useEffect(() => {
    if (profile) {
      const profileRules = profile.rules || [];

      // Important: Normalize the contexts in rules when loading from API
      // The API may return contexts with type as numeric strings (e.g., "1" instead of 1)
      // We convert them to actual numbers for consistent comparison
      const normalizedRules = profileRules.map(rule => {
        if (!rule.contexts || rule.contexts.length === 0) {
          return rule;
        }

        // Normalize contexts to always be objects with objectType and numeric type fields
        const normalizedContexts = rule.contexts.map(ctx => {
          // If already an object with type field, normalize it
          if (ctx && typeof ctx === 'object' && 'type' in ctx) {
            const ctxType = (ctx as any).type;

            // Convert numeric strings to numbers (e.g., "1" -> 1)
            let normalizedType: string | number = ctxType;
            if (typeof ctxType === 'string') {
              const parsed = parseInt(ctxType, 10);
              if (!isNaN(parsed)) {
                normalizedType = parsed;
              }
            }

            return {
              objectType: (ctx as any).objectType || 'KalturaContextTypeHolder',
              type: normalizedType
            };
          }

          // If it's a primitive (string or number), wrap it
          let normalizedType: string | number = ctx as any;
          if (typeof ctx === 'string') {
            const parsed = parseInt(ctx, 10);
            if (!isNaN(parsed)) {
              normalizedType = parsed;
            }
          }

          return {
            objectType: 'KalturaContextTypeHolder',
            type: normalizedType
          };
        });

        return {
          ...rule,
          contexts: normalizedContexts
        };
      });

      setRules(normalizedRules);
      reset({
        name: profile.name,
        systemName: profile.systemName || '',
        description: profile.description || '',
        isDefault: profile.isDefault === NullableBoolean.TRUE_VALUE,
        rules: normalizedRules,
      });
    }
  }, [profile, reset]);

  // Update form rules when rules state changes
  useEffect(() => {
    setValue('rules', rules, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true
    });
  }, [rules, setValue]);

  const watchIsDefault = watch('isDefault');

  // Rule management handlers
  const handleAddRule = () => {
    setEditingRuleIndex(null);
    setIsRuleModalOpen(true);
  };

  const handleEditRule = (_: Rule, index: number) => {
    setEditingRuleIndex(index);
    setIsRuleModalOpen(true);
  };

  const handleDeleteRule = (index: number) => {
    if (confirm('Are you sure you want to delete this rule?')) {
      const newRules = [...rules];
      newRules.splice(index, 1);
      setRules(newRules);
    }
  };

  const handleSaveRule = (rule: Rule) => {
    if (editingRuleIndex !== null) {
      // Edit existing rule
      const newRules = [...rules];
      newRules[editingRuleIndex] = rule;
      setRules(newRules);
    } else {
      // Add new rule
      const newRules = [...rules, rule];
      setRules(newRules);
    }
    setIsRuleModalOpen(false);
    setEditingRuleIndex(null);
  };

  const handleMoveUp = (index: number) => {
    if (index > 0) {
      const newRules = [...rules];
      [newRules[index - 1], newRules[index]] = [newRules[index], newRules[index - 1]];
      setRules(newRules);
    }
  };

  const handleMoveDown = (index: number) => {
    if (index < rules.length - 1) {
      const newRules = [...rules];
      [newRules[index], newRules[index + 1]] = [newRules[index + 1], newRules[index]];
      setRules(newRules);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Controller to properly track rules field in React Hook Form */}
      <Controller
        name="rules"
        control={control}
        render={() => <></>}
      />

      <div className="kmc-card">
        <div className="kmc-card-header">
          <h2 className="text-lg font-semibold text-gray-900">
            {isEditMode ? 'Edit Access Control Profile' : 'Create Access Control Profile'}
          </h2>
        </div>

        <div className="kmc-card-body space-y-5">
          {/* Name Field */}
          <FormInput
            label="Name"
            required
            placeholder="Enter profile name (1-128 characters)"
            error={errors.name?.message}
            {...register('name')}
          />

          {/* System Name Field */}
          <FormInput
            label="System Name"
            placeholder="Enter system name (optional, max 128 characters)"
            helpText="Unique identifier for programmatic access. Leave empty for auto-generation."
            error={errors.systemName?.message}
            {...register('systemName')}
          />

          {/* Description Field */}
          <FormTextarea
            label="Description"
            placeholder="Enter profile description (optional, max 1024 characters)"
            rows={4}
            error={errors.description?.message}
            {...register('description')}
          />

          {/* Is Default Checkbox */}
          <FormCheckbox
            label="Set as Default Profile"
            helpText="When enabled, this profile will be automatically applied to new content."
            {...register('isDefault')}
          />

          {watchIsDefault && (
            <div className="rounded-md bg-yellow-50 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-yellow-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800">
                    Setting as Default Profile
                  </h3>
                  <div className="mt-2 text-sm text-yellow-700">
                    <p>
                      This profile will become the default for your partner account. Any existing
                      default profile will be unset.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Read-only fields for edit mode */}
          {isEditMode && profile && (
            <div className="border-t border-gray-200 pt-5 mt-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Profile Information</h3>
              <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Profile ID</dt>
                  <dd className="mt-1 text-sm text-gray-900">{profile.id}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Partner ID</dt>
                  <dd className="mt-1 text-sm text-gray-900">{profile.partnerId}</dd>
                </div>
                {profile.createdAt && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Created At</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {new Date(profile.createdAt * 1000).toLocaleString()}
                    </dd>
                  </div>
                )}
                {profile.updatedAt && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Updated At</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {new Date(profile.updatedAt * 1000).toLocaleString()}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Rules Management Section */}
      <div className="kmc-card">
        <div className="kmc-card-header flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Access Control Rules</h3>
            <p className="text-sm text-gray-600 mt-1">
              Configure rules to control access to content. Rules can include country restrictions,
              IP address limits, site restrictions, and more.
            </p>
            {isDirty && isEditMode && (
              <p className="text-xs text-orange-600 mt-2 font-medium">
                ⚠️ You have unsaved changes. Click "Update Profile" below to save.
              </p>
            )}
          </div>
          <Button type="button" variant="primary" onClick={handleAddRule} className="whitespace-nowrap">
            <PlusIcon size={20} />
            Add Rule
          </Button>
        </div>

        <div className="kmc-card-body pt-0">
          <RulesList
            rules={rules}
            onEdit={handleEditRule}
            onDelete={handleDeleteRule}
            onMoveUp={handleMoveUp}
            onMoveDown={handleMoveDown}
            readOnly={false}
          />
        </div>
      </div>

      {/* Rule Form Modal */}
      <RuleFormModal
        isOpen={isRuleModalOpen}
        onClose={() => {
          setIsRuleModalOpen(false);
          setEditingRuleIndex(null);
        }}
        onSave={handleSaveRule}
        initialRule={editingRuleIndex !== null ? rules[editingRuleIndex] : undefined}
        title={editingRuleIndex !== null ? 'Edit Rule' : 'Add Rule'}
      />

      {/* Form Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={isLoading || (!isDirty && isEditMode)}>
          {isLoading ? 'Saving...' : isEditMode ? 'Update Profile' : 'Create Profile'}
        </Button>
      </div>
    </form>
  );
}
