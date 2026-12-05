/**
 * LAYER    routes
 * ROLE     The route tree: ServerGate -> shell -> lazily loaded pages (one JS chunk per page). ServerGate shows
 *          the wake-up splash until the backend and its database are ready (free hosting sleeps).
 *          Shells (UI-DESIGN 3.2): AdaptiveShell for public pages (landing, map, spot), AuthShell for the
 *          account flows, MemberShell (signed in) for sessions, account and admin. The assistant launcher
 *          (features/assistant) floats over every route once the backend is ready.
 * TRACKING Read this file (with app/App.tsx) to see every screen and how it is reached.
 */
import type { RouteObject } from 'react-router-dom';
import { createBrowserRouter, Outlet } from 'react-router-dom';
import { paths, routePatterns } from './paths';
import { RouteError } from './RouteError';
import { GuestRoute } from './RouteGuards';
import { AdaptiveShell, AdminOnly, HomeSwitch, MemberShell, ModeratorOnly } from './Shells';
import { AssistantLauncher } from '@/features/assistant/components/AssistantLauncher/AssistantLauncher';
import { ServerGate } from '@/features/server-status/components/ServerGate/ServerGate';
import NotFoundPage from '@/features/system/pages/NotFoundPage/NotFoundPage';
import { AuthShell } from '@/layouts/AuthShell/AuthShell';

const page = (load: () => Promise<{ default: () => React.ReactElement }>): Pick<RouteObject, 'lazy'> => ({
  lazy: async () => ({ Component: (await load()).default }),
});

export const routes: RouteObject[] = [
  {
    element: (
      <ServerGate>
        <Outlet />
        <AssistantLauncher />
      </ServerGate>
    ),
    errorElement: <RouteError />,
    children: [
      {
        element: <AdaptiveShell />,
        children: [
          { index: true, lazy: async () => { const Landing = (await import('@/features/home/pages/HomePage/HomePage')).default; return { element: <HomeSwitch landing={<Landing />} /> }; }, handle: { landing: true } },
          { path: paths.map, ...page(() => import('@/features/spots/pages/MapPage/MapPage')), handle: { fullBleed: true } },
          { path: routePatterns.spot, ...page(() => import('@/features/spots/pages/SpotDetailPage/SpotDetailPage')) },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      {
        element: <AuthShell />,
        children: [
          {
            element: <GuestRoute />,
            children: [
              { path: paths.signIn, ...page(() => import('@/features/auth/pages/SignInPage/SignInPage')) },
              { path: paths.register, ...page(() => import('@/features/auth/pages/RegisterPage/RegisterPage')) },
              { path: paths.forgotPassword, ...page(() => import('@/features/auth/pages/ForgotPasswordPage/ForgotPasswordPage')) },
            ],
          },
          { path: paths.resetPassword, ...page(() => import('@/features/auth/pages/ResetPasswordPage/ResetPasswordPage')) },
          { path: paths.verifyEmail, ...page(() => import('@/features/auth/pages/VerifyEmailPage/VerifyEmailPage')) },
          { path: paths.accountDeleted, ...page(() => import('@/features/auth/pages/AccountDeletedPage/AccountDeletedPage')) },
        ],
      },
      {
        element: <MemberShell />,
        children: [
          { path: paths.account, ...page(() => import('./AccountRoute').then((module) => ({ default: module.AccountRoute }))) },
          { path: paths.orgInvite, ...page(() => import('@/features/organizations/pages/AcceptInvitePage/AcceptInvitePage')) },
          {
            path: routePatterns.organization,
            lazy: async () => ({ Component: (await import('@/features/organizations/components/OrgShell/OrgShell')).OrgShell }),
            children: [
              { index: true, ...page(() => import('@/features/organizations/pages/OrgDashboardPage/OrgDashboardPage')) },
              { path: routePatterns.organizationMembers, ...page(() => import('@/features/organizations/pages/OrgMembersPage/OrgMembersPage')) },
              { path: routePatterns.organizationReport, ...page(() => import('@/features/organizations/pages/OrgReportPage/OrgReportPage')) },
              { path: routePatterns.organizationBilling, ...page(() => import('@/features/organizations/pages/OrgBillingPage/OrgBillingPage')) },
              { path: routePatterns.organizationAbout, ...page(() => import('@/features/organizations/pages/OrgOverviewPage/OrgOverviewPage')) },
            ],
          },
          { path: paths.checkIn, ...page(() => import('@/features/health/pages/CheckInPage/CheckInPage')) },
          { path: paths.sessions, ...page(() => import('@/features/sessions/pages/MySessionsPage/MySessionsPage')) },
          { path: paths.logbook, ...page(() => import('@/features/sessions/pages/LogbookPage/LogbookPage')) },
          { path: paths.newSession, ...page(() => import('@/features/sessions/pages/LogSessionPage/LogSessionPage')) },
          { path: routePatterns.session, ...page(() => import('@/features/sessions/pages/SessionDetailPage/SessionDetailPage')) },
          { path: routePatterns.editSession, ...page(() => import('@/features/sessions/pages/EditSessionPage/EditSessionPage')) },
          {
            element: <AdminOnly fallback={<NotFoundPage />} />,
            children: [
              { path: paths.admin, ...page(() => import('@/features/admin/pages/AdminExportsPage/AdminExportsPage')) },
              { path: paths.adminOrganizations, ...page(() => import('@/features/organizations/pages/AdminOrganizationsPage/AdminOrganizationsPage')) },
              { path: paths.adminModerators, ...page(() => import('@/features/moderation/pages/AdminModeratorsPage/AdminModeratorsPage')) },
            ],
          },
          {
            element: <ModeratorOnly fallback={<NotFoundPage />} />,
            children: [{ path: paths.moderation, ...page(() => import('@/features/moderation/pages/ModerationPage/ModerationPage')) }],
          },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
