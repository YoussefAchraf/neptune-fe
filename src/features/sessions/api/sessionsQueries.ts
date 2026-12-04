/**
 * LAYER    features/<name>/api  (cache contract)
 * ROLE     Session keys include the user id (docs/features/auth.md: user-scoped keys never leak between
 *          accounts on one browser). Spot lookups are public and shared.
 */
import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { sessionsApi } from './sessionsApi';

export const sessionsKeys = {
  all: (userId: string) => ['sessions', userId] as const,
  list: (userId: string) => [...sessionsKeys.all(userId), 'list'] as const,
  summary: (userId: string) => [...sessionsKeys.all(userId), 'summary'] as const,
  detail: (userId: string, sessionId: string) => [...sessionsKeys.all(userId), 'detail', sessionId] as const,
  photos: (userId: string, sessionId: string) => [...sessionsKeys.all(userId), 'photos', sessionId] as const,
  spot: (spotId: string) => ['sessions-spot', spotId] as const,
  spotSearch: (q: string) => ['sessions-spot-search', q.trim().toLowerCase()] as const,
};

export const sessionsQueries = {
  list: (userId: string) =>
    infiniteQueryOptions({
      queryKey: sessionsKeys.list(userId),
      queryFn: ({ pageParam }) => sessionsApi.listMine(pageParam),
      initialPageParam: null as string | null,
      getNextPageParam: (page) => page.nextCursor,
    }),
  summary: (userId: string) => queryOptions({ queryKey: sessionsKeys.summary(userId), queryFn: () => sessionsApi.summary() }),
  detail: (userId: string, sessionId: string) => queryOptions({ queryKey: sessionsKeys.detail(userId, sessionId), queryFn: () => sessionsApi.get(sessionId) }),
  spot: (spotId: string) => queryOptions({ queryKey: sessionsKeys.spot(spotId), queryFn: () => sessionsApi.spot(spotId), staleTime: 3_600_000 }),
  spotSearch: (q: string) => queryOptions({ queryKey: sessionsKeys.spotSearch(q), queryFn: () => sessionsApi.searchSpots(q.trim()), staleTime: 300_000, enabled: q.trim().length >= 2 }),
};
