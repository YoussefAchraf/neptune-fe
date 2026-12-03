/**
 * LAYER    shared/components
 * ROLE     Icon-only button (UI-DESIGN 5): 44 px target, required accessible name (`label`), shown as a
 *          native tooltip (title) for pointer users. Variants ghost, subtle, filled.
 */
import type { ButtonHTMLAttributes, ReactElement } from 'react';
import styles from './IconButton.module.css';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/Icon';

export interface IIconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  icon: IconName;
  label: string;
  variant?: 'ghost' | 'subtle' | 'filled';
  size?: 'sm' | 'md';
}

export function IconButton({ icon, label, variant = 'ghost', size = 'md', className, type = 'button', ...rest }: IIconButtonProps): ReactElement {
  return (
    <button {...rest} type={type} aria-label={label} title={label} className={[styles.button, styles[variant], styles[size], className].filter(Boolean).join(' ')}>
      <Icon name={icon} size={size === 'sm' ? 'sm' : 'md'} />
    </button>
  );
}
