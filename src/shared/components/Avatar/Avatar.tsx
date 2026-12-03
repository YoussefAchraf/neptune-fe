/**
 * LAYER    shared/components
 * ROLE     Initials avatar (UI-DESIGN 5): the background is one of the chart colors picked from a hash of the
 *          user id (stable, carries no personal text).
 */
import type { ReactElement } from 'react';
import styles from './Avatar.module.css';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? `${parts[0]?.[0] ?? ''}${parts.at(-1)?.[0] ?? ''}` : (parts[0] ?? '?').slice(0, 2);
  return letters.toUpperCase();
}

function hue(seed: string): number {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return (hash % 8) + 1;
}

export function Avatar({ name, seed, size = 'md' }: { name: string; seed: string; size?: 'sm' | 'md' | 'lg' }): ReactElement {
  return (
    <span className={[styles.avatar, styles[size], styles[`c${hue(seed)}`]].join(' ')} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
