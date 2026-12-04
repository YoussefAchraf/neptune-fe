import { afterEach, describe, expect, it } from 'vitest';
import { DEFAULT_UI_PREFERENCES, applyUiPreferences, readUiPreferences, writeUiPreferences } from './uiPreferences';

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-contrast');
});

describe('uiPreferences (ADR 0011)', () => {
  it('returns the defaults when nothing or garbage is stored', () => {
    expect(readUiPreferences()).toEqual(DEFAULT_UI_PREFERENCES);
    // eslint-disable-next-line no-restricted-properties -- test fixture for the UI preferences key (ADR 0011), never auth data
    localStorage.setItem('neptune.ui.prefs', '{not json');
    expect(readUiPreferences()).toEqual(DEFAULT_UI_PREFERENCES);
    // eslint-disable-next-line no-restricted-properties -- test fixture for the UI preferences key (ADR 0011), never auth data
    localStorage.setItem('neptune.ui.prefs', JSON.stringify({ version: 2, theme: 'dark' }));
    expect(readUiPreferences()).toEqual(DEFAULT_UI_PREFERENCES);
  });

  it('round-trips a valid value', () => {
    const prefs = { version: 1 as const, theme: 'dark' as const, sunMode: true, sidebarCollapsed: true };
    writeUiPreferences(prefs);
    expect(readUiPreferences()).toEqual(prefs);
  });

  it('applies the theme and contrast attributes on <html>', () => {
    applyUiPreferences({ ...DEFAULT_UI_PREFERENCES, theme: 'dark', sunMode: true });
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(document.documentElement).toHaveAttribute('data-contrast', 'high');
    applyUiPreferences(DEFAULT_UI_PREFERENCES);
    expect(document.documentElement).not.toHaveAttribute('data-theme');
    expect(document.documentElement).not.toHaveAttribute('data-contrast');
  });
});
