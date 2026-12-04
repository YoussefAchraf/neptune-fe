/**
 * LAYER    shared/components
 * ROLE     Buttons (UI-DESIGN 5): variants primary, secondary, ghost, danger, highlight; sizes sm 36 / md 44 /
 *          lg 52; optional icons; `loading` swaps the icon for a spinner, keeps the width and sets aria-busy.
 *          ButtonLink renders the same look on a router link (navigation is a link, not a button).
 */
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactElement, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LinkProps } from 'react-router-dom';
import styles from './Button.module.css';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'highlight';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface IButtonLook {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconEnd?: IconName;
  fullWidth?: boolean;
  children?: ReactNode;
}

function lookClass({ variant = 'primary', size = 'md', fullWidth }: IButtonLook, extra?: string): string {
  return [styles.button, styles[variant], styles[size], fullWidth ? styles.full : '', extra].filter(Boolean).join(' ');
}

function Content({ icon, iconEnd, loading, children }: IButtonLook & { loading?: boolean }): ReactElement {
  return (
    <>
      {loading ? <span className={styles.spinner} aria-hidden="true" /> : icon ? <Icon name={icon} size="sm" /> : null}
      {children ? <span className={styles.label}>{children}</span> : null}
      {iconEnd ? <Icon name={iconEnd} size="sm" /> : null}
    </>
  );
}

export interface IButtonProps extends IButtonLook, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  loading?: boolean;
}

export function Button({ variant, size, icon, iconEnd, fullWidth, loading = false, className, children, disabled, type = 'button', ...rest }: IButtonProps): ReactElement {
  return (
    <button
      {...rest}
      type={type}
      className={lookClass({ variant, size, fullWidth }, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      <Content icon={icon} iconEnd={iconEnd} loading={loading}>
        {children}
      </Content>
    </button>
  );
}

export interface IButtonLinkProps extends IButtonLook, Omit<LinkProps, 'children'> {}

export function ButtonLink({ variant, size, icon, iconEnd, fullWidth, className, children, ...rest }: IButtonLinkProps): ReactElement {
  return (
    <Link {...rest} className={lookClass({ variant, size, fullWidth }, className)}>
      <Content icon={icon} iconEnd={iconEnd}>
        {children}
      </Content>
    </Link>
  );
}

export interface IButtonAnchorProps extends IButtonLook, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> {}

/** Same look on a plain <a> (downloads, external links). */
export function ButtonAnchor({ variant, size, icon, iconEnd, fullWidth, className, children, ...rest }: IButtonAnchorProps): ReactElement {
  return (
    <a {...rest} className={lookClass({ variant, size, fullWidth }, className)}>
      <Content icon={icon} iconEnd={iconEnd}>
        {children}
      </Content>
    </a>
  );
}
