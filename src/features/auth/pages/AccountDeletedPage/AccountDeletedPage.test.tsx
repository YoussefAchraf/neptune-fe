import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import AccountDeletedPage from './AccountDeletedPage';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('AccountDeletedPage', () => {
  it('explains what happens after a deletion request', () => {
    renderWithProviders(<AccountDeletedPage />, { route: '/account-deleted' });
    expect(screen.getByRole('heading', { level: 1, name: 'Your account is being deleted' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'What happens next' }).children).toHaveLength(4);
    expect(screen.getByRole('link', { name: 'Back to the home page' })).toHaveAttribute('href', '/');
  });
});
