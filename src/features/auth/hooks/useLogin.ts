/**
 * LAYER    features/<name>/hooks
 * ROLE     Sign in: on success the returned user becomes the cached session (no extra whoami request).
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import type { ILoginRequest } from '../api/authApi';
import { authKeys, authMutations } from '../api/authQueries';
import type { ApiError } from '@/shared/lib/apiError';
import type { ICurrentUser } from '@/shared/types/user';

export function useLogin(): UseMutationResult<ICurrentUser, ApiError, ILoginRequest> {
  const queryClient = useQueryClient();
  return useMutation<ICurrentUser, ApiError, ILoginRequest>({
    ...authMutations.login,
    onSuccess: (user) => queryClient.setQueryData(authKeys.me(), user),
  });
}
