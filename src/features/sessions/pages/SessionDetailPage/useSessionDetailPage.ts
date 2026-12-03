/**
 * LAYER    features/<name>/pages/<Thing>Page/use<Thing>Page.ts  (page LOGIC)
 * ROLE     Session detail: the session, its spot (name + time zone), formatted values in the spot's zone.
 */
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { useSession, useSessionSpot } from '../../hooks/useSessions';
import { formatDate, formatNumber, formatTime } from '@/shared/lib/format';

export function useSessionDetailPage(): {
  sessionId: string;
  session: ReturnType<typeof useSession>;
  spot: ReturnType<typeof useSessionSpot>;
  date: (iso: string) => string;
  time: (iso: string) => string;
  num: (value: number | null, digits?: number) => string;
} {
  const { i18n } = useTranslation();
  const { sessionId = '' } = useParams();
  const session = useSession(sessionId);
  const spot = useSessionSpot(session.data?.spotId ?? '');
  const zone = spot.data?.timezone;
  return {
    sessionId,
    session,
    spot,
    date: (iso) => formatDate(iso, i18n.language, zone),
    time: (iso) => formatTime(iso, i18n.language, zone),
    num: (value, digits = 1) => (value === null ? '-' : formatNumber(value, i18n.language, digits)),
  };
}
