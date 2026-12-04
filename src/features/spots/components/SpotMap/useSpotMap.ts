/**
 * LAYER    features/<name>/components/<Thing>/use<Thing>.ts  (component LOGIC - Leaflet lives here only)
 * ROLE     Creates one Leaflet map in the container, reports the visible bbox (debounced 300 ms), draws the
 *          spots as clustered divIcon markers (clusters.ts) and keeps the selected spot highlighted.
 *          Tiles: OpenStreetMap (attribution always visible, bottom-left).
 */
import L from 'leaflet';
import type { RefObject } from 'react';
import { useCallback, useEffect, useRef } from 'react';
import type { Bbox } from '../../api/spotsApi';
import { clusterPoints, clusterSize } from '../../clusters';
import type { ISpotSummary } from '@/shared/types/spot';

export interface ISpotMapClasses {
  marker: string;
  markerSelected: string;
  /** Added to markers of spots with recent pollution reports (task 021). */
  markerReported: string;
  cluster: string;
  clusterSizes: Record<'sm' | 'md' | 'lg', string>;
}

export interface ISpotMapOptions {
  spots: readonly ISpotSummary[];
  selectedId: string | null;
  focus: { lat: number; lng: number; zoom?: number } | null;
  onSelect: (spot: ISpotSummary) => void;
  onBoundsChange: (bbox: Bbox) => void;
  /** A click on the map background (not a marker): used to pick a suggested spot position (task 014). */
  onMapClick?: (position: { lat: number; lng: number }) => void;
  /** Spots with pollution reports in the last 72 h (task 021): drawn with a warning dot. */
  reportedIds?: ReadonlySet<string>;
  /** Appended to the marker title of a reported spot (the dot is never the only cue). */
  reportedLabel?: string;
  classes: ISpotMapClasses;
  attribution: string;
}

export interface ISpotMapControls {
  container: RefObject<HTMLDivElement | null>;
  zoomIn: () => void;
  zoomOut: () => void;
  locate: () => void;
}

const DEFAULT_CENTER: L.LatLngTuple = [45.2, -2.2];
const DEFAULT_ZOOM = 5;
const CLUSTER_CELL_PX = 56;

export function useSpotMap({ spots, selectedId, focus, onSelect, onBoundsChange, onMapClick, reportedIds, reportedLabel = '', classes, attribution }: ISpotMapOptions): ISpotMapControls {
  const container = useRef<HTMLDivElement | null>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const callbacks = useRef({ onSelect, onBoundsChange, onMapClick });
  callbacks.current = { onSelect, onBoundsChange, onMapClick };
  const redraw = useRef<() => void>(() => undefined);

  useEffect(() => {
    if (!container.current || map.current) return undefined;
    const instance = L.map(container.current, { zoomControl: false, attributionControl: false, worldCopyJump: true }).setView(DEFAULT_CENTER, DEFAULT_ZOOM);
    L.control.attribution({ position: 'bottomleft', prefix: false }).addTo(instance);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution }).addTo(instance);
    layer.current = L.layerGroup().addTo(instance);
    map.current = instance;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const report = (): void => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const bounds = instance.getBounds();
        const clamp = (value: number, limit: number): number => Math.max(-limit, Math.min(limit, value));
        callbacks.current.onBoundsChange([clamp(bounds.getWest(), 180), clamp(bounds.getSouth(), 90), clamp(bounds.getEast(), 180), clamp(bounds.getNorth(), 90)]);
      }, 300);
    };
    instance.on('moveend', report);
    instance.on('click', (event: L.LeafletMouseEvent) => {
      const position = event.latlng.wrap();
      callbacks.current.onMapClick?.({ lat: position.lat, lng: position.lng });
    });
    instance.on('zoomend', () => redraw.current());
    report();
    return () => {
      clearTimeout(timer);
      instance.remove();
      map.current = null;
      layer.current = null;
    };
  }, [attribution]);

  const draw = useCallback(() => {
    const instance = map.current;
    const group = layer.current;
    if (!instance || !group) return;
    group.clearLayers();
    const points = spots.map((spot) => {
      const point = instance.latLngToLayerPoint([spot.lat, spot.lng]);
      return { id: spot.id, x: point.x, y: point.y, spot };
    });
    for (const cluster of clusterPoints(points, CLUSTER_CELL_PX)) {
      const first = cluster.items[0];
      if (!first) continue;
      if (cluster.items.length === 1) {
        const selected = first.spot.id === selectedId;
        const reported = reportedIds?.has(first.spot.id) === true;
        const className = [classes.marker, selected ? classes.markerSelected : '', reported ? classes.markerReported : ''].filter(Boolean).join(' ');
        const marker = L.marker([first.spot.lat, first.spot.lng], {
          icon: L.divIcon({ className, iconSize: [28, 28], html: '<span></span>' }),
          title: reported && reportedLabel ? `${first.spot.name}, ${first.spot.city} - ${reportedLabel}` : `${first.spot.name}, ${first.spot.city}`,
          alt: first.spot.name,
          keyboard: true,
          riseOnHover: true,
          zIndexOffset: selected ? 1000 : 0,
        });
        marker.on('click', () => callbacks.current.onSelect(first.spot));
        group.addLayer(marker);
      } else {
        const latLng = instance.layerPointToLatLng([cluster.x, cluster.y]);
        const size = clusterSize(cluster.items.length);
        const count = String(cluster.items.length);
        const marker = L.marker(latLng, {
          icon: L.divIcon({ className: `${classes.cluster} ${classes.clusterSizes[size]}`, iconSize: size === 'lg' ? [52, 52] : size === 'md' ? [44, 44] : [36, 36], html: `<span>${count}</span>` }),
          title: count,
          keyboard: true,
        });
        marker.on('click', () => {
          const bounds = L.latLngBounds(cluster.items.map((item) => [item.spot.lat, item.spot.lng] as L.LatLngTuple));
          instance.flyToBounds(bounds.pad(0.3), { maxZoom: 13, duration: 0.6 });
        });
        group.addLayer(marker);
      }
    }
  }, [spots, selectedId, reportedIds, reportedLabel, classes]);

  useEffect(() => {
    redraw.current = draw;
    draw();
  }, [draw]);

  useEffect(() => {
    if (!focus || !map.current) return;
    map.current.flyTo([focus.lat, focus.lng], Math.max(map.current.getZoom(), focus.zoom ?? 11), { duration: 0.6 });
  }, [focus]);

  return {
    container,
    zoomIn: () => map.current?.zoomIn(),
    zoomOut: () => map.current?.zoomOut(),
    locate: () => {
      if (!navigator.geolocation) return;
      navigator.geolocation.getCurrentPosition((position) => map.current?.flyTo([position.coords.latitude, position.coords.longitude], 11, { duration: 0.6 }));
    },
  };
}
