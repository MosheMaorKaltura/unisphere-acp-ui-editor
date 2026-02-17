import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { kalturaClient } from '@/api/kaltura.client';
import {
  AccessControlProfile,
  AccessControlProfileFilter,
  FilterPager,
} from '@/types/accessControl';

// Query keys
export const accessControlKeys = {
  all: ['accessControlProfiles'] as const,
  lists: () => [...accessControlKeys.all, 'list'] as const,
  list: (filter?: AccessControlProfileFilter, pager?: FilterPager) =>
    [...accessControlKeys.lists(), { filter, pager }] as const,
  details: () => [...accessControlKeys.all, 'detail'] as const,
  detail: (id: number) => [...accessControlKeys.details(), id] as const,
};

// List profiles hook
export function useAccessControlProfiles(
  filter?: AccessControlProfileFilter,
  pager?: FilterPager,
  enabled: boolean = true
) {
  return useQuery({
    queryKey: accessControlKeys.list(filter, pager),
    queryFn: () => kalturaClient.listProfiles(filter, pager),
    enabled,
  });
}

// Get single profile hook
export function useAccessControlProfile(id: number, enabled: boolean = true) {
  return useQuery({
    queryKey: accessControlKeys.detail(id),
    queryFn: () => kalturaClient.getProfile(id),
    enabled: enabled && id > 0,
  });
}

// Add profile mutation
export function useAddAccessControlProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (profile: Partial<AccessControlProfile>) =>
      kalturaClient.addProfile(profile),
    onSuccess: () => {
      // Invalidate and refetch profile lists
      queryClient.invalidateQueries({ queryKey: accessControlKeys.lists() });
    },
  });
}

// Update profile mutation
export function useUpdateAccessControlProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, profile }: { id: number; profile: Partial<AccessControlProfile> }) =>
      kalturaClient.updateProfile(id, profile),
    onSuccess: (data) => {
      // Invalidate lists and specific profile
      queryClient.invalidateQueries({ queryKey: accessControlKeys.lists() });
      if (data.id) {
        queryClient.invalidateQueries({ queryKey: accessControlKeys.detail(data.id) });
      }
    },
  });
}

// Delete profile mutation
export function useDeleteAccessControlProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => kalturaClient.deleteProfile(id),
    onSuccess: (_, id) => {
      // Invalidate lists and remove specific profile from cache
      queryClient.invalidateQueries({ queryKey: accessControlKeys.lists() });
      queryClient.removeQueries({ queryKey: accessControlKeys.detail(id) });
    },
  });
}

// Check system name uniqueness
export function useCheckSystemNameUniqueness() {
  return useMutation({
    mutationFn: ({ systemName, excludeId }: { systemName: string; excludeId?: number }) =>
      kalturaClient.isSystemNameUnique(systemName, excludeId),
  });
}
