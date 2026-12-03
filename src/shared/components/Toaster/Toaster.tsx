/**
 * LAYER    shared/components
 * ROLE     Renders the toast stack of shared/lib/toast (UI-DESIGN 5 Toast): bottom-center above the bottom
 *          nav on mobile, top-right on desktop; auto-dismiss after 5 s, paused while hovered or focused.
 *          Mounted once by app/App.tsx.
 * A11Y     Success / info in a polite status region, errors as alerts.
 */
import type { ReactElement } from 'react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import data from './Toaster.data.json';
import styles from './Toaster.module.css';
import { toast } from '../../lib/toast';
import type { IToast } from '../../lib/toast';
import { Icon } from '../Icon/Icon';

const AUTO_DISMISS_MS = 5000;

function ToastItem({ item }: { item: IToast }): ReactElement {
  const { t } = useTranslation();
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return undefined;
    const timer = setTimeout(() => toast.dismiss(item.id), AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [item.id, paused]);
  return (
    <li
      className={`${styles.toast} ${styles[item.tone]}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Icon name={item.tone === 'success' ? 'success' : item.tone === 'error' ? 'error' : 'info'} className={styles.icon} />
      <p className={styles.message} role={item.tone === 'error' ? 'alert' : 'status'}>
        {item.message}
      </p>
      <button type="button" className={styles.close} onClick={() => toast.dismiss(item.id)} aria-label={t(data.dismissKey)}>
        <Icon name="close" size="sm" />
      </button>
      {paused ? null : <span className={styles.progress} aria-hidden="true" />}
    </li>
  );
}

export function Toaster(): ReactElement {
  const items = useSyncExternalStore(toast.subscribe, toast.current, toast.current);
  return (
    <ol className={styles.stack} role="list">
      {items.map((item) => (
        <ToastItem key={item.id} item={item} />
      ))}
    </ol>
  );
}
