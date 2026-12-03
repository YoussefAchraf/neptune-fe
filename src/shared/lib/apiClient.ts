/**
 * LAYER    shared/lib
 * ROLE     The single HTTP client and the ONLY file that imports axios (lint). Base URL /api: the Vite dev
 *          proxy and nginx forward it to the backend and strip the prefix (/api/v1/hello -> /v1/hello).
 *          Every failure is converted to ApiError here, so no other file ever sees an axios error.
 * USED BY  features/<name>/api/*.ts ONLY (lint forbids hooks, components, pages, routes, app).
 * TIMEOUT  60 s: on free hosting (ADR 0008) a backend that fell asleep during a visit takes up to ~1 min to
 *          spin up while Render holds the request; a shorter timeout would turn every cold start into an error.
 * AUTH     (contracts/conventions.md section 5, auth.yaml 2.0.0)
 *          - CSRF: on POST/PUT/PATCH/DELETE the readable csrfToken cookie is echoed in X-CSRF-Token.
 *          - Refresh: a 401 UNAUTHENTICATED triggers ONE shared POST /v1/auth/refresh (single flight: parallel
 *            401s wait for the same refresh), then the original request is retried once. Never for the auth
 *            calls themselves, and skipped when there is no session cookie at all (saves a request). A failed
 *            refresh raises sessionEvents.emitSessionExpired() and the original 401 is returned.
 *          The session tokens are httpOnly cookies: this file never sees them.
 */
import axios from 'axios';
import type { AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import { ApiError } from './apiError';
import { env } from './env';
import { emitSessionExpired } from './sessionEvents';
import { isErrorCode } from '../types/errorCodes';

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 60_000,
  withCredentials: true,
  headers: { Accept: 'application/json' },
});

interface IErrorEnvelope {
  error?: unknown;
  code?: unknown;
  details?: { fields?: Record<string, string> };
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (!axios.isAxiosError(error)) return new ApiError('INTERNAL_ERROR', 0, 'Unexpected client error');
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') return new ApiError('TIMEOUT', 0, 'The server took too long to answer');
  if (!error.response) return new ApiError('NETWORK_ERROR', 0, 'The server could not be reached');

  const { status, data } = error.response as { status: number; data: IErrorEnvelope | undefined };
  const code = isErrorCode(data?.code) ? data.code : status >= 500 ? 'INTERNAL_ERROR' : 'VALIDATION_FAILED';
  const message = typeof data?.error === 'string' ? data.error : `Request failed (${status})`;
  return new ApiError(code, status, message, data?.details?.fields ?? {});
}

const UNSAFE_METHODS = new Set(['post', 'put', 'patch', 'delete']);
const CSRF_COOKIE = 'csrfToken';
const REFRESH_URL = '/v1/auth/refresh';
/** Calls whose 401 means "wrong credentials / no session", never "access token expired". */
const NO_REFRESH_URLS = new Set(['/v1/auth/login', REFRESH_URL, '/v1/auth/logout']);

export function readCookie(name: string): string | undefined {
  const prefix = `${name}=`;
  const found = document.cookie.split('; ').find((part) => part.startsWith(prefix));
  return found ? decodeURIComponent(found.slice(prefix.length)) : undefined;
}

apiClient.interceptors.request.use((config) => {
  const csrf = readCookie(CSRF_COOKIE);
  if (csrf && UNSAFE_METHODS.has((config.method ?? 'get').toLowerCase())) config.headers.set('X-CSRF-Token', csrf);
  return config;
});

const retried = new WeakSet<AxiosRequestConfig>();
let refreshing: Promise<void> | null = null;

/** One refresh for every caller that is waiting; cleared when it settles. */
function refreshOnce(): Promise<void> {
  refreshing ??= apiClient
    .post(REFRESH_URL)
    .then(() => undefined)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

function shouldRefresh(apiError: ApiError, config: InternalAxiosRequestConfig | undefined): config is InternalAxiosRequestConfig {
  return (
    apiError.code === 'UNAUTHENTICATED' &&
    config !== undefined &&
    !retried.has(config) &&
    !NO_REFRESH_URLS.has(config.url ?? '') &&
    readCookie(CSRF_COOKIE) !== undefined
  );
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    const apiError = toApiError(error);
    const config = axios.isAxiosError(error) ? error.config : undefined;
    if (!shouldRefresh(apiError, config)) throw apiError;
    retried.add(config);
    try {
      await refreshOnce();
    } catch {
      emitSessionExpired();
      throw apiError;
    }
    return apiClient.request(config);
  },
);
