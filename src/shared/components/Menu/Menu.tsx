/**
 * LAYER    shared/components
 * ROLE     Dropdown menu (UI-DESIGN 5): a trigger button toggles a panel of actions/links; closes on Esc,
 *          outside click, or when an item is chosen; focus returns to the trigger. Items are plain buttons
 *          and links in a list (menu-button disclosure pattern, works with any screen reader).
 */
import type { ReactElement, ReactNode } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './Menu.module.css';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/Icon';

export interface IMenuProps {
  /** Content of the trigger button. */
  trigger: ReactNode;
  triggerLabel: string;
  children: (close: () => void) => ReactNode;
  align?: 'start' | 'end';
  placement?: 'below' | 'above';
}

export function Menu({ trigger, triggerLabel, children, align = 'end', placement = 'below' }: IMenuProps): ReactElement {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event: PointerEvent): void => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const close = (): void => {
    setOpen(false);
    button.current?.focus();
  };

  return (
    <div ref={root} className={styles.menu}>
      <button ref={button} type="button" className={styles.trigger} aria-expanded={open} aria-controls={id} aria-label={triggerLabel} onClick={() => setOpen(!open)}>
        {trigger}
      </button>
      {open ? (
        <div id={id} className={[styles.panel, styles[align], styles[placement]].join(' ')}>
          {children(close)}
        </div>
      ) : null}
    </div>
  );
}

export function MenuSection({ children, label }: { children: ReactNode; label?: ReactNode }): ReactElement {
  return (
    <div className={styles.section}>
      {label ? <p className={styles.sectionLabel}>{label}</p> : null}
      {children}
    </div>
  );
}

export function MenuItemButton({ children, onClick, icon }: { children: ReactNode; onClick: () => void; icon?: IconName }): ReactElement {
  return (
    <button type="button" className={styles.item} onClick={onClick}>
      {icon ? <Icon name={icon} size="sm" /> : null}
      {children}
    </button>
  );
}

export function MenuItemLink({ children, to, icon, onNavigate }: { children: ReactNode; to: string; icon?: IconName; onNavigate: () => void }): ReactElement {
  return (
    <Link to={to} className={styles.item} onClick={onNavigate}>
      {icon ? <Icon name={icon} size="sm" /> : null}
      {children}
    </Link>
  );
}
