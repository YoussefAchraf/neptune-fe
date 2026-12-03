/**
 * LAYER    routes
 * ROLE     The route tree: ServerGate -> layout -> lazily loaded pages (one JS chunk per page). ServerGate
 *          shows the wake-up splash until the backend and its database are ready (free hosting sleeps), so
 *          every page - present and future - mounts against a live backend. The header slot gets the auth
 *          UserMenu; GuestRoute wraps the sign-in page; pages for signed-in users go under ProtectedRoute
 *          (protectedRoutes, first ones in tasks 005-008).
 * DEV-ONLY The hello reference slice is mounted only in dev/test builds (env.isDevBuild): the backend demo
 *          routes are off in production. Removed with the slice in task 004.
 * TRACKING Read this file (with app/App.tsx) to see every screen and how it is reached.
 */
import type { RouteObject } from 'react-router-dom';
import { createBrowserRouter } from 'react-router-dom';
import { paths } from './paths';
import { RouteError } from './RouteError';
import { GuestRoute, ProtectedRoute } from './RouteGuards';
import { UserMenu } from '@/features/auth/components/UserMenu/UserMenu';
import { ServerGate } from '@/features/server-status/components/ServerGate/ServerGate';
import { AppLayout } from '@/layouts/AppLayout/AppLayout';
import { env } from '@/shared/lib/env';

const devOnlyRoutes: RouteObject[] = env.isDevBuild
  ? [
      {
        path: paths.hello,
        lazy: async () => ({ Component: (await import('@/features/hello/pages/HelloPage/HelloPage')).default }),
      },
    ]
  : [];

/** Screens for signed-in users only (spots, sessions... from task 005). */
const protectedRoutes: RouteObject[] = [];

export const router = createBrowserRouter([
  {
    path: paths.home,
    element: (
      <ServerGate>
        <AppLayout headerEnd={<UserMenu />} />
      </ServerGate>
    ),
    errorElement: <RouteError />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('@/features/home/pages/HomePage/HomePage')).default }),
      },
      {
        element: <GuestRoute />,
        children: [
          {
            path: paths.signIn,
            lazy: async () => ({ Component: (await import('@/features/auth/pages/SignInPage/SignInPage')).default }),
          },
        ],
      },
      { element: <ProtectedRoute />, children: protectedRoutes },
      ...devOnlyRoutes,
    ],
  },
]);
