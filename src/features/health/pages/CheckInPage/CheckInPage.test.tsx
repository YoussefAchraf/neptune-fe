import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import CheckInPage from './CheckInPage';
import { CheckInBanner } from '../../components/CheckInBanner/CheckInBanner';
import { nextSymptoms } from '../../components/CheckInForm/CheckInForm';
import { authDb, signInAs } from '@/test/handlers/authHandlers';
import { HEALTH_CONSENT_VERSION, healthDb } from '@/test/handlers/healthHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

const PENDING = {
  surfSessionId: '00000000-0000-4000-8000-0000000000a1',
  spotId: '00000000-0000-4000-8000-0000000000b1',
  spotName: 'La Cote des Basques',
  startedAt: '2026-07-01T08:00:00.000Z',
  endedAt: '2026-07-01T09:30:00.000Z',
};

function consent(value: boolean): void {
  authDb.users = authDb.users.map((user, index) => (index === 0 ? { ...user, healthConsent: value } : user));
  signInAs(authDb.users[0]);
}

function renderPage(route = '/check-in'): void {
  renderWithProviders(
    <Routes>
      <Route>
        <Route path="/check-in" element={<CheckInPage />} />
        <Route path="/map" element={<CheckInBanner />} />
      </Route>
    </Routes>,
    { route, user: authDb.users[0] },
  );
}

describe('nextSymptoms', () => {
  it('makes "none" exclusive, the last click winning', () => {
    expect(nextSymptoms(['otitis'], ['otitis', 'none'])).toEqual(['none']);
    expect(nextSymptoms(['none'], ['none', 'otitis'])).toEqual(['otitis']);
    expect(nextSymptoms(['otitis'], ['otitis', 'skin_irritation'])).toEqual(['otitis', 'skin_irritation']);
  });
});

describe('CheckInPage', () => {
  it('says the feature is off when the backend reports it off', async () => {
    consent(false);
    renderPage();
    expect(await screen.findByText('Health check-ins are not available')).toBeInTheDocument();
  });

  it('asks for explicit consent, then shows the pending check-ins', async () => {
    healthDb.enabled = true;
    healthDb.pending = [PENDING];
    consent(false);
    renderPage();
    const agree = await screen.findByRole('button', { name: 'I agree' });
    expect(agree).toBeDisabled();
    await userEvent.click(screen.getByRole('checkbox', { name: /I agree to share/ }));
    await userEvent.click(agree);
    expect(await screen.findByText(/How did you feel after your session at La Cote des Basques/)).toBeInTheDocument();
    expect(healthDb.consentCalls).toEqual([`grant:${HEALTH_CONSENT_VERSION}`]);
  });

  it('sends a check-in, "No symptoms" clearing the others', async () => {
    healthDb.enabled = true;
    healthDb.pending = [PENDING];
    consent(true);
    renderPage();
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Ear infection (otitis)' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'No symptoms' }));
    expect(screen.getByRole('checkbox', { name: 'Ear infection (otitis)' })).not.toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: 'Send my answer' }));
    expect(await screen.findByText('All done')).toBeInTheDocument();
    expect(healthDb.checkIns).toEqual([{ surfSessionId: PENDING.surfSessionId, symptoms: ['none'] }]);
  });

});

describe('CheckInBanner', () => {
  it('invites to answer when check-ins are waiting', async () => {
    healthDb.enabled = true;
    healthDb.pending = [PENDING];
    consent(true);
    renderPage('/map');
    const title = await screen.findByText('1 health check-in is waiting');
    const banner = title.closest('[role="status"]') as HTMLElement;
    expect(within(banner).getByRole('link', { name: 'Answer' })).toHaveAttribute('href', '/check-in');
  });

  it('stays hidden without consent', async () => {
    healthDb.enabled = true;
    healthDb.pending = [PENDING];
    consent(false);
    renderPage('/map');
        await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
    expect(screen.queryByText(/check-ins? (is|are) waiting/)).not.toBeInTheDocument();
  });
});
