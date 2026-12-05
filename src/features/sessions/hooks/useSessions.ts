/**
 * LAYER    features/<name>/hooks
 * ROLE     Session data for pages: my sessions (keyset pages), my logbook summary, one session, create, update, and the spot
 *          lookups the logger needs. Cache keys are scoped by the signed-in user id (read from the cache).
 *          A saved session refreshes the list and the summary and seeds its detail entry (no extra GET).
 */
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { InfiniteData, UseInfiniteQueryResult, UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { sessionsApi } from '../api/sessionsApi';
import type { ILogbookSummary, ISession, ISessionContent, ISessionPage } from '../api/sessionsApi';
import { sessionsKeys, sessionsQueries } from '../api/sessionsQueries';
import { useSessionUser } from '@/shared/hooks/useSessionUser';
import type { ApiError } from '@/shared/lib/apiError';
import type { ISpot, ISpotList } from '@/shared/types/spot';

function useUserId(): string {
  return useSessionUser()?.id ?? 'anonymous';
}

export function useMySessions(): UseInfiniteQueryResult<InfiniteData<ISessionPage, string | null>, ApiError> {
  return useInfiniteQuery({ ...sessionsQueries.list(useUserId()) }) as UseInfiniteQueryResult<InfiniteData<ISessionPage, string | null>, ApiError>;
}

export function useLogbookSummary(): UseQueryResult<ILogbookSummary, ApiError> {
  return useQuery({ ...sessionsQueries.summary(useUserId()) }) as UseQueryResult<ILogbookSummary, ApiError>;
}

export function useSession(sessionId: string): UseQueryResult<ISession, ApiError> {
  return useQuery({ ...sessionsQueries.detail(useUserId(), sessionId) }) as UseQueryResult<ISession, ApiError>;
}

export function useSessionSpot(spotId: string): UseQueryResult<ISpot, ApiError> {
  return useQuery({ ...sessionsQueries.spot(spotId), enabled: spotId.length > 0 }) as UseQueryResult<ISpot, ApiError>;
}

export function useSessionSpotSearch(q: string): UseQueryResult<ISpotList, ApiError> {
  return useQuery(sessionsQueries.spotSearch(q)) as UseQueryResult<ISpotList, ApiError>;
}

export function useCreateSession(): UseMutationResult<ISession, ApiError, ISessionContent> {
  const queryClient = useQueryClient();
  const userId = useUserId();
  return useMutation<ISession, ApiError, ISessionContent>({
    mutationFn: (body) => sessionsApi.create(body),
    onSuccess: (session) => {
      queryClient.setQueryData(sessionsKeys.detail(userId, session.id), session);
      void queryClient.invalidateQueries({ queryKey: sessionsKeys.list(userId) });
      void queryClient.invalidateQueries({ queryKey: sessionsKeys.summary(userId) });
    },
  });
}

export function useUpdateSession(sessionId: string): UseMutationResult<ISession, ApiError, Partial<ISessionContent>> {
  const queryClient = useQueryClient();
  const userId = useUserId();
  return useMutation<ISession, ApiError, Partial<ISessionContent>>({
    mutationFn: (body) => sessionsApi.update(sessionId, body),
    onSuccess: (session) => {
      queryClient.setQueryData(sessionsKeys.detail(userId, session.id), session);
      void queryClient.invalidateQueries({ queryKey: sessionsKeys.list(userId) });
      void queryClient.invalidateQueries({ queryKey: sessionsKeys.summary(userId) });
    },
  });
}
