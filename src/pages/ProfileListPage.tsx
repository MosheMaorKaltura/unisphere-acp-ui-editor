import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  useAccessControlProfiles,
  useDeleteAccessControlProfile,
} from '@/hooks/useAccessControlProfiles';
import { AccessControlProfile, NullableBoolean } from '@/types/accessControl';
import Button from '@/components/ui/Button';

export default function ProfileListPage() {
  const [pageIndex, setPageIndex] = useState(1);
  const pageSize = 20;

  const { data, isLoading, error } = useAccessControlProfiles(
    {},
    { pageIndex, pageSize }
  );

  const deleteMutation = useDeleteAccessControlProfile();

  const handleDelete = async (profile: AccessControlProfile) => {
    if (profile.isDefault === NullableBoolean.TRUE_VALUE) {
      alert('Cannot delete default profile');
      return;
    }

    if (!confirm(`Are you sure you want to delete "${profile.name}"?`)) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(profile.id!);
      alert('Profile deleted successfully');
    } catch (error: any) {
      alert(`Error deleting profile: ${error.message}`);
    }
  };

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <h3 className="text-sm font-medium text-red-800">Error loading profiles</h3>
          <p className="mt-2 text-sm text-red-700">{(error as Error).message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Access Control Profiles</h1>
          <p className="mt-2 text-sm text-gray-700">
            Manage security rule sets for your content
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link to="/profiles/create">
            <Button variant="primary">Create New Profile</Button>
          </Link>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <p className="mt-2 text-sm text-gray-500">Loading profiles...</p>
        </div>
      )}

      {/* Profiles List */}
      {!isLoading && data && (
        <>
          <div className="bg-white shadow-sm rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200" style={{ minWidth: '900px' }}>
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/6">
                    System Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/4">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-28">
                    Created
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-40">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.objects.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-sm text-gray-500">
                      No access control profiles found. Create your first profile to get started.
                    </td>
                  </tr>
                ) : (
                  data.objects.map((profile) => (
                    <tr key={profile.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap w-1/5">
                        <div className="text-sm font-medium text-gray-900">
                          <Link
                            to={`/profiles/${profile.id}`}
                            className="hover:text-primary-600"
                          >
                            {profile.name}
                          </Link>
                        </div>
                        <div className="text-sm text-gray-500">ID: {profile.id}</div>
                      </td>
                      <td className="px-6 py-4 w-1/6">
                        <div className="text-sm text-gray-900 break-words">
                          {profile.systemName || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 w-1/4">
                        <div className="text-sm text-gray-900 line-clamp-2">
                          {profile.description || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap w-20">
                        {profile.isDefault === NullableBoolean.TRUE_VALUE ? (
                          <span className="inline-flex rounded-full bg-green-100 px-2 text-xs font-semibold leading-5 text-green-800">
                            Default
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-gray-100 px-2 text-xs font-semibold leading-5 text-gray-800">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 w-28">
                        {profile.createdAt
                          ? new Date(profile.createdAt * 1000).toLocaleDateString()
                          : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium w-40">
                        <div className="flex justify-end gap-2 flex-shrink-0">
                          <Link to={`/profiles/${profile.id}`}>
                            <Button variant="ghost" size="sm">
                              View
                            </Button>
                          </Link>
                          <Link to={`/profiles/${profile.id}/edit`}>
                            <Button variant="ghost" size="sm">
                              Edit
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(profile)}
                            disabled={
                              profile.isDefault === NullableBoolean.TRUE_VALUE ||
                              deleteMutation.isPending
                            }
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            </div>
          </div>

          {/* Pagination */}
          {data.totalCount > pageSize && (
            <div className="mt-6 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing page {pageIndex} of {Math.ceil(data.totalCount / pageSize)} ({data.totalCount} total)
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPageIndex((p) => Math.max(1, p - 1))}
                  disabled={pageIndex === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPageIndex((p) => p + 1)}
                  disabled={pageIndex >= Math.ceil(data.totalCount / pageSize)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
