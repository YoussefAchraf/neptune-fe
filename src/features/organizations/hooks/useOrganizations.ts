/**
 * LAYER    features/<name>/hooks
 * ROLE     Organizations data for components: the shell (detail), members + invites, member/invite mutations
 *          (each refreshes the organization's members and seats), super admin list/create/regions, and invite
 *          acceptance (writes the returned user, now with its organization, into the current-user cache).
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { organizationsApi } from '../api/organizationsApi';
import type { ICreateOrganization, IInvite, IMember, IMembers, IOrganization, IOrganizationDetails, IOrganizationSummary, IRegion } from '../api/organizationsApi';
import { organizationKeys, organizationQueries } from '../api/organizationsQueries';
import { useSessionUser } from '@/shared/hooks/useSessionUser';
import type { ApiError } from '@/shared/lib/apiError';
import { CURRENT_USER_KEY } from '@/shared/lib/currentUser';
import type { ICurrentUser, OrgRole } from '@/shared/types/user';

export function useOrganization(slug: string): UseQueryResult<IOrganizationDetails, ApiError> {
  return useQuery({ ...organizationQueries.detail(slug), retry: false }) as UseQueryResult<IOrganizationDetails, ApiError>;
}

export function useMembers(slug: string): UseQueryResult<IMembers, ApiError> {
  return useQuery(organizationQueries.members(slug)) as UseQueryResult<IMembers, ApiError>;
}

function useRefreshOrganization(slug: string): () => Promise<void> {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: organizationKeys.members(slug) }),
      queryClient.invalidateQueries({ queryKey: organizationKeys.detail(slug), exact: true }),
    ]);
  };
}

export function useChangeRole(slug: string): UseMutationResult<IMember, ApiError, { userId: string; orgRole: OrgRole }> {
  const refresh = useRefreshOrganization(slug);
  return useMutation<IMember, ApiError, { userId: string; orgRole: OrgRole }>({
    mutationFn: ({ userId, orgRole }) => organizationsApi.changeRole(slug, userId, orgRole),
    onSuccess: refresh,
  });
}

/** Leaving (removing yourself) also clears the organization from the cached current user. */
export function useRemoveMember(slug: string): UseMutationResult<void, ApiError, string> {
  const refresh = useRefreshOrganization(slug);
  const queryClient = useQueryClient();
  const me = useSessionUser();
  return useMutation<void, ApiError, string>({
    mutationFn: (userId) => organizationsApi.removeMember(slug, userId),
    onSuccess: async (_result, userId) => {
      if (me && userId === me.id) {
        queryClient.setQueryData<ICurrentUser>(CURRENT_USER_KEY, { ...me, organization: null });
        queryClient.removeQueries({ queryKey: organizationKeys.detail(slug) });
        return;
      }
      await refresh();
    },
  });
}

export function useInvite(slug: string): UseMutationResult<IInvite, ApiError, { email: string; orgRole: OrgRole; locale: 'fr' | 'en' }> {
  const refresh = useRefreshOrganization(slug);
  return useMutation<IInvite, ApiError, { email: string; orgRole: OrgRole; locale: 'fr' | 'en' }>({
    mutationFn: (body) => organizationsApi.invite(slug, body),
    onSuccess: refresh,
  });
}

export function useRevokeInvite(slug: string): UseMutationResult<void, ApiError, string> {
  const refresh = useRefreshOrganization(slug);
  return useMutation<void, ApiError, string>({ mutationFn: (inviteId) => organizationsApi.revokeInvite(slug, inviteId), onSuccess: refresh });
}

export function useAcceptInvite(): UseMutationResult<ICurrentUser, ApiError, string> {
  const queryClient = useQueryClient();
  return useMutation<ICurrentUser, ApiError, string>({
    mutationFn: (token) => organizationsApi.acceptInvite(token),
    onSuccess: (user) => queryClient.setQueryData(CURRENT_USER_KEY, user),
  });
}

export function useAdminOrganizations(): UseQueryResult<IOrganizationSummary[], ApiError> {
  return useQuery(organizationQueries.adminList()) as UseQueryResult<IOrganizationSummary[], ApiError>;
}

export function useCreateOrganization(): UseMutationResult<IOrganization, ApiError, ICreateOrganization> {
  const queryClient = useQueryClient();
  return useMutation<IOrganization, ApiError, ICreateOrganization>({
    mutationFn: (body) => organizationsApi.create(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: organizationKeys.adminList() }),
  });
}

export function useSetRegions(): UseMutationResult<IRegion[], ApiError, { slug: string; regions: IRegion[] }> {
  const queryClient = useQueryClient();
  return useMutation<IRegion[], ApiError, { slug: string; regions: IRegion[] }>({
    mutationFn: ({ slug, regions }) => organizationsApi.setRegions(slug, regions),
    onSuccess: (_regions, { slug }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: organizationKeys.adminList() }),
        queryClient.invalidateQueries({ queryKey: organizationKeys.detail(slug), exact: true }),
      ]),
  });
}
