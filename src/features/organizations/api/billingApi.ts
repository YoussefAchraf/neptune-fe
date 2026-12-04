/**
 * LAYER    features/<name>/api
 * ROLE     Organization billing (task 012, et-be docs/features/billing.md, contracts/openapi/billing.yaml): the
 *          billing view and the checkout / portal sessions, which answer a URL the browser leaves for.
 */
import type { Plan, SubscriptionStatus } from './organizationsApi';
import { apiClient } from '@/shared/lib/apiClient';

export type PaidPlan = 'pro' | 'enterprise';

export interface IBilling {
  plan: Plan;
  subscriptionStatus: SubscriptionStatus;
  seats: { used: number; limit: number };
  regionLimit: number | null;
  dataAccess: boolean;
  hasBillingAccount: boolean;
  canManage: boolean;
  provider: 'stripe' | 'fake';
  offers: { plan: PaidPlan; seats: number; regions: number | null }[];
}

const base = (slug: string): string => `/v1/orgs/${encodeURIComponent(slug)}/billing`;

export const billingApi = {
  async get(slug: string): Promise<IBilling> {
    const { data } = await apiClient.get<{ billing: IBilling }>(base(slug));
    return data.billing;
  },
  async checkout(slug: string, plan: PaidPlan): Promise<string> {
    const { data } = await apiClient.post<{ url: string }>(`${base(slug)}/checkout-session`, { plan });
    return data.url;
  },
  async portal(slug: string): Promise<string> {
    const { data } = await apiClient.post<{ url: string }>(`${base(slug)}/portal-session`, {});
    return data.url;
  },
};
