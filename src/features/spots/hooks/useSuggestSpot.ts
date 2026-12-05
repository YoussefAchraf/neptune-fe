/**
 * LAYER    features/<name>/hooks
 * ROLE     Spot suggestions (task 014): the signed-in user's suggestions with their review status, and the
 *          submit mutation (refreshes that list). A suggestion stays off the map until a moderator approves it.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { spotsApi } from '../api/spotsApi';
import { spotsKeys } from '../api/spotsQueries';
import { useSessionUser } from '@/shared/hooks/useSessionUser';
import type { ApiError } from '@/shared/lib/apiError';
import type { IReviewSpot, ISpotSubmission } from '@/shared/types/spot';

export function useMySpotSubmissions(enabled: boolean): UseQueryResult<IReviewSpot[], ApiError> {
  const user = useSessionUser();
  return useQuery<IReviewSpot[], ApiError>({
    queryKey: spotsKeys.submissions(user?.id ?? 'anonymous'),
    queryFn: () => spotsApi.mySubmissions(),
    enabled: enabled && user !== null,
  });
}

export function useSubmitSpot(): UseMutationResult<IReviewSpot, ApiError, ISpotSubmission> {
  const queryClient = useQueryClient();
  return useMutation<IReviewSpot, ApiError, ISpotSubmission>({
    mutationFn: (body) => spotsApi.submit(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [...spotsKeys.all, 'submissions'] }),
  });
}
