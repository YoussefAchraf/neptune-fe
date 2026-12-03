/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     Edit a session: the same form prefilled in the spot's time zone; saving PATCHes the full content
 *          and returns to the detail page. Waits for the spot so local times are right.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import data from './EditSessionPage.data.json';
import styles from './EditSessionPage.module.css';
import { SessionForm } from '../../components/SessionForm/SessionForm';
import { useSession, useSessionSpot, useUpdateSession } from '../../hooks/useSessions';
import { toContent, valuesFromSession } from '../../sessionSchema';
import { paths, pathTo } from '@/routes/paths';
import { ButtonLink } from '@/shared/components/Button/Button';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { Skeleton } from '@/shared/components/Skeleton/Skeleton';
import { ErrorState } from '@/shared/components/States/States';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { toast } from '@/shared/lib/toast';

export default function EditSessionPage(): ReactElement {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const titleRef = usePageTitle(t(data.titleKey));
  const { sessionId = '' } = useParams();
  const session = useSession(sessionId);
  const spot = useSessionSpot(session.data?.spotId ?? '');
  const update = useUpdateSession(sessionId);
  const cancel = (
    <ButtonLink to={session.data ? pathTo.session(sessionId) : paths.sessions} variant="ghost" icon="close">
      {t(data.cancelKey)}
    </ButtonLink>
  );

  return (
    <div className={styles.page}>
      <PageHeader titleRef={titleRef} title={t(data.titleKey)} actions={cancel} />
      {session.isError ? (
        <ErrorState error={session.error} onRetry={() => void session.refetch()} />
      ) : !session.data || spot.isPending ? (
        <div aria-busy="true" className={styles.page}>
          <Skeleton variant="block" />
          <Skeleton variant="block" />
        </div>
      ) : (
        <SessionForm
          initial={valuesFromSession(session.data, spot.data?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone)}
          serverError={update.error}
          submitLabel={t(data.saveKey)}
          onValid={async (values) => {
            try {
              await update.mutateAsync(toContent(values));
              toast.success(t(data.savedKey));
              await navigate(pathTo.session(sessionId));
            } catch {
              // inline errors + banner
            }
          }}
        />
      )}
    </div>
  );
}
