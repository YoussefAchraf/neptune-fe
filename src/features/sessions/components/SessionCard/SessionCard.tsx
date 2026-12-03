/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE)
 * ROLE     A session row in "My sessions" (UI-DESIGN 6.6): date + time range, spot name, duration pill,
 *          pollution badge, review status badge when flagged. The whole card is one link.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import data from './SessionCard.data.json';
import styles from './SessionCard.module.css';
import { useSessionCard } from './useSessionCard';
import type { ISession } from '../../api/sessionsApi';
import { pathTo } from '@/routes/paths';
import { Badge, PollutionBadge } from '@/shared/components/Badge/Badge';
import { Icon } from '@/shared/components/Icon/Icon';

export function SessionCard({ session }: { session: ISession }): ReactElement {
  const { t } = useTranslation();
  const view = useSessionCard(session);
  return (
    <Link to={pathTo.session(session.id)} className={styles.card}>
      <span className={styles.icon} aria-hidden="true">
        <Icon name="sessions" />
      </span>
      <span className={styles.body}>
        <span className={styles.spot}>{view.spotName ?? t(data.unknownSpotKey)}</span>
        <span className={styles.when}>
          {view.date} - {t(data.timeRangeKey, { start: view.start, end: view.end })}
        </span>
        <span className={styles.badges}>
          <Badge tone="primary" icon="duration">
            {view.duration}
          </Badge>
          <PollutionBadge level={session.pollutionLevel} label={t(`sessions:pollution.${session.pollutionLevel}`)} />
          {session.reviewStatus !== 'not_flagged' ? <Badge tone="warning">{t(`${data.reviewKey}.${session.reviewStatus}`)}</Badge> : null}
        </span>
      </span>
      <Icon name="chevronRight" className={styles.chevron} />
    </Link>
  );
}
