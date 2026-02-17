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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-red-50 border border-red-200 rounded-kmc p-4">
          <h3 className="text-sm font-semibold text-red-800">Error loading profiles</h3>
          <p className="mt-1.5 text-sm text-red-700">{(error as Error).message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Access Control Profiles</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage security rule sets for your content
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link to="/profiles/create">
            <Button variant="primary">+ Create New Profile</Button>
          </Link>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="kmc-card text-center py-16">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-gray-200 border-t-primary-500"></div>
          <p className="mt-3 text-sm text-gray-600">Loading profiles...</p>
        </div>
      )}

      {/* Profiles List */}
      {!isLoading && data && (
        <>
          <div className="kmc-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="kmc-table" style={{ minWidth: '900px' }}>
              <thead>
                <tr>
                  <th className="w-1/5">Name</th>
                  <th className="w-1/6">System Name</th>
                  <th className="w-1/4">Description</th>
                  <th className="w-20">Status</th>
                  <th className="w-28">Created</th>
                  <th className="text-right w-40">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.objects.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-16">
                      <div className="text-gray-500">
                        <p className="text-sm">No access control profiles found.</p>
                        <p className="text-xs mt-1">Create your first profile to get started.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  data.objects.map((profile) => (
                    <tr key={profile.id}>
                      <td className="w-1/5">
                        <div className="font-medium text-gray-900">
                          <Link
                            to={`/profiles/${profile.id}`}
                            className="hover:text-primary-500 transition-colors"
                          >
                            {profile.name}
                          </Link>
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">ID: {profile.id}</div>
                      </td>
                      <td className="w-1/6">
                        <div className="break-words text-gray-700">
                          {profile.systemName || '-'}
                        </div>
                      </td>
                      <td className="w-1/4">
                        <div className="line-clamp-2 text-gray-700">
                          {profile.description || '-'}
                        </div>
                      </td>
                      <td className="whitespace-nowrap w-20">
                        {profile.isDefault === NullableBoolean.TRUE_VALUE ? (
                          <span className="inline-flex rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                            Default
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap text-gray-600 w-28">
                        {profile.createdAt
                          ? new Date(profile.createdAt * 1000).toLocaleDateString()
                          : '-'}
                      </td>
                      <td className="whitespace-nowrap text-right w-40">
                        <div className="flex justify-end gap-1.5 flex-shrink-0">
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
            <div className="mt-4 px-4 py-3 bg-gray-50 border-t border-gray-200 rounded-b-kmc flex items-center justify-between">
              <div className="text-xs text-gray-600">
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
