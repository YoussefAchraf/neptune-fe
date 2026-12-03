/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE - JSX only)
 * ROLE     Email + password sign-in form (UI-DESIGN 6.2): "Forgot password?" above the password field,
 *          full-width primary submit, refusal banner at the top with "Send a new link" when unverified.
 * A11Y     Visible labels, field errors linked with aria-describedby, backend refusal in role="alert",
 *          autocomplete hints so password managers work (paste allowed - WCAG 3.3.8).
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import data from './SignInForm.data.json';
import styles from './SignInForm.module.css';
import { useSignInForm } from './useSignInForm';
import { paths } from '@/routes/paths';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button } from '@/shared/components/Button/Button';
import { TextField } from '@/shared/components/Field/Field';

export function SignInForm(): ReactElement {
  const { t } = useTranslation();
  const form = useSignInForm();

  return (
    <form className={styles.form} onSubmit={form.onSubmit} noValidate>
      {form.serverErrorKey ? (
        <Banner
          tone={form.resent ? 'success' : 'danger'}
          role="alert"
          actions={
            form.canResend && !form.resent ? (
              <Button size="sm" variant="secondary" icon="mail" loading={form.isResending} onClick={form.resend}>
                {t(data.resendKey)}
              </Button>
            ) : null
          }
        >
          {form.resent ? t(data.resentKey) : t(form.serverErrorKey)}
        </Banner>
      ) : null}
      <TextField
        {...form.emailField}
        id={data.emailId}
        label={t(data.emailLabelKey)}
        type="email"
        inputMode="email"
        autoComplete="username"
        maxLength={data.emailMaxLength}
        error={form.emailErrorKey ? t(form.emailErrorKey) : undefined}
      />
      <TextField
        {...form.passwordField}
        id={data.passwordId}
        label={t(data.passwordLabelKey)}
        labelEnd={
          <Link to={paths.forgotPassword} className={styles.forgot}>
            {t(data.forgotKey)}
          </Link>
        }
        type="password"
        autoComplete="current-password"
        maxLength={data.passwordMaxLength}
        error={form.passwordErrorKey ? t(form.passwordErrorKey) : undefined}
      />
      <Button type="submit" size="lg" fullWidth loading={form.isSubmitting}>
        {t(data.submitKey)}
      </Button>
    </form>
  );
}
