/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx
 * ROLE     Selected spot on the map (UI-DESIGN 6.3): bottom sheet on phones, 400 px side panel on desktop.
 *          Name, place, recent pollution reports (task 021), a compact forecast (now + 3 hours), "Details"
 *          and "Log here".
 */
import type { ReactElement } from 'react';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import data from './SpotPreview.data.json';
import styles from './SpotPreview.module.css';
import { useSpot, useSpotSignals } from '../../hooks/useSpots';
import { ForecastPanel } from '../ForecastPanel/ForecastPanel';
import { pathTo } from '@/routes/paths';
import { Badge } from '@/shared/components/Badge/Badge';
import { ButtonLink } from '@/shared/components/Button/Button';
import { IconButton } from '@/shared/components/IconButton/IconButton';
import { Skeleton } from '@/shared/components/Skeleton/Skeleton';
import type { ISpotSummary } from '@/shared/types/spot';

export function SpotPreview({ spot, onClose }: { spot: ISpotSummary; onClose: () => void }): ReactElement {
  const { t } = useTranslation();
  const detail = useSpot(spot.id);
  const signals = useSpotSignals();
  const recent = signals.data?.items.find((item) => item.spotId === spot.id);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [spot.id]);

  return (
    <aside className={styles.sheet} aria-labelledby={`preview-${spot.id}`}>
      <span className={styles.handle} aria-hidden="true" />
      <div className={styles.head}>
        <div className={styles.titles}>
          <h2 id={`preview-${spot.id}`} ref={heading} tabIndex={-1} className={styles.name}>
            {spot.name}
          </h2>
          <p className={styles.place}>
            {spot.city} <Badge>{spot.countryCode}</Badge>
          </p>
        </div>
        <IconButton icon="close" label={t(data.closeKey)} onClick={onClose} />
      </div>
      {recent && signals.data ? (
        <Badge tone="warning" icon="pollution" className={styles.reported}>
          {t(data.reportedKey, { count: recent.reports, hours: signals.data.recentHours })}
        </Badge>
      ) : null}
      {detail.data ? <ForecastPanel spotId={spot.id} timeZone={detail.data.timezone} compact /> : <Skeleton variant="block" />}
      <div className={styles.actions}>
        <ButtonLink to={pathTo.spot(spot.id)} variant="secondary" iconEnd="arrowRight">
          {t(data.detailsKey)}
        </ButtonLink>
        <ButtonLink to={pathTo.newSessionAt(spot.id)} variant="highlight" icon="plus">
          {t(data.logHereKey)}
        </ButtonLink>
      </div>
    </aside>
  );
}
