import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { OrgShell } from './OrgShell';
import OrgMembersPage from '../../pages/OrgMembersPage/OrgMembersPage';
import OrgOverviewPage from '../../pages/OrgOverviewPage/OrgOverviewPage';
import type { ICurrentUser, OrgRole } from '@/shared/types/user';
import { authDb, makeTestUser, signInAs } from '@/test/handlers/authHandlers';
import { addMembership, makeTestOrganization, orgDb } from '@/test/handlers/organizationHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

const ANALYST = makeTestUser({ id: '00000000-0000-4000-8000-0000000000d1', email: 'dave@example.com', displayName: 'Dave' });

function renderAs(user: ICurrentUser, route: string): void {
  if (!authDb.users.some((row) => row.id === user.id)) authDb.users.push(user);
  signInAs(user);
  renderWithProviders(
    <Routes>
      <Route path="/org/:orgSlug" element={<OrgShell />}>
        <Route index element={<OrgOverviewPage />} />
        <Route path="/org/:orgSlug/members" element={<OrgMembersPage />} />
      </Route>
    </Routes>,
    { route, user },
  );
}

function member(role: OrgRole): ICurrentUser {
  const user = authDb.users[0] as ICurrentUser;
  addMembership(user, role);
  return user;
}

describe('OrgShell and overview', () => {
  it('shows the organization, plan, seats and regions to a member', async () => {
    renderAs(member('admin'), '/org/surfrider');
    expect(await screen.findByRole('heading', { level: 1, name: 'Surfrider' })).toBeInTheDocument();
    expect(screen.getByText('Pro plan - you are Admin')).toBeInTheDocument();
    expect(screen.getByText('1 of 5 used')).toBeInTheDocument();
    expect(screen.getByText('FR - 64')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Members' })).toHaveAttribute('href', '/org/surfrider/members');
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/org/surfrider');
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/org/surfrider/about');
  });

  it('answers "not found" to someone outside the organization', async () => {
    orgDb.organizations.push(makeTestOrganization());
    renderAs(authDb.users[0] as ICurrentUser, '/org/surfrider');
    expect(await screen.findByText('Organization not found')).toBeInTheDocument();
  });
});

describe('OrgMembersPage', () => {
  it('lets an admin invite, and shows the seat limit error', async () => {
    const admin = member('admin');
    const organization = orgDb.organizations[0];
    if (organization) organization.seats.limit = 2;
    renderAs(admin, '/org/surfrider/members');
    const email = await screen.findByLabelText('Email address');
    await userEvent.type(email, 'new@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Send the invite' }));
    expect(await screen.findByText('new@example.com')).toBeInTheDocument();
    expect(orgDb.calls).toContain('invite:new@example.com:en');

    await userEvent.type(screen.getByLabelText('Email address'), 'more@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Send the invite' }));
    expect(await screen.findByText(/no seat left for its plan/)).toBeInTheDocument();
  });

  it('revokes a pending invite and removes a member after confirmation', async () => {
    const admin = member('admin');
    addMembership(ANALYST, 'analyst');
    authDb.users.push(ANALYST);
    orgDb.invites.push({ id: '00000000-0000-4000-8000-0000000000e1', organizationId: orgDb.organizations[0]?.id ?? '', email: 'p@example.com', orgRole: 'analyst',
      expiresAt: '2026-01-09T00:00:00.000Z', createdAt: '2026-01-02T00:00:00.000Z', token: 't' });
    renderAs(admin, '/org/surfrider/members');
    const pending = await screen.findByRole('list', { name: 'Pending invites' });
    await userEvent.click(within(pending).getByRole('button', { name: 'Revoke' }));
    expect(await screen.findByText('No pending invite.')).toBeInTheDocument();

    const members = screen.getByRole('list', { name: 'Organization members' });
    const daveRow = within(members).getByText('Dave').closest('li') as HTMLElement;
    await userEvent.click(within(daveRow).getByRole('button', { name: 'Remove' }));
    const dialog = await screen.findByRole('dialog', { name: 'Remove Dave?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Remove' }));
    await waitFor(() => expect(within(members).queryByText('Dave')).not.toBeInTheDocument());
    expect(orgDb.calls).toContain(`remove:${ANALYST.id}`);
  });

  it('shows an analyst the list without management controls', async () => {
    renderAs(member('analyst'), '/org/surfrider/members');
    expect(await screen.findByRole('list', { name: 'Organization members' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Email address')).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Role of/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Leave' })).toBeInTheDocument();
  });

  it('explains the last-admin rule when an admin tries to step down', async () => {
    const admin = member('admin');
    renderAs(admin, '/org/surfrider/members');
    await userEvent.selectOptions(await screen.findByLabelText(`Role of ${admin.displayName}`), 'analyst');
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(orgDb.calls.some((call) => call.startsWith('role:'))).toBe(false);
  });
});
