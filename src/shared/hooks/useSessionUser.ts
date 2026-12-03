/**
 * LAYER    shared/hooks
 * ROLE     Read-only view of the signed-in user from the query cache (never fetches: features/auth owns
 *          whoami). Pages behind MemberShell always have it. Used to scope cache keys by user id.
 */
import { useQuery } from '@tanstack/react-query';
import { CURRENT_USER_KEY } from '../lib/currentUser';
import type { ICurrentUser } from '../types/user';

export function useSessionUser(): ICurrentUser | null {
  const { data } = useQuery<ICurrentUser | null>({ queryKey: CURRENT_USER_KEY, enabled: false, staleTime: Infinity });
  return data ?? null;
}
