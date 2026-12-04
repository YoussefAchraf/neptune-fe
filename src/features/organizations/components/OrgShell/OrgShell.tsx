/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE)
 * ROLE     Layout of /org/:orgSlug (task 010): organization name, plan and the caller's role, section links
 *          (Dashboard - task 011, Members, Billing - task 012, About), then the section page (Outlet).
 *          Unknown slug and "not a member" both come back 404 from the API: one "not found" state.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet, useParams } from 'react-router-dom';
import data from './OrgShell.data.json';
import styles from './OrgShell.module.css';
import { useOrganization } from '../../hooks/useOrganizations';
import { pathTo } from '@/routes/paths';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { Spinner } from '@/shared/components/Spinner/Spinner';
import { EmptyState, ErrorState } from '@/shared/components/States/States';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

export function OrgShell(): ReactElement {
  const { t } = useTranslation();
  const { orgSlug = '' } = useParams();
  const organization = useOrganization(orgSlug);
  const titleRef = usePageTitle(organization.data?.name ?? t(data.overlineKey));

  if (organization.isPending) return <Spinner />;
  if (organization.error?.code === 'NOT_FOUND') return <EmptyState icon="search" title={t(data.notFoundTitleKey)}>{t(data.notFoundTextKey)}</EmptyState>;
  if (organization.error) return <ErrorState error={organization.error} onRetry={() => void organization.refetch()} />;
  const org = organization.data;
  const plan = t(`${data.planKeyPrefix}${org.plan}`);
  const description = org.myRole
    ? t(data.descriptionKey, { plan, role: t(`${data.roleKeyPrefix}${org.myRole}`) })
    : t(data.descriptionSuperAdminKey, { plan });
  const linkClass = ({ isActive }: { isActive: boolean }): string => (isActive ? `${styles.link} ${styles.active}` : styles.link);

  return (
    <div className={styles.shell}>
      <PageHeader titleRef={titleRef} overline={t(data.overlineKey)} title={org.name} description={description} />
      <nav className={styles.nav} aria-label={t(data.navKey)}>
        <NavLink to={pathTo.organization(org.slug)} end className={linkClass}>
          {t(data.dashboardKey)}
        </NavLink>
        <NavLink to={pathTo.organizationMembers(org.slug)} className={linkClass}>
          {t(data.membersKey)}
        </NavLink>
        <NavLink to={pathTo.organizationBilling(org.slug)} className={linkClass}>
          {t(data.billingKey)}
        </NavLink>
        <NavLink to={pathTo.organizationAbout(org.slug)} className={linkClass}>
          {t(data.aboutKey)}
        </NavLink>
      </nav>
      <Outlet />
    </div>
  );
}
