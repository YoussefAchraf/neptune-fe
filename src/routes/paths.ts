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
  sessions: '/sessions',
  newSession: '/sessions/new',
  account: '/account',
  checkIn: '/check-in',
  admin: '/admin',
} as const;

/** Patterns with parameters (router only). */
export const routePatterns = {
  spot: '/spots/:spotId',
  session: '/sessions/:sessionId',
  editSession: '/sessions/:sessionId/edit',
} as const;

export const pathTo = {
  spot: (spotId: string): string => `/spots/${encodeURIComponent(spotId)}`,
  spotOnMap: (spotId: string): string => `/map?spot=${encodeURIComponent(spotId)}`,
  session: (sessionId: string): string => `/sessions/${encodeURIComponent(sessionId)}`,
  editSession: (sessionId: string): string => `/sessions/${encodeURIComponent(sessionId)}/edit`,
  newSessionAt: (spotId: string): string => `/sessions/new?spot=${encodeURIComponent(spotId)}`,
  accountTab: (tab: string): string => `/account?tab=${encodeURIComponent(tab)}`,
};
