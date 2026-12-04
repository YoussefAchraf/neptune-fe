/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE)
 * ROLE     App-load notice in the signed-in shell (task 009): when the user has check-ins waiting (sessions that
 *          ended 12 h - 7 days ago), invites them to /check-in. Computed once by GET /health-follow-ups/pending
 *          (no polling); hidden on /check-in itself, when the feature is off or without consent.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import data from './CheckInBanner.data.json';
import styles from './CheckInBanner.module.css';
import { usePendingCheckIns } from '../../hooks/useHealth';
import { paths } from '@/routes/paths';
import { Banner } from '@/shared/components/Banner/Banner';
import { ButtonLink } from '@/shared/components/Button/Button';

export function CheckInBanner(): ReactElement | null {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { data: pending } = usePendingCheckIns();
  const first = pending?.items[0];
  if (!first || pathname === paths.checkIn) return null;
  return (
    <div className={styles.wrap}>
      <Banner
        tone="info"
        icon="activity"
        role="status"
        title={t(data.titleKey, { count: pending.items.length })}
        actions={
          <ButtonLink to={paths.checkIn} variant="primary" size="sm">
            {t(data.actionKey)}
          </ButtonLink>
        }
      >
        {t(data.textKey, { spot: first.spotName })}
      </Banner>
    </div>
  );
}
