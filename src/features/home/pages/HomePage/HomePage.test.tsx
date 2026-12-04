import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import HomePage from './HomePage';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('HomePage (landing, static content)', () => {
  it('shows the hero with its calls to action', () => {
    renderWithProviders(<HomePage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Check the waves. Log your session. Protect the coast.' })).toBeInTheDocument();
    for (const link of screen.getAllByRole('link', { name: 'Get started' })) expect(link).toHaveAttribute('href', '/register');
    for (const link of screen.getAllByRole('link', { name: 'Open the map' })) expect(link).toHaveAttribute('href', '/map');
  });

  it('explains how it works in three numbered steps under #how', () => {
    renderWithProviders(<HomePage />);
    const section = screen.getByRole('region', { name: 'From forecast to logbook in three steps' });
    expect(section).toHaveAttribute('id', 'how');
    expect(within(section).getByRole('heading', { level: 3, name: 'Log it in 45 seconds' })).toBeInTheDocument();
    expect(within(section).getByRole('heading', { level: 3, name: 'Visible pollution' })).toBeInTheDocument();
  });

  it('presents the organization offer under #organizations, marked as launching soon', () => {
    renderWithProviders(<HomePage />);
    const section = screen.getByRole('region', { name: 'Year-round coastal data, without paper forms' });
    expect(section).toHaveAttribute('id', 'organizations');
    expect(within(section).getByText('Organization portal launching soon')).toBeInTheDocument();
    expect(within(section).getAllByRole('heading', { level: 4 })).toHaveLength(3);
  });

  it('describes the whole product: figures, features (upcoming ones marked), audiences and FAQ', () => {
    renderWithProviders(<HomePage />);
    expect(within(screen.getByRole('region', { name: 'Neptune at a glance' })).getAllByRole('listitem')).toHaveLength(4);
    const features = screen.getByRole('region', { name: 'Everything for your sessions, in one place' });
    expect(within(features).getAllByRole('listitem')).toHaveLength(6);
    expect(within(features).getAllByText('Soon')).toHaveLength(2);
    expect(screen.getByRole('heading', { level: 3, name: 'Spot moderators' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Is Neptune free?/ })).toBeInTheDocument();
  });

  it('sets the document title from the app name and the hero title', async () => {
    renderWithProviders(<HomePage />);
    await waitFor(() => expect(document.title).toBe('Neptune - Check the waves. Log your session. Protect the coast.'));
  });
});
