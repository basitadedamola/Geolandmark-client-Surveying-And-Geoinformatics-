import { describe, expect, it } from 'vitest';
import type { Position } from '../api/types';
import { centerOfLatLngs, lngLatToUtm, parseCoordinates, ringArea, selfIntersects, toPolygon, utmToLngLat } from './geo';

describe('ringArea', () => {
  it('matches a 30 m × 18 m plot within 1%', () => {
    const lat = 7.49;
    const dLat = 18 / 110_600;
    const dLng = 30 / 110_400;
    const square: Position[] = [
      [4.55, lat],
      [4.55 + dLng, lat],
      [4.55 + dLng, lat + dLat],
      [4.55, lat + dLat],
    ];
    expect(ringArea(square)).toBeGreaterThan(540 * 0.99);
    expect(ringArea(square)).toBeLessThan(540 * 1.01);
  });
});

describe('UTM zone 31N (Minna)', () => {
  it('round-trips a point in Ile-Ife', () => {
    const point: Position = [4.5585, 7.4865];
    const [easting, northing] = lngLatToUtm(point);
    expect(easting).toBeGreaterThan(600_000);
    expect(easting).toBeLessThan(700_000);
    expect(northing).toBeGreaterThan(820_000);
    const back = utmToLngLat(easting, northing);
    expect(back[0]).toBeCloseTo(point[0], 5);
    expect(back[1]).toBeCloseTo(point[1], 5);
  });
});

describe('parseCoordinates', () => {
  it('reads latitude, longitude lines into GeoJSON order', () => {
    const result = parseCoordinates('7.4865, 4.5585\n7.4867 4.5589\n\n7.4863,4.5590', 'latlng');
    expect(result.errors).toEqual([]);
    expect(result.points[0]).toEqual([4.5585, 7.4865]);
    expect(result.points).toHaveLength(3);
  });

  it('flags swapped coordinates and bad lines', () => {
    const result = parseCoordinates('4.5585, 7.4865\nhello', 'latlng');
    expect(result.points).toHaveLength(0);
    expect(result.errors[0]).toContain('swap');
    expect(result.errors[1]).toContain('Line 2');
  });
});

describe('geometry helpers', () => {
  it('centres the map on the full parcel extent', () => {
    expect(centerOfLatLngs([[7.4, 4.5], [7.6, 4.9], [7.5, 4.7]])).toEqual([7.5, 4.7]);
    expect(centerOfLatLngs([])).toBeNull();
  });

  it('closes rings', () => {
    const polygon = toPolygon([
      [1, 1],
      [2, 1],
      [2, 2],
    ]);
    expect(polygon.coordinates[0]).toHaveLength(4);
  });

  it('detects a bow-tie boundary', () => {
    const bowtie: Position[] = [
      [0, 0],
      [1, 1],
      [1, 0],
      [0, 1],
    ];
    const square: Position[] = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];
    expect(selfIntersects(bowtie)).toBe(true);
    expect(selfIntersects(square)).toBe(false);
  });
});
