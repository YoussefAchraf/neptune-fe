/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     Session detail (UI-DESIGN 6.6): header (spot, date, badges), key-value sections (time, crowd,
 *          products, pollution, notes), pollution photos (task 015) and the forecast copied at logging time.
 *          Edit action. Owner only.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './SessionDetailPage.data.json';
import styles from './SessionDetailPage.module.css';
import { useSessionDetailPage } from './useSessionDetailPage';
import { COUNT_FIELDS } from '../../api/sessionsApi';
import { SessionPhotos } from '../../components/SessionPhotos/SessionPhotos';
import { paths, pathTo } from '@/routes/paths';
import { Badge, PollutionBadge } from '@/shared/components/Badge/Badge';
import { ButtonLink } from '@/shared/components/Button/Button';
import { SectionCard } from '@/shared/components/Card/Card';
import type { IconName } from '@/shared/components/Icon/Icon';
import { KeyValueList } from '@/shared/components/KeyValueList/KeyValueList';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { Skeleton } from '@/shared/components/Skeleton/Skeleton';
import { ErrorState } from '@/shared/components/States/States';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { compassPoint, formatDuration } from '@/shared/lib/format';

const COUNT_ICONS: Record<string, IconName> = { swimmersCount: 'crowd', watermenCount: 'activity', fishingBoatsCount: 'fishingBoat', leisureBoatsCount: 'leisureBoat', sailingBoatsCount: 'sailingBoat' };

export default function SessionDetailPage(): ReactElement {
  const { t } = useTranslation();
  const { session, spot, date, time, num } = useSessionDetailPage();
  const spotName = spot.data?.name ?? t(data.unknownSpotKey);
  const titleRef = usePageTitle(session.data ? spotName : '');
  const back = (
    <ButtonLink to={paths.sessions} variant="ghost" size="sm" icon="back">
      {t(data.backKey)}
    </ButtonLink>
  );

  if (session.isPending) {
    return (
      <div className={styles.page} aria-busy="true">
        {back}
        <Skeleton variant="title" />
        <Skeleton variant="block" />
      </div>
    );
  }
  if (session.isError) {
    return (
      <div className={styles.page}>
        {back}
        <ErrorState error={session.error} onRetry={() => void session.refetch()} />
      </div>
    );
  }

  const s = session.data;
  const counted = COUNT_FIELDS.filter((field) => s[field] !== null);
  const forecast = s.forecastAtSession;
  const wave = forecast ? (forecast.waveHeightM ?? forecast.swellHeightM) : null;
  const direction = forecast ? (forecast.waveDirectionDeg ?? forecast.swellDirectionDeg) : null;

  return (
    <div className={styles.page}>
      <PageHeader
        back={back}
        titleRef={titleRef}
        title={spotName}
        overline={date(s.startedAt)}
        meta={
          <span className={styles.badges}>
            <Badge tone="primary" icon="duration">
              {formatDuration(s.durationMinutes)}
            </Badge>
            <PollutionBadge level={s.pollutionLevel} label={t(`sessions:pollution.${s.pollutionLevel}`)} />
            {s.reviewStatus !== 'not_flagged' ? <Badge tone="warning">{t(`${data.reviewKey}.${s.reviewStatus}`)}</Badge> : null}
          </span>
        }
        actions={
          <>
            {spot.data ? (
              <ButtonLink to={pathTo.spot(spot.data.id)} variant="secondary" icon="spot">
                {t(data.spotLinkKey)}
              </ButtonLink>
            ) : null}
            <ButtonLink to={pathTo.editSession(s.id)} variant="primary" icon="edit">
              {t(data.editKey)}
            </ButtonLink>
          </>
        }
      />
      <div className={styles.layout}>
        <div className={styles.main}>
          <SectionCard title={t(data.timeKey)}>
            <KeyValueList
              items={[
                { id: 'date', label: t(data.dateKey), value: date(s.startedAt), icon: 'calendar' },
                { id: 'range', label: t(data.timeKey), value: t(data.rangeKey, { start: time(s.startedAt), end: time(s.endedAt) }), icon: 'clock' },
                { id: 'duration', label: t(data.durationKey), value: formatDuration(s.durationMinutes), icon: 'duration' },
              ]}
            />
          </SectionCard>
          <SectionCard title={t(data.crowdKey)}>
            {counted.length === 0 ? (
              <p className={styles.muted}>{t(data.notCountedKey)}</p>
            ) : (
              <KeyValueList items={counted.map((field) => ({ id: field, label: t(`sessions:counts.${field}`), value: String(s[field]), icon: COUNT_ICONS[field] }))} />
            )}
          </SectionCard>
          <SectionCard title={t(data.productsKey)}>
            {s.productsUsed.length === 0 ? (
              <p className={styles.muted}>{t(data.noProductsKey)}</p>
            ) : (
              <ul className={styles.chips} role="list">
                {s.productsUsed.map((product) => (
                  <li key={product}>
                    <Badge>{product === 'other' && s.productsOther ? s.productsOther : t(`sessions:products.${product}`)}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
          <SectionCard title={t(data.pollutionKey)}>
            <div className={styles.chips}>
              <PollutionBadge level={s.pollutionLevel} label={t(`sessions:pollution.${s.pollutionLevel}`)} />
              {s.pollutionTypes.map((type) => (
                <Badge key={type} tone="warning">
                  {t(`sessions:pollutionTypes.${type}`)}
                </Badge>
              ))}
            </div>
          </SectionCard>
          <SectionCard title={t(data.photosKey)}>
            <SessionPhotos sessionId={s.id} editable />
          </SectionCard>
          <SectionCard title={t(data.notesKey)}>{s.notes ? <p className={styles.notes}>{s.notes}</p> : <p className={styles.muted}>{t(data.noNotesKey)}</p>}</SectionCard>
        </div>
        <aside className={styles.aside}>
          <SectionCard title={t(data.forecastKey)}>
            {forecast ? (
              <KeyValueList
                columns={1}
                items={[
                  { id: 'wave', label: t(data.waveKey), value: `${num(wave)} m${direction === null ? '' : ` ${compassPoint(direction)}`}`, icon: 'activity' },
                  { id: 'period', label: t(data.periodKey), value: `${num(forecast.wavePeriodS ?? forecast.swellPeriodS, 0)} s`, icon: 'clock' },
                  { id: 'wind', label: t(data.windKey), value: `${num(forecast.windSpeedKmh, 0)} km/h${forecast.windDirectionDeg === null ? '' : ` ${compassPoint(forecast.windDirectionDeg)}`}`, icon: 'wind' },
                  { id: 'water', label: t(data.waterKey), value: `${num(forecast.seaSurfaceTemperatureC)} C`, icon: 'temperature' },
                ]}
              />
            ) : (
              <p className={styles.muted}>{t(data.forecastNoneKey)}</p>
            )}
          </SectionCard>
        </aside>
      </div>
    </div>
  );
}
