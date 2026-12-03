/**
 * LAYER    features/<name>/api  (transport - the ONLY layer allowed to import apiClient)
 * ROLE     Account calls of contracts/openapi/account.yaml served by et-be 0.3.0: register, email
 *          verification (resend + confirm, which signs in), password reset (request + confirm), profile
 *          update and password change. Health consent, export and deletion arrive with tasks 009 / 013.
 * RULES    202 answers are identical whether or not the email exists (no user enumeration): the UI never
 *          tells the difference either.
 */
import { apiClient } from '@/shared/lib/apiClient';
import type { ICurrentUser, IUserEnvelope, WaterSport } from '@/shared/types/user';

export type Locale = 'fr' | 'en';

export interface IRegisterRequest {
  email: string;
  password: string;
  displayName: string;
  locale: Locale;
  ageConfirmed: true;
}

export interface IUpdateProfileRequest {
  displayName?: string;
  preferredSport?: WaterSport | null;
  homeRegion?: string | null;
}

export interface IChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export const accountApi = {
  async register(body: IRegisterRequest): Promise<void> {
    await apiClient.post('/v1/account/register', body);
  },

  async resendVerification(email: string, locale: Locale): Promise<void> {
    await apiClient.post('/v1/account/email-verification', { email, locale });
  },

  async confirmEmail(token: string): Promise<ICurrentUser> {
    const { data } = await apiClient.post<IUserEnvelope>('/v1/account/email-verification/confirm', { token });
    return data.user;
  },

  async requestPasswordReset(email: string, locale: Locale): Promise<void> {
    await apiClient.post('/v1/account/password-reset', { email, locale });
  },

  async confirmPasswordReset(token: string, newPassword: string): Promise<void> {
    await apiClient.post('/v1/account/password-reset/confirm', { token, newPassword });
  },

  async updateProfile(body: IUpdateProfileRequest): Promise<ICurrentUser> {
    const { data } = await apiClient.patch<IUserEnvelope>('/v1/account', body);
    return data.user;
  },

  async changePassword(body: IChangePasswordRequest): Promise<void> {
    await apiClient.put('/v1/account/password', body);
  },
};
