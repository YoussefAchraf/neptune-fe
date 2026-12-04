/**
 * LAYER    routes
 * ROLE     Chooses the page shell from the session (UI-DESIGN 3.2) and feeds it the feature slots, so layouts
 *          never import features:
 *          - AdaptiveShell: public pages (landing, map, spot) - AppShell when signed in, PublicShell otherwise;
 *          - MemberShell: signed-in pages (ProtectedRoute semantics) inside AppShell;
 *          - AdminOnly: super admins only (others get the 404 page - the backend answers 403 anyway);
 *          - ModeratorOnly: moderators and super admins (task 014).
 */
import type { ReactElement } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { paths } from './paths';
import styles from './RouteGuards.module.css';
import { UserMenu } from '@/features/auth/components/UserMenu/UserMenu';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { CheckInBanner } from '@/features/health/components/CheckInBanner/CheckInBanner';
import { AppShell } from '@/layouts/AppShell/AppShell';
import { PublicShell } from '@/layouts/PublicShell/PublicShell';
import { Spinner } from '@/shared/components/Spinner/Spinner';

function Pending(): ReactElement {
  return (
    <div className={styles.pending}>
      <Spinner />
    </div>
  );
}

export function AdaptiveShell(): ReactElement {
  const { data: user, isPending } = useCurrentUser();
  if (isPending) return <Pending />;
  return user ? <AppShell role={user.platformRole} userMenu={<UserMenu />} notice={<CheckInBanner />} /> : <PublicShell />;
}

export function MemberShell(): ReactElement {
  const { data: user, isPending } = useCurrentUser();
  const location = useLocation();
  if (isPending) return <Pending />;
  if (!user) return <Navigate to={paths.signIn} replace state={{ from: `${location.pathname}${location.search}` }} />;
  return <AppShell role={user.platformRole} userMenu={<UserMenu />} notice={<CheckInBanner />} />;
}

/** "/" : the landing for visitors, the map for signed-in users. */
export function HomeSwitch({ landing }: { landing: ReactElement }): ReactElement {
  const { data: user } = useCurrentUser();
  return user ? <Navigate to={paths.map} replace /> : landing;
}

export function AdminOnly({ fallback }: { fallback: ReactElement }): ReactElement {
  const { data: user } = useCurrentUser();
  return user?.platformRole === 'super_admin' ? <Outlet /> : fallback;
}

export function ModeratorOnly({ fallback }: { fallback: ReactElement }): ReactElement {
  const { data: user } = useCurrentUser();
  return user?.platformRole === 'super_admin' || user?.platformRole === 'moderator' ? <Outlet /> : fallback;
}
