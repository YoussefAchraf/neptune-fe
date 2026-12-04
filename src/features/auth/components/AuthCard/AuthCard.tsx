/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE - JSX only)
 * ROLE     The card every auth page sits in (UI-DESIGN 6.2): icon, H1 (focus target), intro, body, footer.
 */
import type { ReactElement, ReactNode, Ref } from 'react';
import styles from './AuthCard.module.css';
import { Icon } from '@/shared/components/Icon/Icon';
import type { IconName } from '@/shared/components/Icon/Icon';

export interface IAuthCardProps {
  title: ReactNode;
  titleRef?: Ref<HTMLHeadingElement>;
  intro?: ReactNode;
  icon?: IconName;
  children?: ReactNode;
  footer?: ReactNode;
  centered?: boolean;
}

export function AuthCard({ title, titleRef, intro, icon, children, footer, centered = false }: IAuthCardProps): ReactElement {
  return (
    <div className={centered ? `${styles.card} ${styles.centered}` : styles.card}>
      <div className={styles.head}>
        {icon ? (
          <span className={styles.icon}>
            <Icon name={icon} size="lg" />
          </span>
        ) : null}
        <h1 ref={titleRef} tabIndex={-1} className={styles.title}>
          {title}
        </h1>
        {intro ? <p className={styles.intro}>{intro}</p> : null}
      </div>
      {children ? <div className={styles.body}>{children}</div> : null}
      {footer ? <div className={styles.footer}>{footer}</div> : null}
    </div>
  );
}
