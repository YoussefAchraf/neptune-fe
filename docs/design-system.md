# Design system

## Principles

Mobile-first, calm and consistent. One accent color carries the brand; status colors are semantic and
never decorative. WCAG 2.2 AA contrast in both themes. Motion is short and purposeful and respects
`prefers-reduced-motion`.

## Tokens - `src/styles/tokens.css`

The only file allowed to declare colors and fonts (stylelint + `npm run check:policy` enforce it).
Rebranding means editing this file only.

| Group | Tokens |
|---|---|
| Typography | `--font-family-base`, `--font-size-100` ... `--font-size-700` (fluid h1), `--font-weight-regular/semibold`, `--line-height-body/heading`, `--measure` |
| Spacing (4/8 grid) | `--space-1` (4px) `--space-2` (8) `--space-3` (12) `--space-4` (16) `--space-6` (24) `--space-8` (32) `--space-12` (48) |
| Radii | `--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-full` |
| Surfaces & text | `--color-bg`, `--color-surface`, `--color-surface-raised`, `--color-border`, `--color-text`, `--color-text-muted`, `--color-text-inverse` |
| Brand & status | `--color-accent`, `--color-accent-hover`, `--color-accent-contrast`, `--color-focus-ring`, `--color-success`, `--color-warning`, `--color-danger`, `--color-danger-surface` |
| Elevation | `--shadow-sm`, `--shadow-md` |
| Interaction | `--touch-target-min` (44px), `--focus-ring-width`, `--duration-fast`, `--duration-base`, `--easing-standard` |
| Layout | `--layout-max-width`, `--z-header`, `--z-overlay`, `--z-toast` |

## Themes

The theme follows the OS (`prefers-color-scheme`): the dark block in `tokens.css` redefines the semantic
color tokens. Components never know which theme is active. A manual toggle would set `data-theme` on
`<html>` and add a `[data-theme='dark']` selector next to the media query.

## Breakpoints - `src/styles/breakpoints.css`

| Name | Query |
|---|---|
| `--bp-phone-lg` | `(min-width: 480px)` |
| `--bp-tablet` | `(min-width: 768px)` |
| `--bp-desktop` | `(min-width: 1024px)` |
| `--bp-wide` | `(min-width: 1280px)` |

Usage in a CSS module: `@import '@/styles/breakpoints.css';` then `@media (--bp-tablet) { ... }`
(`@custom-media`, because CSS variables do not work inside media queries).

## Page layout and spacing (task 024)

- Mobile first: base styles target a 360 px phone; every media query is a min-width `--bp-*`.
- Shells own the side space. `--page-gutter` grows from 16 px (phones) to 48 px (wide screens) and is never
  smaller than the safe-area insets (`viewport-fit=cover` in `index.html`). Content columns stop at
  `--content-max` (75rem) and are centred: AppShell `main`, and PublicShell `main` on every page except
  the landing and full-bleed routes (`handle: { fullBleed: true }`, e.g. the map), aligned with the header bar.
- Vertical rhythm: 24 px above content on phones, 32 px from desktop; the bottom leaves room for the bottom
  navigation (phones) and the home indicator.
- Phones behave like a native app: page actions fill the width (side by side or stacked), section tabs are a
  swipeable strip (OrgShell), no tap highlight or double-tap delay, the body never scrolls sideways (wide
  tables scroll in their own box), touch targets are 44 px.
- Print (`@media print`): elements with `data-print="hide"` (sidebar, top bar, bottom nav, assistant,
  section tabs, report toolbar) are dropped and text prints dark on the light canvas.

## Component anatomy

Every component is four co-located files: `<Thing>.tsx` (structure), `<Thing>.module.css` (presentation,
tokens only), `<Thing>.data.json` (i18n keys + static config), `use<Thing>.ts` (logic). Shared components
live in `src/shared/components/` and are created on the second need, not speculatively.

## Shared components

| Component | Purpose | Status |
|---|---|---|
| `Spinner` | Loading indicator (route chunks, lists, buttons) | implemented |

## Accessibility and localization checks (task 018, WCAG 2.2 AA)

- **axe on every route** - `src/test/a11y.test.tsx` renders the real route tree (MSW backend) for each URL,
  signed out and as a super admin who is also an organization admin, and fails on any axe-core violation.
  A new route must be added to its tables. Color contrast is off there (jsdom cannot compute it).
- **Token contrast** - `src/styles/contrast.test.ts` parses `tokens.css` and checks text pairs >= 4.5:1 and UI
  marks (strong borders, focus ring, chart colors) >= 3:1 in light, dark, Sun light and Sun dark.
- **Focus** - every `outline: none` sits on a `:focus-visible` rule that draws `--shadow-focus` (or an inset
  focus-ring shadow), or on a non-interactive focus target (`main`, headings focused after navigation).
- **Landmarks** - shells use `header`, `main`, `nav` and `aside`; two landmarks of one kind carry different
  labels (sidebar "Main navigation" vs bottom bar "Quick navigation").
- **Locales** - `npm run check:locales` (part of `verify`): same namespaces and keys in `en` and `fr`, same
  `{{placeholders}}` per key, no string empty in one locale only. `<html lang>` follows the active language
  (`src/shared/i18n/index.ts`); dates and numbers go through `src/shared/lib/format.ts` (Intl, per locale).
- **Lighthouse** - not part of `verify`; run it by hand on `npm run build && npm run preview` (mobile preset).
