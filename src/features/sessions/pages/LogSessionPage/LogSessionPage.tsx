/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     Log a session (UI-DESIGN 6.5): the form (spot preselected from ?spot=), then a success sheet with an
 *          animated check and "View session" / "Log another" / "Back to map". Behind MemberShell.
 *          Draft (ADR 0009, task 017): values are kept on this device while typing and restored with a notice
 *          (spot from ?spot= wins); the user submits manually; success or "Discard draft" removes it.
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
import { useSessionDraft } from '../../hooks/useSessionDraft';
import { useCreateSession } from '../../hooks/useSessions';
import { emptySession, toContent } from '../../sessionSchema';
import type { SessionFormValues } from '../../sessionSchema';
import { paths, pathTo } from '@/routes/paths';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button, ButtonLink } from '@/shared/components/Button/Button';
import { Dialog } from '@/shared/components/Dialog/Dialog';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { SuccessCheck } from '@/shared/components/SuccessCheck/SuccessCheck';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { formatDuration, formatTime } from '@/shared/lib/format';

export default function LogSessionPage(): ReactElement {
  const { t, i18n } = useTranslation();
  const titleRef = usePageTitle(t(data.titleKey));
  const draft = useSessionDraft();
  const [notice, setNotice] = useState(draft.restored !== null);
  const [params] = useSearchParams();
  const create = useCreateSession();
  const [saved, setSaved] = useState<ISession | null>(null);
  const [round, setRound] = useState(0);
  const spotParam = params.get('spot');
  const restored = round === 0 ? draft.restored : null;
  const initial: SessionFormValues = restored ? { ...restored.values, spotId: spotParam ?? restored.values.spotId } : emptySession(spotParam ?? '');
  const discard = (): void => {
    draft.clear();
    setNotice(false);
    create.reset();
    setRound(round + 1);
  };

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
      {notice && restored ? (
        <Banner
          tone="info"
          title={t(data.draftRestoredKey)}
          actions={
            <Button variant="ghost" size="sm" onClick={discard}>
              {t(data.draftDiscardKey)}
            </Button>
          }
        >
          {t(data.draftRestoredTextKey, { time: formatTime(restored.savedAt, i18n.language) })}
        </Banner>
      ) : null}
      <SessionForm
        key={round}
        onChange={draft.save}
        initial={initial}
        serverError={create.error}
        submitLabel={t(data.saveKey)}
        onValid={async (values) => {
          draft.saveNow(values);
          try {
            setSaved(await create.mutateAsync(toContent(values)));
            draft.clear();
            setNotice(false);
          } catch {
            // inline errors + banner
          }
        }}
      />
      {draft.savedAt && !saved ? <p className={styles.draftHint}>{t(data.draftSavedKey)}</p> : null}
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
