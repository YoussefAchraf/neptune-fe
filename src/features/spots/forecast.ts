/**
 * LAYER    features/<name>  (pure helpers, unit-tested)
 * ROLE     Shapes the hourly forecast for the UI: the current hour, the next N hours, a per-day outlook in
 *          the spot's time zone, and a 0-3 "size" band for the hourly swell bars. Null values stay null.
 */
import { zonedParts } from '@/shared/lib/format';
import type { IForecastHour } from '@/shared/types/spot';

export function currentHourIndex(hours: readonly IForecastHour[], now: Date): number {
  const hourStart = Math.floor(now.getTime() / 3_600_000) * 3_600_000;
  const index = hours.findIndex((hour) => new Date(hour.time).getTime() >= hourStart);
  return index < 0 ? Math.max(0, hours.length - 1) : index;
}

export function nextHours(hours: readonly IForecastHour[], now: Date, count: number): IForecastHour[] {
  const start = currentHourIndex(hours, now);
  return hours.slice(start, start + count);
}

/** Wave height of an hour: total sea state first, swell as fallback. */
export function waveHeight(hour: IForecastHour): number | null {
  return hour.waveHeightM ?? hour.swellHeightM;
}

export interface IDayOutlook {
  date: string;
  firstTime: string;
  minWaveM: number | null;
  maxWaveM: number | null;
  maxWindKmh: number | null;
  maxGustKmh: number | null;
  waterC: number | null;
  windDirectionDeg: number | null;
}

function extreme(values: (number | null)[], pick: (a: number, b: number) => number): number | null {
  const present = values.filter((value): value is number => value !== null);
  return present.length ? present.reduce((a, b) => pick(a, b)) : null;
}

export function dailyOutlook(hours: readonly IForecastHour[], timeZone: string): IDayOutlook[] {
  const days = new Map<string, IForecastHour[]>();
  for (const hour of hours) {
    const { date } = zonedParts(hour.time, timeZone);
    const bucket = days.get(date);
    if (bucket) bucket.push(hour);
    else days.set(date, [hour]);
  }
  return [...days.entries()].map(([date, items]) => {
    const temps = items.map((item) => item.seaSurfaceTemperatureC).filter((value): value is number => value !== null);
    const middle = items[Math.floor(items.length / 2)] ?? items[0];
    return {
      date,
      firstTime: (items[0] as IForecastHour).time,
      minWaveM: extreme(items.map(waveHeight), Math.min),
      maxWaveM: extreme(items.map(waveHeight), Math.max),
      maxWindKmh: extreme(items.map((item) => item.windSpeedKmh), Math.max),
      maxGustKmh: extreme(items.map((item) => item.windGustsKmh), Math.max),
      waterC: temps.length ? temps.reduce((sum, value) => sum + value, 0) / temps.length : null,
      windDirectionDeg: middle?.windDirectionDeg ?? null,
    };
  });
}

/** 0 flat, 1 small (< 0.8 m), 2 medium (< 1.8 m), 3 big. */
export function sizeBand(heightM: number | null): 0 | 1 | 2 | 3 {
  if (heightM === null || heightM < 0.3) return 0;
  if (heightM < 0.8) return 1;
  if (heightM < 1.8) return 2;
  return 3;
}
