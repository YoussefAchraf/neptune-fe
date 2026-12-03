/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     Admin > Exports (super_admin): date range with presets and a CSV download of pseudonymized surf
 *          sessions. The backend enforces the role; AdminOnly only hides the page from others.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './AdminExportsPage.data.json';
import styles from './AdminExportsPage.module.css';
import { useAdminExportsPage } from './useAdminExportsPage';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button } from '@/shared/components/Button/Button';
import { SectionCard } from '@/shared/components/Card/Card';
import { TextField } from '@/shared/components/Field/Field';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { toast } from '@/shared/lib/toast';

export default function AdminExportsPage(): ReactElement {
  const { t } = useTranslation();
  const titleRef = usePageTitle(t(data.titleKey));
  const page = useAdminExportsPage();
  const error = page.exporting.error;

  return (
    <div className={styles.page}>
      <PageHeader titleRef={titleRef} overline={t(data.overlineKey)} title={t(data.titleKey)} description={t(data.descriptionKey)} />
      <SectionCard title={t(data.cardTitleKey)} description={t(data.cardTextKey)}>
        <form
          className={styles.form}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void page.run().then((ok) => {
              if (ok) toast.success(t(data.doneKey));
            });
          }}
        >
          <div className={styles.presets} role="group" aria-label={t(data.presetsKey)}>
            {data.presets.map((item) => (
              <Button key={item.id} size="sm" variant="secondary" onClick={() => page.preset(item.days)}>
                {t(item.labelKey)}
              </Button>
            ))}
          </div>
          <div className={styles.dates}>
            <TextField type="date" label={t(data.fromKey)} value={page.from} max={page.to} onChange={(event) => page.setFrom(event.target.value)} />
            <TextField type="date" label={t(data.toKey)} value={page.to} min={page.from} onChange={(event) => page.setTo(event.target.value)} error={page.valid ? undefined : t(data.rangeErrorKey)} />
          </div>
          {error ? (
            <Banner tone="danger" role="alert">
              {error.code === 'VALIDATION_FAILED' ? t(data.rangeErrorKey) : t(`common:errors.${error.code}`)}
            </Banner>
          ) : null}
          <Button type="submit" icon="download" variant="primary" loading={page.exporting.isPending} disabled={!page.valid} className={styles.submit}>
            {t(data.downloadKey)}
          </Button>
        </form>
      </SectionCard>
      <Banner tone="info" icon="lock" title={t(data.privacyTitleKey)}>
        {t(data.privacyTextKey)}
      </Banner>
    </div>
  );
}
