/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     /account-deleted (task 013): after a deletion request the session is gone; this page explains what
 *          happens next - signed out everywhere, data erased in 30 days, sessions kept anonymous, email sent.
 *          Public (no session needed), inside the auth shell.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './AccountDeletedPage.data.json';
import styles from './AccountDeletedPage.module.css';
import { AuthCard } from '../../components/AuthCard/AuthCard';
import { paths } from '@/routes/paths';
import { ButtonLink } from '@/shared/components/Button/Button';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

export default function AccountDeletedPage(): ReactElement {
  const { t } = useTranslation();
  const titleRef = usePageTitle(t(data.titleKey));
  return (
    <AuthCard titleRef={titleRef} centered title={t(data.titleKey)} intro={t(data.introKey)}>
      <ul className={styles.points} aria-label={t(data.pointsLabelKey)}>
        {data.points.map((key) => (
          <li key={key}>{t(key)}</li>
        ))}
      </ul>
      <ButtonLink to={paths.home} size="lg" fullWidth>
        {t(data.homeKey)}
      </ButtonLink>
    </AuthCard>
  );
}
