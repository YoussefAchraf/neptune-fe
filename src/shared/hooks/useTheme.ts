/**
 * LAYER    shared/hooks  (pure UI state - no server data)
 * ROLE     Theme (system / light / dark), Sun mode and the collapsed sidebar (ADR 0011). Every instance stays
 *          in sync through a tiny in-memory signal; writes go to localStorage and the <html> attributes.
 */
import { useCallback, useSyncExternalStore } from 'react';
import { applyUiPreferences, readUiPreferences, writeUiPreferences } from '../lib/uiPreferences';
import type { ThemeChoice, UiPreferences } from '../lib/uiPreferences';

let current: UiPreferences | null = null;
const listeners = new Set<() => void>();

function snapshot(): UiPreferences {
  current ??= readUiPreferences();
  return current;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function update(patch: Partial<UiPreferences>): void {
  current = { ...snapshot(), ...patch };
  writeUiPreferences(current);
  applyUiPreferences(current);
  for (const listener of listeners) listener();
}

export interface IThemeState {
  theme: ThemeChoice;
  sunMode: boolean;
  sidebarCollapsed: boolean;
  setTheme: (theme: ThemeChoice) => void;
  setSunMode: (on: boolean) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export function useTheme(): IThemeState {
  const prefs = useSyncExternalStore(subscribe, snapshot, snapshot);
  return {
    theme: prefs.theme,
    sunMode: prefs.sunMode,
    sidebarCollapsed: prefs.sidebarCollapsed,
    setTheme: useCallback((theme: ThemeChoice) => update({ theme }), []),
    setSunMode: useCallback((sunMode: boolean) => update({ sunMode }), []),
    setSidebarCollapsed: useCallback((sidebarCollapsed: boolean) => update({ sidebarCollapsed }), []),
  };
}

/** Test helper: forget the cached snapshot (the next read goes back to storage). */
export function resetThemeStore(): void {
  current = null;
}
