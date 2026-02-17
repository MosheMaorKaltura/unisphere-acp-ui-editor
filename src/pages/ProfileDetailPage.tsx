import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  useAccessControlProfile,
  useDeleteAccessControlProfile,
} from '@/hooks/useAccessControlProfiles';
import { NullableBoolean } from '@/types/accessControl';
import Button from '@/components/ui/Button';
import RulesList from '@/components/rules/RulesList';

export default function ProfileDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const profileId = parseInt(id || '0', 10);

  const { data: profile, isLoading, error } = useAccessControlProfile(profileId);
  const deleteMutation = useDeleteAccessControlProfile();

  const handleDelete = async () => {
    if (!profile) return;

    if (profile.isDefault === NullableBoolean.TRUE_VALUE) {
      alert('Cannot delete default profile');
      return;
    }

    if (!confirm(`Are you sure you want to delete "${profile.name}"?`)) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(profileId);
      alert('Profile deleted successfully');
      navigate('/profiles');
    } catch (error: any) {
      alert(`Error deleting profile: ${error.message}`);
    }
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
      {/* Header with Actions */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{profile.name}</h1>
            {profile.isDefault === NullableBoolean.TRUE_VALUE && (
              <span className="inline-flex mt-2 rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
                Default Profile
              </span>
            )}
          </div>
          <div className="flex gap-3">
            <Link to={`/profiles/${profileId}/edit`}>
              <Button variant="primary">Edit Profile</Button>
            </Link>
            <Button
              variant="danger"
              onClick={handleDelete}
              disabled={
                profile.isDefault === NullableBoolean.TRUE_VALUE || deleteMutation.isPending
              }
            >
              Delete
            </Button>
          </div>
        </div>
      </div>

      {/* Profile Details */}
      <div className="bg-white shadow-sm rounded-lg overflow-hidden mb-6">
        <div className="px-6 py-5 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Profile Information</h2>
        </div>
        <div className="px-6 py-5">
          <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-gray-500">Profile ID</dt>
              <dd className="mt-1 text-sm text-gray-900">{profile.id}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Partner ID</dt>
              <dd className="mt-1 text-sm text-gray-900">{profile.partnerId}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Name</dt>
              <dd className="mt-1 text-sm text-gray-900">{profile.name}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">System Name</dt>
              <dd className="mt-1 text-sm text-gray-900">{profile.systemName || '-'}</dd>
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
            <div className="col-span-2">
              <dt className="text-sm font-medium text-gray-500">Description</dt>
              <dd className="mt-1 text-sm text-gray-900">{profile.description || '-'}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Rules Section */}
      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Access Control Rules</h2>
        </div>
        <div className="px-6 py-5">
          <RulesList rules={profile.rules || []} readOnly />
        </div>
      </div>

      {/* Back Link */}
      <div className="mt-6">
        <Link to="/profiles" className="text-sm text-primary-600 hover:text-primary-700">
          ← Back to profiles list
        </Link>
      </div>
    </div>
  );
}
