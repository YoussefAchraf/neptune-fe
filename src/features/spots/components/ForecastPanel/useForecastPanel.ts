/**
 * LAYER    features/<name>/components/<Thing>/use<Thing>.ts  (component LOGIC)
 * ROLE     Loads the spot forecast and derives the "now" hour, the next 24 hours and the 7-day outlook in the
 *          spot time zone; formatting helpers bound to the UI language.
 */
import type { UseQueryResult } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { dailyOutlook, nextHours } from '../../forecast';
import type { IDayOutlook } from '../../forecast';
import { useSpotForecast } from '../../hooks/useSpots';
import { formatNumber } from '@/shared/lib/format';
import type { IForecastHour, ISpotForecast } from '@/shared/types/spot';

export interface IForecastPanelState {
  query: UseQueryResult<ISpotForecast>;
  now: IForecastHour | undefined;
  hours: IForecastHour[];
  days: IDayOutlook[];
  locale: string;
  num: (value: number | null, digits?: number) => string;
}

export function useForecastPanel(spotId: string, timeZone: string): IForecastPanelState {
  const { i18n } = useTranslation();
  const query = useSpotForecast(spotId);
  const locale = i18n.resolvedLanguage ?? 'en';
  const all = query.data?.hours ?? [];
  const hours = nextHours(all, new Date(), 24);
  return {
    query,
    now: hours[0],
    hours,
    days: dailyOutlook(all, timeZone).slice(0, 7),
    locale,
    num: (value, digits = 1) => (value === null ? '-' : formatNumber(value, locale, digits)),
  };
}
