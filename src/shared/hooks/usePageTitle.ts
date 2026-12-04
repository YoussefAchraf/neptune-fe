/**
 * LAYER    shared/hooks  (pure UI state)
 * ROLE     Every page: document.title = "<Page> - Neptune", and focus moves to the page H1 on mount so screen
 *          reader and keyboard users start at the new content after a route change (UI-DESIGN 3.2).
 *          Returns the ref to put on the <h1 tabIndex={-1}>.
 */
import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

export function usePageTitle(title: string, appName = 'Neptune'): RefObject<HTMLHeadingElement | null> {
  const ref = useRef<HTMLHeadingElement | null>(null);
  useEffect(() => {
    document.title = title ? `${title} - ${appName}` : appName;
  }, [title, appName]);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return ref;
}
