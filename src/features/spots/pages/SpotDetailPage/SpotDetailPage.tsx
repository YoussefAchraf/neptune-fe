/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     Spot detail (UI-DESIGN 6.4): header (name, city, country code badge, break type and seabed badges,
 *          "Log a session here" + "View on map"), forecast panel, community water-quality signal (task 021),
 *          spot facts. Public page.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import data from './SpotDetailPage.data.json';
import styles from './SpotDetailPage.module.css';
import { ForecastPanel } from '../../components/ForecastPanel/ForecastPanel';
import { SpotSignalCard } from '../../components/SpotSignalCard/SpotSignalCard';
import { useSpot } from '../../hooks/useSpots';
import { paths, pathTo } from '@/routes/paths';
import { Badge } from '@/shared/components/Badge/Badge';
import { ButtonLink } from '@/shared/components/Button/Button';
import { SectionCard } from '@/shared/components/Card/Card';
import { KeyValueList } from '@/shared/components/KeyValueList/KeyValueList';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { Skeleton } from '@/shared/components/Skeleton/Skeleton';
import { ErrorState } from '@/shared/components/States/States';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { formatNumber } from '@/shared/lib/format';

export default function SpotDetailPage(): ReactElement {
  const { t, i18n } = useTranslation();
  const { spotId = '' } = useParams();
  const spot = useSpot(spotId);
  const titleRef = usePageTitle(spot.data?.name ?? '');
  const back = (
    <ButtonLink to={paths.map} variant="ghost" size="sm" icon="back">
      {t(data.backKey)}
    </ButtonLink>
  );

  if (spot.isPending) {
    return (
      <div className={styles.page} aria-busy="true">
        {back}
        <Skeleton variant="title" />
        <Skeleton variant="block" />
        <Skeleton variant="block" />
      </div>
    );
  }

  if (spot.isError) {
    return (
      <div className={styles.page}>
        {back}
        <ErrorState error={spot.error} title={spot.error.code === 'NOT_FOUND' || spot.error.code === 'VALIDATION_FAILED' ? t(data.notFoundTitleKey) : undefined} onRetry={() => void spot.refetch()} />
      </div>
    );
  }

  const s = spot.data;
  const locale = i18n.resolvedLanguage ?? 'en';
  return (
    <div className={styles.page}>
      <PageHeader
        back={back}
        titleRef={titleRef}
        title={s.name}
        meta={
          <>
            <span>{s.city}</span>
            <Badge>{s.countryCode}</Badge>
            <Badge tone="primary">{t(`${data.breakKeys}.${s.breakType}`)}</Badge>
            <Badge tone="info">{t(`${data.seabedKeys}.${s.seabed}`)}</Badge>
          </>
        }
        actions={
          <>
            <ButtonLink to={pathTo.spotOnMap(s.id)} variant="secondary" icon="map">
              {t(data.viewOnMapKey)}
            </ButtonLink>
            <ButtonLink to={pathTo.newSessionAt(s.id)} variant="highlight" icon="plus">
              {t(data.logKey)}
            </ButtonLink>
          </>
        }
      />
      <div className={styles.layout}>
        <div className={styles.main}>
          <h2 className={styles.visuallyHidden}>{t(data.forecastTitleKey)}</h2>
          <ForecastPanel spotId={s.id} timeZone={s.timezone} />
          <SpotSignalCard spotId={s.id} timeZone={s.timezone} />
        </div>
        <SectionCard title={t(data.factsTitleKey)} className={styles.facts}>
          <KeyValueList
            columns={2}
            items={[
              { id: 'break', label: t(data.breakKey), value: t(`${data.breakKeys}.${s.breakType}`), icon: 'sessions' },
              { id: 'seabed', label: t(data.seabedKey), value: t(`${data.seabedKeys}.${s.seabed}`), icon: 'rock' },
              { id: 'tz', label: t(data.timezoneKey), value: s.timezone, icon: 'clock' },
              { id: 'coords', label: t(data.coordsKey), value: `${formatNumber(s.lat, locale, 4)}, ${formatNumber(s.lng, locale, 4)}`, icon: 'spot' },
            ]}
          />
        </SectionCard>
      </div>
    </div>
  );
}
