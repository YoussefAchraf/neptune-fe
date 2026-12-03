/**
 * LAYER    features/<name>/pages/<Thing>Page/use<Thing>Page.ts  (page LOGIC)
 * ROLE     Map state: visible bbox -> spots, name search, the selected spot (kept in ?spot= so it can be
 *          linked and survives a reload), map / list view.
 */
import type { UseQueryResult } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Bbox } from '../../api/spotsApi';
import { useSpot, useSpotSearch, useSpotsInBbox } from '../../hooks/useSpots';
import type { ISpot, ISpotList, ISpotSummary } from '@/shared/types/spot';

export interface IMapPageState {
  spots: ISpotSummary[];
  area: UseQueryResult<ISpotList>;
  setBbox: (bbox: Bbox) => void;
  query: string;
  setQuery: (value: string) => void;
  search: UseQueryResult<ISpotList>;
  selected: ISpotSummary | null;
  select: (spot: ISpotSummary | null) => void;
  focus: { lat: number; lng: number; zoom?: number } | null;
  view: 'map' | 'list';
  setView: (view: 'map' | 'list') => void;
}

export function useMapPage(): IMapPageState {
  const [params, setParams] = useSearchParams();
  const [bbox, setBbox] = useState<Bbox | null>(null);
  const [query, setQuery] = useState('');
  const [focus, setFocus] = useState<IMapPageState['focus']>(null);
  const area = useSpotsInBbox(bbox);
  const search = useSpotSearch(query);
  const selectedId = params.get('spot');
  const view = params.get('view') === 'list' ? 'list' : 'map';
  const linked = useSpot(selectedId ?? '');
  const spots = useMemo(() => area.data?.items ?? [], [area.data]);

  const fromArea = spots.find((spot) => spot.id === selectedId);
  const linkedSpot: ISpot | undefined = selectedId && linked.data?.id === selectedId ? linked.data : undefined;
  const selected = fromArea ?? linkedSpot ?? null;

  const [focusedLink, setFocusedLink] = useState<string | null>(null);
  if (linkedSpot && !fromArea && focusedLink !== linkedSpot.id) {
    setFocusedLink(linkedSpot.id);
    setFocus({ lat: linkedSpot.lat, lng: linkedSpot.lng, zoom: 11 });
  }

  const update = (next: Record<string, string | null>): void => {
    const copy = new URLSearchParams(params);
    for (const [key, value] of Object.entries(next)) {
      if (value === null) copy.delete(key);
      else copy.set(key, value);
    }
    setParams(copy, { replace: true });
  };

  return {
    spots,
    area,
    setBbox,
    query,
    setQuery,
    search,
    selected,
    select: (spot) => {
      update({ spot: spot?.id ?? null });
      if (spot) setFocus({ lat: spot.lat, lng: spot.lng });
    },
    focus,
    view,
    setView: (next) => update({ view: next === 'list' ? 'list' : null }),
  };
}
