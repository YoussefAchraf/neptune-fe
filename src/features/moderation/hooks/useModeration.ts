/**
 * LAYER    features/<name>/hooks
 * ROLE     Moderation data for pages (task 014): scope, the two queues (infinite, oldest first), decisions
 *          (refresh the queue; an approved spot also refreshes the public map), moderator management.
 */
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { InfiniteData, UseInfiniteQueryResult, UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { moderationApi, moderationKeys } from '../api/moderationApi';
import type { IModerationScope, IModerator, IPage, IReviewSession } from '../api/moderationApi';
import type { ApiError } from '@/shared/lib/apiError';
import type { IRegion } from '@/shared/lib/regions';
import type { IReviewSpot } from '@/shared/types/spot';

type Queue<T> = UseInfiniteQueryResult<InfiniteData<IPage<T>, string | null>, ApiError>;

export function useModerationScope(): UseQueryResult<IModerationScope, ApiError> {
  return useQuery<IModerationScope, ApiError>({ queryKey: moderationKeys.scope(), queryFn: () => moderationApi.scope() });
}

export function useSpotQueue(): Queue<IReviewSpot> {
  return useInfiniteQuery({
    queryKey: moderationKeys.spots(),
    queryFn: ({ pageParam }) => moderationApi.spots(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.nextCursor,
  }) as Queue<IReviewSpot>;
}

export function useSessionQueue(): Queue<IReviewSession> {
  return useInfiniteQuery({
    queryKey: moderationKeys.sessions(),
    queryFn: ({ pageParam }) => moderationApi.sessions(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.nextCursor,
  }) as Queue<IReviewSession>;
}

export function useDecideSpot(): UseMutationResult<IReviewSpot, ApiError, { id: string; decision: 'approve' | 'reject' }> {
  const queryClient = useQueryClient();
  return useMutation<IReviewSpot, ApiError, { id: string; decision: 'approve' | 'reject' }>({
    mutationFn: ({ id, decision }) => moderationApi.decideSpot(id, decision),
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: moderationKeys.spots() });
      await queryClient.invalidateQueries({ queryKey: ['spots'] });
    },
  });
}

export function useReviewSession(): UseMutationResult<IReviewSession, ApiError, { id: string; decision: 'validate' | 'reject' }> {
  const queryClient = useQueryClient();
  return useMutation<IReviewSession, ApiError, { id: string; decision: 'validate' | 'reject' }>({
    mutationFn: ({ id, decision }) => moderationApi.reviewSession(id, decision),
    onSettled: () => queryClient.invalidateQueries({ queryKey: moderationKeys.sessions() }),
  });
}

export function useModerators(): UseQueryResult<IModerator[], ApiError> {
  return useQuery<IModerator[], ApiError>({ queryKey: moderationKeys.moderators(), queryFn: () => moderationApi.moderators() });
}

export function useCreateModerator(): UseMutationResult<IModerator, ApiError, { email: string; regions: IRegion[] }> {
  const queryClient = useQueryClient();
  return useMutation<IModerator, ApiError, { email: string; regions: IRegion[] }>({
    mutationFn: ({ email, regions }) => moderationApi.createModerator(email, regions),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: moderationKeys.moderators() }),
  });
}

export function useSetModeratorRegions(): UseMutationResult<IModerator, ApiError, { userId: string; regions: IRegion[] }> {
  const queryClient = useQueryClient();
  return useMutation<IModerator, ApiError, { userId: string; regions: IRegion[] }>({
    mutationFn: ({ userId, regions }) => moderationApi.setRegions(userId, regions),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: moderationKeys.moderators() }),
  });
}
