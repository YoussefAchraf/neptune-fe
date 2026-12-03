/**
 * LAYER    shared/lib
 * ROLE     The query key of the signed-in user (owned by features/auth: whoami fills it, login / logout write
 *          it). Exposed here so other features can READ the cached user without importing the auth feature.
 */
export const CURRENT_USER_KEY = ['auth', 'me'] as const;
