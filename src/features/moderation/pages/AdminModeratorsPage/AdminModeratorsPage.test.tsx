import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import AdminModeratorsPage from './AdminModeratorsPage';
import { makeTestUser, signInAs } from '@/test/handlers/authHandlers';
import { moderationDb } from '@/test/handlers/moderationHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

function renderPage(): void {
  const user = makeTestUser({ platformRole: 'super_admin' });
  signInAs(user);
  renderWithProviders(<AdminModeratorsPage />, { route: '/admin/moderators', user });
}

describe('AdminModeratorsPage', () => {
  it('makes a user moderator of regions, then removes the role', async () => {
    renderPage();
    expect(await screen.findByText('No moderator yet')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/Email of the account/), 'lea@example.com');
    const regions = screen.getByLabelText(/^Regions/);
    await userEvent.type(regions, 'fr-64; es');
    expect(screen.getByText('Use COUNTRY-AREA, e.g. FR-64 or ES-*')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Make moderator' })).toBeDisabled();
    await userEvent.clear(regions);
    await userEvent.type(regions, 'fr-64, es-*');
    await userEvent.click(screen.getByRole('button', { name: 'Make moderator' }));
    const row = (await screen.findByText('lea@example.com')).closest('li') as HTMLElement;
    expect(within(row).getByText('FR-64, ES-*')).toBeInTheDocument();
    expect(moderationDb.calls).toEqual(['moderator:add:lea@example.com']);

    await userEvent.click(within(row).getByRole('button', { name: 'Remove' }));
    await waitFor(() => expect(screen.getByText('No moderator yet')).toBeInTheDocument());
    expect(moderationDb.calls).toContain('moderator:regions:user-1:0');
  });

  it('shows the API error for an unknown email', async () => {
    renderPage();
    await userEvent.type(await screen.findByLabelText(/Email of the account/), 'nobody@example.com');
    await userEvent.type(screen.getByLabelText(/^Regions/), 'FR-64');
    await userEvent.click(screen.getByRole('button', { name: 'Make moderator' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});
