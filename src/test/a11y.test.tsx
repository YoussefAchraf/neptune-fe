/**
 * TEST     Accessibility sweep (task 018, WCAG 2.2 AA): every route of the real route tree is rendered (MSW
 *          backend) and checked with axe-core. Color contrast is not computable in jsdom - the token pairs are
 *          checked by src/styles/contrast.test.ts instead.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { routes } from '@/routes/router';
import type { ICurrentUser } from '@/shared/types/user';
import { authDb, makeTestUser, signInAs } from '@/test/handlers/authHandlers';
import { dataDb, makeTestSession, TEST_SPOT } from '@/test/handlers/dataHandlers';
import { addMembership } from '@/test/handlers/organizationHandlers';

const ADMIN = makeTestUser({ id: '00000000-0000-4000-8000-0000000000ad', email: 'admin@example.com', displayName: 'Admin', platformRole: 'super_admin' });
const SESSION = makeTestSession();

async function audit(url: string, user: ICurrentUser | null): Promise<string[]> {
  if (user) {
    authDb.users.push(user);
    signInAs(user);
  }
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  const router = createMemoryRouter(routes, { initialEntries: [url] });
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  await screen.findByRole('heading', { level: 1 }, { timeout: 8000 });
  await waitFor(() => expect(document.querySelector('[aria-busy="true"]')).toBeNull(), { timeout: 8000 });
  const result = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false } }, resultTypes: ['violations'] });
  return result.violations.map((violation) => `${violation.id} (${violation.impact ?? '?'}): ${violation.nodes.map((node) => node.target.join(' ')).join(' | ')}`);
}

const memberRoutes: [string, string][] = [
  ['my sessions', '/sessions'],
  ['logbook', '/logbook'],
  ['log a session', `/sessions/new?spot=${TEST_SPOT.id}`],
  ['session detail', `/sessions/${SESSION.id}`],
  ['edit session', `/sessions/${SESSION.id}/edit`],
  ['account', '/account'],
  ['check-in', '/check-in'],
  ['organization dashboard', '/org/surfrider'],
  ['organization report', '/org/surfrider/report'],
  ['organization members', '/org/surfrider/members'],
  ['organization billing', '/org/surfrider/billing'],
  ['organization about', '/org/surfrider/about'],
  ['admin exports', '/admin'],
  ['admin organizations', '/admin/organizations'],
  ['admin moderators', '/admin/moderators'],
  ['moderation', '/moderation'],
  ['organization invite', '/org-invite?token=abc'],
];

const publicRoutes: [string, string][] = [
  ['landing', '/'],
  ['map', '/map'],
  ['verify email', '/verify-email?token=abc'],
  ['spot detail', `/spots/${TEST_SPOT.id}`],
  ['sign in', '/sign-in'],
  ['register', '/register'],
  ['forgot password', '/forgot-password'],
  ['reset password', '/reset-password?token=abc'],
  ['account deleted', '/account-deleted'],
  ['not found', '/nowhere'],
];

describe('axe on every route', () => {
  it.each(publicRoutes)('%s (signed out)', async (_name, url) => {
    expect(await audit(url, null)).toEqual([]);
  });

  it.each(memberRoutes)('%s (super admin, org admin)', async (_name, url) => {
    dataDb.sessions = [SESSION];
    addMembership(ADMIN, 'admin');
    expect(await audit(url, ADMIN)).toEqual([]);
  });
});
