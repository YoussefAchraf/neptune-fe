/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     My sessions (UI-DESIGN 6.6): month groups with sticky headers, session cards, "Load more" with
 *          skeleton rows, empty state with "Log your first session". Behind MemberShell.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './MySessionsPage.data.json';
import styles from './MySessionsPage.module.css';
import { useMySessionsPage } from './useMySessionsPage';
import { SessionCard } from '../../components/SessionCard/SessionCard';
import { paths } from '@/routes/paths';
import { Button, ButtonLink } from '@/shared/components/Button/Button';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { Skeleton } from '@/shared/components/Skeleton/Skeleton';
import { EmptyState, ErrorState } from '@/shared/components/States/States';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

export default function MySessionsPage(): ReactElement {
  const { t } = useTranslation();
  const titleRef = usePageTitle(t(data.titleKey));
  const { query, groups, total } = useMySessionsPage();
  const newButton = (
    <ButtonLink to={paths.newSession} variant="highlight" icon="plus">
      {t(data.newKey)}
    </ButtonLink>
  );

  return (
    <div className={styles.page}>
      <PageHeader titleRef={titleRef} title={t(data.titleKey)} description={t(data.descriptionKey)} actions={total > 0 ? newButton : undefined} meta={total > 0 ? t(data.countKey, { count: total }) : undefined} />
      {query.isPending ? (
        <div className={styles.list} aria-busy="true">
          <Skeleton variant="block" />
          <Skeleton variant="block" />
          <Skeleton variant="block" />
        </div>
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : total === 0 ? (
        <EmptyState icon="sessions" title={t(data.emptyTitleKey)} action={newButton}>
          {t(data.emptyTextKey)}
        </EmptyState>
      ) : (
        <>
          {groups.map((group) => (
            <section key={group.key} className={styles.group} aria-labelledby={`month-${group.key}`}>
              <h2 id={`month-${group.key}`} className={styles.month}>
                {group.label}
              </h2>
              <ul className={styles.list} role="list">
                {group.sessions.map((session) => (
                  <li key={session.id}>
                    <SessionCard session={session} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {query.isFetchingNextPage ? <Skeleton variant="block" /> : null}
          {query.hasNextPage ? (
            <Button variant="secondary" onClick={() => void query.fetchNextPage()} loading={query.isFetchingNextPage} className={styles.more}>
              {t(data.loadMoreKey)}
            </Button>
          ) : null}
        </>
      )}
    </div>
  );
}
