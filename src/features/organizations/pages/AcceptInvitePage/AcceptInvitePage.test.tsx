import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import AcceptInvitePage from './AcceptInvitePage';
import type { ICurrentUser } from '@/shared/types/user';
import { authDb, signInAs } from '@/test/handlers/authHandlers';
import { makeTestOrganization, orgDb } from '@/test/handlers/organizationHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

function invite(email: string): void {
  const organization = makeTestOrganization();
  orgDb.organizations.push(organization);
  orgDb.invites.push({ id: '00000000-0000-4000-8000-0000000000e1', organizationId: organization.id, email, orgRole: 'analyst',
    expiresAt: '2026-01-09T00:00:00.000Z', createdAt: '2026-01-02T00:00:00.000Z', token: 'invite-token' });
}

function render(route: string): ICurrentUser {
  const user = authDb.users[0] as ICurrentUser;
  signInAs(user);
  renderWithProviders(<AcceptInvitePage />, { route, user });
  return user;
}

describe('AcceptInvitePage', () => {
  it('joins with the token from the link fragment, then links to the organization', async () => {
    invite('ada@example.com');
    render('/org-invite#token=invite-token');
    await userEvent.click(screen.getByRole('button', { name: 'Join the organization' }));
    expect(await screen.findByText('Welcome to Surfrider!')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open Surfrider' })).toHaveAttribute('href', '/org/surfrider');
  });

  it('explains an invite sent to another address', async () => {
    invite('someone@example.com');
    render('/org-invite#token=invite-token');
    await userEvent.click(screen.getByRole('button', { name: 'Join the organization' }));
    expect(await screen.findByText(/sent to another email address/)).toBeInTheDocument();
  });

  it('explains an invalid or used link', async () => {
    render('/org-invite#token=unknown');
    await userEvent.click(screen.getByRole('button', { name: 'Join the organization' }));
    expect(await screen.findByText(/invalid, already used or expired/)).toBeInTheDocument();
  });

  it('asks to reopen the email link when the fragment has no token', () => {
    render('/org-invite');
    expect(screen.getByText(/This link is incomplete/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Join the organization' })).not.toBeInTheDocument();
  });
});
