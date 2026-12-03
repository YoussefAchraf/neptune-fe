/**
 * LAYER    features/<name>/api  (transport - the ONLY layer allowed to import apiClient)
 * ROLE     Typed calls for the auth feature, mirroring contracts/openapi/auth.yaml 2.0.0
 *          (login, logout, whoami; refresh is done by apiClient itself on a 401).
 * RULES    The session tokens are httpOnly cookies set by the backend: nothing here reads or stores them.
 */
import { apiClient } from '@/shared/lib/apiClient';
import { ApiError } from '@/shared/lib/apiError';
import type { ICurrentUser, IUserEnvelope } from '@/shared/types/user';

export interface ILoginRequest {
  email: string;
  password: string;
}

export const authApi = {
  async login(body: ILoginRequest): Promise<ICurrentUser> {
    const { data } = await apiClient.post<IUserEnvelope>('/v1/auth/login', body);
    return data.user;
  },

  async logout(): Promise<void> {
    await apiClient.post('/v1/auth/logout');
  },

  /** The signed-in user, or null for a visitor (401 after the automatic refresh attempt is an answer, not an error). */
  async whoami(): Promise<ICurrentUser | null> {
    try {
      const { data } = await apiClient.get<IUserEnvelope>('/v1/auth/whoami');
      return data.user;
    } catch (error) {
      if (error instanceof ApiError && error.code === 'UNAUTHENTICATED') return null;
      throw error;
    }
  },
};
