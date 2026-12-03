/**
 * LAYER    shared/components
 * ROLE     Inline or page-level message (UI-DESIGN 5 Banner/Alert): info, success, warning, danger.
 *          `role` decides how assistive technology hears it: "alert" for errors after an action,
 *          "status" for passive updates, none for static explanations.
 */
import type { ReactElement, ReactNode } from 'react';
import styles from './Banner.module.css';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/Icon';

export interface IBannerProps {
  tone?: 'info' | 'success' | 'warning' | 'danger';
  title?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  role?: 'alert' | 'status';
  icon?: IconName;
  className?: string;
}

const TONE_ICON: Record<NonNullable<IBannerProps['tone']>, IconName> = { info: 'info', success: 'success', warning: 'warning', danger: 'error' };

export function Banner({ tone = 'info', title, children, actions, role, icon, className }: IBannerProps): ReactElement {
  return (
    <div className={[styles.banner, styles[tone], className].filter(Boolean).join(' ')} role={role}>
      <Icon name={icon ?? TONE_ICON[tone]} className={styles.icon} />
      <div className={styles.body}>
        {title ? <p className={styles.title}>{title}</p> : null}
        {children ? <div className={styles.text}>{children}</div> : null}
      </div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </div>
  );
}
