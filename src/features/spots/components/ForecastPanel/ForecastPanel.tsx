/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE)
 * ROLE     Spot forecast (UI-DESIGN 6.4): "Now" card (big wave height, period, direction arrow, wind, water,
 *          tide trend), hourly strip (24 h, snap scrolling, swell bars), 7-day outlook, stale banner, 503
 *          state, and the Open-Meteo attribution (CC BY 4.0) always visible under the data.
 */
import type { CSSProperties, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './ForecastPanel.data.json';
import styles from './ForecastPanel.module.css';
import { useForecastPanel } from './useForecastPanel';
import { sizeBand, waveHeight } from '../../forecast';
import { DirectionArrow } from '../DirectionArrow/DirectionArrow';
import { Banner } from '@/shared/components/Banner/Banner';
import { Icon } from '@/shared/components/Icon/Icon';
import { Skeleton } from '@/shared/components/Skeleton/Skeleton';
import { ErrorState } from '@/shared/components/States/States';
import { compassPoint, formatDate, formatTime, formatWeekday } from '@/shared/lib/format';

export interface IForecastPanelProps {
  spotId: string;
  timeZone: string;
  /** compact = preview sheet on the map: "now" + 3 hours only. */
  compact?: boolean;
}

export function ForecastPanel({ spotId, timeZone, compact = false }: IForecastPanelProps): ReactElement {
  const { t } = useTranslation();
  const { query, now, hours, days, locale, num } = useForecastPanel(spotId, timeZone);
  const unit = (key: keyof typeof data.units, value: string): string => t(data.units[key], { value });

  if (query.isPending) {
    return (
      <div className={styles.panel} aria-busy="true">
        <p className={styles.visuallyHidden} role="status">
          {t(data.loadingKey)}
        </p>
        <Skeleton variant="block" />
        {compact ? null : <Skeleton variant="block" />}
      </div>
    );
  }

  if (query.isError || !now) {
    return <ErrorState compact error={query.error} title={t(data.unavailableTitleKey)} onRetry={() => void query.refetch()} />;
  }

  const forecast = query.data;
  const nowWave = waveHeight(now);
  const attribution = (
    <p className={styles.attribution}>
      <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
        {forecast.attribution}
      </a>
      <span aria-hidden="true"> - </span>
      {t(data.updatedKey, { time: formatTime(forecast.fetchedAt, locale) })}
    </p>
  );

  if (compact) {
    return (
      <div className={styles.compact}>
        <div className={styles.compactNow}>
          <span className={styles.compactValue}>{nowWave === null ? '-' : unit('m', num(nowWave))}</span>
          <span className={styles.compactMeta}>
            <DirectionArrow fromDeg={now.waveDirectionDeg ?? now.swellDirectionDeg} size="sm" />
            {now.wavePeriodS === null ? '' : unit('s', num(now.wavePeriodS, 0))}
            <Icon name="wind" size="sm" />
            {now.windSpeedKmh === null ? '-' : unit('kmh', num(now.windSpeedKmh, 0))}
          </span>
        </div>
        <ol className={styles.compactHours} role="list">
          {hours.slice(1, 4).map((hour) => (
            <li key={hour.time} className={styles.compactHour}>
              <span className={styles.hourTime}>{formatTime(hour.time, locale, timeZone)}</span>
              <span className={styles.hourValue}>{waveHeight(hour) === null ? '-' : unit('m', num(waveHeight(hour)))}</span>
            </li>
          ))}
        </ol>
        {attribution}
      </div>
    );
  }

  return (
    <div className={styles.panel}>
      {forecast.stale ? (
        <Banner tone="warning" role="status" title={t(data.staleTitleKey)}>
          {t(data.staleTextKey, { time: formatTime(forecast.fetchedAt, locale), date: formatDate(forecast.fetchedAt, locale) })}
        </Banner>
      ) : null}

      <section className={styles.now} aria-labelledby={`now-${spotId}`}>
        <h2 id={`now-${spotId}`} className={styles.sectionTitle}>
          {t(data.nowTitleKey)}
        </h2>
        <div className={styles.nowGrid}>
          <div className={styles.hero}>
            <p className={styles.metricLabel}>{t(data.waveKey)}</p>
            <p className={styles.heroValue}>
              {nowWave === null ? '-' : num(nowWave)}
              <span className={styles.heroUnit}>{nowWave === null ? '' : ' m'}</span>
            </p>
            <p className={styles.heroMeta}>
              <DirectionArrow fromDeg={now.waveDirectionDeg ?? now.swellDirectionDeg} size="md" label={t(data.fromKey, { dir: compassPoint(now.waveDirectionDeg ?? now.swellDirectionDeg ?? 0) })} />
              {now.wavePeriodS === null ? null : <span>{unit('s', num(now.wavePeriodS, 0))}</span>}
              <span className={styles.band}>{t(data.sizeKeys[sizeBand(nowWave)] ?? '')}</span>
            </p>
          </div>
          <dl className={styles.metrics}>
            <div className={styles.metric}>
              <dt className={styles.metricLabel}>
                <Icon name="wind" size="sm" />
                {t(data.windKey)}
              </dt>
              <dd className={styles.metricValue}>
                {now.windSpeedKmh === null ? '-' : unit('kmh', num(now.windSpeedKmh, 0))}
                <DirectionArrow fromDeg={now.windDirectionDeg} size="sm" />
              </dd>
              {now.windGustsKmh === null ? null : <dd className={styles.metricSub}>{t(data.gustsKey, { value: num(now.windGustsKmh, 0) })}</dd>}
            </div>
            <div className={styles.metric}>
              <dt className={styles.metricLabel}>
                <Icon name="sessions" size="sm" />
                {t(data.swellKey)}
              </dt>
              <dd className={styles.metricValue}>{now.swellHeightM === null ? '-' : unit('m', num(now.swellHeightM))}</dd>
              {now.swellPeriodS === null ? null : <dd className={styles.metricSub}>{unit('s', num(now.swellPeriodS, 0))}</dd>}
            </div>
            <div className={styles.metric}>
              <dt className={styles.metricLabel}>
                <Icon name="temperature" size="sm" />
                {t(data.waterKey)}
              </dt>
              <dd className={styles.metricValue}>{now.seaSurfaceTemperatureC === null ? '-' : unit('c', num(now.seaSurfaceTemperatureC))}</dd>
            </div>
            <div className={styles.metric}>
              <dt className={styles.metricLabel}>
                <Icon name="activity" size="sm" />
                {t(data.tideKey)}
              </dt>
              <dd className={styles.metricValue}>{now.seaLevelHeightM === null ? '-' : unit('m', num(now.seaLevelHeightM, 2))}</dd>
              <dd className={styles.metricSub}>{t(data.tideHintKey)}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section aria-labelledby={`hourly-${spotId}`} className={styles.section}>
        <h2 id={`hourly-${spotId}`} className={styles.sectionTitle}>
          {t(data.hourlyTitleKey)}
        </h2>
        <ol className={styles.strip} role="list" tabIndex={0} aria-labelledby={`hourly-${spotId}`}>
          {hours.map((hour) => {
            const height = waveHeight(hour);
            const band = sizeBand(height);
            const bar = { '--bar': `${Math.min(100, ((height ?? 0) / 3) * 100)}%` } as CSSProperties;
            return (
              <li key={hour.time} className={`${styles.hour} ${styles[`band${band}`]}`}>
                <span className={styles.hourTime}>{formatTime(hour.time, locale, timeZone)}</span>
                {/* eslint-disable-next-line no-restricted-syntax -- CSS custom property set from data (bar height) */}
                <span className={styles.barTrack} style={bar} aria-hidden="true">
                  <span className={styles.bar} />
                </span>
                <span className={styles.hourValue}>{height === null ? '-' : unit('m', num(height))}</span>
                <span className={styles.hourWind}>
                  <DirectionArrow fromDeg={hour.windDirectionDeg} size="sm" />
                  {hour.windSpeedKmh === null ? '-' : num(hour.windSpeedKmh, 0)}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby={`daily-${spotId}`} className={styles.section}>
        <h2 id={`daily-${spotId}`} className={styles.sectionTitle}>
          {t(data.dailyTitleKey)}
        </h2>
        <ul className={styles.days} role="list">
          {days.map((day) => (
            <li key={day.date} className={styles.day}>
              <span className={styles.dayName}>{formatWeekday(day.firstTime, locale, timeZone)}</span>
              <span className={styles.dayWave}>
                <Icon name="sessions" size="sm" />
                {day.minWaveM === null || day.maxWaveM === null ? '-' : `${num(day.minWaveM)}-${unit('m', num(day.maxWaveM))}`}
              </span>
              <span className={styles.dayWind}>
                <DirectionArrow fromDeg={day.windDirectionDeg} size="sm" />
                {day.maxWindKmh === null ? '-' : unit('kmh', num(day.maxWindKmh, 0))}
              </span>
              <span className={styles.dayWater}>{day.waterC === null ? '-' : unit('c', num(day.waterC))}</span>
            </li>
          ))}
        </ul>
      </section>
      {attribution}
    </div>
  );
}
