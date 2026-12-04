/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     Log a session (UI-DESIGN 6.5): the form (spot preselected from ?spot=), then a success sheet with an
 *          animated check and "View session" / "Log another" / "Back to map". Behind MemberShell.
 */
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import data from './LogSessionPage.data.json';
import styles from './LogSessionPage.module.css';
import type { ISession } from '../../api/sessionsApi';
import { SessionForm } from '../../components/SessionForm/SessionForm';
import { SessionPhotos } from '../../components/SessionPhotos/SessionPhotos';
import { useCreateSession } from '../../hooks/useSessions';
import { emptySession, toContent } from '../../sessionSchema';
import { paths, pathTo } from '@/routes/paths';
import { Button, ButtonLink } from '@/shared/components/Button/Button';
import { Dialog } from '@/shared/components/Dialog/Dialog';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { SuccessCheck } from '@/shared/components/SuccessCheck/SuccessCheck';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { formatDuration } from '@/shared/lib/format';

export default function LogSessionPage(): ReactElement {
  const { t } = useTranslation();
  const titleRef = usePageTitle(t(data.titleKey));
  const [params] = useSearchParams();
  const create = useCreateSession();
  const [saved, setSaved] = useState<ISession | null>(null);
  const [round, setRound] = useState(0);
  const initial = emptySession(params.get('spot') ?? '');

  return (
    <div className={styles.page}>
      <PageHeader
        titleRef={titleRef}
        title={t(data.titleKey)}
        description={t(data.descriptionKey)}
        actions={
          <ButtonLink to={paths.sessions} variant="ghost" icon="close">
            {t(data.cancelKey)}
          </ButtonLink>
        }
      />
      <SessionForm
        key={round}
        initial={initial}
        serverError={create.error}
        submitLabel={t(data.saveKey)}
        onValid={async (values) => {
          try {
            setSaved(await create.mutateAsync(toContent(values)));
          } catch {
            // inline errors + banner
          }
        }}
      />
      <Dialog
        open={saved !== null}
        onClose={() => setSaved(null)}
        size="sm"
        title={t(data.successTitleKey)}
        footer={
          <div className={styles.successActions}>
            {saved ? (
              <ButtonLink to={pathTo.session(saved.id)} variant="primary" fullWidth>
                {t(data.viewKey)}
              </ButtonLink>
            ) : null}
            <Button
              variant="secondary"
              fullWidth
              onClick={() => {
                setSaved(null);
                create.reset();
                setRound(round + 1);
              }}
            >
              {t(data.anotherKey)}
            </Button>
            <ButtonLink to={paths.logbook} variant="secondary" icon="activity" fullWidth>
              {t(data.logbookKey)}
            </ButtonLink>
            <ButtonLink to={paths.map} variant="ghost" fullWidth>
              {t(data.mapKey)}
            </ButtonLink>
          </div>
        }
      >
        <div className={styles.success}>
          <SuccessCheck />
          <p>{saved ? t(data.successTextKey, { duration: formatDuration(saved.durationMinutes) }) : null}</p>
        </div>
        {saved ? (
          <section className={styles.photos} aria-label={t(data.photosKey)}>
            <h3 className={styles.photosTitle}>{t(data.photosKey)}</h3>
            <SessionPhotos sessionId={saved.id} editable />
          </section>
        ) : null}
      </Dialog>
    </div>
  );
}
