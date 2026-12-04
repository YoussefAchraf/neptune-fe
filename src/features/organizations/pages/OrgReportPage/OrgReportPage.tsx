/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     /org/:orgSlug/report (task 023): the yearly advocacy report - what the organization's surfers logged
 *          inside vs outside the official bathing season (June-September), when water checks stop. Share of
 *          sessions / hours / pollution reports outside the season, a side-by-side table, sessions per month,
 *          the busiest off-season spots, symptom shares per half (k-anonymous) and the method. "Print / Save as
 *          PDF" uses the browser print dialog; the app chrome is hidden by the print styles (data-print="hide").
 * A11Y     Figures are tables with captions; the chart has its own text alternative and data table.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import data from './OrgReportPage.data.json';
import styles from './OrgReportPage.module.css';
import { useOrgReportPage } from './useOrgReportPage';
import type { HealthHalf, IAdvocacyReport } from '../../api/analyticsApi';
import { useRegionLabel } from '../../hooks/useRegionLabel';
import { pathTo } from '@/routes/paths';
import { Button, ButtonLink } from '@/shared/components/Button/Button';
import { Card, SectionCard } from '@/shared/components/Card/Card';
import { ColumnChart } from '@/shared/components/Charts/Charts';
import { SelectField } from '@/shared/components/Field/Field';
import { Skeleton } from '@/shared/components/Skeleton/Skeleton';
import { EmptyState, ErrorState } from '@/shared/components/States/States';
import { formatDate, formatMonthShort, formatNumber } from '@/shared/lib/format';

const SYMPTOMS = ['otitis', 'gastroenteritis', 'skinIrritation'] as const;

function percent(value: number | null, locale: string): string {
  return value === null ? '-' : `${formatNumber(value * 100, locale, 0)} %`;
}

function hours(minutes: number, locale: string): string {
  return formatNumber(minutes / 60, locale);
}

function HealthCell({ half, minGroupSize }: { half: HealthHalf; minGroupSize: number }): ReactElement {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? 'en';
  if (half.suppressed) return <p className={styles.muted}>{t(data.healthSuppressedKey, { count: minGroupSize })}</p>;
  return (
    <>
      <p className={styles.muted}>{t(data.healthReportsKey, { count: half.reports })}</p>
      <ul className={styles.symptoms} role="list">
        {SYMPTOMS.map((symptom) => (
          <li key={symptom}>
            <span>{t(data.symptoms[`${symptom}Key`])}</span>
            <strong>{percent(half.reports > 0 ? half[symptom] / half.reports : null, locale)}</strong>
          </li>
        ))}
      </ul>
    </>
  );
}

function Report({ report }: { report: IAdvocacyReport }): ReactElement {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? 'en';
  const regionLabel = useRegionLabel();
  const regions = report.regions === null ? t(data.allRegionsKey) : regionLabel(report.regions, 'regional');
  const total = report.inSeason.sessions + report.offSeason.sessions;
  const rows = [
    { id: 'sessions', label: t(data.rows.sessionsKey), inSeason: formatNumber(report.inSeason.sessions, locale, 0), offSeason: formatNumber(report.offSeason.sessions, locale, 0) },
    { id: 'hours', label: t(data.rows.hoursKey), inSeason: hours(report.inSeason.exposureMinutes, locale), offSeason: hours(report.offSeason.exposureMinutes, locale) },
    { id: 'contributors', label: t(data.rows.contributorsKey), inSeason: formatNumber(report.inSeason.contributors, locale, 0), offSeason: formatNumber(report.offSeason.contributors, locale, 0) },
    { id: 'pollution', label: t(data.rows.pollutionKey), inSeason: formatNumber(report.inSeason.pollutionReports, locale, 0), offSeason: formatNumber(report.offSeason.pollutionReports, locale, 0) },
    ...(['debris', 'chemical', 'bacteriological'] as const).map((type) => ({
      id: type,
      label: t(data.rows[`${type}Key`]),
      inSeason: formatNumber(report.inSeason.types[type], locale, 0),
      offSeason: formatNumber(report.offSeason.types[type], locale, 0),
      sub: true,
    })),
  ];
  const shares = [
    { id: 'sessions', label: t(data.shares.sessionsKey), value: percent(report.offSeasonShare.sessions, locale) },
    { id: 'exposure', label: t(data.shares.exposureKey), value: percent(report.offSeasonShare.exposure, locale) },
    { id: 'pollution', label: t(data.shares.pollutionKey), value: percent(report.offSeasonShare.pollutionReports, locale) },
  ];

  return (
    <article className={styles.report} aria-labelledby="report-heading">
      <header className={styles.reportHead}>
        <h2 id="report-heading" className={styles.heading}>
          {t(data.headingKey, { year: report.year, organization: report.organization.name })}
        </h2>
        <p className={styles.muted}>{t(data.regionsKey, { regions })}</p>
        <p className={styles.muted}>{t(data.seasonKey)}</p>
        <p className={styles.muted}>{t(data.generatedKey, { date: formatDate(report.generatedAt, locale) })}</p>
      </header>

      {total === 0 ? (
        <EmptyState icon="sessions" title={t(data.emptyTitleKey, { year: report.year })}>
          {t(data.emptyTextKey)}
        </EmptyState>
      ) : (
        <>
          <p className={styles.lead}>{t(data.leadKey, { share: percent(report.offSeasonShare.sessions, locale), count: report.offSeason.sessions, hours: hours(report.offSeason.exposureMinutes, locale) })}</p>
          <ul className={styles.shares} aria-label={t(data.sharesLabelKey)}>
            {shares.map((share) => (
              <li key={share.id}>
                <Card padding="md" className={styles.share}>
                  <span className={styles.shareValue}>{share.value}</span>
                  <span className={styles.muted}>{share.label}</span>
                </Card>
              </li>
            ))}
          </ul>

          <SectionCard title={t(data.compareTitleKey)} description={t(data.compareTextKey)} className={styles.section}>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <caption className={styles.caption}>{t(data.compareTitleKey)}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t(data.columns.measureKey)}</th>
                    <th scope="col">{t(data.columns.inSeasonKey)}</th>
                    <th scope="col">{t(data.columns.offSeasonKey)}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className={'sub' in row ? styles.subRow : undefined}>
                      <th scope="row">{row.label}</th>
                      <td>{row.inSeason}</td>
                      <td>{row.offSeason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          <SectionCard title={t(data.monthsTitleKey)} description={t(data.monthsTextKey)} className={styles.section}>
            <ColumnChart
              title={t(data.monthsTitleKey)}
              labelHeader={t(data.monthKey)}
              valueHeader={t(data.rows.sessionsKey)}
              data={report.months.map((month) => ({
                id: month.month,
                label: formatMonthShort(month.month, locale),
                value: month.sessions,
                valueLabel: month.inSeason ? t(data.monthValueKey, { count: month.sessions }) : `${t(data.monthValueKey, { count: month.sessions })} - ${t(data.monthOffKey)}`,
              }))}
            />
          </SectionCard>

          <SectionCard title={t(data.spotsTitleKey)} description={t(data.spotsTextKey)} className={styles.section}>
            {report.topOffSeasonSpots.length === 0 ? (
              <p className={styles.muted}>{t(data.spotsEmptyKey)}</p>
            ) : (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <caption className={styles.caption}>{t(data.spotsTitleKey)}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{t(data.spotColumns.spotKey)}</th>
                      <th scope="col">{t(data.spotColumns.sessionsKey)}</th>
                      <th scope="col">{t(data.spotColumns.hoursKey)}</th>
                      <th scope="col">{t(data.spotColumns.pollutionKey)}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.topOffSeasonSpots.map((spot) => (
                      <tr key={`${spot.name}-${spot.city}`}>
                        <th scope="row">
                          {spot.name}
                          <span className={styles.place}>
                            {spot.city}, {spot.countryCode}
                          </span>
                        </th>
                        <td>{formatNumber(spot.sessions, locale, 0)}</td>
                        <td>{hours(spot.exposureMinutes, locale)}</td>
                        <td>{formatNumber(spot.pollutionReports, locale, 0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SectionCard>

          <SectionCard title={t(data.healthTitleKey)} description={t(data.healthTextKey)} className={styles.section}>
            <div className={styles.halves}>
              <div>
                <h3 className={styles.halfTitle}>{t(data.columns.inSeasonKey)}</h3>
                <HealthCell half={report.health.inSeason} minGroupSize={report.minGroupSize} />
              </div>
              <div>
                <h3 className={styles.halfTitle}>{t(data.columns.offSeasonKey)}</h3>
                <HealthCell half={report.health.offSeason} minGroupSize={report.minGroupSize} />
              </div>
            </div>
          </SectionCard>
        </>
      )}

      <section className={styles.method} aria-labelledby="report-method">
        <h3 id="report-method" className={styles.halfTitle}>
          {t(data.methodTitleKey)}
        </h3>
        <p className={styles.muted}>{t(data.methodTextKey, { count: report.minGroupSize })}</p>
      </section>
    </article>
  );
}

export default function OrgReportPage(): ReactElement {
  const { t } = useTranslation();
  const { orgSlug = '' } = useParams();
  const page = useOrgReportPage(orgSlug);
  const { report } = page;

  if (report.error?.code === 'SUBSCRIPTION_INACTIVE') {
    return (
      <EmptyState
        icon="lock"
        title={t(data.pausedTitleKey)}
        action={
          <ButtonLink to={pathTo.organizationBilling(orgSlug)} variant="primary">
            {t(data.pausedActionKey)}
          </ButtonLink>
        }
      >
        {t(data.pausedTextKey)}
      </EmptyState>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.toolbar} data-print="hide">
        <SelectField label={t(data.yearKey)} value={String(page.year)} onChange={(event) => page.setYear(Number(event.target.value))} className={styles.year}>
          {page.years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </SelectField>
        <div className={styles.printBox}>
          <Button variant="secondary" icon="download" onClick={() => window.print()} disabled={!report.data}>
            {t(data.printKey)}
          </Button>
          <p className={styles.muted}>{t(data.printHintKey)}</p>
        </div>
      </div>
      {report.error ? (
        <ErrorState error={report.error} onRetry={() => void report.refetch()} />
      ) : report.data ? (
        <Report report={report.data} />
      ) : (
        <div aria-busy="true" className={styles.page}>
          <Skeleton variant="title" />
          <Skeleton variant="block" />
          <Skeleton variant="block" />
        </div>
      )}
    </div>
  );
}
