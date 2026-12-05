/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     /org/:orgSlug (task 011): the organization dashboard - what Surfrider asked for to "visualize and
 *          extract the data". Filters (date range, spot), key numbers, average crowd in the water, the activity
 *          map with its spot table, sessions per month, products used, visible pollution, health check-ins
 *          (months under 5 reports suppressed by the API) and the CSV / GeoJSON exports. Each block loads and
 *          fails on its own. A canceled subscription (402 SUBSCRIPTION_INACTIVE, task 012) shows one paused state
 *          linking to Billing.
 * A11Y     Every chart has a text alternative and a data table toggle; the map has the spot table.
 */
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import data from './OrgDashboardPage.data.json';
import styles from './OrgDashboardPage.module.css';
import { useOrgDashboardPage } from './useOrgDashboardPage';
import type { IHealthAnalytics, ISpotAggregate } from '../../api/analyticsApi';
import { ActivityMap } from '../../components/ActivityMap/ActivityMap';
import { pathTo } from '@/routes/paths';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button, ButtonLink } from '@/shared/components/Button/Button';
import { Card, SectionCard } from '@/shared/components/Card/Card';
import { BarChart, ColumnChart } from '@/shared/components/Charts/Charts';
import { SelectField, TextField } from '@/shared/components/Field/Field';
import type { IconName } from '@/shared/components/Icon/Icon';
import { KeyValueList } from '@/shared/components/KeyValueList/KeyValueList';
import { Skeleton } from '@/shared/components/Skeleton/Skeleton';
import { EmptyState, ErrorState } from '@/shared/components/States/States';
import type { ApiError } from '@/shared/lib/apiError';
import { formatMonthShort, formatNumber } from '@/shared/lib/format';
import { toast } from '@/shared/lib/toast';

interface IBlock<T> {
  data: T | undefined;
  error: ApiError | null;
  isPending: boolean;
  refetch: () => unknown;
}

function Block<T>({ query, children }: { query: IBlock<T>; children: (value: T) => ReactNode }): ReactElement {
  if (query.error) return <ErrorState compact error={query.error} onRetry={() => void query.refetch()} />;
  if (query.data === undefined) return <Skeleton variant="block" />;
  return <>{children(query.data)}</>;
}

function hours(minutes: number): number {
  return Math.round(minutes / 6) / 10;
}

function SpotTable({ spots }: { spots: readonly ISpotAggregate[] }): ReactElement {
  const { t, i18n } = useTranslation();
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <caption className={styles.caption}>{t(data.spotsTableKey)}</caption>
        <thead>
          <tr>
            <th scope="col">{t(data.spotsColumns.spotKey)}</th>
            <th scope="col">{t(data.spotsColumns.sessionsKey)}</th>
            <th scope="col">{t(data.spotsColumns.hoursKey)}</th>
            <th scope="col">{t(data.spotsColumns.pollutedKey)}</th>
          </tr>
        </thead>
        <tbody>
          {spots.slice(0, 20).map((spot) => (
            <tr key={spot.spotId}>
              <th scope="row">
                {spot.name}
                <span className={styles.city}>{spot.city}</span>
              </th>
              <td>{formatNumber(spot.sessions, i18n.language, 0)}</td>
              <td>{formatNumber(hours(spot.exposureMinutes), i18n.language)}</td>
              <td>{formatNumber(spot.pollutedSessions, i18n.language, 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HealthTable({ health }: { health: IHealthAnalytics }): ReactElement {
  const { t, i18n } = useTranslation();
  if (health.buckets.length === 0) return <p className={styles.muted}>{t(data.healthEmptyKey)}</p>;
  const columns = data.healthColumns as { id: keyof IHealthAnalytics['totals']; labelKey: string }[];
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <caption className={styles.caption}>{t(data.healthCaptionKey, { count: health.minGroupSize })}</caption>
        <thead>
          <tr>
            <th scope="col">{t(data.monthKey)}</th>
            {columns.map((column) => (
              <th key={column.id} scope="col">
                {t(column.labelKey)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {health.buckets.map((bucket) => (
            <tr key={bucket.month}>
              <th scope="row">{formatMonthShort(bucket.month, i18n.language)}</th>
              {bucket.suppressed ? (
                <td colSpan={columns.length} className={styles.suppressed}>
                  {t(data.healthSuppressedKey, { count: health.minGroupSize })}
                </td>
              ) : (
                columns.map((column) => <td key={column.id}>{bucket[column.id]}</td>)
              )}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">{t(data.healthTotalKey)}</th>
            {columns.map((column) => (
              <td key={column.id}>{health.totals[column.id]}</td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export default function OrgDashboardPage(): ReactElement {
  const { t, i18n } = useTranslation();
  const { orgSlug = '' } = useParams();
  const page = useOrgDashboardPage(orgSlug);
  const { summary, spots, months, products, pollution, health } = page.analytics;
  const locale = i18n.language;
  const sessionsHeader = t(data.sessionsHeaderKey);
  const exportError = page.exporting.error;
  const paused = summary.error?.code === 'SUBSCRIPTION_INACTIVE';

  const download = (format: 'csv' | 'geojson'): void => {
    page.exporting.mutate({ format, range: page.range }, { onSuccess: () => toast.success(t(data.exportDoneKey)) });
  };

  return (
    <div className={styles.page}>
      <SectionCard title={t(data.filtersTitleKey)}>
        <div className={styles.filters}>
          <div className={styles.presets} role="group" aria-label={t(data.presetsKey)}>
            {data.presets.map((item) => (
              <Button key={item.id} size="sm" variant="secondary" onClick={() => page.preset(item.days)}>
                {t(item.labelKey)}
              </Button>
            ))}
          </div>
          <div className={styles.fields}>
            <TextField type="date" label={t(data.fromKey)} value={page.from} max={page.to} onChange={(event) => page.setFrom(event.target.value)} />
            <TextField type="date" label={t(data.toKey)} value={page.to} min={page.from} onChange={(event) => page.setTo(event.target.value)} error={page.valid ? undefined : t(data.rangeErrorKey)} />
            <SelectField label={t(data.spotKey)} value={page.spotId} onChange={(event) => page.setSpotId(event.target.value)}>
              <option value="">{t(data.allSpotsKey)}</option>
              {page.spotOptions.map((spot) => (
                <option key={spot.spotId} value={spot.spotId}>
                  {`${spot.name} (${spot.city})`}
                </option>
              ))}
            </SelectField>
          </div>
        </div>
      </SectionCard>

      {paused ? (
        <EmptyState icon="lock" title={t(data.pausedTitleKey)} action={<ButtonLink to={pathTo.organizationBilling(orgSlug)} variant="primary">{t(data.pausedActionKey)}</ButtonLink>}>
          {t(data.pausedTextKey)}
        </EmptyState>
      ) : null}

      {page.valid && !paused ? (
        <>
          <Block query={summary}>
            {(value) =>
              value.sessions === 0 ? (
                <EmptyState icon="search" title={t(data.emptyTitleKey)}>
                  {t(data.emptyTextKey)}
                </EmptyState>
              ) : (
                <>
                  <ul className={styles.stats} aria-label={t(data.statsLabelKey)}>
                    {[
                      { id: 'sessions', icon: 'sessions' as IconName, label: t(data.stats.sessionsKey), value: formatNumber(value.sessions, locale, 0) },
                      { id: 'hours', icon: 'duration' as IconName, label: t(data.stats.hoursKey), value: formatNumber(hours(value.exposureMinutes), locale) },
                      { id: 'spots', icon: 'spot' as IconName, label: t(data.stats.spotsKey), value: formatNumber(value.activeSpots, locale, 0) },
                      { id: 'contributors', icon: 'user' as IconName, label: t(data.stats.contributorsKey), value: formatNumber(value.contributors, locale, 0) },
                    ].map((stat) => (
                      <li key={stat.id}>
                        <Card padding="md" className={styles.stat}>
                          <span className={styles.statValue}>{stat.value}</span>
                          <span className={styles.statLabel}>{stat.label}</span>
                        </Card>
                      </li>
                    ))}
                  </ul>
                  <SectionCard title={t(data.crowdTitleKey)} description={t(data.crowdTextKey)}>
                    <KeyValueList
                      columns={3}
                      items={data.crowd.map((item) => {
                        const average = value.averages[item.id as keyof typeof value.averages];
                        return { id: item.id, icon: item.icon as IconName, label: t(item.labelKey), value: average === null ? t(data.noValueKey) : formatNumber(average, locale) };
                      })}
                    />
                  </SectionCard>
                </>
              )
            }
          </Block>

          <SectionCard title={t(data.mapTitleKey)} description={t(data.mapTextKey)}>
            <Block query={spots}>
              {(items) => (
                <div className={styles.mapGrid}>
                  <ActivityMap spots={items} />
                  <SpotTable spots={items} />
                </div>
              )}
            </Block>
          </SectionCard>

          <SectionCard title={t(data.monthsTitleKey)} description={t(data.monthsTextKey)}>
            <Block query={months}>
              {(items) => (
                <ColumnChart
                  title={t(data.monthsTitleKey)}
                  labelHeader={t(data.monthKey)}
                  valueHeader={sessionsHeader}
                  data={items.map((item) => ({
                    id: item.month,
                    label: formatMonthShort(item.month, locale),
                    value: item.sessions,
                    valueLabel: t(data.monthValueKey, { count: item.sessions, hours: formatNumber(hours(item.exposureMinutes), locale) }),
                  }))}
                />
              )}
            </Block>
          </SectionCard>

          <div className={styles.twoColumns}>
            <SectionCard title={t(data.productsTitleKey)} description={t(data.productsTextKey)}>
              <Block query={products}>
                {(items) => (
                  <BarChart
                    tone={2}
                    title={t(data.productsTitleKey)}
                    labelHeader={t(data.productKey)}
                    valueHeader={sessionsHeader}
                    data={items.map((item) => ({ id: item.key, label: t(`${data.productKeyPrefix}${item.key}`), value: item.sessions }))}
                  />
                )}
              </Block>
            </SectionCard>
            <SectionCard title={t(data.pollutionTitleKey)} description={t(data.pollutionTextKey)}>
              <Block query={pollution}>
                {(value) => (
                  <div className={styles.stack}>
                    <BarChart
                      tone={4}
                      title={t(data.levelsTitleKey)}
                      labelHeader={t(data.levelKey)}
                      valueHeader={sessionsHeader}
                      data={value.levels.map((item) => ({ id: item.key, label: t(`${data.levelKeyPrefix}${item.key}`), value: item.sessions }))}
                    />
                    <BarChart
                      tone={5}
                      title={t(data.typesTitleKey)}
                      labelHeader={t(data.typeKey)}
                      valueHeader={sessionsHeader}
                      data={value.types.map((item) => ({ id: item.key, label: t(`${data.typeKeyPrefix}${item.key}`), value: item.sessions }))}
                    />
                  </div>
                )}
              </Block>
            </SectionCard>
          </div>

          <SectionCard title={t(data.healthTitleKey)} description={t(data.healthTextKey, { count: 5 })}>
            <Block query={health}>{(value) => <HealthTable health={value} />}</Block>
          </SectionCard>

          <SectionCard title={t(data.exportTitleKey)} description={t(data.exportTextKey)}>
            <div className={styles.exports}>
              <Button icon="download" variant="primary" loading={page.exporting.isPending && page.exporting.variables?.format === 'csv'} onClick={() => download('csv')}>
                {t(data.csvKey)}
              </Button>
              <Button icon="map" variant="secondary" loading={page.exporting.isPending && page.exporting.variables?.format === 'geojson'} onClick={() => download('geojson')}>
                {t(data.geojsonKey)}
              </Button>
            </div>
            {exportError ? (
              <Banner tone="danger" role="alert">
                {t(`common:errors.${exportError.code}`)}
              </Banner>
            ) : null}
          </SectionCard>
        </>
      ) : null}
    </div>
  );
}
