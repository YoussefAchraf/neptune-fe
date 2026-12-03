/**
 * LAYER    shared/components
 * ROLE     Display preference controls (UI-DESIGN 5): ThemeSwitch (system / light / dark), SunModeToggle
 *          (high contrast for bright sun), LanguageSwitch (fr / en, for this visit - not persisted, as the
 *          i18n rules say). Used in menus, the sidebar, the account page and the footer.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './Preferences.data.json';
import styles from './Preferences.module.css';
import { useTheme } from '../../hooks/useTheme';
import type { ThemeChoice } from '../../lib/uiPreferences';
import { SegmentedControl, type IChoiceOption } from '../ChoiceGroup/ChoiceGroup';
import { Switch } from '../Field/Field';
import { IconButton } from '../IconButton/IconButton';

export function ThemeSwitch({ hideLegend = false }: { hideLegend?: boolean }): ReactElement {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const options: IChoiceOption<ThemeChoice>[] = [
    { value: 'system', label: t(data.themeSystemKey), icon: 'system' },
    { value: 'light', label: t(data.themeLightKey), icon: 'light' },
    { value: 'dark', label: t(data.themeDarkKey), icon: 'dark' },
  ];
  return <SegmentedControl legend={t(data.themeKey)} hideLegend={hideLegend} name="theme" value={theme} options={options} onChange={setTheme} />;
}

export function SunModeToggle(): ReactElement {
  const { t } = useTranslation();
  const { sunMode, setSunMode } = useTheme();
  return <Switch label={t(data.sunModeKey)} checked={sunMode} onChange={(event) => setSunMode(event.target.checked)} />;
}

/** Icon button flipping between light and dark (top bars). */
export function ThemeToggleButton(): ReactElement {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const prefersDark = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
  return <IconButton icon={isDark ? 'light' : 'dark'} label={t(isDark ? data.toLightKey : data.toDarkKey)} onClick={() => setTheme(isDark ? 'light' : 'dark')} />;
}

export function LanguageSwitch({ compact = false }: { compact?: boolean }): ReactElement {
  const { t, i18n } = useTranslation();
  const current = i18n.resolvedLanguage === 'fr' ? 'fr' : 'en';
  return (
    <div className={compact ? `${styles.language} ${styles.compact}` : styles.language} role="group" aria-label={t(data.languageKey)}>
      {(['fr', 'en'] as const).map((lng) => (
        <button
          key={lng}
          type="button"
          lang={lng}
          className={styles.lang}
          aria-pressed={current === lng}
          onClick={() => {
            void i18n.changeLanguage(lng);
            document.documentElement.lang = lng;
          }}
        >
          {t(`${data.languageNamesKey}.${lng}`)}
        </button>
      ))}
    </div>
  );
}
