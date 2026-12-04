import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import OrgBillingPage from './OrgBillingPage';
import { OrgShell } from '../../components/OrgShell/OrgShell';
import { browserNavigation } from '@/shared/lib/browserNavigation';
import type { ICurrentUser, OrgRole } from '@/shared/types/user';
import { authDb, signInAs } from '@/test/handlers/authHandlers';
import { addMembership, makeTestOrganization } from '@/test/handlers/organizationHandlers';
import { billingDb, makeBilling } from '@/test/handlers/orgBillingHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

function renderBilling(orgRole: OrgRole, route = '/org/surfrider/billing'): void {
  const user = authDb.users[0] as ICurrentUser;
  addMembership(user, orgRole, makeTestOrganization({ plan: billingDb.view.plan }));
  signInAs(user);
  renderWithProviders(
    <Routes>
      <Route path="/org/:orgSlug" element={<OrgShell />}>
        <Route path="/org/:orgSlug/billing" element={<OrgBillingPage />} />
      </Route>
    </Routes>,
    { route, user },
  );
}

describe('OrgBillingPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lets an admin choose a plan and leaves for the checkout page', async () => {
    const assign = vi.spyOn(browserNavigation, 'assign').mockImplementation(() => undefined);
    renderBilling('admin');
    expect(await screen.findByText('Test mode')).toBeInTheDocument();
    expect(screen.getByText('2 of 5 used')).toBeInTheDocument();
    expect(screen.getByText('Up to 1 region')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Billing' })).toHaveAttribute('href', '/org/surfrider/billing');
    await userEvent.click(screen.getByRole('button', { name: 'Choose Enterprise' }));
    await waitFor(() => expect(assign).toHaveBeenCalledWith('https://checkout.example.test/enterprise'));
    expect(billingDb.calls).toEqual(['checkout:enterprise']);
  });

  it('shows analysts the offers without actions', async () => {
    renderBilling('analyst');
    expect(await screen.findByRole('heading', { name: 'Enterprise' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Choose/ })).not.toBeInTheDocument();
    expect(screen.getByText('Only organization admins can change the plan.')).toBeInTheDocument();
  });

  it('opens the portal once subscribed and confirms a returning checkout', async () => {
    billingDb.view = makeBilling({ plan: 'enterprise', subscriptionStatus: 'active', hasBillingAccount: true, provider: 'stripe', seats: { used: 2, limit: 25 }, regionLimit: 10 });
    const assign = vi.spyOn(browserNavigation, 'assign').mockImplementation(() => undefined);
    renderBilling('admin', '/org/surfrider/billing?checkout=success');
    expect(await screen.findByText('Subscription confirmed')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.queryByText('Test mode')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Choose/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Manage billing' }));
    await waitFor(() => expect(assign).toHaveBeenCalledWith('https://portal.example.test/session'));
  });

  it('warns when the payment is overdue or the subscription ended', async () => {
    billingDb.view = makeBilling({ subscriptionStatus: 'canceled', hasBillingAccount: true, dataAccess: false });
    renderBilling('admin', '/org/surfrider/billing?checkout=canceled');
    expect(await screen.findByText('Dashboard and exports paused')).toBeInTheDocument();
    expect(screen.getByText('Checkout canceled')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Choose Pro' })).toBeInTheDocument();
  });

  it('tells an NGO organization that it is never billed', async () => {
    billingDb.view = makeBilling({ plan: 'ngo_free', offers: [], seats: { used: 1, limit: 25 }, regionLimit: null });
    renderBilling('admin');
    expect(await screen.findByText('Granted by Neptune')).toBeInTheDocument();
    expect(screen.getByText('Every region')).toBeInTheDocument();
    expect(screen.queryByText('Choose a plan')).not.toBeInTheDocument();
  });
});
