/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     /org-invite#token=... (task 010, link of the invite email). Behind the signed-in shell: a visitor signs
 *          in first and comes back here with the fragment (ProtectedRoute keeps the hash). The token stays in
 *          the fragment, so it never reaches server or proxy logs; it is sent only in the POST body.
 * STATES   missing token, ready, joining, joined (link to the organization), error (TOKEN_INVALID, FORBIDDEN for
 *          another address, CONFLICT when already in an organization, or a generic message).
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import data from './AcceptInvitePage.data.json';
import styles from './AcceptInvitePage.module.css';
import { useAcceptInvite } from '../../hooks/useOrganizations';
import { pathTo } from '@/routes/paths';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button, ButtonLink } from '@/shared/components/Button/Button';
import { SectionCard } from '@/shared/components/Card/Card';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

function tokenFrom(hash: string): string | null {
  const token = new URLSearchParams(hash.replace(/^#/, '')).get('token');
  return token && token.length > 0 ? token : null;
}

export default function AcceptInvitePage(): ReactElement {
  const { t } = useTranslation();
  const titleRef = usePageTitle(t(data.titleKey));
  const { hash } = useLocation();
  const token = tokenFrom(hash);
  const accept = useAcceptInvite();
  const organization = accept.data?.organization ?? null;
  const errorCode = accept.error?.code;
  const errorText = errorCode && data.knownErrors.includes(errorCode) ? t(`${data.errorKeyPrefix}${errorCode}`) : errorCode ? t(`common:errors.${errorCode}`) : null;

  return (
    <div className={styles.page}>
      <PageHeader titleRef={titleRef} title={t(data.titleKey)} />
      <SectionCard title={t(data.titleKey)}>
        <div className={styles.body}>
          {!token ? (
            <Banner tone="warning" role="alert">{t(data.missingTokenKey)}</Banner>
          ) : organization ? (
            <>
              <Banner tone="success" icon="check" role="status" title={t(data.joinedKey, { name: organization.name })} />
              <div className={styles.actions}>
                <ButtonLink to={pathTo.organization(organization.slug)} variant="primary">
                  {t(data.openKey, { name: organization.name })}
                </ButtonLink>
              </div>
            </>
          ) : (
            <>
              <p>{t(data.textKey)}</p>
              {errorText ? <Banner tone="danger" role="alert">{errorText}</Banner> : null}
              <div className={styles.actions}>
                <Button variant="primary" icon="crowd" loading={accept.isPending} onClick={() => accept.mutate(token)}>
                  {t(data.joinKey)}
                </Button>
              </div>
            </>
          )}
        </div>
      </SectionCard>
    </div>
  );
}
