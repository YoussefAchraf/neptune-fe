/**
 * LAYER    shared/components
 * ROLE     Loading placeholders that match the final layout (UI-DESIGN 5): text lines, block, circle.
 *          Hidden from assistive technology; the page announces loading with its own status text.
 */
import type { ReactElement } from 'react';
import styles from './Skeleton.module.css';

export interface ISkeletonProps {
  variant?: 'text' | 'block' | 'circle' | 'title';
  lines?: number;
  className?: string;
}

export function Skeleton({ variant = 'text', lines = 1, className }: ISkeletonProps): ReactElement {
  if (variant === 'text' && lines > 1) {
    return (
      <span className={[styles.stack, className].filter(Boolean).join(' ')} aria-hidden="true">
        {Array.from({ length: lines }, (_, index) => (
          <span key={index} className={`${styles.bone} ${styles.text}`} />
        ))}
      </span>
    );
  }
  return <span className={[styles.bone, styles[variant], className].filter(Boolean).join(' ')} aria-hidden="true" />;
}
