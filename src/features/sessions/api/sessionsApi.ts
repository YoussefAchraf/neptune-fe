/**
 * LAYER    features/<name>/api  (transport)
 * ROLE     Surf sessions of the signed-in user (contracts/openapi/surf-sessions.yaml 1.1.0): create, list mine
 *          (keyset pages), logbook summary (task 016), get, patch. Spot lookups for the logger (names + time zones) use the public spots
 *          endpoints - each feature owns its own calls (no cross-feature imports).
 */
import { apiClient } from '@/shared/lib/apiClient';
import type { IForecastHour, ISpot, ISpotList } from '@/shared/types/spot';

export const PRODUCTS = ['sunscreen', 'perfume_deodorant', 'moisturizer', 'makeup', 'fuel', 'cigarettes', 'fertilizers_pesticides', 'paints', 'other'] as const;
export const POLLUTION_LEVELS = ['none', 'low', 'moderate', 'high'] as const;
export const POLLUTION_TYPES = ['debris', 'chemical', 'bacteriological'] as const;
export const COUNT_FIELDS = ['swimmersCount', 'watermenCount', 'fishingBoatsCount', 'leisureBoatsCount', 'sailingBoatsCount'] as const;

export type Product = (typeof PRODUCTS)[number];
export type PollutionLevel = (typeof POLLUTION_LEVELS)[number];
export type PollutionType = (typeof POLLUTION_TYPES)[number];
export type CountField = (typeof COUNT_FIELDS)[number];
export type ReviewStatus = 'not_flagged' | 'unreviewed' | 'validated' | 'rejected';

export interface ISessionContent {
  spotId: string;
  date: string;
  startTime: string;
  endTime: string;
  swimmersCount: number | null;
  watermenCount: number | null;
  fishingBoatsCount: number | null;
  leisureBoatsCount: number | null;
  sailingBoatsCount: number | null;
  productsUsed: Product[];
  productsOther: string | null;
  pollutionLevel: PollutionLevel;
  pollutionTypes: PollutionType[];
  notes: string | null;
}

export interface ISession extends Omit<ISessionContent, 'date' | 'startTime' | 'endTime'> {
  id: string;
  startedAt: string;
  endedAt: string;
  durationMinutes: number;
  forecastAtSession: IForecastHour | null;
  reviewStatus: ReviewStatus;
}

export interface ISessionPage {
  items: ISession[];
  nextCursor: string | null;
}

/** GET /surf-sessions/mine/summary (task 016). byMonth: the last 12 UTC months, oldest first, zero-filled. */
export interface ILogbookSummary {
  sessions: number;
  minutes: number;
  spots: number;
  pollutionReports: number;
  /** Sessions / minutes started outside the bathing season, UTC months 6-9 (task 022, surf-sessions.yaml 1.2.0). */
  offSeasonSessions: number;
  offSeasonMinutes: number;
  firstSessionAt: string | null;
  byMonth: { month: string; sessions: number; minutes: number }[];
  favoriteSpot: { id: string; name: string; sessions: number } | null;
  recent: ISession[];
}

/** Pollution photo metadata (task 015, contracts/openapi/photos.yaml). `url` is relative to the API base. */
export interface ISessionPhoto {
  id: string;
  surfSessionId: string;
  mimeType: 'image/webp' | 'image/jpeg';
  width: number;
  height: number;
  bytes: number;
  createdAt: string;
  url: string;
}

export const sessionsApi = {
  async photos(sessionId: string): Promise<ISessionPhoto[]> {
    const { data } = await apiClient.get<{ items: ISessionPhoto[] }>(`/v1/surf-sessions/${encodeURIComponent(sessionId)}/photos`);
    return data.items;
  },

  async uploadPhoto(sessionId: string, blob: Blob): Promise<ISessionPhoto> {
    const { data } = await apiClient.post<{ photo: ISessionPhoto }>(`/v1/surf-sessions/${encodeURIComponent(sessionId)}/photos`, blob, {
      headers: { 'Content-Type': blob.type },
    });
    return data.photo;
  },

  async deletePhoto(photoId: string): Promise<void> {
    await apiClient.delete(`/v1/photos/${encodeURIComponent(photoId)}`);
  },

  async create(body: ISessionContent): Promise<ISession> {
    const { data } = await apiClient.post<{ session: ISession }>('/v1/surf-sessions', body);
    return data.session;
  },

  async listMine(cursor: string | null, limit = 20): Promise<ISessionPage> {
    const { data } = await apiClient.get<ISessionPage>('/v1/surf-sessions/mine', { params: { limit, ...(cursor ? { cursor } : {}) } });
    return data;
  },

  async summary(): Promise<ILogbookSummary> {
    const { data } = await apiClient.get<{ summary: ILogbookSummary }>('/v1/surf-sessions/mine/summary');
    return data.summary;
  },

  async get(sessionId: string): Promise<ISession> {
    const { data } = await apiClient.get<{ session: ISession }>(`/v1/surf-sessions/${encodeURIComponent(sessionId)}`);
    return data.session;
  },

  async update(sessionId: string, body: Partial<ISessionContent>): Promise<ISession> {
    const { data } = await apiClient.patch<{ session: ISession }>(`/v1/surf-sessions/${encodeURIComponent(sessionId)}`, body);
    return data.session;
  },

  async spot(spotId: string): Promise<ISpot> {
    const { data } = await apiClient.get<{ spot: ISpot }>(`/v1/spots/${encodeURIComponent(spotId)}`);
    return data.spot;
  },

  async searchSpots(q: string): Promise<ISpotList> {
    const { data } = await apiClient.get<ISpotList>('/v1/spots', { params: { q, limit: 20 } });
    return data;
  },
};
