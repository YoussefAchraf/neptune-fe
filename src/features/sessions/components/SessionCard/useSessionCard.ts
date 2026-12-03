/**
 * LAYER    features/<name>/components/<Thing>/use<Thing>.ts  (component LOGIC)
 * ROLE     One list row: resolves the spot (name + time zone, cached 1 h, shared by every row of that spot)
 *          and formats date and time range in the spot's zone.
 */
import { useTranslation } from 'react-i18next';
import type { ISession } from '../../api/sessionsApi';
import { useSessionSpot } from '../../hooks/useSessions';
import { formatDate, formatDuration, formatTime } from '@/shared/lib/format';

export interface ISessionCardView {
  spotName: string | null;
  date: string;
  start: string;
  end: string;
  duration: string;
}

export function useSessionCard(session: ISession): ISessionCardView {
  const { i18n } = useTranslation();
  const spot = useSessionSpot(session.spotId);
  const zone = spot.data?.timezone;
  return {
    spotName: spot.data?.name ?? null,
    date: formatDate(session.startedAt, i18n.language, zone),
    start: formatTime(session.startedAt, i18n.language, zone),
    end: formatTime(session.endedAt, i18n.language, zone),
    duration: formatDuration(session.durationMinutes),
  };
}
