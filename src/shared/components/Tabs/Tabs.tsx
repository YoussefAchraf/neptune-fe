/**
 * LAYER    shared/components
 * ROLE     Tabs (UI-DESIGN 5): ARIA tablist with roving focus (arrow keys, Home, End), controlled by the
 *          caller (the account page syncs it to ?tab=). Horizontal scroll on mobile, vertical from desktop
 *          when `orientation="responsive"`.
 */
import type { KeyboardEvent, ReactElement, ReactNode } from 'react';
import { useId, useRef } from 'react';
import styles from './Tabs.module.css';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/Icon';

export interface ITab<TId extends string> {
  id: TId;
  label: string;
  icon?: IconName;
}

export interface ITabsProps<TId extends string> {
  label: string;
  tabs: readonly ITab<TId>[];
  selected: TId;
  onSelect: (id: TId) => void;
  children: ReactNode;
  orientation?: 'horizontal' | 'responsive';
}

export function Tabs<TId extends string>({ label, tabs, selected, onSelect, children, orientation = 'horizontal' }: ITabsProps<TId>): ReactElement {
  const base = useId();
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const index = tabs.findIndex((tab) => tab.id === selected);
    const keys: Record<string, number> = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: tabs.length - 1 };
    const target = keys[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = tabs[(target + tabs.length) % tabs.length];
    if (!next) return;
    onSelect(next.id);
    refs.current[next.id]?.focus();
  };
  return (
    <div className={orientation === 'responsive' ? `${styles.tabs} ${styles.responsive}` : styles.tabs}>
      <div role="tablist" aria-label={label} className={styles.list} onKeyDown={onKeyDown}>
        {tabs.map((tab) => {
          const active = tab.id === selected;
          return (
            <button
              key={tab.id}
              ref={(element) => {
                refs.current[tab.id] = element;
              }}
              type="button"
              role="tab"
              id={`${base}-${tab.id}-tab`}
              aria-selected={active}
              aria-controls={`${base}-panel`}
              tabIndex={active ? 0 : -1}
              className={styles.tab}
              onClick={() => onSelect(tab.id)}
            >
              {tab.icon ? <Icon name={tab.icon} size="sm" /> : null}
              {tab.label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-${selected}-tab`} className={styles.panel} tabIndex={0}>
        {children}
      </div>
    </div>
  );
}
