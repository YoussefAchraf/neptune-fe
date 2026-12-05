/**
 * LAYER    features/<name>/api  (transport)
 * ROLE     Health check-ins (et-be docs/features/health.md, task 009): public feature flags, consent grant and
 *          withdrawal, the caller's pending check-ins and the check-in itself.
 */
import { apiClient } from '@/shared/lib/apiClient';
import type { ICurrentUser, IUserEnvelope } from '@/shared/types/user';

export const SYMPTOMS = ['otitis', 'gastroenteritis', 'skin_irritation', 'none'] as const;
export type Symptom = (typeof SYMPTOMS)[number];

export interface IFeatureFlags {
  health: boolean;
  /** Consent text version to show and send back; null when health is off. */
  healthConsentVersion: string | null;
}

export interface IPendingCheckIn {
  surfSessionId: string;
  spotId: string;
  spotName: string;
  startedAt: string;
  endedAt: string;
}

export interface IPendingCheckIns {
  consented: boolean;
  items: IPendingCheckIn[];
}

export interface ICheckIn {
  surfSessionId: string;
  symptoms: Symptom[];
  reportedAt: string;
}

export const healthApi = {
  async features(): Promise<IFeatureFlags> {
    const { data } = await apiClient.get<IFeatureFlags>('/v1/features');
    return data;
  },

  async grantConsent(consentVersion: string): Promise<ICurrentUser> {
    const { data } = await apiClient.put<IUserEnvelope>('/v1/account/health-consent', { consentVersion });
    return data.user;
  },

  async withdrawConsent(): Promise<void> {
    await apiClient.delete('/v1/account/health-consent');
  },

  async pending(): Promise<IPendingCheckIns> {
    const { data } = await apiClient.get<IPendingCheckIns>('/v1/health-follow-ups/pending');
    return data;
  },

  async submit(surfSessionId: string, symptoms: Symptom[]): Promise<ICheckIn> {
    const { data } = await apiClient.put<{ followUp: ICheckIn }>(`/v1/health-follow-ups/${encodeURIComponent(surfSessionId)}`, { symptoms });
    return data.followUp;
  },
};
