/**
 * LAYER    features/<name>/api  (cache contract)
 * ROLE     Assistant status query (is it switched on). Chat answers are mutations, never cached.
 */
import { queryOptions } from '@tanstack/react-query';
import { assistantApi } from './assistantApi';

export const assistantKeys = {
  status: ['assistant', 'status'] as const,
};

export const assistantQueries = {
  status: () => queryOptions({ queryKey: assistantKeys.status, queryFn: () => assistantApi.status(), staleTime: 10 * 60_000, retry: 1 }),
};
