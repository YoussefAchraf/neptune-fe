/**
 * LAYER    features/<name>/components/<Thing>/use<Thing>.ts  (component LOGIC - Leaflet lives here only)
 * ROLE     Organization activity map (task 011): one circle marker per spot, radius by session count, the
 *          "polluted" class when at least a quarter of its sessions reported moderate/high pollution; a tooltip
 *          names the spot and its numbers. Fits the view to the spots on every new data set.
 *          Tiles: OpenStreetMap (attribution always visible, bottom-left).
 */
import L from 'leaflet';
import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';
import type { ISpotAggregate } from '../../api/analyticsApi';

export interface IActivityMapOptions {
  spots: readonly ISpotAggregate[];
  attribution: string;
  classes: { marker: string; polluted: string };
  describe: (spot: ISpotAggregate) => string;
}

const DEFAULT_CENTER: L.LatLngTuple = [45.2, -2.2];
const DEFAULT_ZOOM = 5;
const POLLUTED_SHARE = 0.25;

export function markerRadius(sessions: number, max: number): number {
  return 6 + 14 * Math.sqrt(sessions / Math.max(1, max));
}

export function useActivityMap({ spots, attribution, classes, describe }: IActivityMapOptions): RefObject<HTMLDivElement | null> {
  const container = useRef<HTMLDivElement | null>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!container.current || map.current) return undefined;
    const instance = L.map(container.current, { attributionControl: false, scrollWheelZoom: false }).setView(DEFAULT_CENTER, DEFAULT_ZOOM);
    L.control.attribution({ position: 'bottomleft', prefix: false }).addTo(instance);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution }).addTo(instance);
    layer.current = L.layerGroup().addTo(instance);
    map.current = instance;
    return () => {
      instance.remove();
      map.current = null;
      layer.current = null;
    };
  }, [attribution]);

  useEffect(() => {
    const instance = map.current;
    const group = layer.current;
    if (!instance || !group) return;
    group.clearLayers();
    const max = Math.max(1, ...spots.map((spot) => spot.sessions));
    for (const spot of spots) {
      const polluted = spot.sessions > 0 && spot.pollutedSessions / spot.sessions >= POLLUTED_SHARE;
      L.circleMarker([spot.lat, spot.lng], { radius: markerRadius(spot.sessions, max), className: polluted ? `${classes.marker} ${classes.polluted}` : classes.marker })
        .bindTooltip(describe(spot))
        .addTo(group);
    }
    if (spots.length > 0) instance.fitBounds(L.latLngBounds(spots.map((spot) => [spot.lat, spot.lng] as L.LatLngTuple)), { padding: [32, 32], maxZoom: 11 });
  }, [spots, classes, describe]);

  return container;
}
