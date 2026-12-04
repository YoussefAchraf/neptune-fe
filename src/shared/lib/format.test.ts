import { describe, expect, it } from 'vitest';
import { addDays, compassPoint, formatDuration, formatMonthShort, formatNumber, isoDay, zonedParts } from './format';

describe('format helpers', () => {
  it('formats durations as hours and minutes', () => {
    expect(formatDuration(45)).toBe('45 min');
    expect(formatDuration(90)).toBe('1 h 30');
    expect(formatDuration(125)).toBe('2 h 05');
    expect(formatDuration(120)).toBe('2 h');
  });

  it('formats numbers per locale', () => {
    expect(formatNumber(1.25, 'en')).toBe('1.3');
    expect(formatNumber(1.25, 'fr')).toBe('1,3');
  });

  it('gives the local date and time of an instant in a time zone (DST aware)', () => {
    expect(zonedParts('2026-07-01T10:30:00.000Z', 'Europe/Paris')).toEqual({ date: '2026-07-01', time: '12:30' });
    expect(zonedParts('2026-01-01T10:30:00.000Z', 'Europe/Paris')).toEqual({ date: '2026-01-01', time: '11:30' });
  });

  it('maps degrees to compass points', () => {
    expect(compassPoint(0)).toBe('N');
    expect(compassPoint(44)).toBe('NE');
    expect(compassPoint(270)).toBe('W');
    expect(compassPoint(359)).toBe('N');
  });
});

describe('calendar helpers', () => {
  it('formats a UTC month bucket for an axis', () => {
    expect(formatMonthShort('2026-03', 'en')).toBe('Mar 26');
  });

  it('adds days across month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(isoDay(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
