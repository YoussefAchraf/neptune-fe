/**
 * LAYER    shared/components
 * ROLE     Neptune wordmark + wave mark (UI-DESIGN 1): inline SVG, colors from tokens (currentColor and
 *          --color-primary), no raster logo. `compact` shows the mark only (rail, splash).
 */
import type { ReactElement } from 'react';
import styles from './Logo.module.css';

export interface ILogoProps {
  compact?: boolean;
  /** Visible name next to the mark (the app name, translated by the caller). */
  name?: string;
  className?: string;
}

export function Logo({ compact = false, name = 'Neptune', className }: ILogoProps): ReactElement {
  return (
    <span className={[styles.logo, className].filter(Boolean).join(' ')}>
      <svg className={styles.mark} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <circle className={styles.disc} cx="16" cy="16" r="15" />
        <path className={styles.wave} d="M5 19c2.5 0 3.5-3 6-3s3.5 3 6 3 3.5-3 6-3 2.5 1.5 4 2" />
        <path className={styles.waveBack} d="M7 13c2 0 3-2.2 5-2.2s3 2.2 5 2.2 3-2.2 5-2.2 2.2 1 3 1.6" />
      </svg>
      {compact ? <span className={styles.visuallyHidden}>{name}</span> : <span className={styles.word}>{name}</span>}
    </span>
  );
}
