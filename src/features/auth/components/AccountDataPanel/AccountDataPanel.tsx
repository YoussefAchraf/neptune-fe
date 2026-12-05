/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx
 * ROLE     Account > Your data (task 013, GDPR): download everything Neptune holds as JSON, and delete the
 *          account - password plus a typed confirmation word, then the session ends and the explanation page
 *          (/account-deleted) opens. The last admin of an organization with members is told to name another.
 * A11Y     The delete button stays disabled until the word matches; server refusals in role="alert".
 */
import type { ReactElement } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import data from './AccountDataPanel.data.json';
import styles from './AccountDataPanel.module.css';
import { errorKey } from '../../authErrors';
import { useDeleteAccount, useExportAccount } from '../../hooks/useAccount';
import { paths } from '@/routes/paths';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button } from '@/shared/components/Button/Button';
import { TextField } from '@/shared/components/Field/Field';
import { toast } from '@/shared/lib/toast';

export function AccountDataPanel(): ReactElement {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const exporting = useExportAccount();
  const deleting = useDeleteAccount();
  const [password, setPassword] = useState('');
  const [word, setWord] = useState('');
  const confirmWord = t(data.confirmWordKey);
  const ready = password.length > 0 && word.trim().toUpperCase() === confirmWord.toUpperCase();
  const wrongPassword = Boolean(deleting.error?.fields['password']);
  const deleteError = deleting.error && !wrongPassword ? (deleting.error.code === 'CONFLICT' ? data.lastAdminKey : errorKey(deleting.error)) : undefined;
  const exportError = errorKey(exporting.error);

  return (
    <div className={styles.panel}>
      <section className={styles.block} aria-labelledby="account-export-title">
        <h3 id="account-export-title" className={styles.title}>
          {t(data.exportTitleKey)}
        </h3>
        <p className={styles.text}>{t(data.exportTextKey)}</p>
        {exportError ? (
          <Banner tone="danger" role="alert">
            {t(exportError)}
          </Banner>
        ) : null}
        <Button icon="download" variant="secondary" className={styles.action} loading={exporting.isPending} onClick={() => exporting.mutate(undefined, { onSuccess: () => toast.success(t(data.exportDoneKey)) })}>
          {t(data.exportKey)}
        </Button>
      </section>

      <section className={`${styles.block} ${styles.danger}`} aria-labelledby="account-delete-title">
        <h3 id="account-delete-title" className={styles.title}>
          {t(data.deleteTitleKey)}
        </h3>
        <p className={styles.text}>{t(data.deleteTextKey)}</p>
        <p className={styles.text}>{t(data.deleteKeepsKey)}</p>
        {deleteError ? (
          <Banner tone="danger" role="alert">
            {t(deleteError)}
          </Banner>
        ) : null}
        <form
          className={styles.form}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (!ready) return;
            deleting.mutate(password, { onSuccess: () => void navigate(paths.accountDeleted, { replace: true }), onError: () => setPassword('') });
          }}
        >
          <TextField
            label={t(data.passwordKey)}
            type="password"
            autoComplete="current-password"
            maxLength={128}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={wrongPassword ? t('auth:errors.WRONG_CURRENT_PASSWORD') : undefined}
          />
          <TextField label={t(data.confirmLabelKey, { word: confirmWord })} autoComplete="off" value={word} onChange={(event) => setWord(event.target.value)} />
          <Button type="submit" variant="danger" icon="warning" className={styles.action} disabled={!ready} loading={deleting.isPending}>
            {t(data.deleteKey)}
          </Button>
        </form>
      </section>
    </div>
  );
}
