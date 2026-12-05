/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     My logbook (task 016, brief: motivate surfers): my totals (sessions, hours in the water, spots,
 *          pollution reports), favourite spot, sessions per month over the last 12 months and the 5 latest
 *          sessions; the off-season impact (task 022): what I logged outside the official bathing season,
 *          when beaches are not monitored. Only the caller's own data. Behind MemberShell.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './LogbookPage.data.json';
import styles from './LogbookPage.module.css';
import { useLogbookPage } from './useLogbookPage';
import { SessionCard } from '../../components/SessionCard/SessionCard';
import { paths } from '@/routes/paths';
import { ButtonLink } from '@/shared/components/Button/Button';
import { Card, SectionCard } from '@/shared/components/Card/Card';
import { ColumnChart } from '@/shared/components/Charts/Charts';
import { KeyValueList } from '@/shared/components/KeyValueList/KeyValueList';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { Skeleton } from '@/shared/components/Skeleton/Skeleton';
import { EmptyState, ErrorState } from '@/shared/components/States/States';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { formatDate, formatNumber } from '@/shared/lib/format';

export default function LogbookPage(): ReactElement {
  const { t } = useTranslation();
  const titleRef = usePageTitle(t(data.titleKey));
  const { query, view, locale } = useLogbookPage();
  const summary = query.data;
  const newButton = (
    <ButtonLink to={paths.newSession} variant="highlight" icon="plus">
      {t(data.newKey)}
    </ButtonLink>
  );
  const statLabels = { sessions: data.stats.sessionsKey, hours: data.stats.hoursKey, spots: data.stats.spotsKey, pollution: data.stats.pollutionKey };

  return (
    <div className={styles.page}>
      <PageHeader titleRef={titleRef} title={t(data.titleKey)} description={t(data.descriptionKey)} actions={summary && summary.sessions > 0 ? newButton : undefined} />
      {query.isPending ? (
        <div aria-busy="true" className={styles.list}>
          <Skeleton variant="block" />
          <Skeleton variant="block" />
        </div>
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : !summary || !view || summary.sessions === 0 ? (
        <EmptyState icon="sessions" title={t(data.emptyTitleKey)} action={newButton}>
          {t(data.emptyTextKey)}
        </EmptyState>
      ) : (
        <>
          <ul className={styles.stats} aria-label={t(data.statsLabelKey)}>
            {view.stats.map((stat) => (
              <li key={stat.id}>
                <Card padding="md" className={styles.stat}>
                  <span className={styles.statValue}>{stat.value}</span>
                  <span className={styles.statLabel}>{t(statLabels[stat.id])}</span>
                </Card>
              </li>
            ))}
          </ul>
          <ul className={styles.highlights}>
            <li>{t(data.thisMonthKey, { count: view.thisMonth })}</li>
            {summary.favoriteSpot ? (
              <li>
                {t(data.favoriteKey)} <strong>{summary.favoriteSpot.name}</strong>
              </li>
            ) : null}
            {summary.firstSessionAt ? <li>{t(data.sinceKey, { date: formatDate(summary.firstSessionAt, locale) })}</li> : null}
          </ul>
          {summary.pollutionReports > 0 ? <p className={styles.statLabel}>{t(data.pollutionHintKey, { count: summary.pollutionReports })}</p> : null}
          <SectionCard id="off-season" title={t(data.offSeason.titleKey)} description={t(data.offSeason.descriptionKey)}>
            <div className={styles.offSeason}>
              <p className={styles.impact}>{view.offSeason.sessions > 0 ? t(data.offSeason.impactKey, { count: view.offSeason.sessions, hours: view.offSeason.hours }) : t(data.offSeason.noneKey)}</p>
              {view.offSeason.sessions > 0 ? (
                <KeyValueList
                  columns={3}
                  items={[
                    { id: 'sessions', label: t(data.offSeason.sessionsKey), value: formatNumber(view.offSeason.sessions, locale, 0), icon: 'sessions' },
                    { id: 'hours', label: t(data.offSeason.hoursKey), value: view.offSeason.hours, icon: 'duration' },
                    { id: 'share', label: t(data.offSeason.shareKey), value: `${view.offSeason.share} %`, icon: 'calendar' },
                  ]}
                />
              ) : null}
            </div>
          </SectionCard>
          <SectionCard title={t(data.monthsTitleKey)} description={t(data.monthsTextKey)}>
            <ColumnChart
              title={t(data.monthsTitleKey)}
              labelHeader={t(data.monthKey)}
              valueHeader={t(data.sessionsHeaderKey)}
              data={view.months.map((month) => ({ id: month.id, label: month.label, value: month.sessions, valueLabel: t(data.monthValueKey, { count: month.sessions, hours: month.hours }) }))}
            />
          </SectionCard>
          <SectionCard
            title={t(data.recentTitleKey)}
            actions={
              <ButtonLink to={paths.sessions} variant="ghost" size="sm">
                {t(data.allKey)}
              </ButtonLink>
            }
          >
            <ul className={styles.list} role="list">
              {summary.recent.map((session) => (
                <li key={session.id}>
                  <SessionCard session={session} />
                </li>
              ))}
            </ul>
          </SectionCard>
        </>
      )}
    </div>
  );
}
