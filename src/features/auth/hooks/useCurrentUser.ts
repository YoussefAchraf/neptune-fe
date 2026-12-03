/**
 * LAYER    features/<name>/hooks
 * ROLE     The signed-in user (or null) for guards and the header. Also listens for "session expired"
 *          (apiClient could not refresh) and forgets the cached user, so the UI shows the signed-out state.
 */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import { useEffect } from 'react';
import { authKeys, authQueries } from '../api/authQueries';
import { onSessionExpired } from '@/shared/lib/sessionEvents';
import type { ICurrentUser } from '@/shared/types/user';

export function useCurrentUser(): UseQueryResult<ICurrentUser | null> {
  const queryClient = useQueryClient();
  useEffect(() => onSessionExpired(() => queryClient.setQueryData(authKeys.me(), null)), [queryClient]);
  return useQuery(authQueries.me());
}
