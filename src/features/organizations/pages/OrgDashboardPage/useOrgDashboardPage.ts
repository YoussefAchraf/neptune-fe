/**
 * LAYER    features/<name>/pages/<Thing>Page/use<Thing>Page.ts  (page LOGIC)
 * ROLE     Dashboard filters (task 011): inclusive from / to days in the form, sent as [from, to + 1 day) to the
 *          API; presets; optional spot. The client check mirrors the backend (to after from, span <= 731 days)
 *          and the blocks only load while the range is valid. Spot options come from the unfiltered spots block.
 */
import { useState } from 'react';
import type { IAnalyticsRange, ISpotAggregate } from '../../api/analyticsApi';
import { useOrgAnalytics, useOrgExport, useOrgSpotOptions } from '../../hooks/useOrgAnalytics';
import type { IOrgAnalytics } from '../../hooks/useOrgAnalytics';
import { addDays, isoDay } from '@/shared/lib/format';

export const MAX_RANGE_DAYS = 731;

export function rangeValid(from: string, to: string): boolean {
  if (!from || !to) return false;
  const span = (new Date(addDays(to, 1)).getTime() - new Date(from).getTime()) / 86_400_000;
  return span > 0 && span <= MAX_RANGE_DAYS;
}

export interface IOrgDashboardPage {
  from: string;
  to: string;
  spotId: string;
  setFrom: (value: string) => void;
  setTo: (value: string) => void;
  setSpotId: (value: string) => void;
  preset: (days: number) => void;
  valid: boolean;
  range: IAnalyticsRange;
  spotOptions: readonly ISpotAggregate[];
  analytics: IOrgAnalytics;
  exporting: ReturnType<typeof useOrgExport>;
}

export function useOrgDashboardPage(slug: string): IOrgDashboardPage {
  const [todayDay] = useState(() => isoDay(new Date()));
  const [from, setFrom] = useState(addDays(todayDay, -365));
  const [to, setTo] = useState(todayDay);
  const [spotId, setSpotId] = useState('');
  const valid = rangeValid(from, to);
  const range: IAnalyticsRange = { from, to: addDays(to, 1), ...(spotId ? { spotId } : {}) };
  const analytics = useOrgAnalytics(slug, range, valid);
  const allSpots = useOrgSpotOptions(slug, range, valid && spotId !== '');
  const spotOptions = spotId ? (allSpots.data ?? analytics.spots.data ?? []) : (analytics.spots.data ?? []);
  return {
    from,
    to,
    spotId,
    setFrom,
    setTo,
    setSpotId,
    preset: (days) => {
      setFrom(addDays(todayDay, -days));
      setTo(todayDay);
    },
    valid,
    range,
    spotOptions,
    analytics,
    exporting: useOrgExport(slug),
  };
}
