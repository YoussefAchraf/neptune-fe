import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import LogSessionPage from './LogSessionPage';
import { emptySession } from '../../sessionSchema';
import { sessionDraftKey, writeSessionDraft } from '@/shared/lib/sessionDraftStorage';
import type { ICurrentUser } from '@/shared/types/user';
import { authDb } from '@/test/handlers/authHandlers';
import { dataDb, TEST_SPOT } from '@/test/handlers/dataHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';
import { server } from '@/test/server';

function renderPage(options: { user?: ICurrentUser; route?: string } = {}): void {
  renderWithProviders(
    <Routes>
      <Route path="/sessions/new" element={<LogSessionPage />} />
    </Routes>,
    { route: options.route ?? `/sessions/new?spot=${TEST_SPOT.id}`, user: options.user },
  );
}

const storedDraft = (user: ICurrentUser): { values: Record<string, unknown> } | null => JSON.parse(window.localStorage.getItem(sessionDraftKey(user.id)) ?? 'null') as { values: Record<string, unknown> } | null;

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

describe('LogSessionPage draft (ADR 0009)', () => {
  beforeEach(() => window.localStorage.clear());

  it('keeps the values on this device while typing, then clears them after a successful submit', async () => {
    const user = userEvent.setup();
    const me = authDb.users[0] as ICurrentUser;
    renderPage({ user: me });
    await screen.findByDisplayValue(TEST_SPOT.name);
    await user.type(screen.getByRole('textbox', { name: /Notes/ }), 'Glassy');
    await waitFor(() => expect(storedDraft(me)?.values).toMatchObject({ spotId: TEST_SPOT.id, notes: 'Glassy' }));
    expect(screen.getByText(/Draft saved on this device/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save session' }));
    await screen.findByRole('dialog');
    expect(storedDraft(me)).toBeNull();
  });

  it('restores the draft with a notice, keeps it when the submit fails, and can discard it', async () => {
    const user = userEvent.setup();
    const me = authDb.users[0] as ICurrentUser;
    writeSessionDraft(me.id, { version: 1, savedAt: '2026-12-04T08:00:00.000Z', values: { ...emptySession(TEST_SPOT.id), notes: 'Offshore wind' } });
    server.use(http.post('/api/v1/surf-sessions', () => HttpResponse.error()));
    renderPage({ user: me, route: '/sessions/new' });
    expect(await screen.findByText('Draft restored')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Offshore wind')).toBeInTheDocument();
    await screen.findByDisplayValue(TEST_SPOT.name);
    await user.click(screen.getByRole('button', { name: 'Save session' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Save session' })).toBeEnabled());
    expect(storedDraft(me)?.values).toMatchObject({ notes: 'Offshore wind' });
    expect(dataDb.posted).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: 'Discard draft' }));
    expect(storedDraft(me)).toBeNull();
    expect(screen.queryByText('Draft restored')).not.toBeInTheDocument();
    expect(screen.queryByDisplayValue('Offshore wind')).not.toBeInTheDocument();
  });

  it('never restores another user draft', async () => {
    const me = authDb.users[0] as ICurrentUser;
    writeSessionDraft('someone-else', { version: 1, savedAt: '2026-12-04T08:00:00.000Z', values: { ...emptySession(TEST_SPOT.id), notes: 'Not mine' } });
    renderPage({ user: me });
    await screen.findByDisplayValue(TEST_SPOT.name);
    expect(screen.queryByText('Draft restored')).not.toBeInTheDocument();
    expect(screen.queryByDisplayValue('Not mine')).not.toBeInTheDocument();
  });
});
