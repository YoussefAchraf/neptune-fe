/**
 * LAYER    routes
 * ROLE     /account composed from several features (features never import each other): the auth feature's
 *          AccountPage plus the tabs other features contribute - Health (task 009, only when the backend
 *          reports the health feature on).
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import AccountPage from '@/features/auth/pages/AccountPage/AccountPage';
import type { IAccountExtraTab } from '@/features/auth/pages/AccountPage/AccountPage';
import { HealthConsentPanel } from '@/features/health/components/HealthConsentPanel/HealthConsentPanel';
import { useHealthEnabled } from '@/features/health/hooks/useHealth';

export function AccountRoute(): ReactElement {
  const { t } = useTranslation();
  const healthEnabled = useHealthEnabled();
  const extraTabs: IAccountExtraTab[] = healthEnabled
    ? [{ id: 'health', label: t('health:account.tab'), icon: 'activity', title: t('health:consent.title'), content: <HealthConsentPanel /> }]
    : [];
  return <AccountPage extraTabs={extraTabs} />;
}
