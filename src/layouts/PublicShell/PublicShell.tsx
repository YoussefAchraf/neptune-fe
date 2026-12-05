/**
 * LAYER    layouts/PublicShell  (visitor shell - never imports features)
 * ROLE     UI-DESIGN 3.2 #1: top bar (logo, Map / How it works / For organizations, language, theme, Sign in,
 *          Get started) that is transparent over the landing hero and turns solid after 8 px of scroll;
 *          on phones the links move into a drawer. Footer with data sources (Open-Meteo, OpenStreetMap).
 *          Pages other than the landing and full-bleed routes (map) sit in a centred column aligned with the
 *          header bar: max --content-max, --page-gutter on the sides (task 024).
 */
import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import data from './PublicShell.data.json';
import styles from './PublicShell.module.css';
import { HomeLink, MAIN_ID, OfflineBanner, SkipLink, useFullBleed } from '../ShellParts/ShellParts';
import { paths } from '@/routes/paths';
import { ButtonLink } from '@/shared/components/Button/Button';
import { IconButton } from '@/shared/components/IconButton/IconButton';
import { Logo } from '@/shared/components/Logo/Logo';
import { LanguageSwitch, ThemeToggleButton } from '@/shared/components/Preferences/Preferences';
import { useScrolled } from '@/shared/hooks/useScrolled';

export function PublicShell(): ReactElement {
  const { t } = useTranslation();
  const scrolled = useScrolled();
  const fullBleed = useFullBleed();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const onLanding = location.pathname === paths.home;

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const links = (
    <>
      <NavLink to={paths.map} className={({ isActive }) => (isActive ? `${styles.link} ${styles.linkActive}` : styles.link)}>
        {t(data.mapKey)}
      </NavLink>
      <Link to={paths.landingHow} className={styles.link}>
        {t(data.howKey)}
      </Link>
      <Link to={paths.landingOrganizations} className={styles.link}>
        {t(data.orgsKey)}
      </Link>
    </>
  );

  return (
    <div className={styles.shell}>
      <SkipLink />
      <header className={[styles.header, scrolled || !onLanding || menuOpen ? styles.solid : ''].filter(Boolean).join(' ')}>
        <div className={styles.bar}>
          <HomeLink className={styles.brand}>
            <Logo name={t(data.appNameKey)} />
          </HomeLink>
          <nav aria-label={t(data.navLabelKey)} className={styles.nav}>
            {links}
          </nav>
          <div className={styles.end}>
            <div className={styles.desktopOnly}>
              <LanguageSwitch compact />
            </div>
            <ThemeToggleButton />
            <ButtonLink to={paths.signIn} variant="ghost" className={styles.signIn}>
              {t(data.signInKey)}
            </ButtonLink>
            <ButtonLink to={paths.register} variant="primary" className={styles.desktopOnly}>
              {t(data.getStartedKey)}
            </ButtonLink>
            <IconButton
              icon={menuOpen ? 'close' : 'menu'}
              label={t(menuOpen ? data.closeMenuKey : data.menuKey)}
              aria-expanded={menuOpen}
              aria-controls="public-drawer"
              className={styles.menuButton}
              onClick={() => setMenuOpen(!menuOpen)}
            />
          </div>
        </div>
        <div id="public-drawer" className={menuOpen ? `${styles.drawer} ${styles.drawerOpen}` : styles.drawer} inert={!menuOpen}>
          <nav aria-label={t(data.navLabelKey)} className={styles.drawerNav}>
            {links}
          </nav>
          <ButtonLink to={paths.register} variant="primary" fullWidth size="lg">
            {t(data.getStartedKey)}
          </ButtonLink>
          <LanguageSwitch />
        </div>
      </header>
      <OfflineBanner />
      <main id={MAIN_ID} tabIndex={-1} className={[styles.main, fullBleed ? styles.fullBleed : onLanding ? '' : styles.contained].filter(Boolean).join(' ')}>
        <Outlet />
      </main>
      {fullBleed ? null : (
        <footer className={styles.footer}>
          <div className={styles.footerInner}>
            <div className={styles.footerBrand}>
              <HomeLink className={styles.brand}>
                <Logo name={t(data.appNameKey)} />
              </HomeLink>
              <p className={styles.footerTagline}>{t(data.footer.taglineKey)}</p>
            </div>
            <div className={styles.footerCol}>
              <p className={styles.footerTitle}>{t(data.footer.productKey)}</p>
              <Link to={paths.map} className={styles.footerLink}>
                {t(data.mapKey)}
              </Link>
              <Link to={paths.register} className={styles.footerLink}>
                {t(data.getStartedKey)}
              </Link>
              <Link to={paths.signIn} className={styles.footerLink}>
                {t(data.signInKey)}
              </Link>
            </div>
            <div className={styles.footerCol}>
              <p className={styles.footerTitle}>{t(data.footer.dataKey)}</p>
              <a className={styles.footerLink} href="https://open-meteo.com/" rel="noreferrer" target="_blank">
                {t(data.footer.openMeteoKey)}
              </a>
              <a className={styles.footerLink} href="https://www.openstreetmap.org/copyright" rel="noreferrer" target="_blank">
                {t(data.footer.osmKey)}
              </a>
            </div>
            <div className={styles.footerCol}>
              <LanguageSwitch />
              <p className={styles.footerRights}>{t(data.footer.rightsKey, { year: new Date().getFullYear() })}</p>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
