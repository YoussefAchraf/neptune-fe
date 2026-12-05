/**
 * LAYER    features/<name>/pages/<Thing>Page/use<Thing>Page.ts  (page LOGIC)
 * ROLE     My logbook (task 016): formats the summary for the stats cards and the monthly chart; the
 *          off-season impact (task 022): sessions and hours outside the official bathing season.
 */
import { useTranslation } from 'react-i18next';
import type { ILogbookSummary } from '../../api/sessionsApi';
import { useLogbookSummary } from '../../hooks/useSessions';
import { formatMonthShort, formatNumber } from '@/shared/lib/format';

export interface ILogbookView {
  stats: { id: 'sessions' | 'hours' | 'spots' | 'pollution'; value: string }[];
  months: { id: string; label: string; sessions: number; hours: string }[];
  thisMonth: number;
  offSeason: { sessions: number; hours: string; share: string };
}

export function logbookView(summary: ILogbookSummary, locale: string): ILogbookView {
  const hours = (minutes: number): string => formatNumber(minutes / 60, locale);
  return {
    stats: [
      { id: 'sessions', value: formatNumber(summary.sessions, locale, 0) },
      { id: 'hours', value: hours(summary.minutes) },
      { id: 'spots', value: formatNumber(summary.spots, locale, 0) },
      { id: 'pollution', value: formatNumber(summary.pollutionReports, locale, 0) },
    ],
    months: summary.byMonth.map((item) => ({ id: item.month, label: formatMonthShort(item.month, locale), sessions: item.sessions, hours: hours(item.minutes) })),
    thisMonth: summary.byMonth[summary.byMonth.length - 1]?.sessions ?? 0,
    offSeason: {
      sessions: summary.offSeasonSessions,
      hours: hours(summary.offSeasonMinutes),
      share: formatNumber(summary.sessions > 0 ? (summary.offSeasonSessions / summary.sessions) * 100 : 0, locale, 0),
    },
  };
}

export function useLogbookPage(): { query: ReturnType<typeof useLogbookSummary>; view: ILogbookView | null; locale: string } {
  const { i18n } = useTranslation();
  const query = useLogbookSummary();
  return { query, view: query.data ? logbookView(query.data, i18n.language) : null, locale: i18n.language };
}
