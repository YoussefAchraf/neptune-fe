/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE - JSX only)
 * ROLE     Header slot (passed to AppLayout by routes/router.tsx): the signed-in user's name and a sign-out
 *          button, or a sign-in link for visitors.
 * ANATOMY  UserMenu.tsx + .module.css + .data.json + useUserMenu.ts.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import data from './UserMenu.data.json';
import styles from './UserMenu.module.css';
import { useUserMenu } from './useUserMenu';
import { paths } from '@/routes/paths';

export function UserMenu(): ReactElement | null {
  const { t } = useTranslation();
  const { status, displayName, signOut, isSigningOut } = useUserMenu();

  if (status === 'unknown') return null;
  if (status === 'signedOut') {
    return (
      <Link to={paths.signIn} className={styles.link}>
        {t(data.signInKey)}
      </Link>
    );
  }
  return (
    <div className={styles.menu}>
      <span className={styles.name}>{t(data.signedInAsKey, { name: displayName })}</span>
      <button type="button" className={styles.button} onClick={signOut} disabled={isSigningOut}>
        {t(isSigningOut ? data.signingOutKey : data.signOutKey)}
      </button>
    </div>
  );
}
