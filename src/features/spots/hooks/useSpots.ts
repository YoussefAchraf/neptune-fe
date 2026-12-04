/**
 * LAYER    features/<name>/hooks
 * ROLE     Spots data for pages: by map area, by name, one spot, its forecast, the water-quality signal (021).
 */
import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { Bbox } from '../api/spotsApi';
import { spotsQueries } from '../api/spotsQueries';
import type { ISpot, ISpotForecast, ISpotList, ISpotSignal, ISpotSignalList } from '@/shared/types/spot';

export function useSpotsInBbox(bbox: Bbox | null): UseQueryResult<ISpotList> {
  return useQuery({ ...spotsQueries.bbox(bbox ?? [0, 0, 0, 0]), enabled: bbox !== null });
}

export function useSpotSearch(q: string): UseQueryResult<ISpotList> {
  return useQuery(spotsQueries.search(q));
}

export function useSpot(spotId: string): UseQueryResult<ISpot> {
  return useQuery(spotsQueries.detail(spotId));
}

export function useSpotForecast(spotId: string): UseQueryResult<ISpotForecast> {
  return useQuery(spotsQueries.forecast(spotId));
}

export function useSpotSignals(): UseQueryResult<ISpotSignalList> {
  return useQuery(spotsQueries.signals());
}

export function useSpotSignal(spotId: string): UseQueryResult<ISpotSignal> {
  return useQuery(spotsQueries.signal(spotId));
}
