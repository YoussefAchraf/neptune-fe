/**
 * LAYER    shared/components
 * ROLE     EmptyState (every list has one: illustration, title, text, action) and ErrorState (maps an
 *          ApiError code to common:errors.<CODE>, retry action). UI-DESIGN 5 and 6.13.
 */
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import data from './States.data.json';
import styles from './States.module.css';
import type { ApiError } from '../../lib/apiError';
import { Button } from '../Button/Button';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/Icon';

export interface IEmptyStateProps {
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  icon?: IconName;
  compact?: boolean;
}

function Buoy(): ReactElement {
  return (
    <svg className={styles.art} viewBox="0 0 120 80" aria-hidden="true" focusable="false">
      <path className={styles.water} d="M0 58c10 0 15-6 25-6s15 6 25 6 15-6 25-6 15 6 25 6 15-6 20-6" />
      <path className={styles.waterBack} d="M0 68c10 0 15-5 25-5s15 5 25 5 15-5 25-5 15 5 25 5 15-5 20-5" />
      <circle className={styles.ring} cx="60" cy="38" r="17" />
      <circle className={styles.hole} cx="60" cy="38" r="8" />
    </svg>
  );
}

export function EmptyState({ title, children, action, icon, compact = false }: IEmptyStateProps): ReactElement {
  return (
    <div className={compact ? `${styles.state} ${styles.compact}` : styles.state}>
      {icon ? (
        <span className={styles.iconCircle}>
          <Icon name={icon} size="lg" />
        </span>
      ) : (
        <Buoy />
      )}
      <p className={styles.title}>{title}</p>
      {children ? <div className={styles.text}>{children}</div> : null}
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}

export interface IErrorStateProps {
  error: ApiError | null | undefined;
  onRetry?: () => void;
  /** Overrides the generic message for this error. */
  title?: ReactNode;
  compact?: boolean;
}

export function ErrorState({ error, onRetry, title, compact = false }: IErrorStateProps): ReactElement {
  const { t } = useTranslation();
  const message = error ? t(`common:errors.${error.code}`) : t(data.unexpectedKey);
  return (
    <div className={compact ? `${styles.state} ${styles.compact}` : styles.state} role="alert">
      <span className={`${styles.iconCircle} ${styles.danger}`}>
        <Icon name="error" size="lg" />
      </span>
      <p className={styles.title}>{title ?? message}</p>
      {title ? <p className={styles.text}>{message}</p> : null}
      {onRetry ? (
        <div className={styles.action}>
          <Button variant="secondary" icon="refresh" onClick={onRetry}>
            {t(data.retryKey)}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
