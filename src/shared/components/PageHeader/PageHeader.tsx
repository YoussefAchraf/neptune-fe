/**
 * LAYER    shared/components
 * ROLE     Consistent top of every page (UI-DESIGN 5): optional back link/breadcrumb, overline, H1 (focus
 *          target after navigation - pass the ref from usePageTitle), description, actions.
 */
import type { ReactElement, ReactNode, Ref } from 'react';
import styles from './PageHeader.module.css';

export interface IPageHeaderProps {
  title: ReactNode;
  titleRef?: Ref<HTMLHeadingElement>;
  overline?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  back?: ReactNode;
  meta?: ReactNode;
}

export function PageHeader({ title, titleRef, overline, description, actions, back, meta }: IPageHeaderProps): ReactElement {
  return (
    <header className={styles.header}>
      {back ? <div className={styles.back}>{back}</div> : null}
      <div className={styles.row}>
        <div className={styles.headings}>
          {overline ? <p className={styles.overline}>{overline}</p> : null}
          <h1 ref={titleRef} tabIndex={-1} className={styles.title}>
            {title}
          </h1>
          {meta ? <div className={styles.meta}>{meta}</div> : null}
          {description ? <p className={styles.description}>{description}</p> : null}
        </div>
        {actions ? <div className={styles.actions}>{actions}</div> : null}
      </div>
    </header>
  );
}
