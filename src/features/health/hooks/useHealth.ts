/**
 * LAYER    features/<name>/hooks
 * ROLE     Health check-in data for components: flags, pending check-ins (only when the feature is on and the
 *          signed-in user consented), consent grant/withdraw (both rewrite the cached current user) and the
 *          check-in mutation (refreshes the pending list).
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { healthApi } from '../api/healthApi';
import type { ICheckIn, IFeatureFlags, IPendingCheckIns, Symptom } from '../api/healthApi';
import { healthKeys, healthQueries } from '../api/healthQueries';
import { useSessionUser } from '@/shared/hooks/useSessionUser';
import type { ApiError } from '@/shared/lib/apiError';
import { CURRENT_USER_KEY } from '@/shared/lib/currentUser';
import type { ICurrentUser } from '@/shared/types/user';

export function useFeatureFlags(): UseQueryResult<IFeatureFlags, ApiError> {
  return useQuery(healthQueries.features()) as UseQueryResult<IFeatureFlags, ApiError>;
}

/** True only once the flags say the health feature is on. */
export function useHealthEnabled(): boolean {
  return useFeatureFlags().data?.health === true;
}

export function usePendingCheckIns(): UseQueryResult<IPendingCheckIns, ApiError> {
  const user = useSessionUser();
  const enabled = useHealthEnabled() && user?.healthConsent === true;
  return useQuery({ ...healthQueries.pending(user?.id ?? 'anonymous'), enabled }) as UseQueryResult<IPendingCheckIns, ApiError>;
}

export function useGrantConsent(): UseMutationResult<ICurrentUser, ApiError, string> {
  const queryClient = useQueryClient();
  return useMutation<ICurrentUser, ApiError, string>({
    mutationFn: (version) => healthApi.grantConsent(version),
    onSuccess: (user) => {
      queryClient.setQueryData(CURRENT_USER_KEY, user);
      void queryClient.invalidateQueries({ queryKey: healthKeys.pending(user.id) });
    },
  });
}

export function useWithdrawConsent(): UseMutationResult<void, ApiError, void> {
  const queryClient = useQueryClient();
  const user = useSessionUser();
  return useMutation<void, ApiError, void>({
    mutationFn: () => healthApi.withdrawConsent(),
    onSuccess: () => {
      if (!user) return;
      queryClient.setQueryData<ICurrentUser>(CURRENT_USER_KEY, { ...user, healthConsent: false });
      queryClient.removeQueries({ queryKey: healthKeys.pending(user.id) });
    },
  });
}

export function useSubmitCheckIn(): UseMutationResult<ICheckIn, ApiError, { surfSessionId: string; symptoms: Symptom[] }> {
  const queryClient = useQueryClient();
  const userId = useSessionUser()?.id ?? 'anonymous';
  return useMutation<ICheckIn, ApiError, { surfSessionId: string; symptoms: Symptom[] }>({
    mutationFn: ({ surfSessionId, symptoms }) => healthApi.submit(surfSessionId, symptoms),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: healthKeys.pending(userId) }),
  });
}
