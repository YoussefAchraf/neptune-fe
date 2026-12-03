/**
 * LAYER    routes (route-public: importable by every layer)
 * ROLE     Every URL of the app, in one place. Components link with paths.x - never string literals (lint).
 */
export const paths = {
  home: '/',
  signIn: '/sign-in',
  /** Dev-only reference slice (copied by new features); removed in task 004. */
  hello: '/hello',
} as const;
