import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import OrgDashboardPage from './OrgDashboardPage';
import { analyticsApi } from '../../api/analyticsApi';
import { OrgShell } from '../../components/OrgShell/OrgShell';
import type { ICurrentUser } from '@/shared/types/user';
import { authDb, signInAs } from '@/test/handlers/authHandlers';
import { analyticsDb } from '@/test/handlers/orgAnalyticsHandlers';
import { addMembership } from '@/test/handlers/organizationHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';
import { server } from '@/test/server';

vi.mock('../../components/ActivityMap/useActivityMap', () => ({ useActivityMap: () => ({ current: null }) }));

function renderDashboard(): ICurrentUser {
  const user = authDb.users[0] as ICurrentUser;
  addMembership(user, 'analyst');
  signInAs(user);
  renderWithProviders(
    <Routes>
      <Route path="/org/:orgSlug" element={<OrgShell />}>
        <Route index element={<OrgDashboardPage />} />
      </Route>
    </Routes>,
    { route: '/org/surfrider', user },
  );
  return user;
}

describe('OrgDashboardPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 4, 10, 0, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the key numbers, crowd, spots, months, products, pollution and health of the last 12 months', async () => {
    renderDashboard();
    const stats = await screen.findByRole('list', { name: 'Key numbers' });
    expect(within(stats).getByText('42')).toBeInTheDocument();
    expect(within(stats).getByText('52.5')).toBeInTheDocument();
    expect(screen.getByText('Not reported')).toBeInTheDocument();
    const spots = await screen.findByRole('table', { name: 'Most active spots' });
    expect(within(spots).getByRole('rowheader', { name: /La Gravière/ })).toBeInTheDocument();
    expect(await screen.findByRole('img', { name: /Products used/ })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /By level/ })).toBeInTheDocument();
    expect(await screen.findByText('Hidden: fewer than 5 reports')).toBeInTheDocument();
    expect(analyticsDb.calls).toContain('summary?from=2025-12-04&to=2026-12-05');
  });

  it('filters by spot and by a preset period', async () => {
    renderDashboard();
    await screen.findByRole('list', { name: 'Key numbers' });
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Spot' }), 'Grande Plage (Biarritz)');
    await waitFor(() => expect(analyticsDb.calls).toContain('summary?from=2025-12-04&to=2026-12-05&spotId=00000000-0000-4000-8000-00000000b002'));
    await userEvent.click(screen.getByRole('button', { name: 'Last 30 days' }));
    await waitFor(() => expect(analyticsDb.calls.some((call) => call.startsWith('summary?from=2026-11-04&to=2026-12-05'))).toBe(true));
  });

  it('refuses a range over 2 years without calling the API', async () => {
    renderDashboard();
    await screen.findByRole('list', { name: 'Key numbers' });
    const before = analyticsDb.calls.length;
    const from = screen.getByLabelText('From');
    await userEvent.clear(from);
    await userEvent.type(from, '2020-01-01');
    expect(await screen.findByText('Choose an end date after the start date, within 2 years.')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Key numbers' })).not.toBeInTheDocument();
    expect(analyticsDb.calls.filter((call) => call.includes('from=2020-01-01'))).toEqual([]);
    expect(analyticsDb.calls.length).toBeGreaterThanOrEqual(before);
  });

  it('says so when no session matches', async () => {
    analyticsDb.fixture.summary = { ...analyticsDb.fixture.summary, sessions: 0 };
    renderDashboard();
    expect(await screen.findByText('No sessions in this period')).toBeInTheDocument();
  });

  it('downloads the CSV and the GeoJSON exports for the selected period', async () => {
    const createObjectURL = vi.fn(() => 'blob:export');
    const revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    const exportSessions = vi.spyOn(analyticsApi, 'exportSessions').mockResolvedValue(new Blob(['a,b\n']));
    renderDashboard();
    const range = { from: '2025-12-04', to: '2026-12-05' };
    await userEvent.click(await screen.findByRole('button', { name: 'Download CSV' }));
    await waitFor(() => expect(exportSessions).toHaveBeenCalledWith('surfrider', 'csv', range));
    await userEvent.click(screen.getByRole('button', { name: 'Download GeoJSON' }));
    await waitFor(() => expect(exportSessions).toHaveBeenCalledWith('surfrider', 'geojson', range));
    await waitFor(() => expect(click).toHaveBeenCalledTimes(2));
    click.mockRestore();
    exportSessions.mockRestore();
  });

  it('shows a chart as a data table on request', async () => {
    renderDashboard();
    await screen.findByRole('img', { name: /Products used/ });
    const figure = screen.getByRole('img', { name: /Products used/ }).closest('figure') as HTMLElement;
    await userEvent.click(within(figure).getByRole('button', { name: 'Show data' }));
    const table = within(figure).getByRole('table', { name: 'Products used' });
    expect(within(table).getByRole('rowheader', { name: 'Sunscreen' })).toBeInTheDocument();
    expect(within(table).getByText('25')).toBeInTheDocument();
  });
});

describe('OrgDashboardPage with a canceled subscription', () => {
  it('shows one paused state linking to billing', async () => {
    server.use(http.get('/api/v1/orgs/:slug/analytics/:section', () => HttpResponse.json({ error: 'canceled', code: 'SUBSCRIPTION_INACTIVE' }, { status: 402 })));
    renderDashboard();
    expect(await screen.findByText('Dashboard paused')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to billing' })).toHaveAttribute('href', '/org/surfrider/billing');
    expect(screen.queryByRole('button', { name: 'Download CSV' })).not.toBeInTheDocument();
  });
});
