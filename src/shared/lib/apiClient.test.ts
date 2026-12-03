import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { apiClient } from './apiClient';
import { ApiError } from './apiError';
import { onSessionExpired } from './sessionEvents';
import { authDb, signInAs } from '@/test/handlers/authHandlers';
import { server } from '@/test/server';

describe('apiClient error mapping (every failure becomes ApiError)', () => {
  it('maps the backend envelope: code, status, message and field keys', async () => {
    server.use(
      http.post('/api/v1/x', () =>
        HttpResponse.json({ error: 'Validation failed', code: 'VALIDATION_FAILED', details: { fields: { name: 'validation.too_big' } } }, { status: 422 }),
      ),
    );
    const error = await apiClient.post('/v1/x', {}).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ code: 'VALIDATION_FAILED', status: 422, fields: { name: 'validation.too_big' } });
  });

  it('maps an unknown 5xx body to INTERNAL_ERROR', async () => {
    server.use(http.get('/api/v1/x', () => new HttpResponse('<html>bad gateway</html>', { status: 502 })));
    await expect(apiClient.get('/v1/x')).rejects.toMatchObject({ code: 'INTERNAL_ERROR', status: 502 });
  });

  it('maps a network failure to NETWORK_ERROR', async () => {
    server.use(http.get('/api/v1/x', () => HttpResponse.error()));
    await expect(apiClient.get('/v1/x')).rejects.toMatchObject({ code: 'NETWORK_ERROR', status: 0 });
  });
});

describe('apiClient session handling (CSRF echo, single-flight refresh)', () => {
  it('echoes the csrfToken cookie in X-CSRF-Token on unsafe methods only', async () => {
    document.cookie = 'csrfToken=abc123; path=/';
    const seen: Record<string, string | null> = {};
    server.use(
      http.post('/api/v1/x', ({ request }) => {
        seen['post'] = request.headers.get('X-CSRF-Token');
        return HttpResponse.json({});
      }),
      http.get('/api/v1/x', ({ request }) => {
        seen['get'] = request.headers.get('X-CSRF-Token');
        return HttpResponse.json({});
      }),
    );
    await apiClient.post('/v1/x', {});
    await apiClient.get('/v1/x');
    expect(seen).toEqual({ post: 'abc123', get: null });
  });

  it('refreshes ONCE for parallel 401s, then retries each original request', async () => {
    signInAs();
    authDb.session = null; // access token expired, refresh token still valid
    const [a, b] = await Promise.all([apiClient.get('/v1/auth/whoami'), apiClient.get('/v1/auth/whoami')]);
    expect(a.status).toBe(200);
    expect(b.status).toBe(200);
    expect(authDb.calls.refresh).toBe(1);
  });

  it('when the refresh fails: signals the expired session and returns the original 401', async () => {
    signInAs();
    authDb.session = null;
    authDb.refreshFor = null;
    const expired = vi.fn();
    const stop = onSessionExpired(expired);
    await expect(apiClient.get('/v1/auth/whoami')).rejects.toMatchObject({ code: 'UNAUTHENTICATED', status: 401 });
    expect(expired).toHaveBeenCalledTimes(1);
    expect(authDb.calls.refresh).toBe(1);
    stop();
  });

  it('does not try to refresh without any session cookie, nor for a failed login', async () => {
    await expect(apiClient.get('/v1/auth/whoami')).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
    document.cookie = 'csrfToken=abc123; path=/';
    await expect(apiClient.post('/v1/auth/login', { email: 'ada@example.com', password: 'wrong-password' })).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
    });
    expect(authDb.calls.refresh).toBe(0);
  });
});
