/**
 * TEST     Contrast guard for tokens.css (UI-DESIGN section 2): parses the light (:root) and explicit dark
 *          ([data-theme='dark']) blocks and asserts the WCAG ratio of every text / UI pair the app relies on.
 *          Breaking contrast in a rebrand fails the build here.
 */
import { describe, expect, it } from 'vitest';
import tokensCss from './tokens.css?raw';

const css = tokensCss;

function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`block ${selector} not found`);
  const end = css.indexOf('\n}', start);
  const values: Record<string, string> = {};
  for (const match of css.slice(start, end).matchAll(/(--color-[a-z0-9-]+):\s*(#[0-9a-f]{3,8});/g)) {
    values[match[1] as string] = match[2] as string;
  }
  return values;
}

function channel(hex: string, index: number): number {
  const full = hex.length === 4 ? hex.replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3') : hex;
  const value = parseInt(full.slice(1 + index * 2, 3 + index * 2), 16) / 255;
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  return 0.2126 * channel(hex, 0) + 0.7152 * channel(hex, 1) + 0.0722 * channel(hex, 2);
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const light = block(':root');
const dark = { ...light, ...block(":root[data-theme='dark']") };

/** [foreground, background, minimum ratio] */
const PAIRS: [string, string, number][] = [
  ['--color-text', '--color-surface', 4.5],
  ['--color-text', '--color-bg', 4.5],
  ['--color-text', '--color-surface-raised', 4.5],
  ['--color-text-muted', '--color-surface', 4.5],
  ['--color-text-muted', '--color-surface-sunken', 4.5],
  ['--color-text-subtle', '--color-surface', 4.5],
  ['--color-text-subtle', '--color-bg', 4.5],
  ['--color-text-inverse', '--color-surface-inverse', 4.5],
  ['--color-on-brand', '--color-brand', 4.5],
  ['--color-primary', '--color-surface', 4.5],
  ['--color-primary', '--color-primary-soft', 4.5],
  ['--color-on-primary', '--color-primary', 4.5],
  ['--color-on-highlight', '--color-highlight', 4.5],
  ['--color-on-danger', '--color-danger', 4.5],
  ['--color-success', '--color-surface', 4.5],
  ['--color-warning', '--color-surface', 4.5],
  ['--color-danger', '--color-surface', 4.5],
  ['--color-info', '--color-surface', 4.5],
  ['--color-success', '--color-success-soft', 4.5],
  ['--color-warning', '--color-warning-soft', 4.5],
  ['--color-danger', '--color-danger-soft', 4.5],
  ['--color-info', '--color-info-soft', 4.5],
  ['--color-pollution-none', '--color-pollution-none-soft', 4.5],
  ['--color-pollution-low', '--color-pollution-low-soft', 4.5],
  ['--color-pollution-moderate', '--color-pollution-moderate-soft', 4.5],
  ['--color-pollution-high', '--color-pollution-high-soft', 4.5],
  ['--color-border-strong', '--color-surface', 3],
  ['--color-focus-ring', '--color-bg', 3],
];

describe.each([
  ['light', light],
  ['dark', dark],
])('tokens.css contrast (%s theme)', (_name, theme) => {
  it.each(PAIRS)('%s on %s >= %s:1', (fg, bg, min) => {
    const a = theme[fg];
    const b = theme[bg];
    expect(a, `${fg} missing`).toBeDefined();
    expect(b, `${bg} missing`).toBeDefined();
    expect(ratio(a as string, b as string)).toBeGreaterThanOrEqual(min);
  });
});
