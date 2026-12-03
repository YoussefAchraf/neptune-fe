import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { UserMenu } from './UserMenu';
import { authDb, signInAs } from '@/test/handlers/authHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('UserMenu (header slot)', () => {
  it('offers a sign-in link to a visitor', async () => {
    renderWithProviders(<UserMenu />);
    expect(await screen.findByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/sign-in');
  });

  it('shows the signed-in user (session restored by whoami) and signs out', async () => {
    signInAs();
    const user = userEvent.setup();
    renderWithProviders(<UserMenu />);
    expect(await screen.findByText('Ada')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    expect(authDb.session).toBeNull();
  });
});
