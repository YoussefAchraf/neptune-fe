/**
 * LAYER    layouts/AuthShell  (sign-in, register, forgot / reset password, verify email)
 * ROLE     UI-DESIGN 6.2: desktop = split screen, left 45 % navy brand panel (contours, wave line, value
 *          points), right the form centered at --content-narrow; mobile = brand band then the form card.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router-dom';
import data from './AuthShell.data.json';
import styles from './AuthShell.module.css';
import { HomeLink, MAIN_ID, OfflineBanner, SkipLink } from '../ShellParts/ShellParts';
import { paths } from '@/routes/paths';
import { Contours, Wave } from '@/shared/components/Decor/Wave';
import { Icon } from '@/shared/components/Icon/Icon';
import { Logo } from '@/shared/components/Logo/Logo';
import { LanguageSwitch, ThemeToggleButton } from '@/shared/components/Preferences/Preferences';

export function AuthShell(): ReactElement {
  const { t } = useTranslation();
  return (
    <div className={styles.shell}>
      <SkipLink />
      <aside className={styles.brandPanel}>
        <Contours className={styles.contours} />
        <HomeLink className={styles.brand}>
          <Logo name={t(data.appNameKey)} />
        </HomeLink>
        <div className={styles.pitch}>
          <p className={styles.quote}>{t(data.quoteKey)}</p>
          <ul role="list" className={styles.points}>
            {data.pointsKeys.map((key) => (
              <li key={key} className={styles.point}>
                <Icon name="check" size="sm" />
                {t(key)}
              </li>
            ))}
          </ul>
        </div>
        <Wave className={styles.wave} />
      </aside>
      <div className={styles.formSide}>
        <header className={styles.tools}>
          <Link to={paths.home} className={styles.back}>
            <Icon name="arrowLeft" size="sm" />
            {t(data.backKey)}
          </Link>
          <div className={styles.toolsEnd}>
            <LanguageSwitch compact />
            <ThemeToggleButton />
          </div>
        </header>
        <OfflineBanner />
        <main id={MAIN_ID} tabIndex={-1} className={styles.main}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
