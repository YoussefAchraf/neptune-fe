/**
 * LAYER    features/<name>/pages/<Thing>Page/use<Thing>Page.ts  (page LOGIC)
 * ROLE     Landing page behaviour: document title, and scrolling to #how / #organizations when the URL
 *          carries that hash (header links are router links, which do not scroll by themselves).
 */
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

export function useHomePage(appNameKey: string, titleKey: string): void {
  const { t } = useTranslation();
  const { hash } = useLocation();

  useEffect(() => {
    document.title = `${t(appNameKey)} - ${t(titleKey)}`;
  }, [t, appNameKey, titleKey]);

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    target.scrollIntoView?.({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    target.focus?.({ preventScroll: true });
  }, [hash]);
}
