/**
 * TEST     MSW handlers for organization billing (et-be docs/features/billing.md): members of the organization
 *          (orgDb) read `billingDb.view`, others get 404; checkout and portal answer 403 to analysts, 409 like the
 *          API (ngo_free, live subscription, no account) and record each call in `billingDb.calls`.
 */
import { http, HttpResponse } from 'msw';
import { authDb } from './authHandlers';
import { orgDb } from './organizationHandlers';
import type { IBilling } from '@/features/organizations/api/billingApi';

export function makeBilling(overrides: Partial<IBilling> = {}): IBilling {
  return {
    plan: 'pro',
    subscriptionStatus: 'none',
    seats: { used: 2, limit: 5 },
    regionLimit: 1,
    dataAccess: true,
    hasBillingAccount: false,
    canManage: true,
    provider: 'fake',
    offers: [
      { plan: 'pro', seats: 5, regions: 1 },
      { plan: 'enterprise', seats: 25, regions: 10 },
    ],
    ...overrides,
  };
}

export const billingDb: { view: IBilling; calls: string[] } = { view: makeBilling(), calls: [] };

export function resetBillingDb(): void {
  billingDb.view = makeBilling();
  billingDb.calls = [];
}

function role(slug: unknown): 'admin' | 'analyst' | null {
  const organization = orgDb.organizations.find((row) => row.slug === slug);
  const member = organization && orgDb.members.find((row) => row.organizationId === organization.id && row.userId === authDb.session);
  return member?.orgRole ?? null;
}

const fail = (status: number, code: string): Response => HttpResponse.json({ error: code, code }, { status });

export const orgBillingHandlers = [
  http.get('/api/v1/orgs/:slug/billing', ({ params }) => {
    const current = role(params.slug);
    if (!current) return fail(404, 'NOT_FOUND');
    return HttpResponse.json({ billing: { ...billingDb.view, canManage: current === 'admin' } });
  }),
  http.post('/api/v1/orgs/:slug/billing/checkout-session', async ({ params, request }) => {
    const current = role(params.slug);
    if (!current) return fail(404, 'NOT_FOUND');
    if (current !== 'admin') return fail(403, 'FORBIDDEN');
    const { plan } = (await request.json()) as { plan: string };
    billingDb.calls.push(`checkout:${plan}`);
    if (billingDb.view.plan === 'ngo_free' || billingDb.view.hasBillingAccount) return fail(409, 'CONFLICT');
    return HttpResponse.json({ url: `https://checkout.example.test/${plan}` });
  }),
  http.post('/api/v1/orgs/:slug/billing/portal-session', ({ params }) => {
    const current = role(params.slug);
    if (!current) return fail(404, 'NOT_FOUND');
    if (current !== 'admin') return fail(403, 'FORBIDDEN');
    billingDb.calls.push('portal');
    if (!billingDb.view.hasBillingAccount) return fail(409, 'CONFLICT');
    return HttpResponse.json({ url: 'https://portal.example.test/session' });
  }),
];
