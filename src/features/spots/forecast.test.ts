import { describe, expect, it } from 'vitest';
import { currentHourIndex, dailyOutlook, nextHours, sizeBand, waveHeight } from './forecast';
import type { IForecastHour } from '@/shared/types/spot';

function hour(time: string, overrides: Partial<IForecastHour> = {}): IForecastHour {
  return {
    time,
    waveHeightM: 1,
    wavePeriodS: 10,
    waveDirectionDeg: 280,
    swellHeightM: 0.8,
    swellPeriodS: 11,
    swellDirectionDeg: 290,
    windSpeedKmh: 12,
    windGustsKmh: 20,
    windDirectionDeg: 90,
    seaLevelHeightM: 0.4,
    seaSurfaceTemperatureC: 16,
    ...overrides,
  };
}

describe('forecast helpers', () => {
  const hours = [hour('2026-07-01T21:00:00.000Z', { waveHeightM: 0.5 }), hour('2026-07-01T22:00:00.000Z', { waveHeightM: 2 }), hour('2026-07-01T23:00:00.000Z', { waveHeightM: null, swellHeightM: 1.2 })];

  it('finds the current hour and the next ones', () => {
    expect(currentHourIndex(hours, new Date('2026-07-01T22:30:00.000Z'))).toBe(1);
    expect(nextHours(hours, new Date('2026-07-01T22:30:00.000Z'), 5)).toHaveLength(2);
  });

  it('falls back to the swell height when the wave height is missing', () => {
    expect(waveHeight(hours[2] as IForecastHour)).toBe(1.2);
  });

  it('groups days in the spot time zone (Paris is UTC+2 in July)', () => {
    const days = dailyOutlook(hours, 'Europe/Paris');
    expect(days.map((day) => day.date)).toEqual(['2026-07-01', '2026-07-02']);
    expect(days[1]).toMatchObject({ minWaveM: 1.2, maxWaveM: 2, maxWindKmh: 12 });
  });

  it('bands wave sizes', () => {
    expect([sizeBand(null), sizeBand(0.5), sizeBand(1.5), sizeBand(2.5)]).toEqual([0, 1, 2, 3]);
  });
});
