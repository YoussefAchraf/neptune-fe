/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE - JSX only)
 * ROLE     Email + password sign-in form.
 * ANATOMY  SignInForm.tsx + .module.css + .data.json (i18n keys, ids, limits) + useSignInForm.ts (logic).
 * A11Y     Visible labels, field errors linked with aria-describedby, backend refusal in role="alert",
 *          autocomplete hints so password managers work.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './SignInForm.data.json';
import styles from './SignInForm.module.css';
import { useSignInForm } from './useSignInForm';

export function SignInForm(): ReactElement {
  const { t } = useTranslation();
  const { emailField, passwordField, onSubmit, isSubmitting, emailErrorKey, passwordErrorKey, serverErrorKey } = useSignInForm();
  const emailErrorId = `${data.emailId}-error`;
  const passwordErrorId = `${data.passwordId}-error`;

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      {serverErrorKey ? (
        <p className={styles.alert} role="alert">
          {t(serverErrorKey)}
        </p>
      ) : null}
      <div className={styles.field}>
        <label className={styles.label} htmlFor={data.emailId}>
          {t(data.emailLabelKey)}
        </label>
        <input
          {...emailField}
          id={data.emailId}
          className={styles.input}
          type="email"
          inputMode="email"
          autoComplete="username"
          maxLength={data.emailMaxLength}
          aria-invalid={emailErrorKey ? true : undefined}
          aria-describedby={emailErrorKey ? emailErrorId : undefined}
        />
        {emailErrorKey ? (
          <p id={emailErrorId} className={styles.error}>
            {t(emailErrorKey)}
          </p>
        ) : null}
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor={data.passwordId}>
          {t(data.passwordLabelKey)}
        </label>
        <input
          {...passwordField}
          id={data.passwordId}
          className={styles.input}
          type="password"
          autoComplete="current-password"
          maxLength={data.passwordMaxLength}
          aria-invalid={passwordErrorKey ? true : undefined}
          aria-describedby={passwordErrorKey ? passwordErrorId : undefined}
        />
        {passwordErrorKey ? (
          <p id={passwordErrorId} className={styles.error}>
            {t(passwordErrorKey)}
          </p>
        ) : null}
      </div>
      <button className={styles.button} type="submit" disabled={isSubmitting}>
        {t(isSubmitting ? data.submittingKey : data.submitKey)}
      </button>
    </form>
  );
}
