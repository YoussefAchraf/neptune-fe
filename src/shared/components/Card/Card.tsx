/**
 * LAYER    shared/components
 * ROLE     Surface container (UI-DESIGN 5 Card): plain, outlined, interactive (lifts on hover - pair it with
 *          ONE link inside that covers the card), highlighted. `as` picks the semantic element.
 */
import type { ReactElement, ReactNode } from 'react';
import styles from './Card.module.css';

export interface ICardProps {
  children: ReactNode;
  variant?: 'plain' | 'outlined' | 'interactive' | 'highlighted' | 'sunken';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  as?: 'div' | 'section' | 'article' | 'li' | 'aside';
  className?: string;
  'aria-labelledby'?: string;
}

export function Card({ children, variant = 'plain', padding = 'md', as: Tag = 'div', className, ...aria }: ICardProps): ReactElement {
  return (
    <Tag {...aria} className={[styles.card, styles[variant], styles[`pad${padding}`], className].filter(Boolean).join(' ')}>
      {children}
    </Tag>
  );
}

export interface ISectionCardProps {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  id?: string;
  className?: string;
}

/** Card with a titled header: the standard block of every page section. */
export function SectionCard({ title, description, actions, children, id, className }: ISectionCardProps): ReactElement {
  const titleId = id ? `${id}-title` : undefined;
  return (
    <Card as="section" className={className} aria-labelledby={titleId}>
      <div className={styles.header}>
        <div className={styles.headings}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          {description ? <p className={styles.description}>{description}</p> : null}
        </div>
        {actions ? <div className={styles.actions}>{actions}</div> : null}
      </div>
      <div className={styles.body}>{children}</div>
    </Card>
  );
}
