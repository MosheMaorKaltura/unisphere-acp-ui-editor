import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  useAccessControlProfiles,
  useDeleteAccessControlProfile,
  useAddAccessControlProfile,
} from '@/hooks/useAccessControlProfiles';
import { AccessControlProfile, NullableBoolean } from '@/types/accessControl';
import Button from '@/components/ui/Button';
import { DropdownMenu, DropdownMenuItem } from '@/components/ui';
import { ViewIcon, EditIcon, DuplicateIcon, DeleteIcon } from '@/components/icons';

type SortField = 'name' | 'systemName' | 'description' | 'createdAt' | 'updatedAt';
type SortDirection = 'asc' | 'desc';

export default function ProfileListPage() {
  const navigate = useNavigate();
  const [pageIndex, setPageIndex] = useState(1);
  const pageSize = 20;
  const [sortField, setSortField] = useState<SortField>('updatedAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const { data, isLoading, error } = useAccessControlProfiles(
    {},
    { pageIndex, pageSize }
  );

  const deleteMutation = useDeleteAccessControlProfile();
  const addMutation = useAddAccessControlProfile();

  // Handle column header click for sorting
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Toggle direction if same field
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new field with default direction
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // Sort profiles based on selected field and direction
  const sortedProfiles = data?.objects
    ? [...data.objects].sort((a, b) => {
        let aValue: any;
        let bValue: any;

        switch (sortField) {
          case 'name':
            aValue = (a.name || '').toLowerCase();
            bValue = (b.name || '').toLowerCase();
            break;
          case 'systemName':
            aValue = (a.systemName || '').toLowerCase();
            bValue = (b.systemName || '').toLowerCase();
            break;
          case 'description':
            aValue = (a.description || '').toLowerCase();
            bValue = (b.description || '').toLowerCase();
            break;
          case 'createdAt':
            aValue = a.createdAt || 0;
            bValue = b.createdAt || 0;
            break;
          case 'updatedAt':
            aValue = a.updatedAt || a.createdAt || 0;
            bValue = b.updatedAt || b.createdAt || 0;
            break;
          default:
            aValue = 0;
            bValue = 0;
        }

        // Compare values
        if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      })
    : [];

  // Sort icon component
  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      // Show neutral sort icon for non-active columns
      return (
        <svg className="inline-block ml-1 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      );
    }

    // Show active sort direction
    if (sortDirection === 'asc') {
      return (
        <svg className="inline-block ml-1 h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
      );
    } else {
      return (
        <svg className="inline-block ml-1 h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      );
    }
  };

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

  const handleDuplicate = async (profile: AccessControlProfile) => {
    try {
      // Create a copy of the profile
      const clonedProfile: Partial<AccessControlProfile> = {
        name: `Clone of - ${profile.name}`,
        systemName: `${profile.systemName || profile.name.replace(/\s+/g, '_')}_${Date.now()}`,
        description: profile.description,
        rules: profile.rules ? JSON.parse(JSON.stringify(profile.rules)) : undefined,
        isDefault: NullableBoolean.FALSE_VALUE,
      };

      // Create the cloned profile
      await addMutation.mutateAsync(clonedProfile);

      alert(`Profile "${profile.name}" duplicated successfully!`);
    } catch (error: any) {
      alert(`Error duplicating profile: ${error.message || 'Unknown error'}`);
    }
  };

  const getDropdownItems = (profile: AccessControlProfile): DropdownMenuItem[] => {
    return [
      {
        label: 'View',
        onClick: () => navigate(`/profiles/${profile.id}`),
        icon: <ViewIcon size={16} />,
      },
      {
        label: 'Edit',
        onClick: () => navigate(`/profiles/${profile.id}/edit`),
        icon: <EditIcon size={16} />,
      },
      {
        label: 'Duplicate',
        onClick: () => handleDuplicate(profile),
        icon: <DuplicateIcon size={16} />,
        disabled: addMutation.isPending,
      },
      {
        label: 'Delete',
        onClick: () => handleDelete(profile),
        variant: 'danger' as const,
        disabled: profile.isDefault === NullableBoolean.TRUE_VALUE,
        icon: <DeleteIcon size={16} />,
      },
    ];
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
                  <th className="w-1/5">
                    <button
                      onClick={() => handleSort('name')}
                      className="flex items-center hover:text-tone-1 transition-colors focus:outline-none"
                    >
                      Name
                      <SortIcon field="name" />
                    </button>
                  </th>
                  <th className="w-1/6">
                    <button
                      onClick={() => handleSort('systemName')}
                      className="flex items-center hover:text-tone-1 transition-colors focus:outline-none"
                    >
                      System Name
                      <SortIcon field="systemName" />
                    </button>
                  </th>
                  <th className="w-1/4">
                    <button
                      onClick={() => handleSort('description')}
                      className="flex items-center hover:text-tone-1 transition-colors focus:outline-none"
                    >
                      Description
                      <SortIcon field="description" />
                    </button>
                  </th>
                  <th className="w-28">
                    <button
                      onClick={() => handleSort('createdAt')}
                      className="flex items-center hover:text-tone-1 transition-colors focus:outline-none"
                    >
                      Created
                      <SortIcon field="createdAt" />
                    </button>
                  </th>
                  <th className="w-28">
                    <button
                      onClick={() => handleSort('updatedAt')}
                      className="flex items-center hover:text-tone-1 transition-colors focus:outline-none"
                    >
                      Updated
                      <SortIcon field="updatedAt" />
                    </button>
                  </th>
                  <th className="text-right w-24">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedProfiles.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-16">
                      <div className="text-gray-500">
                        <p className="text-sm">No access control profiles found.</p>
                        <p className="text-xs mt-1">Create your first profile to get started.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  sortedProfiles.map((profile) => (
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
                      <td className="whitespace-nowrap text-gray-600 w-28">
                        {profile.createdAt
                          ? new Date(profile.createdAt * 1000).toLocaleDateString()
                          : '-'}
                      </td>
                      <td className="whitespace-nowrap text-gray-600 w-28">
                        {profile.updatedAt
                          ? new Date(profile.updatedAt * 1000).toLocaleDateString()
                          : profile.createdAt
                          ? new Date(profile.createdAt * 1000).toLocaleDateString()
                          : '-'}
                      </td>
                      <td className="whitespace-nowrap text-right w-24">
                        <div className="flex justify-end">
                          <DropdownMenu items={getDropdownItems(profile)} align="right" />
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
