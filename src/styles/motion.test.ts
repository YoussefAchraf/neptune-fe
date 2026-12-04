/**
 * TEST     Shared keyframes guard: CSS modules rename every animation name they see, so a component that
 *          uses a keyframe from motion.css must write global(name), or the animation silently never runs
 *          (the wake-up splash then never leaves the screen: it is removed on animationend).
 */
import { describe, expect, it } from 'vitest';
import motionCss from './motion.css?raw';

const modules = import.meta.glob<string>('/src/**/*.module.css', { query: '?raw', import: 'default', eager: true });
const shared = [...motionCss.matchAll(/@keyframes\s+([A-Za-z]+)/g)].map((match) => match[1] as string);

describe('shared animations in CSS modules', () => {
  it('finds the shared keyframes and the module stylesheets', () => {
    expect(shared).toContain('fadeOut');
    expect(Object.keys(modules).length).toBeGreaterThan(20);
  });

  it.each(Object.entries(modules))('%s wraps shared keyframe names in global()', (_file, css) => {
    const own = new Set([...css.matchAll(/@keyframes\s+([A-Za-z-]+)/g)].map((match) => match[1]));
    const bare = [...css.matchAll(/animation(?:-name)?\s*:([^;]+);/g)].flatMap((match) =>
      (match[1] as string).split(/[\s,]+/).filter((word) => shared.includes(word) && !own.has(word)),
    );
    expect(bare).toEqual([]);
  });
});
