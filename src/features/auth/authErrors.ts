/**
 * LAYER    features/<name>  (feature-root helper)
 * ROLE     ApiError code -> i18n key: auth-specific wording for the auth codes, the common catalog otherwise;
 *          the UI locale as the API Locale (fr | en).
 */
import type { Locale } from './api/accountApi';
import type { ApiError } from '@/shared/lib/apiError';

const AUTH_CODES = new Set(['INVALID_CREDENTIALS', 'EMAIL_NOT_VERIFIED', 'FORBIDDEN', 'RATE_LIMITED', 'TOKEN_INVALID']);

export function errorKey(error: ApiError | null | undefined): string | undefined {
  if (!error) return undefined;
  return `${AUTH_CODES.has(error.code) ? 'auth' : 'common'}:errors.${error.code}`;
}

export function apiLocale(language: string | undefined): Locale {
  return language?.startsWith('fr') ? 'fr' : 'en';
}

/** Reads `#token=...` from the URL fragment (emails link /verify-email#token=...). */
export function tokenFromHash(hash: string): string | null {
  const token = new URLSearchParams(hash.replace(/^#/, '')).get('token');
  return token && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : null;
}
