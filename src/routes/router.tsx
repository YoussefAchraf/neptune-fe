/**
 * LAYER    routes
 * ROLE     The route tree: ServerGate -> layout -> lazily loaded pages (one JS chunk per page). ServerGate
 *          shows the wake-up splash until the backend and its database are ready (free hosting sleeps), so
 *          every page - present and future - mounts against a live backend. Guards (ProtectedRoute,
 *          GuestRoute) and layout slots are added here when the auth feature lands.
 * DEV-ONLY The hello reference slice is mounted only in dev/test builds (env.isDevBuild): the backend demo
 *          routes are off in production. Removed with the slice in task 004.
 * TRACKING Read this file (with app/App.tsx) to see every screen and how it is reached.
 */
import type { RouteObject } from 'react-router-dom';
import { createBrowserRouter } from 'react-router-dom';
import { paths } from './paths';
import { RouteError } from './RouteError';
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

export const router = createBrowserRouter([
  {
    path: paths.home,
    element: (
      <ServerGate>
        <AppLayout />
      </ServerGate>
    ),
    errorElement: <RouteError />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('@/features/home/pages/HomePage/HomePage')).default }),
      },
      ...devOnlyRoutes,
    ],
  },
]);
