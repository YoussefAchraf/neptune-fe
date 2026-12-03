/**
 * LAYER    shared/components
 * ROLE     Collapsible card section (UI-DESIGN 6.5 logger sections): a header button with title, summary line
 *          and rotating chevron; the body opens with the grid-template-rows 0fr -> 1fr animation.
 * A11Y     Button with aria-expanded + aria-controls; collapsed content is `inert` (not focusable).
 */
import type { ReactElement, ReactNode } from 'react';
import { useId, useState } from 'react';
import styles from './Disclosure.module.css';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/Icon';

export interface IDisclosureProps {
  title: ReactNode;
  summary?: ReactNode;
  icon?: IconName;
  defaultOpen?: boolean;
  /** Force open (e.g. the section holds a field with an error). */
  forceOpen?: boolean;
  children: ReactNode;
}

export function Disclosure({ title, summary, icon, defaultOpen = false, forceOpen = false, children }: IDisclosureProps): ReactElement {
  const [openState, setOpen] = useState(defaultOpen);
  const open = openState || forceOpen;
  const id = useId();
  return (
    <section className={open ? `${styles.card} ${styles.open}` : styles.card}>
      <h2 className={styles.heading}>
        <button type="button" className={styles.trigger} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {icon ? (
            <span className={styles.icon}>
              <Icon name={icon} />
            </span>
          ) : null}
          <span className={styles.titles}>
            <span className={styles.title}>{title}</span>
            {summary ? <span className={styles.summary}>{summary}</span> : null}
          </span>
          <Icon name="chevronDown" className={styles.chevron} />
        </button>
      </h2>
      <div id={id} className={styles.region} inert={!open}>
        <div className={styles.inner}>
          <div className={styles.content}>{children}</div>
        </div>
      </div>
    </section>
  );
}
