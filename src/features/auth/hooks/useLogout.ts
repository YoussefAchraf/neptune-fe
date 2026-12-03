/**
 * LAYER    features/<name>/hooks
 * ROLE     Sign out: the backend revokes the session and clears the cookies; here the cached session becomes
 *          null (guards redirect at once) - even if the call failed, the user asked to leave - and inactive
 *          cached answers are dropped.
 * RULES    Not queryClient.clear(): that would also reset the ServerGate readiness query and replay the
 *          wake-up splash. Instead every USER-SCOPED query key includes the user id (docs/features/auth.md),
 *          so a cached answer can never be shown to the next user who signs in on this browser.
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import { authKeys, authMutations } from '../api/authQueries';
import type { ApiError } from '@/shared/lib/apiError';

export function useLogout(): UseMutationResult<void, ApiError, void> {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, void>({
    ...authMutations.logout,
    onSettled: () => {
      queryClient.setQueryData(authKeys.me(), null);
      queryClient.removeQueries({ type: 'inactive' });
    },
  });
}
