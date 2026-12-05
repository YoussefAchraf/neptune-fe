import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { HealthConsentPanel } from './HealthConsentPanel';
import { authDb, signInAs } from '@/test/handlers/authHandlers';
import { healthDb } from '@/test/handlers/healthHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

function renderPanel(consented: boolean): void {
  authDb.users = authDb.users.map((user, index) => (index === 0 ? { ...user, healthConsent: consented } : user));
  signInAs(authDb.users[0]);
  renderWithProviders(
    <Routes>
      <Route>
        <Route path="/account" element={<HealthConsentPanel />} />
      </Route>
    </Routes>,
    { route: '/account', user: authDb.users[0] },
  );
}

describe('HealthConsentPanel', () => {
  it('withdraws consent only after the deletion is confirmed', async () => {
    healthDb.enabled = true;
    renderPanel(true);
    await userEvent.click(await screen.findByRole('button', { name: 'Withdraw consent' }));
    const dialog = await screen.findByRole('dialog', { name: 'Withdraw your health consent?' });
    expect(dialog).toHaveTextContent('Every health answer you gave will be deleted');
    await userEvent.click(screen.getByRole('button', { name: 'Withdraw and delete' }));
    expect(await screen.findByRole('button', { name: 'I agree' })).toBeInTheDocument();
    expect(healthDb.consentCalls).toEqual(['withdraw']);
  });

  it('renders nothing when the health feature is off', async () => {
    renderPanel(false);
    await screen.findByText((_, node) => node?.tagName === 'BODY');
    expect(screen.queryByRole('button', { name: 'I agree' })).not.toBeInTheDocument();
  });
});
