/**
 * LAYER    features/<name>/pages/<Thing>Page  (the ONLY default exports: routes lazy-load them)
 * ROLE     The sign-in screen (behind GuestRoute: a signed-in user is sent home). Composition only.
 */
import type { ReactElement } from 'react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import data from './SignInPage.data.json';
import styles from './SignInPage.module.css';
import { SignInForm } from '../../components/SignInForm/SignInForm';

export default function SignInPage(): ReactElement {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = `${t(data.titleKey)} - ${t(data.appNameKey)}`;
  }, [t]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{t(data.titleKey)}</h1>
        <p className={styles.intro}>{t(data.introKey)}</p>
      </header>
      <div className={styles.card}>
        <SignInForm />
      </div>
    </div>
  );
}
