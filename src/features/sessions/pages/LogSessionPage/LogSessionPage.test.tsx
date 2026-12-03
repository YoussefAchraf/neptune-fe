import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import LogSessionPage from './LogSessionPage';
import { dataDb, TEST_SPOT } from '@/test/handlers/dataHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

function renderPage(): void {
  renderWithProviders(
    <Routes>
      <Route path="/sessions/new" element={<LogSessionPage />} />
    </Routes>,
    { route: `/sessions/new?spot=${TEST_SPOT.id}` },
  );
}

describe('LogSessionPage (real hooks, backend simulated by MSW)', () => {
  it('preselects the spot from the URL and logs a session in one tap', async () => {
    const user = userEvent.setup();
    renderPage();
    expect(await screen.findByDisplayValue(TEST_SPOT.name)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save session' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Session logged')).toBeInTheDocument();
    expect(dataDb.posted[0]).toMatchObject({ spotId: TEST_SPOT.id, pollutionLevel: 'none', pollutionTypes: [], notes: null });
  });

  it('asks for a pollution type when pollution was seen, before calling the API', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByDisplayValue(TEST_SPOT.name);
    await user.click(screen.getByRole('radio', { name: 'Moderate' }));
    await user.click(screen.getByRole('button', { name: 'Save session' }));
    expect(await screen.findByText('Choose at least one type of pollution.')).toBeInTheDocument();
    expect(dataDb.posted).toHaveLength(0);
  });
});
