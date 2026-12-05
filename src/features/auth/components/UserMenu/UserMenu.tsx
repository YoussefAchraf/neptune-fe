/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE - JSX only)
 * ROLE     Header slot (passed to the shells by routes/router.tsx): avatar + name + role opening a menu with
 *          Account, My sessions, the organization (when the user has one, task 010), preferences (theme, Sun mode, language) and Sign out; a sign-in link for
 *          visitors. No email shown in the header (UI-DESIGN 3.2).
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import data from './UserMenu.data.json';
import styles from './UserMenu.module.css';
import { useUserMenu } from './useUserMenu';
import { paths, pathTo } from '@/routes/paths';
import { Avatar } from '@/shared/components/Avatar/Avatar';
import { Icon } from '@/shared/components/Icon/Icon';
import { Menu, MenuItemButton, MenuItemLink, MenuSection } from '@/shared/components/Menu/Menu';
import { LanguageSwitch, SunModeToggle, ThemeSwitch } from '@/shared/components/Preferences/Preferences';

export function UserMenu(): ReactElement | null {
  const { t } = useTranslation();
  const { status, user, signOut, isSigningOut } = useUserMenu();

  if (status === 'unknown') return null;
  if (status === 'signedOut' || !user) {
    return (
      <Link to={paths.signIn} className={styles.link}>
        {t(data.signInKey)}
      </Link>
    );
  }
  const roleKey = data.roleKeys[user.platformRole];
  return (
    <Menu
      triggerLabel={t(data.menuLabelKey, { name: user.displayName })}
      trigger={
        <>
          <Avatar name={user.displayName} seed={user.id} />
          <span className={styles.who}>
            <span className={styles.name}>{user.displayName}</span>
            <span className={styles.role}>{t(roleKey)}</span>
          </span>
          <Icon name="chevronDown" size="sm" className={styles.chevron} />
        </>
      }
    >
      {(close) => (
        <>
          <MenuSection>
            <MenuItemLink to={paths.account} icon="user" onNavigate={close}>
              {t(data.accountKey)}
            </MenuItemLink>
            <MenuItemLink to={paths.sessions} icon="sessions" onNavigate={close}>
              {t(data.sessionsKey)}
            </MenuItemLink>
            <MenuItemLink to={paths.logbook} icon="activity" onNavigate={close}>
              {t(data.logbookKey)}
            </MenuItemLink>
            {user.organization ? (
              <MenuItemLink to={pathTo.organization(user.organization.slug)} icon="crowd" onNavigate={close}>
                {t(data.organizationKey, { name: user.organization.name })}
              </MenuItemLink>
            ) : null}
          </MenuSection>
          <MenuSection label={t(data.preferencesKey)}>
            <div className={styles.prefs}>
              <ThemeSwitch hideLegend />
              <SunModeToggle />
              <LanguageSwitch />
            </div>
          </MenuSection>
          <MenuSection>
            <MenuItemButton icon="logout" onClick={signOut}>
              {t(data.signOutKey)}
              {isSigningOut ? '...' : ''}
            </MenuItemButton>
          </MenuSection>
        </>
      )}
    </Menu>
  );
}
