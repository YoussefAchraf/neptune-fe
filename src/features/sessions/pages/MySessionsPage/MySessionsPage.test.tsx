import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import MySessionsPage from './MySessionsPage';
import { dataDb, makeTestSession, TEST_SPOT } from '@/test/handlers/dataHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('MySessionsPage', () => {
  it('invites to log a first session when there is none', async () => {
    renderWithProviders(<MySessionsPage />);
    expect(await screen.findByText('No session yet')).toBeInTheDocument();
  });

  it('lists sessions by month with the spot name, duration and pollution', async () => {
    dataDb.sessions = [makeTestSession()];
    renderWithProviders(<MySessionsPage />);
    expect(await screen.findByText(TEST_SPOT.name)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /July 2026/i })).toBeInTheDocument();
    expect(screen.getByText('1 h 30')).toBeInTheDocument();
    expect(screen.getByText('Low')).toBeInTheDocument();
  });
});
