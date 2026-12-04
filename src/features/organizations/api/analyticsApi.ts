/**
 * LAYER    features/<name>/api
 * ROLE     Organization analytics and exports (task 011, et-be docs/features/org-analytics.md,
 *          contracts/openapi/analytics.yaml): one GET per dashboard block over [from, to) (ISO days, `to`
 *          exclusive, span <= 731 days) and an optional spot, plus the CSV / GeoJSON downloads (Blob; an error
 *          body is then a Blob too, so its code is recovered from the HTTP status).
 */
import { apiClient } from '@/shared/lib/apiClient';
import { ApiError } from '@/shared/lib/apiError';
import type { ErrorCode } from '@/shared/types/errorCodes';

export interface IAnalyticsRange {
  from: string;
  to: string;
  spotId?: string;
}

export interface IAnalyticsSummary {
  sessions: number;
  exposureMinutes: number;
  activeSpots: number;
  contributors: number;
  averages: { swimmers: number | null; watermen: number | null; fishingBoats: number | null; leisureBoats: number | null; sailingBoats: number | null };
}

export interface ISpotAggregate {
  spotId: string;
  name: string;
  city: string;
  countryCode: string;
  adminAreaCode: string;
  lat: number;
  lng: number;
  sessions: number;
  exposureMinutes: number;
  pollutedSessions: number;
}

export interface IMonthAggregate {
  month: string;
  sessions: number;
  exposureMinutes: number;
}

export interface ICountByKey {
  key: string;
  sessions: number;
}

export interface IHealthCounts {
  reports: number;
  otitis: number;
  gastroenteritis: number;
  skinIrritation: number;
  none: number;
}

export type HealthBucket = (IHealthCounts & { month: string; suppressed?: undefined }) | { month: string; suppressed: true };

export interface IHealthAnalytics {
  minGroupSize: number;
  totals: IHealthCounts;
  buckets: HealthBucket[];
}

export type ExportFormat = 'csv' | 'geojson';

const BY_STATUS: Record<number, ErrorCode> = { 401: 'UNAUTHENTICATED', 403: 'FORBIDDEN', 404: 'NOT_FOUND', 422: 'VALIDATION_FAILED', 429: 'RATE_LIMITED' };

const base = (slug: string): string => `/v1/orgs/${encodeURIComponent(slug)}`;

async function section<T>(slug: string, name: string, range: IAnalyticsRange): Promise<T> {
  const { data } = await apiClient.get<T>(`${base(slug)}/analytics/${name}`, { params: range });
  return data;
}

export const analyticsApi = {
  summary: async (slug: string, range: IAnalyticsRange): Promise<IAnalyticsSummary> => (await section<{ summary: IAnalyticsSummary }>(slug, 'summary', range)).summary,
  spots: async (slug: string, range: IAnalyticsRange): Promise<ISpotAggregate[]> => (await section<{ items: ISpotAggregate[] }>(slug, 'spots', range)).items,
  exposureByMonth: async (slug: string, range: IAnalyticsRange): Promise<IMonthAggregate[]> => (await section<{ items: IMonthAggregate[] }>(slug, 'exposure-by-month', range)).items,
  products: async (slug: string, range: IAnalyticsRange): Promise<ICountByKey[]> => (await section<{ items: ICountByKey[] }>(slug, 'products', range)).items,
  pollution: (slug: string, range: IAnalyticsRange): Promise<{ levels: ICountByKey[]; types: ICountByKey[] }> => section(slug, 'pollution', range),
  health: (slug: string, range: IAnalyticsRange): Promise<IHealthAnalytics> => section(slug, 'health', range),
  async exportSessions(slug: string, format: ExportFormat, range: IAnalyticsRange): Promise<Blob> {
    try {
      const { data } = await apiClient.get<Blob>(`${base(slug)}/exports/surf-sessions.${format}`, { params: range, responseType: 'blob' });
      return data;
    } catch (error) {
      const code = error instanceof ApiError ? BY_STATUS[error.status] : undefined;
      if (error instanceof ApiError && code) throw new ApiError(code, error.status, error.message);
      throw error;
    }
  },
};
