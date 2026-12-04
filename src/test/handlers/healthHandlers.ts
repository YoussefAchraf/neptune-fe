/**
 * TEST     MSW handlers for health check-ins (et-be docs/features/health.md). `healthDb` holds the flags, the
 *          pending list and every check-in / consent call, so tests can assert what was sent. Off by default, so
 *          shells in other tests stay unchanged.
 */
import { http, HttpResponse } from 'msw';
import { authDb } from './authHandlers';
import type { IPendingCheckIn, Symptom } from '@/features/health/api/healthApi';
import type { ICurrentUser } from '@/shared/types/user';

export const healthDb: { enabled: boolean; pending: IPendingCheckIn[]; checkIns: { surfSessionId: string; symptoms: Symptom[] }[]; consentCalls: string[] } = {
  enabled: false,
  pending: [],
  checkIns: [],
  consentCalls: [],
};

export function resetHealthDb(): void {
  healthDb.enabled = false;
  healthDb.pending = [];
  healthDb.checkIns = [];
  healthDb.consentCalls = [];
}

export const HEALTH_CONSENT_VERSION = '2026-12';

function setConsent(value: boolean): ICurrentUser | null {
  const index = authDb.users.findIndex((user) => user.id === authDb.session);
  const user = authDb.users[index];
  if (!user) return null;
  authDb.users[index] = { ...user, healthConsent: value };
  return authDb.users[index];
}

function signedInUser(): ICurrentUser | undefined {
  return authDb.users.find((user) => user.id === authDb.session);
}

export const healthHandlers = [
  http.get('/api/v1/features', () => HttpResponse.json({ health: healthDb.enabled, healthConsentVersion: healthDb.enabled ? HEALTH_CONSENT_VERSION : null })),
  http.put('/api/v1/account/health-consent', async ({ request }) => {
    const body = (await request.json()) as { consentVersion: string };
    healthDb.consentCalls.push(`grant:${body.consentVersion}`);
    const user = setConsent(true);
    if (!user) return HttpResponse.json({ error: 'auth', code: 'UNAUTHENTICATED' }, { status: 401 });
    return HttpResponse.json({ user });
  }),
  http.delete('/api/v1/account/health-consent', () => {
    healthDb.consentCalls.push('withdraw');
    setConsent(false);
    return new HttpResponse(null, { status: 204 });
  }),
  http.get('/api/v1/health-follow-ups/pending', () => HttpResponse.json({ consented: signedInUser()?.healthConsent === true, items: healthDb.pending })),
  http.put('/api/v1/health-follow-ups/:surfSessionId', async ({ params, request }) => {
    const { symptoms } = (await request.json()) as { symptoms: Symptom[] };
    const surfSessionId = String(params['surfSessionId']);
    healthDb.checkIns.push({ surfSessionId, symptoms });
    healthDb.pending = healthDb.pending.filter((item) => item.surfSessionId !== surfSessionId);
    return HttpResponse.json({ followUp: { surfSessionId, symptoms, reportedAt: '2026-01-02T10:00:00.000Z' } });
  }),
];
