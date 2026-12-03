/**
 * LAYER    features/<name>/components/<Thing>/use<Thing>.ts  (component LOGIC)
 * ROLE     What the header shows: nothing while the session is unknown, the user's menu when signed in, a
 *          sign-in link otherwise. Signing out returns to the landing page.
 */
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import { useLogout } from '../../hooks/useLogout';
import { paths } from '@/routes/paths';
import type { ICurrentUser } from '@/shared/types/user';

export interface IUserMenuState {
  status: 'unknown' | 'signedIn' | 'signedOut';
  user: ICurrentUser | null | undefined;
  signOut: () => void;
  isSigningOut: boolean;
}

export function useUserMenu(): IUserMenuState {
  const { data: user, isPending } = useCurrentUser();
  const logout = useLogout();
  const navigate = useNavigate();

  const signOut = useCallback(() => {
    logout.mutate(undefined, { onSettled: () => void navigate(paths.home, { replace: true }) });
  }, [logout, navigate]);

  return {
    status: isPending ? 'unknown' : user ? 'signedIn' : 'signedOut',
    user,
    signOut,
    isSigningOut: logout.isPending,
  };
}
