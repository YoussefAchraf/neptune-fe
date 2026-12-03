/**
 * LAYER    layouts/ShellParts  (pieces every shell shares - never imports features)
 * ROLE     SkipLink (first focusable element), OfflineBanner (role=status under the header), and
 *          useFullBleed (a route opts out of the page padding with handle: { fullBleed: true }, e.g. the map).
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useMatches } from 'react-router-dom';
import data from './ShellParts.data.json';
import styles from './ShellParts.module.css';
import { Icon } from '@/shared/components/Icon/Icon';
import { useOnline } from '@/shared/hooks/useOnline';

export const MAIN_ID = 'main-content';

export function SkipLink(): ReactElement {
  const { t } = useTranslation();
  return (
    <a className={styles.skip} href={`#${MAIN_ID}`}>
      {t(data.skipKey)}
    </a>
  );
}

export function OfflineBanner(): ReactElement | null {
  const { t } = useTranslation();
  const online = useOnline();
  if (online) return null;
  return (
    <div className={styles.offline} role="status">
      <Icon name="offline" size="sm" />
      <span>{t(data.offlineKey)}</span>
    </div>
  );
}

export function useFullBleed(): boolean {
  return useMatches().some((match) => (match.handle as { fullBleed?: boolean } | undefined)?.fullBleed === true);
}
