/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     /check-in (task 009; the reminder email links here): the consent card when the user has not opted in,
 *          otherwise one check-in card per pending session, or an "all done" state. When the health feature is
 *          off the page says so (the API would answer 404). Behind the signed-in shell.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './CheckInPage.data.json';
import styles from './CheckInPage.module.css';
import { CheckInForm } from '../../components/CheckInForm/CheckInForm';
import { HealthConsentPanel } from '../../components/HealthConsentPanel/HealthConsentPanel';
import { useFeatureFlags, usePendingCheckIns } from '../../hooks/useHealth';
import { paths } from '@/routes/paths';
import { ButtonLink } from '@/shared/components/Button/Button';
import { Card, SectionCard } from '@/shared/components/Card/Card';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { Spinner } from '@/shared/components/Spinner/Spinner';
import { EmptyState, ErrorState } from '@/shared/components/States/States';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { useSessionUser } from '@/shared/hooks/useSessionUser';

function Content(): ReactElement {
  const { t } = useTranslation();
  const flags = useFeatureFlags();
  const user = useSessionUser();
  const pending = usePendingCheckIns();

  if (flags.isPending) return <Spinner />;
  if (!flags.data?.health) return <EmptyState icon="info" title={t(data.offTitleKey)}>{t(data.offTextKey)}</EmptyState>;
  if (!user?.healthConsent) {
    return (
      <SectionCard title={t(data.consentTitleKey)}>
        <HealthConsentPanel />
      </SectionCard>
    );
  }
  if (pending.isPending) return <Spinner />;
  if (pending.error) return <ErrorState error={pending.error} onRetry={() => void pending.refetch()} />;
  if (pending.data.items.length === 0) {
    return (
      <EmptyState icon="success" title={t(data.emptyTitleKey)} action={<ButtonLink to={paths.sessions} variant="secondary">{t(data.sessionsKey)}</ButtonLink>}>
        {t(data.emptyTextKey)}
      </EmptyState>
    );
  }
  return (
    <ul className={styles.list}>
      {pending.data.items.map((item) => (
        <li key={item.surfSessionId}>
          <Card padding="lg">
            <CheckInForm item={item} />
          </Card>
        </li>
      ))}
    </ul>
  );
}

export default function CheckInPage(): ReactElement {
  const { t } = useTranslation();
  const titleRef = usePageTitle(t(data.titleKey));
  return (
    <div className={styles.page}>
      <PageHeader titleRef={titleRef} title={t(data.titleKey)} description={t(data.descriptionKey)} />
      <Content />
    </div>
  );
}
