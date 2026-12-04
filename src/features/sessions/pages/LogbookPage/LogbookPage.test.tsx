import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import LogbookPage from './LogbookPage';
import { logbookView } from './useLogbookPage';
import { dataDb, makeTestSession, TEST_SPOT } from '@/test/handlers/dataHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('LogbookPage', () => {
  it('invites to log a first session when the logbook is empty', async () => {
    renderWithProviders(<LogbookPage />);
    expect(await screen.findByText('No session yet')).toBeInTheDocument();
  });

  it('shows my totals, favourite spot, the monthly chart and the latest sessions', async () => {
    dataDb.sessions = [makeTestSession(), makeTestSession({ id: '20000000-0000-4000-8000-000000000002', pollutionLevel: 'none', pollutionTypes: [] })];
    renderWithProviders(<LogbookPage />);
    const stats = await screen.findByRole('list', { name: 'My numbers' });
    expect(stats).toHaveTextContent('2Sessions');
    expect(stats).toHaveTextContent('3Hours in the water');
    expect(stats).toHaveTextContent('1Spots surfed');
    expect(screen.getByText(TEST_SPOT.name, { selector: 'strong' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Sessions per month/ })).toBeInTheDocument();
    expect(await screen.findAllByRole('link', { name: new RegExp(TEST_SPOT.name) })).toHaveLength(2);
    expect(screen.getByText(/All your sessions so far were in the bathing season/)).toBeInTheDocument();
  });

  it('shows what I logged outside the bathing season', async () => {
    dataDb.sessions = [makeTestSession(), makeTestSession({ id: '20000000-0000-4000-8000-000000000002', startedAt: '2026-11-02T08:00:00.000Z', endedAt: '2026-11-02T10:00:00.000Z', durationMinutes: 120 })];
    renderWithProviders(<LogbookPage />);
    const card = await screen.findByRole('region', { name: 'Outside the bathing season' });
    expect(card).toHaveTextContent('You logged 1 session and 2 h in the water outside the bathing season');
    expect(screen.getByText('Share of my sessions').parentElement).toHaveTextContent('50 %');
  });
});

describe('logbookView', () => {
  it('formats hours and takes the last month as the current one', () => {
    const view = logbookView({ sessions: 3, minutes: 150, spots: 2, pollutionReports: 1, offSeasonSessions: 1, offSeasonMinutes: 90, firstSessionAt: null, favoriteSpot: null, recent: [],
      byMonth: [{ month: '2026-11', sessions: 1, minutes: 30 }, { month: '2026-12', sessions: 2, minutes: 120 }] }, 'en');
    expect(view.stats.map((stat) => stat.value)).toEqual(['3', '2.5', '2', '1']);
    expect(view.months[1]).toMatchObject({ id: '2026-12', sessions: 2, hours: '2' });
    expect(view.thisMonth).toBe(2);
    expect(view.offSeason).toEqual({ sessions: 1, hours: '1.5', share: '33' });
  });
});
