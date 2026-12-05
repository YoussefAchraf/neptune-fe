/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     /org/:orgSlug/about (task 010; moved by 011): plan, subscription, seats, regions and the caller's role. Inside
 *          OrgShell, which already loaded the organization (same cached query). The dashboard (011) is the
 *          organization home (OrgDashboardPage).
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import data from './OrgOverviewPage.data.json';
import styles from './OrgOverviewPage.module.css';
import { useOrganization } from '../../hooks/useOrganizations';
import { useRegionLabel } from '../../hooks/useRegionLabel';
import { Banner } from '@/shared/components/Banner/Banner';
import { SectionCard } from '@/shared/components/Card/Card';
import { KeyValueList } from '@/shared/components/KeyValueList/KeyValueList';
import { Spinner } from '@/shared/components/Spinner/Spinner';

export default function OrgOverviewPage(): ReactElement {
  const { t } = useTranslation();
  const { orgSlug = '' } = useParams();
  const { data: org } = useOrganization(orgSlug);
  const regionLabel = useRegionLabel();
  if (!org) return <Spinner />;
  return (
    <div className={styles.page}>
      <SectionCard title={t(data.titleKey)}>
        <KeyValueList
          items={[
            { id: 'plan', label: t(data.planKey), value: t(`${data.planKeyPrefix}${org.plan}`) },
            { id: 'status', label: t(data.statusKey), value: t(`${data.statusKeyPrefix}${org.subscriptionStatus}`) },
            { id: 'seats', label: t(data.seatsKey), value: t(data.seatsValueKey, { used: org.seats.used, limit: org.seats.limit }) },
            { id: 'role', label: t(data.myRoleKey), value: org.myRole ? t(`${data.roleKeyPrefix}${org.myRole}`) : t(data.superAdminKey) },
            { id: 'regions', label: t(data.regionsKey), value: regionLabel(org.regions, org.plan) },
          ]}
        />
      </SectionCard>
      <Banner tone="info" icon="lock" title={t(data.dataTitleKey)}>
        {t(data.dataTextKey)}
      </Banner>
    </div>
  );
}
