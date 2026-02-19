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

      // Extract error message from various possible error formats
      let errorMessage = 'Failed to create profile';
      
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
