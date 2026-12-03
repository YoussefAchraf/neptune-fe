import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import HomePage from './HomePage';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('HomePage (static content, no server data)', () => {
  it('shows the product name, tagline and introduction', () => {
    renderWithProviders(<HomePage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Neptune' })).toBeInTheDocument();
    expect(screen.getByText('Check the waves. Log your session. Protect the ocean.')).toBeInTheDocument();
  });

  it('lists the three pillars under an accessible section heading', () => {
    renderWithProviders(<HomePage />);
    const section = screen.getByRole('region', { name: 'What Neptune does' });
    const items = within(section).getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(within(section).getByRole('heading', { level: 3, name: 'A 45-second logbook' })).toBeInTheDocument();
  });

  it('sets the document title from the app name and tagline', async () => {
    renderWithProviders(<HomePage />);
    await waitFor(() => expect(document.title).toBe('Neptune - Check the waves. Log your session. Protect the ocean.'));
  });
});
