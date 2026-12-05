/**
 * LAYER    routes
 * ROLE     Navigation guards built on the auth session (features/auth useCurrentUser):
 *          - ProtectedRoute: signed-in users only; a visitor goes to the sign-in page, which brings them
 *            back afterwards (location.state.from).
 *          - GuestRoute: visitors only (sign-in, register, forgot password); a signed-in user goes to the map.
 *          While the session is still unknown (first whoami) both show a spinner instead of guessing.
 * RULES    Guards are UX only: the backend authorizes every request on its own (401/403).
 */
import type { ReactElement } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { paths } from './paths';
import styles from './RouteGuards.module.css';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { Spinner } from '@/shared/components/Spinner/Spinner';

function Pending(): ReactElement {
  return (
    <div className={styles.pending}>
      <Spinner />
    </div>
  );
}

export function ProtectedRoute(): ReactElement {
  const { data: user, isPending } = useCurrentUser();
  const location = useLocation();
  if (isPending) return <Pending />;
  if (!user) return <Navigate to={paths.signIn} replace state={{ from: `${location.pathname}${location.search}${location.hash}` }} />;
  return <Outlet />;
}

export function GuestRoute(): ReactElement {
  const { data: user, isPending } = useCurrentUser();
  if (isPending) return <Pending />;
  if (user) return <Navigate to={paths.map} replace />;
  return <Outlet />;
}
