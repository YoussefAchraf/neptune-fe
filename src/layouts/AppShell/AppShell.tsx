/**
 * LAYER    layouts/AppShell  (page shell for signed-in users - never imports features)
 * ROLE     UI-DESIGN 3.2 #2: mobile = top bar + bottom navigation with the center "Log" FAB; tablet = icon rail;
 *          desktop = collapsible sidebar (state persisted per ADR 0011) with "Log session" as the highlight
 *          action and an Admin section for super admins. Feature UI (the user menu) arrives through slots
 *          from routes/router.tsx, and so does the platform role used to filter the navigation.
 * A11Y     Skip link first; nav landmarks labelled; aria-current on the active item; main is the skip target.
 */
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet } from 'react-router-dom';
import data from './AppShell.data.json';
import styles from './AppShell.module.css';
import { HomeLink, MAIN_ID, OfflineBanner, SkipLink, useFullBleed, useLandingRoute } from '../ShellParts/ShellParts';
import { paths } from '@/routes/paths';
import { Icon } from '@/shared/components/Icon/Icon';
import type { IconName } from '@/shared/components/Icon/Icon';
import { IconButton } from '@/shared/components/IconButton/IconButton';
import { Logo } from '@/shared/components/Logo/Logo';
import { useTheme } from '@/shared/hooks/useTheme';

interface INavItem {
  id: string;
  labelKey: string;
  icon: string;
  path: string;
  roles?: string[];
  mobile?: boolean;
  /** Active only on the exact path (a parent path such as /admin). */
  end?: boolean;
}

export interface IAppShellProps {
  /** Platform role of the signed-in user (filters role-only items). */
  role: string;
  /** User menu (top bar, right). */
  userMenu: ReactNode;
  /** Optional notice under the top bar (e.g. pending health check-ins), supplied by routes/Shells.tsx. */
  notice?: ReactNode;
}

function href(item: INavItem): string {
  return paths[item.path as keyof typeof paths] as string;
}

export function AppShell({ role, userMenu, notice }: IAppShellProps): ReactElement {
  const { t } = useTranslation();
  const { sidebarCollapsed, setSidebarCollapsed } = useTheme();
  const fullBleed = useFullBleed();
  const landing = useLandingRoute();
  const nav = data.nav as INavItem[];
  const adminNav = (data.adminNav as INavItem[]).filter((item) => !item.roles || item.roles.includes(role));
  const navClass = ({ isActive }: { isActive: boolean }): string => (isActive ? `${styles.navLink} ${styles.active}` : styles.navLink);

  const renderItem = (item: INavItem): ReactElement => (
    <li key={item.id}>
      <NavLink to={href(item)} end={item.end} className={navClass} title={sidebarCollapsed ? t(item.labelKey) : undefined}>
        <Icon name={item.icon as IconName} />
        <span className={styles.navLabel}>{t(item.labelKey)}</span>
      </NavLink>
    </li>
  );

  return (
    <div className={sidebarCollapsed ? `${styles.shell} ${styles.collapsed}` : styles.shell}>
      <SkipLink />
      <aside className={styles.sidebar} aria-label={t(data.sidebarLabelKey)} data-print="hide">
        <HomeLink className={styles.brand}>
          <Logo compact={sidebarCollapsed} name={t(data.appNameKey)} />
        </HomeLink>
        <Link to={paths.newSession} className={styles.logButton}>
          <Icon name="plus" />
          <span className={styles.navLabel}>{t(data.logSessionKey)}</span>
        </Link>
        <nav aria-label={t(data.mainNavLabelKey)} className={styles.sideNav}>
          <ul role="list" className={styles.navList}>
            {nav.map(renderItem)}
          </ul>
          {adminNav.length ? (
            <>
              <p className={styles.sectionLabel}>{t(data.adminSectionKey)}</p>
              <ul role="list" className={styles.navList}>
                {adminNav.map(renderItem)}
              </ul>
            </>
          ) : null}
        </nav>
        <div className={styles.sidebarFoot}>
          <IconButton
            icon={sidebarCollapsed ? 'expand' : 'collapse'}
            label={t(sidebarCollapsed ? data.expandKey : data.collapseKey)}
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className={styles.collapseButton}
          />
        </div>
      </aside>

      <div className={styles.column}>
        <header className={styles.topBar} data-print="hide">
          <HomeLink className={styles.topBrand}>
            <Logo name={t(data.appNameKey)} />
          </HomeLink>
          <div className={styles.topEnd}>{userMenu}</div>
        </header>
        <OfflineBanner />
        {notice}
        <main id={MAIN_ID} tabIndex={-1} className={[styles.main, fullBleed ? styles.fullBleed : landing ? styles.landing : ''].filter(Boolean).join(' ')}>
          <Outlet />
        </main>
      </div>

      <nav aria-label={t(data.bottomNavLabelKey)} className={styles.bottomNav} data-print="hide">
        <ul role="list" className={styles.bottomList}>
          {nav.slice(0, 2).map((item) => (
            <li key={item.id}>
              <NavLink to={href(item)} end={item.end} className={({ isActive }) => (isActive ? `${styles.bottomLink} ${styles.bottomActive}` : styles.bottomLink)}>
                <Icon name={item.icon as IconName} />
                <span>{t(item.labelKey)}</span>
              </NavLink>
            </li>
          ))}
          <li className={styles.fabSlot}>
            <Link to={paths.newSession} className={styles.fab} aria-label={t(data.logSessionKey)}>
              <Icon name="plus" size="lg" />
            </Link>
          </li>
          {nav.slice(2).map((item) => (
            <li key={item.id}>
              <NavLink to={href(item)} end={item.end} className={({ isActive }) => (isActive ? `${styles.bottomLink} ${styles.bottomActive}` : styles.bottomLink)}>
                <Icon name={item.icon as IconName} />
                <span>{t(item.labelKey)}</span>
              </NavLink>
            </li>
          ))}
          {adminNav.map((item) => (
            <li key={item.id}>
              <NavLink to={href(item)} end={item.end} className={({ isActive }) => (isActive ? `${styles.bottomLink} ${styles.bottomActive}` : styles.bottomLink)}>
                <Icon name={item.icon as IconName} />
                <span>{t(item.labelKey)}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
