/**
 * LAYER    features/<name>/api  (transport)
 * ROLE     Spots catalog and forecast (contracts/openapi/spots.yaml): list by map bbox or name search,
 *          spot detail, cached hourly forecast (503 FORECAST_UNAVAILABLE when no data at all); spot suggestions
 *          and their review status (task 014, contracts/openapi/moderation.yaml); the community water-quality
 *          signal (task 021, spots.yaml 1.2.0).
 */
import { apiClient } from '@/shared/lib/apiClient';
import type { IReviewSpot, ISpot, ISpotForecast, ISpotList, ISpotSignal, ISpotSignalList, ISpotSubmission } from '@/shared/types/spot';

/** west,south,east,north in degrees. */
export type Bbox = [number, number, number, number];

export const spotsApi = {
  async listInBbox(bbox: Bbox): Promise<ISpotList> {
    const { data } = await apiClient.get<ISpotList>('/v1/spots', { params: { bbox: bbox.join(',') } });
    return data;
  },

  async search(q: string): Promise<ISpotList> {
    const { data } = await apiClient.get<ISpotList>('/v1/spots', { params: { q, limit: 20 } });
    return data;
  },

  async get(spotId: string): Promise<ISpot> {
    const { data } = await apiClient.get<{ spot: ISpot }>(`/v1/spots/${encodeURIComponent(spotId)}`);
    return data.spot;
  },

  async forecast(spotId: string): Promise<ISpotForecast> {
    const { data } = await apiClient.get<ISpotForecast>(`/v1/spots/${encodeURIComponent(spotId)}/forecast`);
    return data;
  },

  async signals(): Promise<ISpotSignalList> {
    const { data } = await apiClient.get<ISpotSignalList>('/v1/spots/signals');
    return data;
  },

  async signal(spotId: string): Promise<ISpotSignal> {
    const { data } = await apiClient.get<{ signal: ISpotSignal }>(`/v1/spots/${encodeURIComponent(spotId)}/signal`);
    return data.signal;
  },

  async submit(body: ISpotSubmission): Promise<IReviewSpot> {
    const { data } = await apiClient.post<{ spot: IReviewSpot }>('/v1/spots', body);
    return data.spot;
  },

  async mySubmissions(): Promise<IReviewSpot[]> {
    const { data } = await apiClient.get<{ items: IReviewSpot[] }>('/v1/spots/submissions');
    return data.items;
  },
};
