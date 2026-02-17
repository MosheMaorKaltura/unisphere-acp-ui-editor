import { useNavigate } from 'react-router-dom';
import { useAddAccessControlProfile } from '@/hooks/useAccessControlProfiles';
import { AccessControlProfileFormSchema } from '@/schemas/accessControlProfile.schema';
import { NullableBoolean } from '@/types/accessControl';
import { transformRuleForApi } from '@/utils/ruleHelpers';
import AccessControlProfileForm from '@/components/forms/AccessControlProfileForm';

export default function ProfileCreatePage() {
  const navigate = useNavigate();
  const addMutation = useAddAccessControlProfile();

  const handleSubmit = async (data: AccessControlProfileFormSchema) => {
    try {
      // Transform rules from form format to API format
      const transformedRules = (data.rules || []).map(transformRuleForApi);

      const profile = {
        name: data.name,
        systemName: data.systemName || undefined,
        description: data.description || undefined,
        isDefault: data.isDefault ? NullableBoolean.TRUE_VALUE : NullableBoolean.FALSE_VALUE,
        rules: transformedRules,
      };

      console.log('Creating profile with transformed rules:', JSON.stringify(transformedRules, null, 2));

      const result = await addMutation.mutateAsync(profile);
      alert('Profile created successfully!');
      navigate(`/profiles/${result.id}`);
    } catch (error: any) {
      console.error('Error creating profile:', error);

      // Handle specific API errors
      if (error.response?.data?.message) {
        alert(`Error: ${error.response.data.message}`);
      } else if (error.message.includes('SYSTEM_NAME_ALREADY_EXISTS')) {
        alert('A profile with this system name already exists. Please use a different system name.');
      } else {
        alert(`Failed to create profile: ${error.message}`);
      }
    }
  };

  const handleCancel = () => {
    navigate('/profiles');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Create Access Control Profile</h1>
        <p className="mt-2 text-sm text-gray-700">
          Define a new security rule set for your content
        </p>
      </div>

      <AccessControlProfileForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isLoading={addMutation.isPending}
      />
    </div>
  );
}
