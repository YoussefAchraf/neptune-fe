/**
 * LAYER    layouts/ShellParts  (pieces every shell shares - never imports features)
 * ROLE     SkipLink (first focusable element), OfflineBanner (role=status under the header), and
 *          useFullBleed (a route opts out of the page padding with handle: { fullBleed: true }, e.g. the map).
 */
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useMatches } from 'react-router-dom';
import data from './ShellParts.data.json';
import styles from './ShellParts.module.css';
import { paths } from '@/routes/paths';
import { Icon } from '@/shared/components/Icon/Icon';
import { useOnline } from '@/shared/hooks/useOnline';
import { prefersReducedMotion } from '@/shared/hooks/useScrollReveal';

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

/**
 * The logo link of every shell (task 026): always the landing page, at its first section (the hero). Already
 * on the landing, it scrolls back up smoothly (instantly under reduced motion); elsewhere the new page
 * starts at the top.
 */
export function HomeLink({ className, children }: { className?: string; children: ReactNode }): ReactElement {
  const { pathname } = useLocation();
  const toTop = (): void => {
    if (typeof window.scrollTo !== 'function') return;
    const smooth = pathname === paths.home && !prefersReducedMotion();
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
  };
  return (
    <Link to={paths.home} className={className} onClick={toTop}>
      {children}
    </Link>
  );
}

/** True on the landing route (handle: { landing: true }): AppShell then lets the page own its gutters. */
export function useLandingRoute(): boolean {
  return useMatches().some((match) => (match.handle as { landing?: boolean } | undefined)?.landing === true);
}
