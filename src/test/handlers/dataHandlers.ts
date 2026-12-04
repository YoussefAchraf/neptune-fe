/**
 * TEST     MSW handlers for the readiness probe, spots (spots.yaml, incl. the 021 water-quality signal) and surf sessions (surf-sessions.yaml
 *          1.0.0, stateful: a POST shows up in the next GET /mine). Validation mirrors the backend rules the
 *          UI relies on (pollution types iff level != none) so 422 mapping is exercised end to end.
 */
import { http, HttpResponse } from 'msw';
import type { ISession, ISessionContent } from '@/features/sessions/api/sessionsApi';
import type { ISpot, ISpotSignal } from '@/shared/types/spot';

export const TEST_SPOT: ISpot = { id: '10000000-0000-4000-8000-000000000001', name: 'La Cote des Basques', city: 'Biarritz', countryCode: 'FR', lat: 43.48, lng: -1.57, timezone: 'Europe/Paris', seabed: 'sand', breakType: 'beach' };

export function makeTestSignal(overrides: Partial<ISpotSignal> = {}): ISpotSignal {
  return { spotId: TEST_SPOT.id, recentHours: 72, trendDays: 30, recentReports: 0, latestReportAt: null, sessions: 0, pollutionReports: 0, types: { debris: 0, chemical: 0, bacteriological: 0 }, health: null, ...overrides };
}

export const dataDb: { sessions: ISession[]; posted: ISessionContent[]; signal: ISpotSignal } = { sessions: [], posted: [], signal: makeTestSignal() };

export function resetDataDb(): void {
  dataDb.sessions = [];
  dataDb.posted = [];
  dataDb.signal = makeTestSignal();
}

export function makeTestSession(overrides: Partial<ISession> = {}): ISession {
  return {
    id: '20000000-0000-4000-8000-000000000001',
    spotId: TEST_SPOT.id,
    startedAt: '2026-07-01T08:00:00.000Z',
    endedAt: '2026-07-01T09:30:00.000Z',
    durationMinutes: 90,
    swimmersCount: null,
    watermenCount: 12,
    fishingBoatsCount: null,
    leisureBoatsCount: null,
    sailingBoatsCount: null,
    productsUsed: ['sunscreen'],
    productsOther: null,
    pollutionLevel: 'low',
    pollutionTypes: ['debris'],
    notes: null,
    forecastAtSession: null,
    reviewStatus: 'not_flagged',
    ...overrides,
  };
}

const notFound = (): Response => HttpResponse.json({ error: 'Not found', code: 'NOT_FOUND' }, { status: 404 });

export const dataHandlers = [
  http.get('/api/ready', () => HttpResponse.json({ status: 'ready', checks: { postgres: 'ok' } })),
  http.get('/api/v1/spots', ({ request }) => {
    const q = new URL(request.url).searchParams.get('q')?.toLowerCase() ?? '';
    return HttpResponse.json({ items: TEST_SPOT.name.toLowerCase().includes(q) ? [TEST_SPOT] : [], truncated: false });
  }),
  http.get('/api/v1/spots/signals', () =>
    HttpResponse.json({ recentHours: 72, items: dataDb.signal.recentReports > 0 ? [{ spotId: TEST_SPOT.id, reports: dataDb.signal.recentReports, latestAt: dataDb.signal.latestReportAt }] : [] }),
  ),
  http.get('/api/v1/spots/:spotId/signal', ({ params }) => (params['spotId'] === TEST_SPOT.id ? HttpResponse.json({ signal: dataDb.signal }) : notFound())),
  http.get('/api/v1/spots/:spotId', ({ params }) => (params['spotId'] === TEST_SPOT.id ? HttpResponse.json({ spot: TEST_SPOT }) : notFound())),
  http.get('/api/v1/surf-sessions/mine/summary', () => {
    const sessions = [...dataDb.sessions].reverse();
    const now = new Date();
    const byMonth = Array.from({ length: 12 }, (_, index) => {
      const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + index, 1));
      const month = day.toISOString().slice(0, 7);
      const inMonth = sessions.filter((session) => session.startedAt.startsWith(month));
      return { month, sessions: inMonth.length, minutes: inMonth.reduce((sum, session) => sum + session.durationMinutes, 0) };
    });
    const offSeason = sessions.filter((session) => { const month = new Date(session.startedAt).getUTCMonth() + 1; return month < 6 || month > 9; });
    return HttpResponse.json({ summary: {
      sessions: sessions.length,
      minutes: sessions.reduce((sum, session) => sum + session.durationMinutes, 0),
      spots: new Set(sessions.map((session) => session.spotId)).size,
      pollutionReports: sessions.filter((session) => session.pollutionLevel !== 'none').length,
      offSeasonSessions: offSeason.length,
      offSeasonMinutes: offSeason.reduce((sum, session) => sum + session.durationMinutes, 0),
      firstSessionAt: sessions[sessions.length - 1]?.startedAt ?? null,
      byMonth,
      favoriteSpot: sessions.length ? { id: TEST_SPOT.id, name: TEST_SPOT.name, sessions: sessions.length } : null,
      recent: sessions.slice(0, 5),
    } });
  }),
  http.get('/api/v1/surf-sessions/mine', () => HttpResponse.json({ items: [...dataDb.sessions].reverse(), nextCursor: null })),
  http.get('/api/v1/surf-sessions/:id', ({ params }) => {
    const found = dataDb.sessions.find((session) => session.id === params['id']);
    return found ? HttpResponse.json({ session: found }) : notFound();
  }),
  http.post('/api/v1/surf-sessions', async ({ request }) => {
    const body = (await request.json()) as ISessionContent;
    dataDb.posted.push(body);
    if (body.pollutionLevel !== 'none' && body.pollutionTypes.length === 0) {
      return HttpResponse.json({ error: 'Validation failed', code: 'VALIDATION_FAILED', details: { fields: { pollutionTypes: 'validation.pollutionTypes' } } }, { status: 422 });
    }
    const { date, startTime, endTime, ...rest } = body;
    const session = makeTestSession({ ...rest, id: `20000000-0000-4000-8000-00000000000${dataDb.sessions.length + 2}`, startedAt: `${date}T${startTime}:00.000Z`, endedAt: `${date}T${endTime}:00.000Z` });
    dataDb.sessions.push(session);
    return HttpResponse.json({ session }, { status: 201 });
  }),
];
