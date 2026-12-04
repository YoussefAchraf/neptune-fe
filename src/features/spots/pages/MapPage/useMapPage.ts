/**
 * LAYER    features/<name>/pages/<Thing>Page/use<Thing>Page.ts  (page LOGIC)
 * ROLE     Map state: visible bbox -> spots, name search, the selected spot (kept in ?spot= so it can be
 *          linked and survives a reload), map / list view; "Suggest a spot" (task 014, signed-in users): the
 *          dialog opens at the map centre, and "pick on map" closes it until the next map click; spots with
 *          pollution reports in the last 72 h (task 021) for the marker dot and the list badge.
 */
import type { UseQueryResult } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Bbox } from '../../api/spotsApi';
import type { IPosition } from '../../components/SuggestSpotDialog/useSuggestSpotDialog';
import { useSpot, useSpotSearch, useSpotSignals, useSpotsInBbox } from '../../hooks/useSpots';
import { useSessionUser } from '@/shared/hooks/useSessionUser';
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
  canSuggest: boolean;
  suggest: { open: boolean; picking: boolean; position: IPosition | null; start: () => void; pick: () => void; cancelPick: () => void; close: () => void };
  onMapClick: ((position: IPosition) => void) | undefined;
  /** Spot ids with pollution reports in the last 72 h (task 021); empty while loading or on error. */
  reportedIds: ReadonlySet<string>;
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
  const user = useSessionUser();
  const signals = useSpotSignals();
  const reportedIds = useMemo<ReadonlySet<string>>(() => new Set(signals.data?.items.map((item) => item.spotId) ?? []), [signals.data]);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const [position, setPosition] = useState<IPosition | null>(null);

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
    reportedIds,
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
    canSuggest: user !== null,
    suggest: {
      open: suggestOpen,
      picking,
      position,
      start: () => {
        if (!position && bbox) setPosition({ lat: (bbox[1] + bbox[3]) / 2, lng: (bbox[0] + bbox[2]) / 2 });
        setSuggestOpen(true);
      },
      pick: () => {
        setSuggestOpen(false);
        setPicking(true);
        update({ view: null });
      },
      cancelPick: () => {
        setPicking(false);
        setSuggestOpen(true);
      },
      close: () => {
        setSuggestOpen(false);
        setPicking(false);
        setPosition(null);
      },
    },
    onMapClick: picking
      ? (clicked) => {
          setPosition(clicked);
          setPicking(false);
          setSuggestOpen(true);
        }
      : undefined,
  };
}
