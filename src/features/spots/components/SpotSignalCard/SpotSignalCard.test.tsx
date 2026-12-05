import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SpotSignalCard } from './SpotSignalCard';
import { dataDb, makeTestSignal, TEST_SPOT } from '@/test/handlers/dataHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

const renderCard = (): void => {
  renderWithProviders(<SpotSignalCard spotId={TEST_SPOT.id} timeZone={TEST_SPOT.timezone} />);
};

describe('SpotSignalCard', () => {
  it('says nothing was reported recently and hides health figures when the feature is off', async () => {
    renderCard();
    expect(await screen.findByText('No pollution reported in the last 72 h')).toBeInTheDocument();
    expect(screen.queryByText(/Symptoms reported/)).not.toBeInTheDocument();
    expect(screen.getByText(/not an official bathing-water test/)).toBeInTheDocument();
  });

  it('warns about recent reports and shows the 30-day figures', async () => {
    dataDb.signal = makeTestSignal({ recentReports: 2, latestReportAt: '2026-07-01T08:00:00.000Z', sessions: 9, pollutionReports: 4, types: { debris: 3, chemical: 1, bacteriological: 0 } });
    renderCard();
    expect(await screen.findByText('2 pollution reports in the last 72 h')).toBeInTheDocument();
    expect(screen.getByText(/Latest report:/)).toBeInTheDocument();
    expect(screen.getByText('Last 30 days')).toBeInTheDocument();
    expect(screen.getByText('Sessions logged').parentElement).toHaveTextContent('9');
    expect(screen.getByText('Debris').parentElement).toHaveTextContent('3');
  });

  it('keeps symptoms hidden below the privacy threshold', async () => {
    dataDb.signal = makeTestSignal({ health: { minGroupSize: 5, suppressed: true } });
    renderCard();
    expect(await screen.findByText(/at least 5 surfers have checked in/)).toBeInTheDocument();
  });

  it('shows symptom shares when enough check-ins exist', async () => {
    dataDb.signal = makeTestSignal({ health: { minGroupSize: 5, suppressed: false, reports: 8, otitis: 2, gastroenteritis: 0, skinIrritation: 1, none: 5 } });
    renderCard();
    expect(await screen.findByText('Based on 8 anonymous check-ins')).toBeInTheDocument();
    expect(screen.getByText('Ear infection').parentElement).toHaveTextContent('25 %');
  });
});
