/**
 * LAYER    shared/components
 * ROLE     Definition list for facts (spot facts, session details): label / value pairs in a responsive grid.
 */
import type { ReactElement, ReactNode } from 'react';
import styles from './KeyValueList.module.css';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/Icon';

export interface IKeyValue {
  id: string;
  label: ReactNode;
  value: ReactNode;
  icon?: IconName;
}

export function KeyValueList({ items, columns = 2 }: { items: readonly IKeyValue[]; columns?: 1 | 2 | 3 }): ReactElement {
  return (
    <dl className={`${styles.list} ${styles[`cols${columns}`]}`}>
      {items.map((item) => (
        <div key={item.id} className={styles.item}>
          <dt className={styles.label}>
            {item.icon ? <Icon name={item.icon} size="sm" /> : null}
            {item.label}
          </dt>
          <dd className={styles.value}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
