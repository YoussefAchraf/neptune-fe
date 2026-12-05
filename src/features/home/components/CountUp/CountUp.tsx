/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx
 * ROLE     Key figure that counts up from 0 when it scrolls into view (task 025): "7 days" -> 0..7 + " days".
 *          The leading integer is animated (1.2 s, ease-out cubic, requestAnimationFrame); the rest of the
 *          translated text stays as is. A value without a leading number, a missing IntersectionObserver or
 *          prefers-reduced-motion shows the final text at once.
 * A11Y     Screen readers get the final text only; the moving digits are aria-hidden.
 */
import type { ReactElement } from 'react';
import { useEffect, useRef, useState } from 'react';
import styles from './CountUp.module.css';
import { prefersReducedMotion } from '@/shared/hooks/useScrollReveal';

const DURATION_MS = 1200;

export function splitFigure(text: string): { value: number; prefix: string; suffix: string } | null {
  const match = /^(\D*?)(\d+)(.*)$/s.exec(text);
  if (!match) return null;
  return { prefix: match[1] ?? '', value: Number(match[2]), suffix: match[3] ?? '' };
}

const easeOutCubic = (progress: number): number => 1 - (1 - progress) ** 3;

export function CountUp({ text, className }: { text: string; className?: string }): ReactElement {
  const figure = splitFigure(text);
  const animate = figure !== null && figure.value > 0 && typeof IntersectionObserver === 'function' && !prefersReducedMotion();
  const [shown, setShown] = useState(animate ? 0 : (figure?.value ?? 0));
  const node = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = node.current;
    if (!animate || !figure || !element) return undefined;
    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        const start = performance.now();
        const step = (now: number): void => {
          const progress = Math.min(1, (now - start) / DURATION_MS);
          setShown(Math.round(easeOutCubic(progress) * figure.value));
          if (progress < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
    // The figure is derived from `text`; re-run only when the text (language) changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- figure is recomputed from text each render
  }, [text, animate]);

  if (!figure) return <span className={className}>{text}</span>;
  return (
    <span ref={node} className={className}>
      <span aria-hidden="true" className={styles.digits}>
        {figure.prefix}
        {animate ? shown : figure.value}
        {figure.suffix}
      </span>
      <span className={styles.visuallyHidden}>{text}</span>
    </span>
  );
}
