/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     Set a new password from the emailed link /reset-password#token=... (UI-DESIGN 6.2). The token is read
 *          from the fragment once and removed from the address bar (history.replaceState), so it never lands
 *          in history, logs or referrers. Success revokes every session: the user signs in again.
 */
import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactElement } from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import data from './ResetPasswordPage.data.json';
import styles from './ResetPasswordPage.module.css';
import { resetPasswordSchema } from '../../accountSchemas';
import type { ResetPasswordFormValues } from '../../accountSchemas';
import { errorKey, tokenFromHash } from '../../authErrors';
import { AuthCard } from '../../components/AuthCard/AuthCard';
import { PasswordStrength } from '../../components/PasswordStrength/PasswordStrength';
import { useConfirmPasswordReset } from '../../hooks/useAccount';
import { paths } from '@/routes/paths';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button, ButtonLink } from '@/shared/components/Button/Button';
import { TextField } from '@/shared/components/Field/Field';
import { SuccessCheck } from '@/shared/components/SuccessCheck/SuccessCheck';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

function takeToken(): string | null {
  const token = tokenFromHash(window.location.hash);
  if (window.location.hash) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  return token;
}

export default function ResetPasswordPage(): ReactElement {
  const { t } = useTranslation();
  const [token] = useState(takeToken);
  const confirm = useConfirmPasswordReset();
  const form = useForm<ResetPasswordFormValues>({ resolver: zodResolver(resetPasswordSchema), defaultValues: { newPassword: '', confirmPassword: '' } });
  const invalid = !token || confirm.error?.code === 'TOKEN_INVALID';
  const titleRef = usePageTitle(t(confirm.isSuccess ? data.doneTitleKey : invalid ? data.invalidTitleKey : data.titleKey));

  if (confirm.isSuccess) {
    return (
      <AuthCard titleRef={titleRef} centered title={t(data.doneTitleKey)} intro={t(data.doneTextKey)}>
        <div className={styles.mark}>
          <SuccessCheck />
        </div>
        <ButtonLink to={paths.signIn} size="lg" fullWidth>
          {t(data.signInKey)}
        </ButtonLink>
      </AuthCard>
    );
  }

  if (invalid) {
    return (
      <AuthCard titleRef={titleRef} centered title={t(data.invalidTitleKey)} intro={t(data.invalidTextKey)}>
        <div className={styles.mark}>
          <SuccessCheck tone="danger" />
        </div>
        <ButtonLink to={paths.forgotPassword} size="lg" fullWidth>
          {t(data.newLinkKey)}
        </ButtonLink>
      </AuthCard>
    );
  }

  const onSubmit = form.handleSubmit(async ({ newPassword }) => {
    try {
      await confirm.mutateAsync({ token, newPassword });
    } catch {
      // shown below
    }
  });
  const serverErrorKey = errorKey(confirm.error);
  const err = (key: string | undefined): string | undefined => (key ? t(key) : undefined);

  return (
    <AuthCard titleRef={titleRef} icon="lock" title={t(data.titleKey)} intro={t(data.introKey)}>
      <form className={styles.form} onSubmit={onSubmit} noValidate>
        {serverErrorKey ? (
          <Banner tone="danger" role="alert">
            {t(serverErrorKey)}
          </Banner>
        ) : null}
        <div className={styles.group}>
          <TextField {...form.register('newPassword')} label={t(data.newPasswordKey)} type="password" autoComplete="new-password" maxLength={128} hint={t(data.passwordHintKey)} error={err(form.formState.errors.newPassword?.message)} />
          <PasswordStrength password={form.watch('newPassword')} />
        </div>
        <TextField {...form.register('confirmPassword')} label={t(data.confirmKey)} type="password" autoComplete="new-password" maxLength={128} error={err(form.formState.errors.confirmPassword?.message)} />
        <Button type="submit" size="lg" fullWidth loading={form.formState.isSubmitting}>
          {t(data.submitKey)}
        </Button>
      </form>
    </AuthCard>
  );
}
