/**
 * LAYER    routes (route-public: importable by every layer)
 * ROLE     Every URL of the app, in one place. Components link with paths.x / pathTo.x(...) - never string
 *          literals (lint). Route patterns (with :params) are for router.tsx only.
 */
export const paths = {
  home: '/',
  landingHow: '/#how',
  landingOrganizations: '/#organizations',
  map: '/map',
  signIn: '/sign-in',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  verifyEmail: '/verify-email',
  accountDeleted: '/account-deleted',
  sessions: '/sessions',
  newSession: '/sessions/new',
  logbook: '/logbook',
  account: '/account',
  checkIn: '/check-in',
  admin: '/admin',
  adminOrganizations: '/admin/organizations',
  adminModerators: '/admin/moderators',
  moderation: '/moderation',
  orgInvite: '/org-invite',
} as const;

/** Patterns with parameters (router only). */
export const routePatterns = {
  spot: '/spots/:spotId',
  session: '/sessions/:sessionId',
  editSession: '/sessions/:sessionId/edit',
  organization: '/org/:orgSlug',
  organizationMembers: '/org/:orgSlug/members',
  organizationAbout: '/org/:orgSlug/about',
  organizationBilling: '/org/:orgSlug/billing',
  organizationReport: '/org/:orgSlug/report',
} as const;

export const pathTo = {
  spot: (spotId: string): string => `/spots/${encodeURIComponent(spotId)}`,
  spotOnMap: (spotId: string): string => `/map?spot=${encodeURIComponent(spotId)}`,
  session: (sessionId: string): string => `/sessions/${encodeURIComponent(sessionId)}`,
  editSession: (sessionId: string): string => `/sessions/${encodeURIComponent(sessionId)}/edit`,
  newSessionAt: (spotId: string): string => `/sessions/new?spot=${encodeURIComponent(spotId)}`,
  accountTab: (tab: string): string => `/account?tab=${encodeURIComponent(tab)}`,
  organization: (slug: string): string => `/org/${encodeURIComponent(slug)}`,
  organizationMembers: (slug: string): string => `/org/${encodeURIComponent(slug)}/members`,
  organizationAbout: (slug: string): string => `/org/${encodeURIComponent(slug)}/about`,
  organizationBilling: (slug: string): string => `/org/${encodeURIComponent(slug)}/billing`,
  organizationReport: (slug: string): string => `/org/${encodeURIComponent(slug)}/report`,
};
