/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx
 * ROLE     Arrow pointing where the swell / wind GOES (meteorological "from" + 180), rotated on load
 *          (UI-DESIGN 7 forecast arrows). The angle is passed as a CSS custom property (documented inline
 *          style exception: the value comes from data).
 */
import type { CSSProperties, ReactElement } from 'react';
import styles from './DirectionArrow.module.css';

export function DirectionArrow({ fromDeg, label, size = 'md' }: { fromDeg: number | null; label?: string; size?: 'sm' | 'md' | 'lg' }): ReactElement | null {
  if (fromDeg === null) return null;
  const rotation = { '--rotation': `${(fromDeg + 180) % 360}deg` } as CSSProperties;
  return (
    // eslint-disable-next-line no-restricted-syntax -- CSS custom property set from data (UI-DESIGN 0.3 exception)
    <span className={`${styles.arrow} ${styles[size]}`} style={rotation} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path d="M12 3l6 16-6-4-6 4z" />
      </svg>
    </span>
  );
}
