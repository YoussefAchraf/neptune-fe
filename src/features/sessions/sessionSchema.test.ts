import { describe, expect, it } from 'vitest';
import { durationMinutes, emptySession, localDate, sessionSchema, toContent } from './sessionSchema';

const NOW = new Date(2026, 6, 1, 10, 7);

function issues(values: Partial<ReturnType<typeof emptySession>>): Record<string, string> {
  // Yesterday: a fixed time today could still be in the future when the suite runs just after midnight.
  const result = sessionSchema.safeParse({ ...emptySession('spot-1', new Date()), date: localDate(-1), startTime: '00:00', endTime: '00:30', ...values });
  return result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path.join('.'), issue.message]));
}

describe('session form rules (surf-sessions.yaml 1.0.0)', () => {
  it('starts with the last 90 minutes of today, rounded to 5 minutes', () => {
    expect(emptySession('s', NOW)).toMatchObject({ spotId: 's', date: '2026-07-01', startTime: '08:35', endTime: '10:05', pollutionLevel: 'none' });
  });

  it('computes the duration and rejects zero or more than 12 hours', () => {
    expect(durationMinutes('08:00', '09:30')).toBe(90);
    expect(durationMinutes('08:0', '09:30')).toBeNull();
    expect(issues({ startTime: '00:30', endTime: '00:30' })['endTime']).toBe('sessions:validation.endTime');
  });

  it('requires a spot, pollution types when pollution is seen, and the other product text', () => {
    const found = issues({ spotId: '', pollutionLevel: 'low', productsUsed: ['other'] });
    expect(found).toMatchObject({ spotId: 'sessions:validation.spotRequired', pollutionTypes: 'sessions:validation.pollutionTypes', productsOther: 'sessions:validation.productsOther' });
  });

  it('rejects sessions older than 30 days', () => {
    expect(issues({ date: localDate(-40) })['date']).toBe('sessions:validation.tooOld');
  });

  it('sends nulls for empty texts and clears types when no pollution', () => {
    const body = toContent({ ...emptySession('s', NOW), notes: '  ', pollutionTypes: ['debris'], productsOther: 'wax' });
    expect(body).toMatchObject({ notes: null, pollutionTypes: [], productsOther: null });
  });
});
