/**
 * LAYER    features/<name>/api  (cache contract)
 * ROLE     Feature flags are public and change only with a deploy (long staleTime). Pending check-ins are
 *          user-scoped (the key includes the user id) and fetched on app load and after a check-in - no polling.
 */
import { queryOptions } from '@tanstack/react-query';
import { healthApi } from './healthApi';

export const healthKeys = {
  features: () => ['features'] as const,
  pending: (userId: string) => ['health', userId, 'pending'] as const,
};

export const healthQueries = {
  features: () => queryOptions({ queryKey: healthKeys.features(), queryFn: () => healthApi.features(), staleTime: 3_600_000 }),
  pending: (userId: string) => queryOptions({ queryKey: healthKeys.pending(userId), queryFn: () => healthApi.pending(), staleTime: 300_000 }),
};
