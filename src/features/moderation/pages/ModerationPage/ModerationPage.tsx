/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     /moderation (task 014, moderators and super admins): the regions the caller moderates, then two
 *          queues - suggested spots (approve: on the public map / reject) and flagged pollution reports
 *          (validate / reject, shown without who reported them). Oldest first, "Load more" pages.
 */
import type { ReactElement } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import data from './ModerationPage.data.json';
import styles from './ModerationPage.module.css';
import { useDecideSpot, useModerationScope, useReviewSession, useSessionQueue, useSpotQueue } from '../../hooks/useModeration';
import { Badge } from '@/shared/components/Badge/Badge';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button } from '@/shared/components/Button/Button';
import { Card } from '@/shared/components/Card/Card';
import type { IconName } from '@/shared/components/Icon/Icon';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { Spinner } from '@/shared/components/Spinner/Spinner';
import { EmptyState, ErrorState } from '@/shared/components/States/States';
import { Tabs } from '@/shared/components/Tabs/Tabs';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { env } from '@/shared/lib/env';
import { formatDate } from '@/shared/lib/format';
import { regionsToText } from '@/shared/lib/regions';
import { toast } from '@/shared/lib/toast';

type TabId = 'spots' | 'reports';

function SpotQueue(): ReactElement {
  const { t } = useTranslation();
  const queue = useSpotQueue();
  const decide = useDecideSpot();
  if (queue.isPending) return <Spinner />;
  if (queue.error) return <ErrorState error={queue.error} onRetry={() => void queue.refetch()} />;
  const spots = queue.data.pages.flatMap((page) => page.items);
  if (spots.length === 0) return <EmptyState icon="check" title={t(data.spotsEmptyKey)}>{t(data.spotsEmptyTextKey)}</EmptyState>;
  return (
    <>
      {decide.error ? <Banner tone="danger" role="alert">{t(`common:errors.${decide.error.code}`)}</Banner> : null}
      <ul role="list" className={styles.list}>
        {spots.map((spot) => {
          const busy = decide.isPending && decide.variables.id === spot.id;
          return (
            <li key={spot.id} className={styles.row}>
              <div className={styles.what}>
                <span className={styles.name}>
                  {spot.name}, {spot.city} <Badge tone="info">{`${spot.countryCode}-${spot.adminAreaCode}`}</Badge>
                </span>
                <span className={styles.meta}>
                  {t(data.spotMetaKey, {
                    seabed: t(`${data.seabedKeyPrefix}${spot.seabed}`),
                    breakType: t(`${data.breakKeyPrefix}${spot.breakType}`),
                    timezone: spot.timezone,
                    lat: spot.lat.toFixed(5),
                    lng: spot.lng.toFixed(5),
                  })}
                </span>
                <a className={styles.link} href={`https://www.openstreetmap.org/?mlat=${spot.lat}&mlon=${spot.lng}#map=15/${spot.lat}/${spot.lng}`} target="_blank" rel="noreferrer noopener">
                  {t(data.openMapKey)}
                </a>
              </div>
              <div className={styles.actions}>
                <Button variant="primary" size="sm" icon="check" loading={busy && decide.variables.decision === 'approve'} disabled={busy}
                  onClick={() => decide.mutate({ id: spot.id, decision: 'approve' }, { onSuccess: () => toast.success(t(data.approvedKey, { name: spot.name })) })}>
                  {t(data.approveKey)}
                </Button>
                <Button variant="secondary" size="sm" icon="close" loading={busy && decide.variables.decision === 'reject'} disabled={busy}
                  onClick={() => decide.mutate({ id: spot.id, decision: 'reject' }, { onSuccess: () => toast.success(t(data.rejectedKey, { name: spot.name })) })}>
                  {t(data.rejectKey)}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      {queue.hasNextPage ? (
        <Button variant="secondary" loading={queue.isFetchingNextPage} onClick={() => void queue.fetchNextPage()}>
          {t(data.loadMoreKey)}
        </Button>
      ) : null}
    </>
  );
}

function ReportQueue(): ReactElement {
  const { t, i18n } = useTranslation();
  const queue = useSessionQueue();
  const review = useReviewSession();
  if (queue.isPending) return <Spinner />;
  if (queue.error) return <ErrorState error={queue.error} onRetry={() => void queue.refetch()} />;
  const reports = queue.data.pages.flatMap((page) => page.items);
  if (reports.length === 0) return <EmptyState icon="check" title={t(data.reportsEmptyKey)}>{t(data.reportsEmptyTextKey)}</EmptyState>;
  return (
    <>
      {review.error ? <Banner tone="danger" role="alert">{t(`common:errors.${review.error.code}`)}</Banner> : null}
      <ul role="list" className={styles.list}>
        {reports.map((report) => {
          const busy = review.isPending && review.variables.id === report.id;
          return (
            <li key={report.id} className={styles.row}>
              <div className={styles.what}>
                <span className={styles.name}>
                  {report.spot.name}, {report.spot.city}{' '}
                  <Badge tone={report.pollutionLevel === 'high' ? 'danger' : 'warning'}>{t(`${data.pollutionKeyPrefix}${report.pollutionLevel}`)}</Badge>
                </span>
                <span className={styles.meta}>
                  {t(data.reportedKey, { date: formatDate(report.startedAt, i18n.language), region: `${report.spot.countryCode}-${report.spot.adminAreaCode}` })}
                  {report.pollutionTypes.length ? ` - ${report.pollutionTypes.map((type) => t(`${data.pollutionTypeKeyPrefix}${type}`)).join(', ')}` : ''}
                </span>
                <span className={styles.notes}>{report.notes ?? t(data.noNotesKey)}</span>
                {report.photos.length ? (
                  <span className={styles.photos}>
                    {report.photos.map((photo, index) => (
                      <a key={photo.id} href={`${env.apiBaseUrl}${photo.url}`} target="_blank" rel="noreferrer noopener">
                        <img className={styles.photo} src={`${env.apiBaseUrl}${photo.url}`} alt={t(data.photoAltKey, { index: index + 1 })} loading="lazy" decoding="async" />
                      </a>
                    ))}
                  </span>
                ) : null}
              </div>
              <div className={styles.actions}>
                <Button variant="primary" size="sm" icon="check" loading={busy && review.variables.decision === 'validate'} disabled={busy}
                  onClick={() => review.mutate({ id: report.id, decision: 'validate' }, { onSuccess: () => toast.success(t(data.validatedKey)) })}>
                  {t(data.validateKey)}
                </Button>
                <Button variant="secondary" size="sm" icon="close" loading={busy && review.variables.decision === 'reject'} disabled={busy}
                  onClick={() => review.mutate({ id: report.id, decision: 'reject' }, { onSuccess: () => toast.success(t(data.rejectedReportKey)) })}>
                  {t(data.rejectReportKey)}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      {queue.hasNextPage ? (
        <Button variant="secondary" loading={queue.isFetchingNextPage} onClick={() => void queue.fetchNextPage()}>
          {t(data.loadMoreKey)}
        </Button>
      ) : null}
    </>
  );
}

export default function ModerationPage(): ReactElement {
  const { t } = useTranslation();
  const titleRef = usePageTitle(t(data.titleKey));
  const scope = useModerationScope();
  const [tab, setTab] = useState<TabId>('spots');
  const description = scope.data
    ? scope.data.allRegions
      ? t(data.allRegionsKey)
      : scope.data.regions.length
        ? t(data.regionsKey, { regions: regionsToText(scope.data.regions) })
        : t(data.noRegionsKey)
    : undefined;

  return (
    <div className={styles.page}>
      <PageHeader titleRef={titleRef} overline={t(data.overlineKey)} title={t(data.titleKey)} description={description} />
      {scope.error ? <ErrorState error={scope.error} onRetry={() => void scope.refetch()} /> : null}
      <Card>
        <Tabs
          label={t(data.tabsLabelKey)}
          tabs={data.tabs.map((item) => ({ id: item.id as TabId, label: t(item.labelKey), icon: item.icon as IconName }))}
          selected={tab}
          onSelect={setTab}
        >
          <div className={styles.panel}>{tab === 'spots' ? <SpotQueue /> : <ReportQueue />}</div>
        </Tabs>
      </Card>
    </div>
  );
}
