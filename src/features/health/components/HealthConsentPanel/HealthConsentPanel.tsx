/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE)
 * ROLE     Health-data consent (GDPR Art. 9, task 009), shown in Account > Health and on /check-in:
 *          - not consented: what is collected and why, the text version, an explicit checkbox, then "I agree";
 *          - consented: a status note and "Withdraw consent", confirmed in a dialog that states past answers are
 *            deleted.
 * RULES    Renders nothing while the flags load or when the health feature is off.
 */
import type { ReactElement } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import data from './HealthConsentPanel.data.json';
import styles from './HealthConsentPanel.module.css';
import { useFeatureFlags, useGrantConsent, useWithdrawConsent } from '../../hooks/useHealth';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button } from '@/shared/components/Button/Button';
import { Dialog } from '@/shared/components/Dialog/Dialog';
import { Checkbox } from '@/shared/components/Field/Field';
import { useSessionUser } from '@/shared/hooks/useSessionUser';
import { toast } from '@/shared/lib/toast';

export function HealthConsentPanel(): ReactElement | null {
  const { t } = useTranslation();
  const { data: flags } = useFeatureFlags();
  const user = useSessionUser();
  const [agreed, setAgreed] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const grant = useGrantConsent();
  const withdraw = useWithdrawConsent();
  if (!flags?.health || !flags.healthConsentVersion || !user) return null;
  const version = flags.healthConsentVersion;
  const error = grant.error ?? withdraw.error;

  if (user.healthConsent) {
    return (
      <div className={styles.panel}>
        <Banner tone="success" icon="check" title={t(data.grantedTitleKey)}>
          {t(data.grantedTextKey)}
        </Banner>
        {error ? <Banner tone="danger" role="alert">{t(`common:errors.${error.code}`)}</Banner> : null}
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => setConfirming(true)}>
            {t(data.withdrawKey)}
          </Button>
        </div>
        <Dialog
          open={confirming}
          onClose={() => setConfirming(false)}
          title={t(data.withdrawTitleKey)}
          description={t(data.withdrawTextKey)}
          tone="danger"
          size="sm"
          footer={
            <>
              <Button variant="ghost" onClick={() => setConfirming(false)}>
                {t(data.cancelKey)}
              </Button>
              <Button
                variant="danger"
                loading={withdraw.isPending}
                onClick={() => withdraw.mutate(undefined, { onSuccess: () => { setConfirming(false); setAgreed(false); toast.success(t(data.withdrawnKey)); } })}
              >
                {t(data.withdrawConfirmKey)}
              </Button>
            </>
          }
        />
      </div>
    );
  }

  return (
    <form className={styles.panel} onSubmit={(event) => { event.preventDefault(); grant.mutate(version, { onSuccess: () => toast.success(t(data.grantedToastKey)) }); }}>
      <p className={styles.text}>{t(data.introKey)}</p>
      <ul className={styles.points}>
        {data.pointsKeys.map((key) => (
          <li key={key}>{t(key)}</li>
        ))}
      </ul>
      <p className={styles.version}>{t(data.versionKey, { version })}</p>
      <Checkbox label={t(data.checkboxKey)} checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
      {error ? <Banner tone="danger" role="alert">{t(`common:errors.${error.code}`)}</Banner> : null}
      <div className={styles.actions}>
        <Button type="submit" variant="primary" disabled={!agreed} loading={grant.isPending}>
          {t(data.grantKey)}
        </Button>
      </div>
    </form>
  );
}
