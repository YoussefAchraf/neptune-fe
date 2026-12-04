/**
 * LAYER    features/<name>/hooks
 * ROLE     Organization billing for components (task 012): the billing view, and the checkout / portal actions
 *          that leave for the provider's page. When the provider sends the browser back to this app's own URL
 *          (fake gateway), the organization and billing caches are refreshed first.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { billingApi } from '../api/billingApi';
import type { IBilling, PaidPlan } from '../api/billingApi';
import { organizationKeys } from '../api/organizationsQueries';
import type { ApiError } from '@/shared/lib/apiError';
import { browserNavigation } from '@/shared/lib/browserNavigation';

export function useBilling(slug: string): UseQueryResult<IBilling, ApiError> {
  return useQuery({ queryKey: organizationKeys.billing(slug), queryFn: () => billingApi.get(slug), staleTime: 30_000 }) as UseQueryResult<IBilling, ApiError>;
}

function useLeaveFor<TVariables>(slug: string, start: (variables: TVariables) => Promise<string>): UseMutationResult<void, ApiError, TVariables> {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, TVariables>({
    mutationFn: async (variables) => {
      const url = await start(variables);
      await queryClient.invalidateQueries({ queryKey: organizationKeys.detail(slug) });
      browserNavigation.assign(url);
    },
  });
}

export function useStartCheckout(slug: string): UseMutationResult<void, ApiError, PaidPlan> {
  return useLeaveFor<PaidPlan>(slug, (plan) => billingApi.checkout(slug, plan));
}

export function useOpenPortal(slug: string): UseMutationResult<void, ApiError, void> {
  return useLeaveFor<void>(slug, () => billingApi.portal(slug));
}
