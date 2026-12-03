/**
 * LAYER    features/<name>  (pure helper, unit-tested)
 * ROLE     Grid clustering of map markers in screen space: spots closer than `cellPx` pixels at the current
 *          zoom merge into one cluster at their mean position. Enough for the curated catalog (hundreds of
 *          spots) without a clustering plugin.
 */
export interface IPoint {
  id: string;
  x: number;
  y: number;
}

export interface ICluster<TItem> {
  key: string;
  items: TItem[];
  x: number;
  y: number;
}

export function clusterPoints<TItem extends IPoint>(points: readonly TItem[], cellPx: number): ICluster<TItem>[] {
  const cells = new Map<string, TItem[]>();
  for (const point of points) {
    const key = `${Math.floor(point.x / cellPx)}:${Math.floor(point.y / cellPx)}`;
    const bucket = cells.get(key);
    if (bucket) bucket.push(point);
    else cells.set(key, [point]);
  }
  return [...cells.entries()].map(([key, items]) => ({
    key: items.length === 1 ? (items[0] as TItem).id : `c${key}-${items.length}`,
    items,
    x: items.reduce((sum, item) => sum + item.x, 0) / items.length,
    y: items.reduce((sum, item) => sum + item.y, 0) / items.length,
  }));
}

/** 3 visual sizes by count. */
export function clusterSize(count: number): 'sm' | 'md' | 'lg' {
  return count < 5 ? 'sm' : count < 20 ? 'md' : 'lg';
}
