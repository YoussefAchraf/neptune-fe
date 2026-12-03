/**
 * TEST     MSW handlers that behave like contracts/openapi/auth.yaml 2.0.0 (stateful): login opens a session,
 *          whoami reads it, refresh renews it while the refresh "cookie" is valid, logout ends it.
 *          The real backend sets httpOnly cookies the page cannot see; only the READABLE csrfToken cookie
 *          matters to the client, so the handlers write/clear just that one in document.cookie.
 */
import { http, HttpResponse } from 'msw';
import type { ICurrentUser } from '@/shared/types/user';

export const TEST_PASSWORD = 'correct-horse';

export function makeTestUser(overrides: Partial<ICurrentUser> = {}): ICurrentUser {
  return {
    id: '00000000-0000-4000-8000-000000000001',
    email: 'ada@example.com',
    displayName: 'Ada',
    platformRole: 'waterman',
    status: 'active',
    emailVerified: true,
    healthConsent: false,
    preferredSport: null,
    homeRegion: null,
    organization: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

interface IAuthDb {
  users: ICurrentUser[];
  /** Id of the signed-in user while the access token is valid. */
  session: string | null;
  /** Id of the user whose refresh token is still usable (survives an access-token expiry). */
  refreshFor: string | null;
  calls: { refresh: number; whoami: number };
}

export const authDb: IAuthDb = { users: [], session: null, refreshFor: null, calls: { refresh: 0, whoami: 0 } };

function setCsrfCookie(value: string | null): void {
  document.cookie = value ? `csrfToken=${value}; path=/` : 'csrfToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
}

export function resetAuthDb(): void {
  authDb.users = [makeTestUser(), makeTestUser({ id: '00000000-0000-4000-8000-000000000002', email: 'new@example.com', emailVerified: false })];
  authDb.session = null;
  authDb.refreshFor = null;
  authDb.calls = { refresh: 0, whoami: 0 };
  setCsrfCookie(null);
}

/** Arrange a signed-in browser (as if a previous visit had signed in). */
export function signInAs(user: ICurrentUser = makeTestUser()): void {
  authDb.session = user.id;
  authDb.refreshFor = user.id;
  setCsrfCookie('csrf-test');
}

const unauthenticated = (): Response => HttpResponse.json({ error: 'Authentication required', code: 'UNAUTHENTICATED' }, { status: 401 });

export const authHandlers = [
  http.post('/api/v1/auth/login', async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };
    const user = authDb.users.find((u) => u.email === body.email);
    if (!user || body.password !== TEST_PASSWORD) {
      return HttpResponse.json({ error: 'Invalid email or password', code: 'INVALID_CREDENTIALS' }, { status: 401 });
    }
    if (!user.emailVerified) {
      return HttpResponse.json({ error: 'Email address not verified', code: 'EMAIL_NOT_VERIFIED' }, { status: 403 });
    }
    signInAs(user);
    return HttpResponse.json({ user });
  }),
  http.get('/api/v1/auth/whoami', () => {
    authDb.calls.whoami += 1;
    const user = authDb.users.find((u) => u.id === authDb.session);
    return user ? HttpResponse.json({ user }) : unauthenticated();
  }),
  http.post('/api/v1/auth/refresh', ({ request }) => {
    authDb.calls.refresh += 1;
    if (!request.headers.get('X-CSRF-Token')) {
      return HttpResponse.json({ error: 'Missing or invalid CSRF token', code: 'CSRF_INVALID' }, { status: 403 });
    }
    if (!authDb.refreshFor) return unauthenticated();
    authDb.session = authDb.refreshFor;
    return new HttpResponse(null, { status: 204 });
  }),
  http.post('/api/v1/auth/logout', () => {
    authDb.session = null;
    authDb.refreshFor = null;
    setCsrfCookie(null);
    return new HttpResponse(null, { status: 204 });
  }),
];
