import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import OrgReportPage from './OrgReportPage';
import { reportYears } from './useOrgReportPage';
import { OrgShell } from '../../components/OrgShell/OrgShell';
import type { ICurrentUser } from '@/shared/types/user';
import { authDb, signInAs } from '@/test/handlers/authHandlers';
import { analyticsDb } from '@/test/handlers/orgAnalyticsHandlers';
import { addMembership } from '@/test/handlers/organizationHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';
import { server } from '@/test/server';

function renderReport(route = '/org/surfrider/report'): void {
  const user = authDb.users[0] as ICurrentUser;
  addMembership(user, 'analyst');
  signInAs(user);
  renderWithProviders(
    <Routes>
      <Route path="/org/:orgSlug" element={<OrgShell />}>
        <Route path="/org/:orgSlug/report" element={<OrgReportPage />} />
      </Route>
    </Routes>,
    { route, user },
  );
}

describe('OrgReportPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(Date.UTC(2026, 11, 4, 10)));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('shows the off-season shares, the season table, the spots and the health halves', async () => {
    renderReport();
    expect(await screen.findByRole('heading', { name: '2026 report - Surfrider Test' })).toBeInTheDocument();
    expect(screen.getByText('Regions: FR - 64')).toBeInTheDocument();
    expect(screen.getByText(/29 % of the sessions logged by surfers in your regions \(12 sessions, 15 h in the water\)/)).toBeInTheDocument();
    const shares = screen.getByRole('list', { name: 'Share outside the bathing season' });
    expect(shares).toHaveTextContent('60 %of pollution reports outside the season');
    const table = screen.getByRole('table', { name: 'Bathing season vs the rest of the year' });
    expect(within(within(table).getByRole('rowheader', { name: 'Hours in the water' }).closest('tr') as HTMLElement).getAllByRole('cell').map((cell) => cell.textContent)).toEqual(['45', '15']);
    expect(within(screen.getByRole('table', { name: 'Busiest off-season spots' })).getByRole('rowheader', { name: /Grande Plage/ })).toBeInTheDocument();
    expect(screen.getByText('Not shown: fewer than 5 check-ins in this period (privacy).')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Sessions per month/ })).toBeInTheDocument();
    expect(analyticsDb.calls).toContain('advocacy?year=2026');
  });

  it('changes the year and prints', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    renderReport();
    await screen.findByRole('heading', { name: '2026 report - Surfrider Test' });
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Year' }), '2024');
    await waitFor(() => expect(analyticsDb.calls).toContain('advocacy?year=2024'));
    await userEvent.click(screen.getByRole('button', { name: 'Print / Save as PDF' }));
    expect(print).toHaveBeenCalledOnce();
  });

  it('says so when nothing was logged that year', async () => {
    analyticsDb.fixture.advocacy = { ...analyticsDb.fixture.advocacy, inSeason: { ...analyticsDb.fixture.advocacy.inSeason, sessions: 0 }, offSeason: { ...analyticsDb.fixture.advocacy.offSeason, sessions: 0 } };
    renderReport();
    expect(await screen.findByText('No session logged in 2026')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('shows the paused state when the subscription ended', async () => {
    server.use(http.get('/api/v1/orgs/:slug/analytics/advocacy', () => HttpResponse.json({ error: 'canceled', code: 'SUBSCRIPTION_INACTIVE' }, { status: 402 })));
    renderReport();
    expect(await screen.findByText('Dashboard paused')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to billing' })).toHaveAttribute('href', '/org/surfrider/billing');
  });
});

describe('reportYears', () => {
  it('lists the years from now back to 2020', () => {
    expect(reportYears(new Date(Date.UTC(2022, 5, 1)))).toEqual([2022, 2021, 2020]);
  });
});
