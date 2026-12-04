/**
 * LAYER    features/<name>/api  (transport)
 * ROLE     Spots catalog and forecast (contracts/openapi/spots.yaml): list by map bbox or name search,
 *          spot detail, cached hourly forecast (503 FORECAST_UNAVAILABLE when no data at all).
 */
import { apiClient } from '@/shared/lib/apiClient';
import type { ISpot, ISpotForecast, ISpotList } from '@/shared/types/spot';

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
};
