/**
 * LAYER    features/<name>/pages/<Thing>Page/use<Thing>Page.ts  (page LOGIC)
 * ROLE     My sessions: flattens the keyset pages and groups them by month (newest first, as the API sorts).
 */
import { useTranslation } from 'react-i18next';
import type { ISession } from '../../api/sessionsApi';
import { useMySessions } from '../../hooks/useSessions';
import { formatMonth } from '@/shared/lib/format';

export interface IMonthGroup {
  key: string;
  label: string;
  sessions: ISession[];
}

export function groupByMonth(sessions: readonly ISession[], locale: string): IMonthGroup[] {
  const groups: IMonthGroup[] = [];
  for (const session of sessions) {
    const key = session.startedAt.slice(0, 7);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.sessions.push(session);
    else groups.push({ key, label: formatMonth(session.startedAt, locale), sessions: [session] });
  }
  return groups;
}

export function useMySessionsPage(): { query: ReturnType<typeof useMySessions>; groups: IMonthGroup[]; total: number } {
  const { i18n } = useTranslation();
  const query = useMySessions();
  const sessions = query.data?.pages.flatMap((page) => page.items) ?? [];
  return { query, groups: groupByMonth(sessions, i18n.language), total: sessions.length };
}
