/**
 * LAYER    features/<name>/api  (cache contract)
 * ROLE     The session in the query cache: key ['auth', 'me'] holds the signed-in user or null. Login writes
 *          it, logout and an expired session reset it; whoami fills it on start-up.
 */
import { queryOptions } from '@tanstack/react-query';
import { authApi } from './authApi';
import type { ILoginRequest } from './authApi';
import { CURRENT_USER_KEY } from '@/shared/lib/currentUser';

export const authKeys = {
  all: ['auth'] as const,
  me: () => CURRENT_USER_KEY,
};

export const authQueries = {
  // The session only changes through this app's own login/logout (which write the cache) or by expiring
  // (apiClient signals it): no background refetching needed, so no extra request on the free backend.
  me: () => queryOptions({ queryKey: authKeys.me(), queryFn: () => authApi.whoami(), staleTime: Infinity }),
};

export const authMutations = {
  login: { mutationFn: (body: ILoginRequest) => authApi.login(body) },
  logout: { mutationFn: () => authApi.logout() },
};
