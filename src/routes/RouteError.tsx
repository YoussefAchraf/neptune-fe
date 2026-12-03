/**
 * LAYER    routes
 * ROLE     Router error element (UI-DESIGN 6.13): unknown URL -> 404 message; a crash while loading a route
 *          (for example a chunk that failed after a deploy) -> generic error with Reload and a way home.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { paths } from './paths';
import styles from './RouteError.module.css';
import { Button, ButtonLink } from '@/shared/components/Button/Button';
import { EmptyState } from '@/shared/components/States/States';

export function RouteError(): ReactElement {
  const { t } = useTranslation();
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <div className={styles.box} role="alert">
      <EmptyState
        icon={notFound ? 'spot' : 'warning'}
        title={t(notFound ? 'common:notFound.title' : 'common:errors.unexpected')}
        action={
          <div className={styles.actions}>
            {notFound ? null : (
              <Button variant="secondary" icon="refresh" onClick={() => window.location.reload()}>
                {t('common:errors.reload')}
              </Button>
            )}
            <ButtonLink to={paths.home}>{t('common:notFound.home')}</ButtonLink>
          </div>
        }
      />
    </div>
  );
}
