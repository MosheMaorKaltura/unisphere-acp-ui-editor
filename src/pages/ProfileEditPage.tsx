import { useNavigate, useParams } from 'react-router-dom';
import {
  useAccessControlProfile,
  useUpdateAccessControlProfile,
} from '@/hooks/useAccessControlProfiles';
import { AccessControlProfileFormSchema } from '@/schemas/accessControlProfile.schema';
import { NullableBoolean } from '@/types/accessControl';
import { transformRuleForApi } from '@/utils/ruleHelpers';
import AccessControlProfileForm from '@/components/forms/AccessControlProfileForm';

export default function ProfileEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const profileId = parseInt(id || '0', 10);

  const { data: profile, isLoading, error } = useAccessControlProfile(profileId);
  const updateMutation = useUpdateAccessControlProfile();

  const handleSubmit = async (data: AccessControlProfileFormSchema) => {
    try {
      console.log('Form data received:', data);
      console.log('Rules in form data:', data.rules);

      // Transform rules from form format to API format
      const transformedRules = (data.rules || []).map(transformRuleForApi);

      const updatedProfile = {
        name: data.name,
        systemName: data.systemName || undefined,
        description: data.description || undefined,
        isDefault: data.isDefault ? NullableBoolean.TRUE_VALUE : NullableBoolean.FALSE_VALUE,
        rules: transformedRules,
      };

      console.log('Updated profile to send:', updatedProfile);
      console.log('Transformed rules:', JSON.stringify(transformedRules, null, 2));

      await updateMutation.mutateAsync({ id: profileId, profile: updatedProfile });
      alert('Profile updated successfully!');
      navigate(`/profiles/${profileId}`);
    } catch (error: any) {
      console.error('Error updating profile:', error);

      // Extract error message from various possible error formats
      let errorMessage = 'Failed to update profile';
      
      if (error.message) {
        // Error thrown by our checkApiError function (format: "CODE: message")
        errorMessage = error.message;
        
        // Make the error message more user-friendly
        if (error.message.includes('PROPERTY_VALIDATION_CANNOT_BE_NULL')) {
          const propMatch = error.message.match(/property "([^"]+)" cannot be null/i);
          const propName = propMatch ? propMatch[1].split('::')[1] : 'field';
          errorMessage = `Validation Error: The ${propName} field is required and cannot be empty.`;
        } else if (error.message.includes('SYSTEM_NAME_ALREADY_EXISTS')) {
          errorMessage = 'A profile with this system name already exists. Please use a different system name.';
        } else if (error.message.includes('INVALID_ENUM_VALUE')) {
          const enumMatch = error.message.match(/Invalid enumeration value "([^"]+)"/i);
          errorMessage = enumMatch 
            ? `Invalid value "${enumMatch[1]}" provided. Please check your input and try again.`
            : 'Invalid value provided. Please check your input and try again.';
        }
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      alert(`Error: ${errorMessage}`);
    }
  };

  const handleCancel = () => {
    navigate(`/profiles/${profileId}`);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <p className="mt-2 text-sm text-gray-500">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <h3 className="text-sm font-medium text-red-800">Error loading profile</h3>
          <p className="mt-2 text-sm text-red-700">
            {error ? (error as Error).message : 'Profile not found'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Edit Access Control Profile</h1>
        <p className="mt-2 text-sm text-gray-700">
          Modify the security rule set for "{profile.name}"
        </p>
      </div>

      <AccessControlProfileForm
        profile={profile}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isLoading={updateMutation.isPending}
      />
    </div>
  );
}
