/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     /org/:orgSlug/billing (task 012): current plan, status, seats and regions; return notices after the
 *          provider (?checkout=success|canceled); paused-data and overdue warnings; the paid offers with a
 *          checkout button, or the portal button once subscribed. Admins act; analysts read. ngo_free is granted
 *          by Neptune and never billed. The `fake` provider (no Stripe keys) is announced.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useSearchParams } from 'react-router-dom';
import data from './OrgBillingPage.data.json';
import styles from './OrgBillingPage.module.css';
import type { IBilling } from '../../api/billingApi';
import { useBilling, useOpenPortal, useStartCheckout } from '../../hooks/useBilling';
import { Badge } from '@/shared/components/Badge/Badge';
import type { BadgeTone } from '@/shared/components/Badge/Badge';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button } from '@/shared/components/Button/Button';
import { Card, SectionCard } from '@/shared/components/Card/Card';
import { KeyValueList } from '@/shared/components/KeyValueList/KeyValueList';
import { Spinner } from '@/shared/components/Spinner/Spinner';
import { ErrorState } from '@/shared/components/States/States';

const STATUS_TONE: Record<IBilling['subscriptionStatus'], BadgeTone> = { none: 'neutral', trialing: 'info', active: 'success', past_due: 'warning', canceled: 'danger' };
const LIVE = new Set(['active', 'trialing', 'past_due']);

export default function OrgBillingPage(): ReactElement {
  const { t } = useTranslation();
  const { orgSlug = '' } = useParams();
  const [search] = useSearchParams();
  const billing = useBilling(orgSlug);
  const checkout = useStartCheckout(orgSlug);
  const portal = useOpenPortal(orgSlug);

  if (billing.isPending) return <Spinner />;
  if (billing.error) return <ErrorState error={billing.error} onRetry={() => void billing.refetch()} />;
  const view = billing.data;
  const returned = search.get('checkout');
  const subscribed = LIVE.has(view.subscriptionStatus) && view.hasBillingAccount;
  const actionError = checkout.error ?? portal.error;

  return (
    <div className={styles.page}>
      {returned === 'success' ? (
        <Banner tone="success" icon="success" role="status" title={t(data.successTitleKey)}>
          {t(data.successTextKey, { plan: t(`${data.planKeyPrefix}${view.plan}`) })}
        </Banner>
      ) : null}
      {returned === 'canceled' ? (
        <Banner tone="info" role="status" title={t(data.canceledTitleKey)}>
          {t(data.canceledTextKey)}
        </Banner>
      ) : null}
      {!view.dataAccess ? (
        <Banner tone="danger" icon="lock" title={t(data.pausedTitleKey)}>
          {t(data.pausedTextKey)}
        </Banner>
      ) : null}
      {view.subscriptionStatus === 'past_due' ? (
        <Banner tone="warning" icon="warning" title={t(data.pastDueTitleKey)}>
          {t(data.pastDueTextKey)}
        </Banner>
      ) : null}
      {actionError ? (
        <Banner tone="danger" role="alert">
          {t(`common:errors.${actionError.code}`)}
        </Banner>
      ) : null}

      <SectionCard title={t(data.currentTitleKey)}>
        <KeyValueList
          items={[
            { id: 'plan', label: t(data.planKey), value: t(`${data.planKeyPrefix}${view.plan}`) },
            { id: 'status', label: t(data.statusKey), value: <Badge tone={STATUS_TONE[view.subscriptionStatus]}>{t(`${data.statusKeyPrefix}${view.subscriptionStatus}`)}</Badge> },
            { id: 'seats', label: t(data.seatsKey), value: t(data.seatsValueKey, { used: view.seats.used, limit: view.seats.limit }) },
            { id: 'regions', label: t(data.regionsKey), value: view.regionLimit === null ? t(data.regionsAllKey) : t(data.regionsValueKey, { count: view.regionLimit }) },
          ]}
        />
      </SectionCard>

      {view.plan === 'ngo_free' ? (
        <Banner tone="info" icon="info" title={t(data.ngoTitleKey)}>
          {t(data.ngoTextKey)}
        </Banner>
      ) : (
        <>
          {view.provider === 'fake' ? (
            <Banner tone="warning" icon="info" title={t(data.fakeTitleKey)}>
              {t(data.fakeTextKey)}
            </Banner>
          ) : null}
          {subscribed ? (
            <SectionCard title={t(data.manageTitleKey)} description={t(data.manageTextKey)}>
              {view.canManage ? (
                <Button icon="settings" variant="primary" className={styles.action} loading={portal.isPending} onClick={() => portal.mutate()}>
                  {t(data.manageKey)}
                </Button>
              ) : (
                <p className={styles.muted}>{t(data.adminOnlyKey)}</p>
              )}
            </SectionCard>
          ) : (
            <SectionCard title={t(data.offersTitleKey)} description={t(data.offersTextKey)}>
              <ul className={styles.offers}>
                {view.offers.map((offer) => (
                  <li key={offer.plan}>
                    <Card padding="lg" className={styles.offer}>
                      <h3 className={styles.offerTitle}>{t(`${data.planKeyPrefix}${offer.plan}`)}</h3>
                      <ul className={styles.facts}>
                        <li>{t(data.offerSeatsKey, { count: offer.seats })}</li>
                        <li>{offer.regions === null ? t(data.regionsAllKey) : t(data.offerRegionsKey, { count: offer.regions })}</li>
                        <li>{t(data.offerFeaturesKey)}</li>
                      </ul>
                      {view.canManage ? (
                        <Button
                          variant={offer.plan === 'enterprise' ? 'primary' : 'secondary'}
                          loading={checkout.isPending && checkout.variables === offer.plan}
                          disabled={checkout.isPending}
                          onClick={() => checkout.mutate(offer.plan)}
                        >
                          {t(data.chooseKey, { plan: t(`${data.planKeyPrefix}${offer.plan}`) })}
                        </Button>
                      ) : null}
                    </Card>
                  </li>
                ))}
              </ul>
              {view.canManage ? null : <p className={styles.muted}>{t(data.adminOnlyKey)}</p>}
            </SectionCard>
          )}
        </>
      )}
    </div>
  );
}
