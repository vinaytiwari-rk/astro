import { feature } from 'topojson-client';
import countriesAtlas from 'world-atlas/countries-110m.json';
import { projectLonLatToSvg } from './globalGeographyCatalog';
import type { ContinentId } from '../types';

export interface WorldAtlasCountryShape {
  isoNumeric: string;
  countryId: string | null;
  name: string;
  pathData: string;
}

const ISO_NUMERIC_TO_MEDINI_ID: Record<string, string> = {
  '356': 'IN',
  '840': 'US',
  '826': 'GB',
  '156': 'CN',
  '392': 'JP',
  '643': 'RU',
  '276': 'DE',
  '250': 'FR',
  '076': 'BR',
  '036': 'AU',
  '124': 'CA',
  '682': 'SA',
  '784': 'AE',
  '360': 'ID',
  '710': 'ZA',
  '818': 'EG',
  '792': 'TR',
};

export const CONTINENT_VIEWBOXES: Record<ContinentId | 'all', { x: number; y: number; w: number; h: number }> = {
  all: { x: 0, y: 14, w: 1000, h: 406 },
  asia: { x: 560, y: 55, w: 365, h: 245 },
  europe: { x: 430, y: 40, w: 230, h: 155 },
  north_america: { x: 50, y: 35, w: 355, h: 225 },
  south_america: { x: 245, y: 205, w: 190, h: 220 },
  africa: { x: 430, y: 145, w: 225, h: 235 },
  oceania: { x: 755, y: 240, w: 245, h: 175 },
};

function ringToSvgSubpaths(ring: ReadonlyArray<ReadonlyArray<number>>): string {
  if (ring.length < 3) return '';

  // Unwrap longitudes cleanly to eliminate 360° horizontal streak artifacts across +/-180°
  const unwrapped: Array<[number, number]> = [];
  let prevLon = ring[0][0];
  unwrapped.push([prevLon, ring[0][1]]);
  let minLon = prevLon;
  let maxLon = prevLon;

  for (let i = 1; i < ring.length; i++) {
    let lon = ring[i][0];
    const lat = ring[i][1];
    while (lon - prevLon > 180) lon -= 360;
    while (lon - prevLon < -180) lon += 360;
    unwrapped.push([lon, lat]);
    prevLon = lon;
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
  }

  const shifts = [0];
  if (maxLon > 180) shifts.push(-360);
  if (minLon < -180) shifts.push(360);

  const subpaths: string[] = [];
  for (const shift of shifts) {
    const parts: string[] = [];
    for (let i = 0; i < unwrapped.length; i++) {
      const { x, y } = projectLonLatToSvg(unwrapped[i][1], unwrapped[i][0] + shift);
      const xr = x.toFixed(1);
      const yr = y.toFixed(1);
      parts.push(`${i === 0 ? 'M' : 'L'}${xr},${yr}`);
    }
    subpaths.push(`${parts.join('')}Z`);
  }
  return subpaths.join(' ');
}

let cachedShapes: WorldAtlasCountryShape[] | null = null;

/**
 * Parses Natural Earth 110m vector country topology once and caches crisp SVG paths
 * aligned to `projectLonLatToSvg` coordinates (0..1000 x 14..420, excluding Antarctica ice sheet).
 */
export function getWorldAtlasCountryShapes(): ReadonlyArray<WorldAtlasCountryShape> {
  if (cachedShapes) return cachedShapes;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const atlas = countriesAtlas as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const collection = feature(atlas, atlas.objects.countries) as any;
  const shapes: WorldAtlasCountryShape[] = [];

  for (const feat of collection.features ?? []) {
    const isoNumeric = String(feat.id ?? '').padStart(3, '0');
    // Skip Antarctica (ISO 010) to preserve balanced inhabited-world viewport framing
    if (isoNumeric === '010') continue;

    const geom = feat.geometry;
    if (!geom) continue;

    const polygons: number[][][][] =
      geom.type === 'Polygon'
        ? [geom.coordinates]
        : geom.type === 'MultiPolygon'
          ? geom.coordinates
          : [];

    const pathSegments: string[] = [];
    for (const poly of polygons) {
      for (const ring of poly) {
        const sub = ringToSvgSubpaths(ring);
        if (sub) pathSegments.push(sub);
      }
    }

    if (pathSegments.length > 0) {
      shapes.push({
        isoNumeric,
        countryId: ISO_NUMERIC_TO_MEDINI_ID[isoNumeric] ?? null,
        name: String(feat.properties?.name || `Territory ${isoNumeric}`),
        pathData: pathSegments.join(' '),
      });
    }
  }

  cachedShapes = shapes;
  return shapes;
}
