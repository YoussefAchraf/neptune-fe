/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     Create an account (UI-DESIGN 6.2 Register): display name, email, password + strength meter,
 *          age confirmation, privacy note; success = "Check your inbox" with resend cooldown.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import data from './RegisterPage.data.json';
import styles from './RegisterPage.module.css';
import { useRegisterPage } from './useRegisterPage';
import { AuthCard } from '../../components/AuthCard/AuthCard';
import { PasswordStrength } from '../../components/PasswordStrength/PasswordStrength';
import { paths } from '@/routes/paths';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button } from '@/shared/components/Button/Button';
import { Checkbox, TextField } from '@/shared/components/Field/Field';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

export default function RegisterPage(): ReactElement {
  const { t } = useTranslation();
  const page = useRegisterPage();
  const titleRef = usePageTitle(t(page.sentTo ? data.sentTitleKey : data.titleKey));
  const { register, watch, formState } = page.form;
  const fieldError = (field: Parameters<typeof page.fieldErrorKey>[0]): string | undefined => {
    const key = page.fieldErrorKey(field);
    return key ? t(key) : undefined;
  };

  if (page.sentTo) {
    return (
      <AuthCard
        titleRef={titleRef}
        centered
        icon="mail"
        title={t(data.sentTitleKey)}
        intro={t(data.sentTextKey, { email: page.sentTo })}
        footer={
          <Button variant="ghost" size="sm" onClick={page.startOver}>
            {t(data.wrongEmailKey)}
          </Button>
        }
      >
        <div className={styles.envelope} aria-hidden="true" />
        <Button variant="secondary" fullWidth icon="refresh" loading={page.isResending} disabled={page.cooldown > 0} onClick={page.resend}>
          {page.cooldown > 0 ? t(data.resendInKey, { seconds: page.cooldown }) : t(data.resendKey)}
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      titleRef={titleRef}
      title={t(data.titleKey)}
      intro={t(data.introKey)}
      footer={
        <>
          {t(data.haveAccountKey)} <Link to={paths.signIn}>{t(data.signInKey)}</Link>
        </>
      }
    >
      <form className={styles.form} onSubmit={page.onSubmit} noValidate>
        {page.serverErrorKey && page.form.formState.isSubmitted ? (
          <Banner tone="danger" role="alert">
            {t(page.serverErrorKey)}
          </Banner>
        ) : null}
        <TextField {...register('displayName')} label={t(data.nameKey)} autoComplete="nickname" maxLength={50} error={fieldError('displayName')} />
        <TextField {...register('email')} label={t(data.emailKey)} type="email" inputMode="email" autoComplete="email" maxLength={254} error={fieldError('email')} />
        <div className={styles.passwordGroup}>
          <TextField {...register('password')} label={t(data.passwordKey)} type="password" autoComplete="new-password" maxLength={128} hint={t(data.passwordHintKey)} error={fieldError('password')} />
          <PasswordStrength password={watch('password')} />
        </div>
        <Checkbox {...register('ageConfirmed')} label={t(data.ageKey)} error={fieldError('ageConfirmed')} />
        <p className={styles.privacy}>{t(data.privacyKey)}</p>
        <Button type="submit" size="lg" fullWidth loading={formState.isSubmitting}>
          {t(data.submitKey)}
        </Button>
      </form>
    </AuthCard>
  );
}
