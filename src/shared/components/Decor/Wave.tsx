/**
 * LAYER    shared/components
 * ROLE     Decorative animated wave line and contour pattern (UI-DESIGN 1 imagery): pure SVG, tokens only,
 *          hidden from assistive technology. The drift stops under reduced motion (duration tokens).
 */
import type { ReactElement } from 'react';
import styles from './Wave.module.css';

export function Wave({ className }: { className?: string }): ReactElement {
  return (
    <div className={[styles.wave, className].filter(Boolean).join(' ')} aria-hidden="true">
      <svg className={styles.track} viewBox="0 0 1200 60" preserveAspectRatio="none" focusable="false">
        <path d="M0 30 C100 10 200 50 300 30 S500 10 600 30 S800 50 900 30 S1100 10 1200 30" />
        <path className={styles.second} d="M0 42 C100 26 200 58 300 42 S500 26 600 42 S800 58 900 42 S1100 26 1200 42" />
      </svg>
    </div>
  );
}

export function Contours({ className }: { className?: string }): ReactElement {
  return (
    <svg className={[styles.contours, className].filter(Boolean).join(' ')} viewBox="0 0 400 400" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
      {[40, 75, 110, 145, 180, 215, 250].map((r) => (
        <ellipse key={r} cx="300" cy="320" rx={r * 1.4} ry={r} />
      ))}
      {[30, 60, 90, 120].map((r) => (
        <ellipse key={`b${r}`} cx="60" cy="60" rx={r * 1.2} ry={r} />
      ))}
    </svg>
  );
}
