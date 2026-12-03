/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     Email confirmation from /verify-email#token=... (UI-DESIGN 6.2): verifying -> success (check draw,
 *          signed in, countdown to the map) | invalid link (sign in to get a new one). The token is removed
 *          from the address bar at once; StrictMode double effects are guarded so the single-use token is
 *          sent exactly once.
 */
import type { ReactElement } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import data from './VerifyEmailPage.data.json';
import styles from './VerifyEmailPage.module.css';
import { tokenFromHash } from '../../authErrors';
import { AuthCard } from '../../components/AuthCard/AuthCard';
import { useConfirmEmail } from '../../hooks/useAccount';
import { paths } from '@/routes/paths';
import { ButtonLink } from '@/shared/components/Button/Button';
import { Spinner } from '@/shared/components/Spinner/Spinner';
import { SuccessCheck } from '@/shared/components/SuccessCheck/SuccessCheck';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

function takeToken(): string | null {
  const token = tokenFromHash(window.location.hash);
  if (window.location.hash) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  return token;
}

export default function VerifyEmailPage(): ReactElement {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [token] = useState(takeToken);
  const confirm = useConfirmEmail();
  const sent = useRef(false);
  const [seconds, setSeconds] = useState(data.redirectSeconds);
  const { mutate } = confirm;

  useEffect(() => {
    if (!token || sent.current) return;
    sent.current = true;
    mutate(token);
  }, [token, mutate]);

  useEffect(() => {
    if (!confirm.isSuccess) return undefined;
    if (seconds <= 0) {
      void navigate(paths.map, { replace: true });
      return undefined;
    }
    const timer = setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [confirm.isSuccess, seconds, navigate]);

  const failed = !token || confirm.isError;
  const titleKey = confirm.isSuccess ? data.doneTitleKey : failed ? data.invalidTitleKey : data.verifyingKey;
  const titleRef = usePageTitle(t(titleKey));

  if (confirm.isSuccess) {
    return (
      <AuthCard titleRef={titleRef} centered title={t(data.doneTitleKey)} intro={t(data.doneTextKey, { seconds })}>
        <div className={styles.mark}>
          <SuccessCheck />
        </div>
        <ButtonLink to={paths.map} size="lg" fullWidth iconEnd="arrowRight">
          {t(data.continueKey)}
        </ButtonLink>
      </AuthCard>
    );
  }

  if (failed) {
    return (
      <AuthCard titleRef={titleRef} centered title={t(data.invalidTitleKey)} intro={t(data.invalidTextKey)}>
        <div className={styles.mark}>
          <SuccessCheck tone="danger" />
        </div>
        <ButtonLink to={paths.signIn} size="lg" fullWidth>
          {t(data.signInKey)}
        </ButtonLink>
      </AuthCard>
    );
  }

  return (
    <AuthCard titleRef={titleRef} centered title={t(data.verifyingKey)}>
      <div className={styles.mark}>
        <Spinner />
      </div>
    </AuthCard>
  );
}
