import proj4 from 'proj4';
import type { PolygonGeometry, Position } from '../api/types';

/** Centre of Ife Central LGA, used as the default map view. */
export const IFE_CENTRAL: [number, number] = [7.4865, 4.5585]; // [lat, lng] for Leaflet

/** Osun State, the area the registry accepts coordinates in. Matches the API. */
export const COVERAGE = { minLng: 3.9, maxLng: 5.2, minLat: 6.9, maxLat: 8.2 };

// Nigerian survey plans usually give corner coordinates as eastings and northings
// on the Minna datum, UTM zone 31N (EPSG:26331), which covers Ile-Ife.
const MINNA_UTM_31N =
  '+proj=utm +zone=31 +ellps=clrk80 +towgs84=-92,-93,122,0,0,0,0 +units=m +no_defs';
const WGS84 = 'EPSG:4326';

export type CoordinateSystem = 'latlng' | 'utm31';

export function utmToLngLat(easting: number, northing: number): Position {
  const [lng, lat] = proj4(MINNA_UTM_31N, WGS84, [easting, northing]);
  return [round(lng!), round(lat!)];
}

export function lngLatToUtm([lng, lat]: Position): [number, number] {
  const [easting, northing] = proj4(WGS84, MINNA_UTM_31N, [lng, lat]);
  return [Number(easting!.toFixed(2)), Number(northing!.toFixed(2))];
}

function round(value: number) {
  return Number(value.toFixed(7));
}

export function inCoverage([lng, lat]: Position) {
  return (
    lng >= COVERAGE.minLng && lng <= COVERAGE.maxLng && lat >= COVERAGE.minLat && lat <= COVERAGE.maxLat
  );
}

export interface ParsedCoordinates {
  points: Position[];
  errors: string[];
}

/**
 * Parses one corner per line. Latitude/longitude lines are "lat, lng" (the order
 * people read off a map). UTM lines are "easting, northing" in metres.
 */
export function parseCoordinates(text: string, system: CoordinateSystem): ParsedCoordinates {
  const points: Position[] = [];
  const errors: string[] = [];
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .forEach((line, index) => {
      if (!line) return;
      const numbers = line.split(/[\s,;]+/).filter(Boolean).map(Number);
      if (numbers.length !== 2 || numbers.some((value) => !Number.isFinite(value))) {
        errors.push(`Line ${index + 1}: expected two numbers separated by a comma`);
        return;
      }
      const [a, b] = numbers as [number, number];
      const point = system === 'utm31' ? utmToLngLat(a, b) : ([round(b), round(a)] as Position);
      if (!inCoverage(point)) {
        errors.push(
          system === 'utm31'
            ? `Line ${index + 1}: this easting/northing is outside Osun State`
            : `Line ${index + 1}: outside Osun State. Did you swap latitude and longitude?`,
        );
        return;
      }
      points.push(point);
    });
  return { points, errors };
}

export function formatCoordinates(points: Position[], system: CoordinateSystem) {
  return points
    .map((point) => {
      if (system === 'utm31') return lngLatToUtm(point).join(', ');
      return `${point[1].toFixed(6)}, ${point[0].toFixed(6)}`;
    })
    .join('\n');
}

const EARTH_RADIUS = 6_378_137;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Approximate area in square metres of an open or closed ring of [lng, lat] points. */
export function ringArea(points: Position[]) {
  const ring = openRing(points);
  if (ring.length < 3) return 0;
  let total = 0;
  for (let i = 0; i < ring.length; i++) {
    const [lng1, lat1] = ring[i]!;
    const [lng2, lat2] = ring[(i + 1) % ring.length]!;
    total += toRad(lng2 - lng1) * (2 + Math.sin(toRad(lat1)) + Math.sin(toRad(lat2)));
  }
  return Math.abs((total * EARTH_RADIUS * EARTH_RADIUS) / 2);
}

export function openRing(points: Position[]): Position[] {
  if (points.length > 1) {
    const first = points[0]!;
    const last = points[points.length - 1]!;
    if (first[0] === last[0] && first[1] === last[1]) return points.slice(0, -1);
  }
  return points;
}

export function toPolygon(points: Position[]): PolygonGeometry {
  const ring = openRing(points);
  return { type: 'Polygon', coordinates: [[...ring, ring[0]!]] };
}

/** Leaflet wants [lat, lng]; GeoJSON stores [lng, lat]. */
export function toLatLngs(points: Position[]): [number, number][] {
  return points.map(([lng, lat]) => [lat, lng]);
}

export function polygonLatLngs(polygon: PolygonGeometry) {
  return toLatLngs(openRing(polygon.coordinates[0] ?? []));
}

/** Midpoint of the full [lat, lng] extent, used for a parcel-set map centre. */
export function centerOfLatLngs(points: [number, number][]): [number, number] | null {
  const valid = points.filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng));
  if (!valid.length) return null;

  const latitudes = valid.map(([lat]) => lat);
  const longitudes = valid.map(([, lng]) => lng);
  return [
    (Math.min(...latitudes) + Math.max(...latitudes)) / 2,
    (Math.min(...longitudes) + Math.max(...longitudes)) / 2,
  ];
}

/** True when two non-adjacent edges of the ring cross each other. */
export function selfIntersects(points: Position[]) {
  const ring = openRing(points);
  const n = ring.length;
  if (n < 4) return false;
  const cross = (o: Position, a: Position, b: Position) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const intersects = (p1: Position, p2: Position, p3: Position, p4: Position) => {
    const d1 = cross(p3, p4, p1);
    const d2 = cross(p3, p4, p2);
    const d3 = cross(p1, p2, p3);
    const d4 = cross(p1, p2, p4);
    return d1 * d2 < 0 && d3 * d4 < 0;
  };
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (Math.abs(i - j) <= 1 || (i === 0 && j === n - 1)) continue;
      if (intersects(ring[i]!, ring[(i + 1) % n]!, ring[j]!, ring[(j + 1) % n]!)) return true;
    }
  }
  return false;
}
