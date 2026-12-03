import { describe, expect, it } from 'vitest';
import { daysAgo, nextDay, rangeValid } from './useAdminExportsPage';

describe('export range', () => {
  it('sends the "to" day as an exclusive bound', () => {
    expect(nextDay('2026-12-31')).toBe('2027-01-01');
  });

  it('accepts up to 366 days, end after start', () => {
    expect(rangeValid('2026-01-01', '2026-12-31')).toBe(true);
    expect(rangeValid('2026-01-02', '2026-01-01')).toBe(false);
    expect(rangeValid('2025-01-01', '2026-06-01')).toBe(false);
    expect(rangeValid(daysAgo(30), daysAgo(0))).toBe(true);
  });
});
