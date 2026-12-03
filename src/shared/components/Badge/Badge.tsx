/**
 * LAYER    shared/components
 * ROLE     Status labels (UI-DESIGN 5): Badge (neutral, primary, success, warning, danger, info) and
 *          PollutionBadge (none / low / moderate / high: icon + label + color pair, never color alone).
 */
import type { ReactElement, ReactNode } from 'react';
import styles from './Badge.module.css';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/Icon';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

export interface IBadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  icon?: IconName;
  className?: string;
}

export function Badge({ children, tone = 'neutral', icon, className }: IBadgeProps): ReactElement {
  return (
    <span className={[styles.badge, styles[tone], className].filter(Boolean).join(' ')}>
      {icon ? <Icon name={icon} size="sm" /> : null}
      {children}
    </span>
  );
}

export type PollutionLevel = 'none' | 'low' | 'moderate' | 'high';

export function PollutionBadge({ level, label }: { level: PollutionLevel; label: string }): ReactElement {
  return (
    <span className={[styles.badge, styles.pollution, styles[`pollution${level}`]].join(' ')}>
      <Icon name={level === 'none' ? 'success' : level === 'high' ? 'warning' : 'pollution'} size="sm" />
      {label}
    </span>
  );
}
