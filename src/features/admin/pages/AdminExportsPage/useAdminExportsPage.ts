/**
 * LAYER    features/<name>/pages/<Thing>Page/use<Thing>Page.ts  (page LOGIC)
 * ROLE     Export range: inclusive from / to days in the form, sent as [from, to + 1 day) to the API.
 *          Client check mirrors the backend (to after from, span <= 366 days).
 */
import { useState } from 'react';
import { useExportSessions } from '../../hooks/useExport';

function isoDay(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function daysAgo(days: number, now = new Date()): string {
  return isoDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - days));
}

export function nextDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return isoDay(new Date(y, m - 1, d + 1));
}

export function rangeValid(from: string, to: string): boolean {
  if (!from || !to) return false;
  const span = (new Date(nextDay(to)).getTime() - new Date(from).getTime()) / 86_400_000;
  return span > 0 && span <= 366;
}

export function useAdminExportsPage(): {
  from: string;
  to: string;
  setFrom: (value: string) => void;
  setTo: (value: string) => void;
  preset: (days: number) => void;
  valid: boolean;
  run: () => Promise<boolean>;
  exporting: ReturnType<typeof useExportSessions>;
} {
  const [from, setFrom] = useState(daysAgo(30));
  const [to, setTo] = useState(daysAgo(0));
  const exporting = useExportSessions();
  const valid = rangeValid(from, to);
  return {
    from,
    to,
    setFrom,
    setTo,
    preset: (days) => {
      setFrom(daysAgo(days));
      setTo(daysAgo(0));
    },
    valid,
    exporting,
    run: async () => {
      if (!valid) return false;
      try {
        await exporting.mutateAsync({ from, to: nextDay(to) });
        return true;
      } catch {
        return false;
      }
    },
  };
}
