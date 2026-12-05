/**
 * LAYER    shared/hooks  (pure UI behaviour)
 * ROLE     Scroll reveal (task 025): one IntersectionObserver for a container. Every descendant marked
 *          `data-reveal` gets `data-revealed` the first time it enters the viewport, then is no longer watched.
 *          The container gets `data-reveal-ready` only when the effect can run, so CSS hides content before its
 *          reveal ONLY then: without IntersectionObserver (old browsers, tests) or with prefers-reduced-motion,
 *          everything is simply visible. Stagger is CSS (`--reveal-index` set by the page).
 */
import type { RefObject } from 'react';
import { useLayoutEffect, useRef } from 'react';

export const REVEAL_ATTR = 'data-revealed';

export function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useScrollReveal<T extends HTMLElement>(): RefObject<T | null> {
  const root = useRef<T | null>(null);

  // Layout effect: hiding happens before the first paint, so content above the fold animates in instead of
  // flashing visible -> hidden -> visible.
  useLayoutEffect(() => {
    const container = root.current;
    if (!container || typeof IntersectionObserver !== 'function' || prefersReducedMotion()) return undefined;
    const targets = Array.from(container.querySelectorAll<HTMLElement>('[data-reveal]'));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute(REVEAL_ATTR, '');
          observer.unobserve(entry.target);
        }
      },
      // Reveal a little before the element is fully in view, never for a 1 px sliver at the bottom edge.
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    for (const target of targets) observer.observe(target);
    container.setAttribute('data-reveal-ready', '');
    return () => {
      observer.disconnect();
      container.removeAttribute('data-reveal-ready');
    };
  }, []);

  return root;
}
