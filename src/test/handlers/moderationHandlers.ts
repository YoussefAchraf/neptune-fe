/**
 * TEST     MSW handlers for spot suggestions and moderation (et-be docs/features/moderation.md): `moderationDb`
 *          holds the scope, the pending spots, the flagged reports, the moderators and the caller's suggestions;
 *          decisions answer 409 when the item is not waiting any more, like the API. Each call is recorded.
 *          Registered BEFORE the spot catalog handlers so /v1/spots/submissions is not read as a spot id.
 */
import { http, HttpResponse } from 'msw';
import type { IModerationScope, IModerator, IReviewSession } from '@/features/moderation/api/moderationApi';
import type { IReviewSpot, ISpotSubmission } from '@/shared/types/spot';

export function makeReviewSpot(overrides: Partial<IReviewSpot> = {}): IReviewSpot {
  return { id: 'spot-pending-1', name: 'La Piste', city: 'Capbreton', countryCode: 'FR', adminAreaCode: '40', lat: 43.65123, lng: -1.44568,
    timezone: 'Europe/Paris', seabed: 'sand', breakType: 'beach', status: 'pending', createdAt: '2026-06-01T10:00:00.000Z', ...overrides };
}

export function makeReviewSession(overrides: Partial<IReviewSession> = {}): IReviewSession {
  return { id: 'report-1', startedAt: '2026-06-01T08:00:00.000Z', endedAt: '2026-06-01T09:00:00.000Z', createdAt: '2026-06-01T09:05:00.000Z',
    pollutionLevel: 'high', pollutionTypes: ['chemical'], notes: 'Oily film near the outlet', reviewStatus: 'unreviewed',
    spot: { id: 'spot-1', name: 'Grande Plage', city: 'Biarritz', countryCode: 'FR', adminAreaCode: '64' }, photos: [], ...overrides };
}

interface IModerationDb {
  scope: IModerationScope;
  spots: IReviewSpot[];
  sessions: IReviewSession[];
  moderators: IModerator[];
  submissions: IReviewSpot[];
  calls: string[];
}

export const moderationDb: IModerationDb = { scope: { allRegions: false, regions: [] }, spots: [], sessions: [], moderators: [], submissions: [], calls: [] };

export function resetModerationDb(): void {
  Object.assign(moderationDb, { scope: { allRegions: false, regions: [{ countryCode: 'FR', adminAreaCode: '*' }] }, spots: [], sessions: [], moderators: [], submissions: [], calls: [] });
}

const conflict = (): Response => HttpResponse.json({ error: 'Already reviewed', code: 'CONFLICT' }, { status: 409 });

export const moderationHandlers = [
  http.post('/api/v1/spots', async ({ request }) => {
    const body = (await request.json()) as ISpotSubmission;
    moderationDb.calls.push(`submit:${body.name}`);
    if (moderationDb.submissions.some((spot) => spot.name === body.name && spot.city === body.city)) {
      return HttpResponse.json({ error: 'Duplicate', code: 'CONFLICT' }, { status: 409 });
    }
    const spot = makeReviewSpot({ ...body, id: `spot-new-${moderationDb.submissions.length + 1}` });
    moderationDb.submissions.unshift(spot);
    return HttpResponse.json({ spot }, { status: 201 });
  }),
  http.get('/api/v1/spots/submissions', () => HttpResponse.json({ items: moderationDb.submissions })),
  http.get('/api/v1/moderation/scope', () => HttpResponse.json(moderationDb.scope)),
  http.get('/api/v1/moderation/spots', () => HttpResponse.json({ items: moderationDb.spots.filter((spot) => spot.status === 'pending'), nextCursor: null })),
  http.post('/api/v1/moderation/spots/:id/:decision', ({ params }) => {
    const spot = moderationDb.spots.find((row) => row.id === params['id']);
    if (!spot) return HttpResponse.json({ error: 'Not found', code: 'NOT_FOUND' }, { status: 404 });
    if (spot.status !== 'pending') return conflict();
    spot.status = params['decision'] === 'approve' ? 'verified' : 'rejected';
    moderationDb.calls.push(`spot:${String(params['decision'])}:${spot.id}`);
    return HttpResponse.json({ spot });
  }),
  http.get('/api/v1/moderation/surf-sessions', () => HttpResponse.json({ items: moderationDb.sessions.filter((row) => row.reviewStatus === 'unreviewed'), nextCursor: null })),
  http.post('/api/v1/moderation/surf-sessions/:id/:decision', ({ params }) => {
    const session = moderationDb.sessions.find((row) => row.id === params['id']);
    if (!session) return HttpResponse.json({ error: 'Not found', code: 'NOT_FOUND' }, { status: 404 });
    if (session.reviewStatus !== 'unreviewed') return conflict();
    session.reviewStatus = params['decision'] === 'validate' ? 'validated' : 'rejected';
    moderationDb.calls.push(`report:${String(params['decision'])}:${session.id}`);
    return HttpResponse.json({ surfSession: session });
  }),
  http.get('/api/v1/admin/moderators', () => HttpResponse.json({ items: moderationDb.moderators })),
  http.post('/api/v1/admin/moderators', async ({ request }) => {
    const body = (await request.json()) as { email: string; regions: IModerator['regions'] };
    if (body.email === 'nobody@example.com') return HttpResponse.json({ error: 'User not found', code: 'NOT_FOUND' }, { status: 404 });
    const moderator: IModerator = { userId: `user-${moderationDb.moderators.length + 1}`, email: body.email, displayName: body.email.split('@')[0] ?? body.email, regions: body.regions };
    moderationDb.moderators.push(moderator);
    moderationDb.calls.push(`moderator:add:${body.email}`);
    return HttpResponse.json({ moderator });
  }),
  http.put('/api/v1/admin/moderators/:userId/regions', async ({ params, request }) => {
    const body = (await request.json()) as { regions: IModerator['regions'] };
    const moderator = moderationDb.moderators.find((row) => row.userId === params['userId']);
    if (!moderator) return HttpResponse.json({ error: 'User not found', code: 'NOT_FOUND' }, { status: 404 });
    moderator.regions = body.regions;
    if (body.regions.length === 0) moderationDb.moderators = moderationDb.moderators.filter((row) => row !== moderator);
    moderationDb.calls.push(`moderator:regions:${moderator.userId}:${body.regions.length}`);
    return HttpResponse.json({ moderator });
  }),
];
