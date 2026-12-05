import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AccountDataPanel } from './AccountDataPanel';
import { accountApi } from '../../api/accountApi';
import type { ICurrentUser } from '@/shared/types/user';
import { authDb, signInAs, TEST_PASSWORD } from '@/test/handlers/authHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';
import { server } from '@/test/server';

function renderPanel(): void {
  const user = authDb.users[0] as ICurrentUser;
  signInAs(user);
  renderWithProviders(
    <Routes>
      <Route path="/account" element={<AccountDataPanel />} />
      <Route path="/account-deleted" element={<p>Deleted page</p>} />
    </Routes>,
    { route: '/account', user },
  );
}

const deletion = (calls: string[]) =>
  http.post('/api/v1/account/deletion', async ({ request }) => {
    const { password } = (await request.json()) as { password: string };
    calls.push(password);
    if (password !== TEST_PASSWORD) return HttpResponse.json({ error: 'Invalid', code: 'VALIDATION_FAILED', details: { fields: { password: 'validation.currentPassword' } } }, { status: 422 });
    return HttpResponse.json({ status: 'accepted' }, { status: 202 });
  });

describe('AccountDataPanel', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('downloads the export file', async () => {
    const exportData = vi.spyOn(accountApi, 'exportData').mockResolvedValue(new Blob(['{}'], { type: 'application/json' }));
    Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:export'), revokeObjectURL: vi.fn() });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    renderPanel();
    await userEvent.click(screen.getByRole('button', { name: 'Download my data' }));
    await waitFor(() => expect(click).toHaveBeenCalledTimes(1));
    expect(exportData).toHaveBeenCalledTimes(1);
  });

  it('enables deletion only with the password and the typed word, then opens the explanation page', async () => {
    const calls: string[] = [];
    server.use(deletion(calls));
    renderPanel();
    const submit = screen.getByRole('button', { name: 'Delete my account' });
    expect(submit).toBeDisabled();
    await userEvent.type(screen.getByLabelText('Your password'), 'wrong-password');
    await userEvent.type(screen.getByLabelText('Type DELETE to confirm'), 'delete');
    expect(submit).toBeEnabled();
    await userEvent.click(submit);
    expect(await screen.findByText('Your current password is not correct.')).toBeInTheDocument();
    expect(screen.getByLabelText('Your password')).toHaveValue('');

    await userEvent.type(screen.getByLabelText('Your password'), TEST_PASSWORD);
    await userEvent.click(submit);
    expect(await screen.findByText('Deleted page')).toBeInTheDocument();
    expect(calls).toEqual(['wrong-password', TEST_PASSWORD]);
  });

  it('explains the last-admin rule', async () => {
    server.use(http.post('/api/v1/account/deletion', () => HttpResponse.json({ error: 'Conflict', code: 'CONFLICT' }, { status: 409 })));
    renderPanel();
    await userEvent.type(screen.getByLabelText('Your password'), TEST_PASSWORD);
    await userEvent.type(screen.getByLabelText('Type DELETE to confirm'), 'DELETE');
    await userEvent.click(screen.getByRole('button', { name: 'Delete my account' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('You are the only admin of your organization.');
  });
});
