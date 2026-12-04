/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE)
 * ROLE     Map of where the organization's sessions happened (task 011) and its legend. Leaflet is driven by
 *          useActivityMap.
 * A11Y     The map region has an accessible name; the dashboard lists the same spots in a table (the
 *          non-visual and non-dragging alternative, WCAG 1.1.1 / 2.5.7).
 */
import 'leaflet/dist/leaflet.css';
import type { ReactElement } from 'react';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import data from './ActivityMap.data.json';
import styles from './ActivityMap.module.css';
import { useActivityMap } from './useActivityMap';
import type { ISpotAggregate } from '../../api/analyticsApi';

const CLASSES = { marker: styles.marker as string, polluted: styles.polluted as string };

export function ActivityMap({ spots }: { spots: readonly ISpotAggregate[] }): ReactElement {
  const { t } = useTranslation();
  const describe = useCallback(
    (spot: ISpotAggregate) => t(data.tooltipKey, { name: spot.name, sessions: spot.sessions, hours: Math.round(spot.exposureMinutes / 60), polluted: spot.pollutedSessions }),
    [t],
  );
  const container = useActivityMap({ spots, attribution: data.attributionHtml, classes: CLASSES, describe });
  return (
    <div className={styles.wrap}>
      <div ref={container} className={styles.canvas} role="region" aria-label={t(data.mapLabelKey)} />
      <p className={styles.legend}>
        <span className={styles.swatch} aria-hidden="true" />
        {t(data.legendKey)}
        <span className={`${styles.swatch} ${styles.swatchPolluted}`} aria-hidden="true" />
        {t(data.pollutedKey)}
      </p>
    </div>
  );
}
