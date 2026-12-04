/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx
 * ROLE     Account > Security (UI-DESIGN 6.8): current + new password (strength meter) + confirmation.
 *          The backend keeps this session and revokes the others; a wrong current password is shown on
 *          the field.
 */
import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactElement } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import data from './ChangePasswordForm.data.json';
import styles from './ChangePasswordForm.module.css';
import { changePasswordSchema } from '../../accountSchemas';
import type { ChangePasswordFormValues } from '../../accountSchemas';
import { errorKey } from '../../authErrors';
import { useChangePassword } from '../../hooks/useAccount';
import { PasswordStrength } from '../PasswordStrength/PasswordStrength';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button } from '@/shared/components/Button/Button';
import { TextField } from '@/shared/components/Field/Field';
import { toast } from '@/shared/lib/toast';

export function ChangePasswordForm(): ReactElement {
  const { t } = useTranslation();
  const change = useChangePassword();
  const form = useForm<ChangePasswordFormValues>({ resolver: zodResolver(changePasswordSchema), defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' } });
  const err = (key: string | undefined): string | undefined => (key ? t(key) : undefined);
  const wrongCurrent = change.error?.code === 'INVALID_CREDENTIALS' || Boolean(change.error?.fields['currentPassword']);

  const onSubmit = form.handleSubmit(async ({ currentPassword, newPassword }) => {
    try {
      await change.mutateAsync({ currentPassword, newPassword });
      form.reset();
      toast.success(t(data.doneKey));
    } catch {
      form.resetField('currentPassword');
    }
  });

  const serverErrorKey = wrongCurrent ? undefined : errorKey(change.error);
  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <Banner tone="info">{t(data.infoKey)}</Banner>
      {serverErrorKey ? (
        <Banner tone="danger" role="alert">
          {t(serverErrorKey)}
        </Banner>
      ) : null}
      <TextField
        {...form.register('currentPassword')}
        label={t(data.currentKey)}
        type="password"
        autoComplete="current-password"
        maxLength={128}
        error={err(form.formState.errors.currentPassword?.message) ?? (wrongCurrent ? t('auth:errors.WRONG_CURRENT_PASSWORD') : undefined)}
      />
      <div className={styles.group}>
        <TextField {...form.register('newPassword')} label={t(data.newKey)} type="password" autoComplete="new-password" maxLength={128} hint={t(data.hintKey)} error={err(form.formState.errors.newPassword?.message)} />
        <PasswordStrength password={form.watch('newPassword')} />
      </div>
      <TextField {...form.register('confirmPassword')} label={t(data.confirmKey)} type="password" autoComplete="new-password" maxLength={128} error={err(form.formState.errors.confirmPassword?.message)} />
      <div>
        <Button type="submit" loading={form.formState.isSubmitting} icon="lock">
          {t(data.submitKey)}
        </Button>
      </div>
    </form>
  );
}
