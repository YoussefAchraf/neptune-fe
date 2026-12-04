/**
 * LAYER    features/<name>/api  (transport)
 * ROLE     Super-admin CSV export (GET /v1/admin/exports/surf-sessions.csv?from=&to=, ISO dates, `to`
 *          exclusive, span <= 366 days). Fetched as a Blob; an error body is then a Blob too, so its code is
 *          recovered from the HTTP status (403 FORBIDDEN, 422 VALIDATION_FAILED, 429 RATE_LIMITED).
 */
import { apiClient } from '@/shared/lib/apiClient';
import { ApiError } from '@/shared/lib/apiError';
import type { ErrorCode } from '@/shared/types/errorCodes';

const BY_STATUS: Record<number, ErrorCode> = { 401: 'UNAUTHENTICATED', 403: 'FORBIDDEN', 422: 'VALIDATION_FAILED', 429: 'RATE_LIMITED' };

export const exportsApi = {
  async surfSessionsCsv(from: string, to: string): Promise<Blob> {
    try {
      const { data } = await apiClient.get<Blob>('/v1/admin/exports/surf-sessions.csv', { params: { from, to }, responseType: 'blob' });
      return data;
    } catch (error) {
      const code = error instanceof ApiError ? BY_STATUS[error.status] : undefined;
      if (error instanceof ApiError && code) throw new ApiError(code, error.status, error.message);
      throw error;
    }
  },
};
