/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     404 (UI-DESIGN 6.13): lost buoy illustration, "This spot is not on our map", Home / Map buttons.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './NotFoundPage.data.json';
import styles from './NotFoundPage.module.css';
import { paths } from '@/routes/paths';
import { ButtonLink } from '@/shared/components/Button/Button';
import { EmptyState } from '@/shared/components/States/States';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

export default function NotFoundPage(): ReactElement {
  const { t } = useTranslation();
  const titleRef = usePageTitle(t(data.titleKey));
  return (
    <div className={styles.page}>
      <h1 ref={titleRef} tabIndex={-1} className={styles.code}>
        404
      </h1>
      <EmptyState
        title={t(data.titleKey)}
        action={
          <div className={styles.actions}>
            <ButtonLink to={paths.home} variant="secondary">
              {t(data.homeKey)}
            </ButtonLink>
            <ButtonLink to={paths.map} icon="map">
              {t(data.mapKey)}
            </ButtonLink>
          </div>
        }
      >
        {t(data.textKey)}
      </EmptyState>
    </div>
  );
}
