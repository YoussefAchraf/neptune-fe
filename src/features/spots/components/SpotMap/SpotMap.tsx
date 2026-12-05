/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE)
 * ROLE     Map frame (UI-DESIGN 6.3): the Leaflet canvas, custom zoom / locate controls (44 px, bottom-right)
 *          and a loading veil. Leaflet itself is driven by useSpotMap.
 * A11Y     The map region has an accessible name; markers are keyboard-focusable (Leaflet keyboard option);
 *          the page offers a list view as the non-dragging alternative (WCAG 2.5.7).
 */
import 'leaflet/dist/leaflet.css';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './SpotMap.data.json';
import styles from './SpotMap.module.css';
import { useSpotMap } from './useSpotMap';
import type { ISpotMapOptions } from './useSpotMap';
import { IconButton } from '@/shared/components/IconButton/IconButton';

const CLASSES = {
  marker: styles.marker as string,
  markerSelected: styles.markerSelected as string,
  markerReported: styles.markerReported as string,
  cluster: styles.cluster as string,
  clusterSizes: { sm: styles.clusterSm as string, md: styles.clusterMd as string, lg: styles.clusterLg as string },
};

export type ISpotMapProps = Omit<ISpotMapOptions, 'classes' | 'attribution'> & { loading?: boolean };

export function SpotMap({ loading = false, ...options }: ISpotMapProps): ReactElement {
  const { t } = useTranslation();
  const controls = useSpotMap({ ...options, classes: CLASSES, attribution: data.attributionHtml });
  return (
    <div className={styles.frame}>
      <div ref={controls.container} className={styles.canvas} role="region" aria-label={t(data.mapLabelKey)} />
      {loading ? <div className={styles.veil} aria-hidden="true" /> : null}
      <div className={styles.controls}>
        <IconButton icon="zoomIn" variant="filled" label={t(data.zoomInKey)} onClick={controls.zoomIn} />
        <IconButton icon="zoomOut" variant="filled" label={t(data.zoomOutKey)} onClick={controls.zoomOut} />
        <IconButton icon="locate" variant="filled" label={t(data.locateKey)} onClick={controls.locate} />
      </div>
    </div>
  );
}
