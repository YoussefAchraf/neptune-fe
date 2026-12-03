/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx
 * ROLE     Visual password strength meter (4 bars + word). Purely visual: the backend enforces 10-128 chars.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './PasswordStrength.data.json';
import styles from './PasswordStrength.module.css';
import { passwordStrength } from '../../accountSchemas';

export function PasswordStrength({ password }: { password: string }): ReactElement {
  const { t } = useTranslation();
  const score = passwordStrength(password);
  return (
    <div className={`${styles.meter} ${styles[`s${score}`]}`} aria-live="polite">
      <div className={styles.bars} aria-hidden="true">
        {[1, 2, 3, 4].map((bar) => (
          <span key={bar} className={bar <= score ? `${styles.bar} ${styles.on}` : styles.bar} />
        ))}
      </div>
      <span className={styles.word}>{t(data.levelKeys[score] ?? data.levelKeys[0] ?? '')}</span>
    </div>
  );
}
