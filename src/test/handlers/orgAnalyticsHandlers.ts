/**
 * TEST     MSW handlers for the organization analytics (et-be docs/features/org-analytics.md): only
 *          members of the organization (orgDb) see them, else 404 - like the API. The blocks come from
 *          `analyticsDb.fixture`; every request's query is recorded in `analyticsDb.calls`. Downloads
 *          (Blob responses) are tested by spying on analyticsApi.exportSessions.
 */
import { http, HttpResponse } from 'msw';
import type { JsonBodyType } from 'msw';
import { authDb } from './authHandlers';
import { orgDb } from './organizationHandlers';
import type { IAnalyticsSummary, ICountByKey, IHealthAnalytics, IMonthAggregate, ISpotAggregate } from '@/features/organizations/api/analyticsApi';

interface IAnalyticsFixture {
  summary: IAnalyticsSummary;
  spots: ISpotAggregate[];
  months: IMonthAggregate[];
  products: ICountByKey[];
  pollution: { levels: ICountByKey[]; types: ICountByKey[] };
  health: IHealthAnalytics;
}

export function makeAnalyticsFixture(): IAnalyticsFixture {
  return {
    summary: { sessions: 42, exposureMinutes: 3150, activeSpots: 2, contributors: 9, averages: { swimmers: 3.5, watermen: 6, fishingBoats: 0.2, leisureBoats: 1, sailingBoats: null } },
    spots: [
      { spotId: '00000000-0000-4000-8000-00000000b001', name: 'La Gravière', city: 'Hossegor', countryCode: 'FR', adminAreaCode: '40', lat: 43.67, lng: -1.44, sessions: 30, exposureMinutes: 2250, pollutedSessions: 2 },
      { spotId: '00000000-0000-4000-8000-00000000b002', name: 'Grande Plage', city: 'Biarritz', countryCode: 'FR', adminAreaCode: '64', lat: 43.48, lng: -1.56, sessions: 12, exposureMinutes: 900, pollutedSessions: 6 },
    ],
    months: [
      { month: '2026-07', sessions: 30, exposureMinutes: 2250 },
      { month: '2026-08', sessions: 12, exposureMinutes: 900 },
    ],
    products: [
      { key: 'sunscreen', sessions: 25 },
      { key: 'fuel', sessions: 3 },
    ],
    pollution: { levels: [{ key: 'none', sessions: 30 }, { key: 'high', sessions: 8 }], types: [{ key: 'debris', sessions: 8 }] },
    health: {
      minGroupSize: 5,
      totals: { reports: 7, otitis: 2, gastroenteritis: 1, skinIrritation: 0, none: 4 },
      buckets: [
        { month: '2026-07', reports: 7, otitis: 2, gastroenteritis: 1, skinIrritation: 0, none: 4 },
        { month: '2026-08', suppressed: true },
      ],
    },
  };
}

export const analyticsDb: { fixture: IAnalyticsFixture; calls: string[] } = { fixture: makeAnalyticsFixture(), calls: [] };

export function resetAnalyticsDb(): void {
  analyticsDb.fixture = makeAnalyticsFixture();
  analyticsDb.calls = [];
}

function isMember(slug: unknown): boolean {
  const organization = orgDb.organizations.find((row) => row.slug === slug);
  const user = authDb.users.find((row) => row.id === authDb.session);
  if (!organization || !user) return false;
  return user.platformRole === 'super_admin' || orgDb.members.some((row) => row.organizationId === organization.id && row.userId === user.id);
}

const notFound = (): Response => HttpResponse.json({ error: 'Organization not found', code: 'NOT_FOUND' }, { status: 404 });

const BODIES: Record<string, (fixture: IAnalyticsFixture) => JsonBodyType> = {
  summary: (fixture) => ({ summary: fixture.summary }),
  spots: (fixture) => ({ items: fixture.spots }),
  exposureByMonth: (fixture) => ({ items: fixture.months }),
  products: (fixture) => ({ items: fixture.products }),
  pollution: (fixture) => fixture.pollution,
  health: (fixture) => fixture.health,
};

export const orgAnalyticsHandlers = [
  http.get('/api/v1/orgs/:slug/analytics/:section', ({ params, request }) => {
    if (!isMember(params.slug)) return notFound();
    const section = String(params.section).replace(/-([a-z])/g, (_match: string, letter: string) => letter.toUpperCase());
    analyticsDb.calls.push(`${section}?${new URL(request.url).searchParams.toString()}`);
    const body = BODIES[section];
    return body ? HttpResponse.json(body(analyticsDb.fixture)) : notFound();
  }),
];
