import { describe, expect, it } from 'vitest';
import { clusterPoints, clusterSize } from './clusters';

describe('clusterPoints', () => {
  it('keeps distant points apart and merges close ones at their mean position', () => {
    const clusters = clusterPoints(
      [
        { id: 'a', x: 10, y: 10 },
        { id: 'b', x: 20, y: 30 },
        { id: 'c', x: 500, y: 500 },
      ],
      60,
    );
    expect(clusters).toHaveLength(2);
    const merged = clusters.find((cluster) => cluster.items.length === 2);
    expect(merged).toMatchObject({ x: 15, y: 20 });
    expect(clusters.find((cluster) => cluster.items.length === 1)?.key).toBe('c');
  });

  it('sizes clusters by count', () => {
    expect(clusterSize(2)).toBe('sm');
    expect(clusterSize(10)).toBe('md');
    expect(clusterSize(40)).toBe('lg');
  });
});
