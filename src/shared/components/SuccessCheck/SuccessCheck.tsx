/**
 * LAYER    shared/components
 * ROLE     Animated success mark (UI-DESIGN 7 Success): circle pops in, check stroke draws in 500 ms.
 */
import type { ReactElement } from 'react';
import styles from './SuccessCheck.module.css';

export function SuccessCheck({ tone = 'success' }: { tone?: 'success' | 'danger' }): ReactElement {
  return (
    <svg className={`${styles.mark} ${styles[tone]}`} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle className={styles.circle} cx="32" cy="32" r="30" />
      {tone === 'success' ? <path className={styles.check} d="M19 33l9 9 17-19" /> : <path className={styles.check} d="M22 22l20 20M42 22L22 42" />}
    </svg>
  );
}
