/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx
 * ROLE     Community water-quality signal of one spot (task 021): pollution reports in the last 72 h, the
 *          30-day picture (sessions, reports by type) and, when the health feature is on and at least
 *          minGroupSize check-ins exist, the share of reported symptoms. Aggregates only, never a person.
 * RULES    Not an official bathing-water result: the disclaimer is always shown. On error the card says so
 *          quietly; the rest of the spot page keeps working.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './SpotSignalCard.data.json';
import styles from './SpotSignalCard.module.css';
import { useSpotSignal } from '../../hooks/useSpots';
import { Banner } from '@/shared/components/Banner/Banner';
import { SectionCard } from '@/shared/components/Card/Card';
import { KeyValueList } from '@/shared/components/KeyValueList/KeyValueList';
import { Skeleton } from '@/shared/components/Skeleton/Skeleton';
import { formatDayHour, formatNumber } from '@/shared/lib/format';

const SYMPTOMS = ['otitis', 'gastroenteritis', 'skinIrritation'] as const;

export function SpotSignalCard({ spotId, timeZone }: { spotId: string; timeZone: string }): ReactElement {
  const { t, i18n } = useTranslation();
  const signal = useSpotSignal(spotId);
  const locale = i18n.resolvedLanguage ?? 'en';
  const s = signal.data;

  return (
    <SectionCard id="spot-signal" title={t(data.titleKey)} description={t(data.descriptionKey)}>
      {signal.isPending ? (
        <Skeleton variant="block" />
      ) : !s ? (
        <p className={styles.muted}>{t(data.errorKey)}</p>
      ) : (
        <div className={styles.body}>
          {s.recentReports > 0 ? (
            <Banner tone="warning" icon="pollution" title={t(data.recentKey, { count: s.recentReports, hours: s.recentHours })}>
              {s.latestReportAt ? t(data.latestKey, { time: formatDayHour(s.latestReportAt, locale, timeZone) }) : null}
            </Banner>
          ) : (
            <Banner tone="success" title={t(data.clearKey, { hours: s.recentHours })}>
              {t(data.clearTextKey)}
            </Banner>
          )}
          <p className={styles.subtitle}>{t(data.trendTitleKey, { count: s.trendDays })}</p>
          <KeyValueList
            items={[
              { id: 'sessions', label: t(data.sessionsKey), value: formatNumber(s.sessions, locale, 0), icon: 'sessions' },
              { id: 'reports', label: t(data.reportsKey), value: formatNumber(s.pollutionReports, locale, 0), icon: 'pollution' },
              ...(['debris', 'chemical', 'bacteriological'] as const).map((type) => ({ id: type, label: t(`${data.typeKeys}.${type}`), value: formatNumber(s.types[type], locale, 0) })),
            ]}
          />
          {s.health === null ? null : s.health.suppressed ? (
            <p className={styles.muted}>{t(data.healthSuppressedKey, { count: s.health.minGroupSize })}</p>
          ) : (
            <>
              <p className={styles.subtitle}>{t(data.healthTitleKey)}</p>
              <p className={styles.muted}>{t(data.healthReportsKey, { count: s.health.reports })}</p>
              <KeyValueList
                items={SYMPTOMS.map((symptom) => {
                  const health = s.health as Extract<typeof s.health, { suppressed: false }>;
                  return { id: symptom, label: t(`${data.symptomKeys}.${symptom}`), value: `${formatNumber((health[symptom] / health.reports) * 100, locale, 0)} %` };
                })}
              />
            </>
          )}
          <p className={styles.muted}>{t(data.disclaimerKey)}</p>
        </div>
      )}
    </SectionCard>
  );
}
