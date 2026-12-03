/**
 * LAYER    shared/lib
 * ROLE     Display preferences of this device (ADR 0011): theme, Sun mode, collapsed sidebar. One
 *          localStorage key `neptune.ui.prefs`, validated on read; nothing personal, never server data.
 *          applyUiPreferences() sets the <html> attributes tokens.css reacts to (called before the first
 *          render by main.tsx, then by useTheme).
 */
import { z } from 'zod';

const STORAGE_KEY = 'neptune.ui.prefs';

const schema = z.object({
  version: z.literal(1),
  theme: z.enum(['system', 'light', 'dark']),
  sunMode: z.boolean(),
  sidebarCollapsed: z.boolean(),
});

export type UiPreferences = z.infer<typeof schema>;
export type ThemeChoice = UiPreferences['theme'];

export const DEFAULT_UI_PREFERENCES: UiPreferences = { version: 1, theme: 'system', sunMode: false, sidebarCollapsed: false };

export function readUiPreferences(): UiPreferences {
  try {
    const parsed = schema.safeParse(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null'));
    return parsed.success ? parsed.data : DEFAULT_UI_PREFERENCES;
  } catch {
    return DEFAULT_UI_PREFERENCES;
  }
}

export function writeUiPreferences(preferences: UiPreferences): void {
  try {
    // eslint-disable-next-line no-restricted-properties -- ADR 0011: display preferences only, no session data
    localStorage.setItem(STORAGE_KEY, JSON.stringify(schema.parse(preferences)));
  } catch {
    // Storage full or disabled (private mode): the preference simply does not survive a reload.
  }
}

export function applyUiPreferences(preferences: UiPreferences, root: HTMLElement = document.documentElement): void {
  if (preferences.theme === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', preferences.theme);
  if (preferences.sunMode) root.setAttribute('data-contrast', 'high');
  else root.removeAttribute('data-contrast');
}
