/**
 * LAYER    features/<name>/api  (cache contract)
 * ROLE     Query keys + options. The bbox is rounded to 2 decimals in the key so tiny pans reuse the cache;
 *          the backend caches lists 5 min and forecasts 10 min, the client matches that.
 */
import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { spotsApi } from './spotsApi';
import type { Bbox } from './spotsApi';

export function roundBbox(bbox: Bbox): Bbox {
  const round = (value: number): number => Math.round(value * 100) / 100;
  return [round(bbox[0]), round(bbox[1]), round(bbox[2]), round(bbox[3])];
}

export const spotsKeys = {
  all: ['spots'] as const,
  bbox: (bbox: Bbox) => [...spotsKeys.all, 'bbox', ...roundBbox(bbox)] as const,
  search: (q: string) => [...spotsKeys.all, 'search', q.trim().toLowerCase()] as const,
  detail: (spotId: string) => [...spotsKeys.all, 'detail', spotId] as const,
  forecast: (spotId: string) => [...spotsKeys.all, 'forecast', spotId] as const,
  signals: () => [...spotsKeys.all, 'signals'] as const,
  signal: (spotId: string) => [...spotsKeys.all, 'signal', spotId] as const,
  submissions: (userId: string) => [...spotsKeys.all, 'submissions', userId] as const,
};

export const spotsQueries = {
  bbox: (bbox: Bbox) =>
    queryOptions({ queryKey: spotsKeys.bbox(bbox), queryFn: () => spotsApi.listInBbox(roundBbox(bbox)), staleTime: 300_000, placeholderData: keepPreviousData }),
  search: (q: string) =>
    queryOptions({ queryKey: spotsKeys.search(q), queryFn: () => spotsApi.search(q.trim()), staleTime: 300_000, enabled: q.trim().length >= 2 }),
  detail: (spotId: string) => queryOptions({ queryKey: spotsKeys.detail(spotId), queryFn: () => spotsApi.get(spotId), staleTime: 300_000, enabled: spotId.length > 0 }),
  forecast: (spotId: string) => queryOptions({ queryKey: spotsKeys.forecast(spotId), queryFn: () => spotsApi.forecast(spotId), staleTime: 600_000, enabled: spotId.length > 0 }),
  signals: () => queryOptions({ queryKey: spotsKeys.signals(), queryFn: () => spotsApi.signals(), staleTime: 300_000 }),
  signal: (spotId: string) => queryOptions({ queryKey: spotsKeys.signal(spotId), queryFn: () => spotsApi.signal(spotId), staleTime: 300_000, enabled: spotId.length > 0 }),
};
