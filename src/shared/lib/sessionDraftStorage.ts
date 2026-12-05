/**
 * LAYER    shared/lib
 * ROLE     Storage of the surf-session logger draft (ADR 0009, task 017): ONE localStorage entry per signed-in
 *          user, key `neptune:surfSessionDraft:v1:<userId>`. The sessions feature owns the shape (it validates
 *          what it reads); this file only reads / writes / removes raw JSON so that features/auth can clear every
 *          draft on logout without importing the sessions feature.
 * RULES    Never store health data, photos, tokens or server data here (ADR 0009). Storage errors (private
 *          mode, quota) are swallowed: the draft is a convenience, never a requirement.
 */
const PREFIX = 'neptune:surfSessionDraft:';
const VERSION = 'v1';

export function sessionDraftKey(userId: string): string {
  return `${PREFIX}${VERSION}:${userId}`;
}

export function readSessionDraft(userId: string): unknown {
  try {
    return JSON.parse(window.localStorage.getItem(sessionDraftKey(userId)) ?? 'null') as unknown;
  } catch {
    return null;
  }
}

export function writeSessionDraft(userId: string, draft: unknown): void {
  try {
    // eslint-disable-next-line no-restricted-properties -- ADR 0009: the logger form values only, no auth or session data
    localStorage.setItem(sessionDraftKey(userId), JSON.stringify(draft));
  } catch {
    // Quota or disabled storage: the draft simply does not survive a reload.
  }
}

export function removeSessionDraft(userId: string): void {
  try {
    window.localStorage.removeItem(sessionDraftKey(userId));
  } catch {
    // Disabled storage: nothing was stored.
  }
}

/** Logout (ADR 0009): drop every logger draft on this browser, whatever the user or the version. */
export function clearSessionDrafts(): void {
  try {
    const keys = Array.from({ length: window.localStorage.length }, (_, index) => window.localStorage.key(index)).filter((key): key is string => key?.startsWith(PREFIX) ?? false);
    for (const key of keys) window.localStorage.removeItem(key);
  } catch {
    // Disabled storage: nothing was stored.
  }
}
