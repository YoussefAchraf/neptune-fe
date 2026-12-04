/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     Ask for a password reset link (UI-DESIGN 6.2). The answer is the same 202 whether or not the
 *          address has an account, so the page always shows "If an account exists, we sent a link".
 */
import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactElement } from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import data from './ForgotPasswordPage.data.json';
import styles from './ForgotPasswordPage.module.css';
import { emailSchema } from '../../accountSchemas';
import type { EmailFormValues } from '../../accountSchemas';
import { apiLocale, errorKey } from '../../authErrors';
import { AuthCard } from '../../components/AuthCard/AuthCard';
import { useRequestPasswordReset } from '../../hooks/useAccount';
import { paths } from '@/routes/paths';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button, ButtonLink } from '@/shared/components/Button/Button';
import { TextField } from '@/shared/components/Field/Field';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

export default function ForgotPasswordPage(): ReactElement {
  const { t, i18n } = useTranslation();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const titleRef = usePageTitle(t(sentTo ? data.sentTitleKey : data.titleKey));
  const form = useForm<EmailFormValues>({ resolver: zodResolver(emailSchema), defaultValues: { email: '' } });
  const request = useRequestPasswordReset();
  const serverErrorKey = errorKey(request.error);

  const onSubmit = form.handleSubmit(async ({ email }) => {
    try {
      await request.mutateAsync({ email: email.trim(), locale: apiLocale(i18n.resolvedLanguage) });
      setSentTo(email.trim());
    } catch {
      // shown in the banner
    }
  });

  if (sentTo) {
    return (
      <AuthCard titleRef={titleRef} centered icon="mail" title={t(data.sentTitleKey)} intro={t(data.sentTextKey, { email: sentTo })}>
        <ButtonLink to={paths.signIn} variant="secondary" fullWidth icon="arrowLeft">
          {t(data.backKey)}
        </ButtonLink>
      </AuthCard>
    );
  }

  const emailError = form.formState.errors.email?.message;
  return (
    <AuthCard titleRef={titleRef} icon="lock" title={t(data.titleKey)} intro={t(data.introKey)}>
      <form className={styles.form} onSubmit={onSubmit} noValidate>
        {serverErrorKey ? (
          <Banner tone="danger" role="alert">
            {t(serverErrorKey)}
          </Banner>
        ) : null}
        <TextField {...form.register('email')} label={t(data.emailKey)} type="email" inputMode="email" autoComplete="email" maxLength={254} error={emailError ? t(emailError) : undefined} />
        <Button type="submit" size="lg" fullWidth loading={form.formState.isSubmitting}>
          {t(data.submitKey)}
        </Button>
        <ButtonLink to={paths.signIn} variant="ghost" icon="arrowLeft">
          {t(data.backKey)}
        </ButtonLink>
      </form>
    </AuthCard>
  );
}
