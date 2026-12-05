/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     /admin/moderators (super admin, task 014): make a user a moderator of coastal regions by email,
 *          edit a moderator's regions, or remove the role (empty regions -> back to waterman).
 */
import type { ReactElement } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import data from './AdminModeratorsPage.data.json';
import styles from './AdminModeratorsPage.module.css';
import type { IModerator } from '../../api/moderationApi';
import { useCreateModerator, useModerators, useSetModeratorRegions } from '../../hooks/useModeration';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button } from '@/shared/components/Button/Button';
import { SectionCard } from '@/shared/components/Card/Card';
import { Dialog } from '@/shared/components/Dialog/Dialog';
import { TextField } from '@/shared/components/Field/Field';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { Spinner } from '@/shared/components/Spinner/Spinner';
import { EmptyState, ErrorState } from '@/shared/components/States/States';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { parseRegions, regionsToText } from '@/shared/lib/regions';
import { toast } from '@/shared/lib/toast';

export default function AdminModeratorsPage(): ReactElement {
  const { t } = useTranslation();
  const titleRef = usePageTitle(t(data.titleKey));
  const list = useModerators();
  const create = useCreateModerator();
  const setRegions = useSetModeratorRegions();
  const [email, setEmail] = useState('');
  const [regionsText, setRegionsText] = useState('');
  const [editing, setEditing] = useState<IModerator | null>(null);
  const [editText, setEditText] = useState('');
  const regions = parseRegions(regionsText);
  const editRegions = parseRegions(editText);

  return (
    <div className={styles.page}>
      <PageHeader titleRef={titleRef} overline={t(data.overlineKey)} title={t(data.titleKey)} description={t(data.descriptionKey)} />

      <SectionCard title={t(data.addTitleKey)}>
        <form
          className={styles.form}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (!regions?.length || !email.trim()) return;
            create.mutate({ email: email.trim(), regions }, {
              onSuccess: (moderator) => {
                toast.success(t(data.addedKey, { name: moderator.displayName }));
                setEmail('');
                setRegionsText('');
              },
            });
          }}
        >
          <div className={styles.formRow}>
            <TextField label={t(data.emailKey)} type="email" value={email} maxLength={254} required onChange={(event) => setEmail(event.target.value)} />
            <TextField label={t(data.regionsKey)} hint={t(data.regionsHintKey)} value={regionsText} required
              error={regions ? undefined : t(data.regionsErrorKey)} onChange={(event) => setRegionsText(event.target.value)} />
          </div>
          {create.error ? <Banner tone="danger" role="alert">{t(`common:errors.${create.error.code}`)}</Banner> : null}
          <p className={styles.note}>{t(data.tokenNoteKey)}</p>
          <div className={styles.actions}>
            <Button type="submit" variant="primary" icon="plus" loading={create.isPending} disabled={!email.trim() || !regions?.length}>
              {t(data.addKey)}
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
            {list.data.map((moderator) => (
              <li key={moderator.userId} className={styles.row}>
                <div className={styles.who}>
                  <span className={styles.name}>{moderator.displayName}</span>
                  <span className={styles.meta}>{moderator.email}</span>
                  <span className={styles.meta}>{regionsToText(moderator.regions)}</span>
                </div>
                <div className={styles.actions}>
                  <Button variant="secondary" size="sm" icon="map" onClick={() => { setEditing(moderator); setEditText(regionsToText(moderator.regions)); }}>
                    {t(data.editKey)}
                  </Button>
                  <Button variant="ghost" size="sm" icon="close" loading={setRegions.isPending && setRegions.variables.userId === moderator.userId && setRegions.variables.regions.length === 0}
                    onClick={() => setRegions.mutate({ userId: moderator.userId, regions: [] }, { onSuccess: () => toast.success(t(data.removedKey, { name: moderator.displayName })) })}>
                    {t(data.removeKey)}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <Dialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={t(data.editTitleKey, { name: editing?.displayName ?? '' })}
        description={t(data.regionsHintKey)}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              {t(data.cancelKey)}
            </Button>
            <Button
              variant="primary"
              disabled={!editRegions?.length}
              loading={setRegions.isPending}
              onClick={() => {
                if (!editing || !editRegions?.length) return;
                setRegions.mutate({ userId: editing.userId, regions: editRegions }, { onSuccess: () => { setEditing(null); toast.success(t(data.savedKey)); } });
              }}
            >
              {t(data.saveKey)}
            </Button>
          </>
        }
      >
        <TextField label={t(data.regionsKey)} value={editText} error={editRegions ? undefined : t(data.regionsErrorKey)} onChange={(event) => setEditText(event.target.value)} />
        {setRegions.error ? <Banner tone="danger" role="alert">{t(`common:errors.${setRegions.error.code}`)}</Banner> : null}
      </Dialog>
    </div>
  );
}
