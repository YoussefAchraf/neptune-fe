/**
 * LAYER    features/<name>/pages/<Thing>Page  (the ONLY default exports: routes lazy-load them)
 * ROLE     The sign-in screen (behind GuestRoute, inside AuthShell). Composition only.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import data from './SignInPage.data.json';
import { AuthCard } from '../../components/AuthCard/AuthCard';
import { SignInForm } from '../../components/SignInForm/SignInForm';
import { paths } from '@/routes/paths';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

export default function SignInPage(): ReactElement {
  const { t } = useTranslation();
  const titleRef = usePageTitle(t(data.titleKey));
  return (
    <AuthCard
      titleRef={titleRef}
      title={t(data.titleKey)}
      intro={t(data.introKey)}
      footer={
        <>
          {t(data.newHereKey)} <Link to={paths.register}>{t(data.createKey)}</Link>
        </>
      }
    >
      <SignInForm />
    </AuthCard>
  );
}
