/**
 * TEST     Outdoor contrast audit of the color tokens (task 018, WCAG 2.2 AA): text pairs >= 4.5:1, UI marks
 *          (borders of inputs, focus ring, status icons, chart marks) >= 3:1 - in light, dark and Sun mode
 *          (light and dark). Parses src/styles/tokens.css so a token change cannot silently break contrast.
 */
import { describe, expect, it } from 'vitest';
import css from './tokens.css?raw';

function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`missing block ${selector}`);
  const body = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/(--color-[\w-]+):\s*([^;]+);/g)].map((match) => [match[1] as string, (match[2] as string).trim()]));
}

const light = block(':root');
const dark = { ...light, ...block(":root[data-theme='dark']") };
const sun = block(":root[data-contrast='high']");
const sunDark = block(":root[data-contrast='high'][data-theme='dark']");
const themes: Record<string, Record<string, string>> = {
  light,
  dark,
  'sun light': { ...light, ...sun },
  'sun dark': { ...dark, ...sun, ...sunDark },
};

function resolve(tokens: Record<string, string>, name: string, depth = 0): string {
  const value = tokens[name];
  if (!value || depth > 5) throw new Error(`unknown token ${name}`);
  const reference = /^var\((--[\w-]+)\)$/.exec(value);
  return reference ? resolve(tokens, reference[1] as string, depth + 1) : value;
}

function luminance(hex: string): number {
  const raw = hex.replace('#', '');
  const full = raw.length === 3 ? [...raw].map((char) => char + char).join('') : raw.slice(0, 6);
  const channels = [0, 2, 4].map((index) => parseInt(full.slice(index, index + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * (channels[0] as number) + 0.7152 * (channels[1] as number) + 0.0722 * (channels[2] as number);
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const SURFACES = ['bg', 'surface', 'surface-raised', 'surface-sunken'];
const TEXT: [string, string[]][] = [
  ['text', SURFACES],
  ['text-muted', SURFACES],
  ['text-subtle', ['bg', 'surface', 'surface-raised']],
  ['primary', ['bg', 'surface', 'surface-raised', 'primary-soft']],
  ['danger', ['bg', 'surface', 'danger-soft']],
  ['success', ['surface', 'success-soft']],
  ['warning', ['surface', 'warning-soft']],
  ['info', ['surface', 'info-soft']],
  ['pollution-none', ['pollution-none-soft']],
  ['pollution-low', ['pollution-low-soft']],
  ['pollution-moderate', ['pollution-moderate-soft']],
  ['pollution-high', ['pollution-high-soft']],
  ['on-primary', ['primary', 'primary-hover']],
  ['on-highlight', ['highlight', 'highlight-hover']],
  ['on-danger', ['danger', 'danger-hover']],
  ['on-brand', ['brand']],
  ['text-inverse', ['surface-inverse']],
];
const UI: [string, string[]][] = [
  ['border-strong', ['bg', 'surface']],
  ['focus-ring', ['bg', 'surface']],
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n): [string, string[]] => [`chart-${n}`, ['surface']]),
];

function failures(tokens: Record<string, string>, pairs: [string, string[]][], min: number): string[] {
  return pairs.flatMap(([fg, backgrounds]) => backgrounds
    .map((bg) => ({ bg, ratio: contrast(resolve(tokens, `--color-${fg}`), resolve(tokens, `--color-${bg}`)) }))
    .filter(({ ratio }) => ratio < min)
    .map(({ bg, ratio }) => `${fg} on ${bg}: ${ratio.toFixed(2)}:1 < ${min}:1`));
}

describe('color token contrast', () => {
  it('computes the WCAG ratio', () => {
    // Ratios documented next to the light tokens in tokens.css.
    expect(contrast(resolve(light, '--color-text'), resolve(light, '--color-text'))).toBe(1);
    expect(contrast(resolve(light, '--color-text'), resolve(light, '--color-surface'))).toBeCloseTo(16.7, 0);
    expect(contrast(resolve(light, '--color-primary'), resolve(light, '--color-surface'))).toBeCloseTo(5.96, 1);
  });

  it('parses every theme block of tokens.css', () => {
    expect(Object.keys(light).length).toBeGreaterThan(50);
    expect(Object.keys(block(":root[data-theme='dark']")).length).toBeGreaterThan(50);
    expect(sun['--color-text-muted']).toBe('var(--color-text)');
    expect(resolve(themes['sun dark'] as Record<string, string>, '--color-text-muted')).toBe(dark['--color-text']);
  });

  it.each(Object.keys(themes))('%s: text >= 4.5:1 and UI marks >= 3:1', (theme) => {
    const tokens = themes[theme] as Record<string, string>;
    expect([...failures(tokens, TEXT, 4.5), ...failures(tokens, UI, 3)]).toEqual([]);
  });
});
