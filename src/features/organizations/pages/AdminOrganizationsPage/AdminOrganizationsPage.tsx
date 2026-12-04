/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     /admin/organizations (super admin, task 010): create an organization (name, slug, plan, regions) and
 *          list every organization with plan, subscription, seats and regions; edit regions in a dialog; open
 *          an organization (super admins may enter any, audited by the API). The first admin is invited from
 *          the organization's members page.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './AdminOrganizationsPage.data.json';
import styles from './AdminOrganizationsPage.module.css';
import { useAdminOrganizationsPage } from './useAdminOrganizationsPage';
import { PLANS } from '../../api/organizationsApi';
import type { Plan } from '../../api/organizationsApi';
import { useRegionLabel } from '../../hooks/useRegionLabel';
import { paths, pathTo } from '@/routes/paths';
import { Badge } from '@/shared/components/Badge/Badge';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button, ButtonLink } from '@/shared/components/Button/Button';
import { SectionCard } from '@/shared/components/Card/Card';
import { Dialog } from '@/shared/components/Dialog/Dialog';
import { SelectField, TextField } from '@/shared/components/Field/Field';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { Spinner } from '@/shared/components/Spinner/Spinner';
import { EmptyState, ErrorState } from '@/shared/components/States/States';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { toast } from '@/shared/lib/toast';

export default function AdminOrganizationsPage(): ReactElement {
  const { t } = useTranslation();
  const titleRef = usePageTitle(t(data.titleKey));
  const page = useAdminOrganizationsPage();
  const regionLabel = useRegionLabel();
  const { list } = page;

  return (
    <div className={styles.page}>
      <PageHeader
        titleRef={titleRef}
        overline={t(data.overlineKey)}
        title={t(data.titleKey)}
        description={t(data.descriptionKey)}
        actions={<ButtonLink to={paths.admin} variant="secondary" icon="download">{t(data.exportsKey)}</ButtonLink>}
      />

      <SectionCard title={t(data.createTitleKey)}>
        <form
          className={styles.form}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (!page.regions) return;
            const name = page.name.trim();
            page.create.mutate(
              { name, slug: page.slug, plan: page.plan, regions: page.regions },
              { onSuccess: () => { toast.success(t(data.createdKey, { name })); page.reset(); } },
            );
          }}
        >
          <div className={styles.formRow}>
            <TextField label={t(data.nameKey)} value={page.name} maxLength={120} required onChange={(event) => page.setName(event.target.value)} />
            <TextField label={t(data.slugKey)} hint={t(data.slugHintKey)} value={page.slug} maxLength={50} required onChange={(event) => page.setSlug(event.target.value)} />
            <SelectField label={t(data.planKey)} value={page.plan} onChange={(event) => page.setPlan(event.target.value as Plan)}>
              {PLANS.map((plan) => (
                <option key={plan} value={plan}>
                  {t(`${data.planKeyPrefix}${plan}`)}
                </option>
              ))}
            </SelectField>
          </div>
          <TextField
            label={t(data.regionsKey)}
            hint={t(data.regionsHintKey)}
            value={page.regionsText}
            onChange={(event) => page.setRegionsText(event.target.value)}
            error={page.regions ? undefined : t(data.regionsErrorKey)}
          />
          {page.create.error ? <Banner tone="danger" role="alert">{t(`common:errors.${page.create.error.code}`)}</Banner> : null}
          <div className={styles.actions}>
            <Button type="submit" variant="primary" icon="plus" loading={page.create.isPending} disabled={!page.name.trim() || !page.slug || !page.regions}>
              {t(data.createKey)}
            </Button>
          </div>
        </form>
      </SectionCard>

      <SectionCard title={t(data.listTitleKey)}>
        {list.isPending ? (
          <Spinner />
        ) : list.error ? (
          <ErrorState error={list.error} onRetry={() => void list.refetch()} />
        ) : list.data.length === 0 ? (
          <EmptyState icon="crowd" title={t(data.emptyKey)} />
        ) : (
          <ul className={styles.list} aria-label={t(data.listTitleKey)}>
            {list.data.map((organization) => (
              <li key={organization.id} className={styles.row}>
                <div className={styles.who}>
                  <span className={styles.name}>
                    {organization.name} <Badge tone="primary">{t(`${data.planKeyPrefix}${organization.plan}`)}</Badge>
                  </span>
                  <span className={styles.meta}>
                    /{organization.slug} - {t(`${data.statusKeyPrefix}${organization.subscriptionStatus}`)} -{' '}
                    {t(data.seatsKey, { used: organization.seats.used, limit: organization.seats.limit })}
                  </span>
                  <span className={styles.meta}>{regionLabel(organization.regions, organization.plan)}</span>
                </div>
                <div className={styles.actions}>
                  <Button variant="secondary" size="sm" icon="map" onClick={() => page.startEditing(organization)}>
                    {t(data.editRegionsKey)}
                  </Button>
                  <ButtonLink to={pathTo.organization(organization.slug)} variant="ghost" size="sm">
                    {t(data.openKey)}
                  </ButtonLink>
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <Dialog
        open={page.editing !== null}
        onClose={page.stopEditing}
        title={t(data.regionsTitleKey, { name: page.editing?.name ?? '' })}
        description={t(data.regionsHintKey)}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={page.stopEditing}>
              {t(data.cancelKey)}
            </Button>
            <Button
              variant="primary"
              disabled={!page.editRegions}
              loading={page.setRegions.isPending}
              onClick={() => {
                const target = page.editing;
                if (!target || !page.editRegions) return;
                page.setRegions.mutate({ slug: target.slug, regions: page.editRegions }, { onSuccess: () => { page.stopEditing(); toast.success(t(data.savedKey)); } });
              }}
            >
              {t(data.saveKey)}
            </Button>
          </>
        }
      >
        <TextField
          label={t(data.regionsKey)}
          value={page.editText}
          onChange={(event) => page.setEditText(event.target.value)}
          error={page.editRegions ? undefined : t(data.regionsErrorKey)}
        />
        {page.setRegions.error ? <Banner tone="danger" role="alert">{t(`common:errors.${page.setRegions.error.code}`)}</Banner> : null}
      </Dialog>
    </div>
  );
}
