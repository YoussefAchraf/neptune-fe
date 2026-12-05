/**
 * TEST     MSW handlers for organizations (et-be docs/features/organizations.md), stateful over `orgDb`: the
 *          signed-in user (authDb) sees an organization only when a member (or super admin), else 404 - like the
 *          API. Admin-only actions answer 403 to analysts; the seat limit and the last-admin rule are enforced.
 */
import { http, HttpResponse } from 'msw';
import { authDb } from './authHandlers';
import type { IInvite, IMember, IOrganizationSummary } from '@/features/organizations/api/organizationsApi';
import type { ICurrentUser, OrgRole } from '@/shared/types/user';

interface IOrgDb {
  organizations: IOrganizationSummary[];
  members: (IMember & { organizationId: string })[];
  invites: (IInvite & { organizationId: string; token: string })[];
  calls: string[];
}

export const orgDb: IOrgDb = { organizations: [], members: [], invites: [], calls: [] };

export function resetOrgDb(): void {
  orgDb.organizations = [];
  orgDb.members = [];
  orgDb.invites = [];
  orgDb.calls = [];
}

export function makeTestOrganization(overrides: Partial<IOrganizationSummary> = {}): IOrganizationSummary {
  return {
    id: '00000000-0000-4000-8000-00000000a001',
    name: 'Surfrider',
    slug: 'surfrider',
    plan: 'pro',
    subscriptionStatus: 'none',
    createdAt: '2026-01-01T00:00:00.000Z',
    regions: [{ countryCode: 'FR', adminAreaCode: '64' }],
    seats: { used: 0, limit: 5 },
    ...overrides,
  };
}

/** Arrange: add the organization and make `user` a member with `orgRole`. */
export function addMembership(user: ICurrentUser, orgRole: OrgRole, organization = makeTestOrganization()): IOrganizationSummary {
  if (!orgDb.organizations.some((row) => row.id === organization.id)) orgDb.organizations.push(organization);
  orgDb.members.push({ organizationId: organization.id, userId: user.id, displayName: user.displayName, email: user.email, orgRole, createdAt: '2026-01-02T00:00:00.000Z' });
  return organization;
}

const notFound = (): Response => HttpResponse.json({ error: 'Organization not found', code: 'NOT_FOUND' }, { status: 404 });
const forbidden = (): Response => HttpResponse.json({ error: 'Organization admins only', code: 'FORBIDDEN' }, { status: 403 });
const me = (): ICurrentUser | undefined => authDb.users.find((user) => user.id === authDb.session);

function access(slug: unknown): { organization: IOrganizationSummary; role: OrgRole | null; canManage: boolean } | null {
  const organization = orgDb.organizations.find((row) => row.slug === slug);
  const user = me();
  if (!organization || !user) return null;
  const member = orgDb.members.find((row) => row.organizationId === organization.id && row.userId === user.id);
  if (member) return { organization, role: member.orgRole, canManage: member.orgRole === 'admin' };
  return user.platformRole === 'super_admin' ? { organization, role: null, canManage: true } : null;
}

function seats(organizationId: string): number {
  return orgDb.members.filter((row) => row.organizationId === organizationId).length + orgDb.invites.filter((row) => row.organizationId === organizationId).length;
}

const strip = <T extends { organizationId: string }>({ organizationId: _id, ...rest }: T): Omit<T, 'organizationId'> => rest;

export const organizationHandlers = [
  http.get('/api/v1/admin/organizations', () =>
    HttpResponse.json({ items: orgDb.organizations.map((organization) => ({ ...organization, seats: { ...organization.seats, used: seats(organization.id) } })) }),
  ),
  http.post('/api/v1/admin/organizations', async ({ request }) => {
    const body = (await request.json()) as { name: string; slug: string; plan: IOrganizationSummary['plan']; regions: IOrganizationSummary['regions'] };
    orgDb.calls.push(`create:${body.slug}`);
    if (orgDb.organizations.some((row) => row.slug === body.slug)) return HttpResponse.json({ error: 'Slug used', code: 'CONFLICT' }, { status: 409 });
    const organization = makeTestOrganization({ id: `00000000-0000-4000-8000-${String(orgDb.organizations.length + 2).padStart(12, '0')}`, ...body, seats: { used: 0, limit: 25 } });
    orgDb.organizations.push(organization);
    const { regions: _regions, seats: _seats, ...plain } = organization;
    return HttpResponse.json({ organization: plain }, { status: 201 });
  }),
  http.put('/api/v1/admin/organizations/:slug/regions', async ({ params, request }) => {
    const { regions } = (await request.json()) as { regions: IOrganizationSummary['regions'] };
    const organization = orgDb.organizations.find((row) => row.slug === params['slug']);
    if (!organization) return notFound();
    organization.regions = regions;
    orgDb.calls.push(`regions:${organization.slug}`);
    return HttpResponse.json({ regions });
  }),
  http.get('/api/v1/orgs/:orgSlug', ({ params }) => {
    const found = access(params['orgSlug']);
    if (!found) return notFound();
    return HttpResponse.json({ organization: { ...found.organization, seats: { ...found.organization.seats, used: seats(found.organization.id) }, myRole: found.role, canManage: found.canManage } });
  }),
  http.get('/api/v1/orgs/:orgSlug/members', ({ params }) => {
    const found = access(params['orgSlug']);
    if (!found) return notFound();
    const id = found.organization.id;
    return HttpResponse.json({
      members: orgDb.members.filter((row) => row.organizationId === id).map(strip),
      invites: found.canManage ? orgDb.invites.filter((row) => row.organizationId === id).map(({ token: _token, ...row }) => strip(row)) : [],
    });
  }),
  http.patch('/api/v1/orgs/:orgSlug/members/:userId', async ({ params, request }) => {
    const found = access(params['orgSlug']);
    if (!found) return notFound();
    if (!found.canManage) return forbidden();
    const { orgRole } = (await request.json()) as { orgRole: OrgRole };
    const member = orgDb.members.find((row) => row.organizationId === found.organization.id && row.userId === params['userId']);
    if (!member) return notFound();
    const admins = orgDb.members.filter((row) => row.organizationId === found.organization.id && row.orgRole === 'admin').length;
    if (member.orgRole === 'admin' && orgRole !== 'admin' && admins <= 1) return HttpResponse.json({ error: 'Last admin', code: 'CONFLICT' }, { status: 409 });
    member.orgRole = orgRole;
    orgDb.calls.push(`role:${member.userId}:${orgRole}`);
    return HttpResponse.json({ member: strip(member) });
  }),
  http.delete('/api/v1/orgs/:orgSlug/members/:userId', ({ params }) => {
    const found = access(params['orgSlug']);
    if (!found) return notFound();
    if (!found.canManage && params['userId'] !== me()?.id) return forbidden();
    orgDb.members = orgDb.members.filter((row) => !(row.organizationId === found.organization.id && row.userId === params['userId']));
    orgDb.calls.push(`remove:${String(params['userId'])}`);
    return new HttpResponse(null, { status: 204 });
  }),
  http.post('/api/v1/orgs/:orgSlug/invites', async ({ params, request }) => {
    const found = access(params['orgSlug']);
    if (!found) return notFound();
    if (!found.canManage) return forbidden();
    const body = (await request.json()) as { email: string; orgRole: OrgRole; locale: string };
    orgDb.calls.push(`invite:${body.email}:${body.locale}`);
    if (seats(found.organization.id) >= found.organization.seats.limit) return HttpResponse.json({ error: 'No seat', code: 'SEAT_LIMIT_REACHED' }, { status: 409 });
    const invite = { id: `00000000-0000-4000-8000-${String(orgDb.invites.length + 1).padStart(12, '0')}`, organizationId: found.organization.id, email: body.email, orgRole: body.orgRole,
      expiresAt: '2026-01-09T00:00:00.000Z', createdAt: '2026-01-02T00:00:00.000Z', token: `token-${orgDb.invites.length + 1}` };
    orgDb.invites.push(invite);
    const { token: _token, ...row } = invite;
    return HttpResponse.json({ invite: strip(row) }, { status: 201 });
  }),
  http.delete('/api/v1/orgs/:orgSlug/invites/:inviteId', ({ params }) => {
    const found = access(params['orgSlug']);
    if (!found) return notFound();
    orgDb.invites = orgDb.invites.filter((row) => row.id !== params['inviteId']);
    orgDb.calls.push(`revoke:${String(params['inviteId'])}`);
    return new HttpResponse(null, { status: 204 });
  }),
  http.post('/api/v1/org-invites/accept', async ({ request }) => {
    const { token } = (await request.json()) as { token: string };
    const user = me();
    const invite = orgDb.invites.find((row) => row.token === token);
    if (!user) return HttpResponse.json({ error: 'auth', code: 'UNAUTHENTICATED' }, { status: 401 });
    if (!invite) return HttpResponse.json({ error: 'Invalid link', code: 'TOKEN_INVALID' }, { status: 400 });
    if (invite.email !== user.email) return HttpResponse.json({ error: 'Another address', code: 'FORBIDDEN' }, { status: 403 });
    if (orgDb.members.some((row) => row.userId === user.id)) return HttpResponse.json({ error: 'Already a member', code: 'CONFLICT' }, { status: 409 });
    const organization = orgDb.organizations.find((row) => row.id === invite.organizationId);
    if (!organization) return notFound();
    orgDb.invites = orgDb.invites.filter((row) => row !== invite);
    orgDb.members.push({ organizationId: organization.id, userId: user.id, displayName: user.displayName, email: user.email, orgRole: invite.orgRole, createdAt: '2026-01-03T00:00:00.000Z' });
    const updated = { ...user, organization: { id: organization.id, slug: organization.slug, name: organization.name, orgRole: invite.orgRole } };
    authDb.users = authDb.users.map((row) => (row.id === user.id ? updated : row));
    return HttpResponse.json({ user: updated });
  }),
];
