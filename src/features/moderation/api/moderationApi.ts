/**
 * LAYER    features/<name>/api  (transport)
 * ROLE     Moderation endpoints (task 014, contracts/openapi/moderation.yaml): the caller's scope, the spot and
 *          pollution report queues (keyset pages), the decisions, and super admin moderator management.
 */
import { apiClient } from '@/shared/lib/apiClient';
import type { IRegion } from '@/shared/lib/regions';
import type { IReviewSpot } from '@/shared/types/spot';

export type PollutionLevel = 'none' | 'low' | 'moderate' | 'high';
export type PollutionType = 'debris' | 'chemical' | 'bacteriological';

export interface IReviewSession {
  id: string;
  startedAt: string;
  endedAt: string;
  createdAt: string;
  pollutionLevel: PollutionLevel;
  pollutionTypes: PollutionType[];
  notes: string | null;
  reviewStatus: 'not_flagged' | 'unreviewed' | 'validated' | 'rejected';
  spot: { id: string; name: string; city: string; countryCode: string; adminAreaCode: string };
  /** Pollution photos (task 015); `url` is relative to the API base. */
  photos: { id: string; url: string }[];
}

export interface IPage<T> {
  items: T[];
  nextCursor: string | null;
}

export interface IModerationScope {
  allRegions: boolean;
  regions: IRegion[];
}

export interface IModerator {
  userId: string;
  email: string;
  displayName: string;
  regions: IRegion[];
}

export const moderationApi = {
  async scope(): Promise<IModerationScope> {
    const { data } = await apiClient.get<IModerationScope>('/v1/moderation/scope');
    return data;
  },
  async spots(cursor: string | null): Promise<IPage<IReviewSpot>> {
    const { data } = await apiClient.get<IPage<IReviewSpot>>('/v1/moderation/spots', { params: { status: 'pending', ...(cursor ? { cursor } : {}) } });
    return data;
  },
  async sessions(cursor: string | null): Promise<IPage<IReviewSession>> {
    const { data } = await apiClient.get<IPage<IReviewSession>>('/v1/moderation/surf-sessions', { params: { reviewStatus: 'unreviewed', ...(cursor ? { cursor } : {}) } });
    return data;
  },
  async decideSpot(id: string, decision: 'approve' | 'reject'): Promise<IReviewSpot> {
    const { data } = await apiClient.post<{ spot: IReviewSpot }>(`/v1/moderation/spots/${encodeURIComponent(id)}/${decision}`);
    return data.spot;
  },
  async reviewSession(id: string, decision: 'validate' | 'reject'): Promise<IReviewSession> {
    const { data } = await apiClient.post<{ surfSession: IReviewSession }>(`/v1/moderation/surf-sessions/${encodeURIComponent(id)}/${decision}`);
    return data.surfSession;
  },
  async moderators(): Promise<IModerator[]> {
    const { data } = await apiClient.get<{ items: IModerator[] }>('/v1/admin/moderators');
    return data.items;
  },
  async createModerator(email: string, regions: IRegion[]): Promise<IModerator> {
    const { data } = await apiClient.post<{ moderator: IModerator }>('/v1/admin/moderators', { email, regions });
    return data.moderator;
  },
  async setRegions(userId: string, regions: IRegion[]): Promise<IModerator> {
    const { data } = await apiClient.put<{ moderator: IModerator }>(`/v1/admin/moderators/${encodeURIComponent(userId)}/regions`, { regions });
    return data.moderator;
  },
};

export const moderationKeys = {
  all: ['moderation'] as const,
  scope: () => [...moderationKeys.all, 'scope'] as const,
  spots: () => [...moderationKeys.all, 'spots'] as const,
  sessions: () => [...moderationKeys.all, 'sessions'] as const,
  moderators: () => [...moderationKeys.all, 'moderators'] as const,
};
