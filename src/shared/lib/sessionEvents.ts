/**
 * LAYER    shared/lib
 * ROLE     Tiny in-memory signal "the session is gone" (a refresh failed), raised by apiClient.ts and heard by
 *          the auth feature, which then forgets the cached user. Lets shared code notify a feature without
 *          importing it (dependency rule).
 * RULES    No storage, no payload: the session itself lives only in httpOnly cookies.
 */
type Listener = () => void;

const listeners = new Set<Listener>();

export function onSessionExpired(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function emitSessionExpired(): void {
  for (const listener of listeners) listener();
}
