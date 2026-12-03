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
  '376': 'IL',
  '364': 'IR',
  '586': 'PK',
  '524': 'NP',
  '050': 'BD',
  '144': 'LK',
  '064': 'BT',
  '764': 'TH',
  '804': 'UA',
  '380': 'IT',
  '724': 'ES',
  '554': 'NZ',
  '004': 'AF', '032': 'AR', '040': 'AT', '031': 'AZ', '056': 'BE', '112': 'BY',
  '068': 'BO', '100': 'BG', '116': 'KH', '152': 'CL', '170': 'CO', '180': 'CD',
  '188': 'CR', '191': 'HR', '192': 'CU', '203': 'CZ', '208': 'DK', '218': 'EC',
  '231': 'ET', '246': 'FI', '268': 'GE', '288': 'GH', '300': 'GR', '320': 'GT',
  '348': 'HU', '352': 'IS', '368': 'IQ', '372': 'IE', '400': 'JO', '398': 'KZ',
  '404': 'KE', '414': 'KW', '418': 'LA', '422': 'LB', '434': 'LY', '458': 'MY',
  '484': 'MX', '496': 'MN', '504': 'MA', '104': 'MM', '528': 'NL', '566': 'NG',
  '408': 'KP', '578': 'NO', '512': 'OM', '591': 'PA', '604': 'PE', '608': 'PH',
  '616': 'PL', '620': 'PT', '634': 'QA', '642': 'RO', '688': 'RS', '703': 'SK',
  '410': 'KR', '729': 'SD', '752': 'SE', '756': 'CH', '760': 'SY', '158': 'TW',
  '834': 'TZ', '788': 'TN', '860': 'UZ', '862': 'VE', '704': 'VN', '887': 'YE',
  '012': 'DZ', '024': 'AO', '051': 'AM', '120': 'CM', '384': 'CI', '214': 'DO',
  '233': 'EE', '242': 'FJ', '340': 'HN', '388': 'JM', '417': 'KG', '428': 'LV',
  '440': 'LT', '450': 'MG', '466': 'ML', '498': 'MD', '508': 'MZ', '516': 'NA',
  '558': 'NI', '562': 'NE', '600': 'PY', '686': 'SN', '705': 'SI', '706': 'SO',
  '762': 'TJ', '795': 'TM', '800': 'UG', '858': 'UY', '894': 'ZM', '716': 'ZW',
  '598': 'PG', '462': 'MV', '048': 'BH', '196': 'CY', '442': 'LU',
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

/**
 * Official Survey of India complete northern crown boundaries encompassing all of
 * Jammu & Kashmir (Muzaffarabad, Mirpur, Kashmir Valley, Gilgit-Baltistan) and Ladakh (Siachen, Aksai Chin),
 * replacing the truncated Natural Earth LoC/LAC boundary segment between [74.45, 32.77] and [79.21, 32.99].
 */
const INDIA_FULL_NORTHERN_CROWN: ReadonlyArray<[number, number]> = [
  [74.45, 32.77],
  [73.85, 33.25],
  [73.68, 34.10],
  [73.48, 34.85],
  [73.15, 35.68],
  [72.62, 36.28],
  [73.78, 36.85],
  [74.62, 37.08], // Northernmost crown (Pamir / Wakhan tri-junction)
  [75.85, 36.75],
  [76.55, 36.22],
  [77.68, 35.72],
  [79.05, 35.78],
  [79.88, 35.12], // Aksai Chin eastern boundary
  [79.62, 34.18],
  [79.21, 32.99], // Joins Himachal/Demchok eastern boundary
];

export function applyIndiaCompleteNorthernBoundary(
  ring: ReadonlyArray<ReadonlyArray<number>>,
): number[][] {
  // Locate the truncated Kashmir west entry (~74.45°E, 32.77°N) and Ladakh east exit (~79.21°E, 32.99°N)
  let startIdx = -1;
  let endIdx = -1;
  for (let i = 0; i < ring.length; i++) {
    const [lon, lat] = ring[i];
    if (startIdx < 0 && lat >= 32.65 && lat <= 33.0 && lon >= 74.2 && lon <= 74.7) {
      startIdx = i;
    }
    if (startIdx >= 0 && i > startIdx && lat >= 32.8 && lat <= 33.2 && lon >= 79.0 && lon <= 79.4) {
      endIdx = i;
      break;
    }
  }
  if (startIdx < 0 || endIdx <= startIdx) {
    return ring.map((pt) => [pt[0], pt[1]]);
  }
  return [
    ...ring.slice(0, startIdx).map((pt) => [pt[0], pt[1]]),
    ...INDIA_FULL_NORTHERN_CROWN.map((pt) => [pt[0], pt[1]]),
    ...ring.slice(endIdx + 1).map((pt) => [pt[0], pt[1]]),
  ];
}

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
 * Parses Natural Earth 110m vector country topology once, applies the complete official
 * Survey of India northern boundary (including all of Jammu & Kashmir and Ladakh), and
 * draws India after neighboring states so no truncated neighbor edge bisects J&K/Ladakh.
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
      for (let rIdx = 0; rIdx < poly.length; rIdx++) {
        const ring =
          isoNumeric === '356' && rIdx === 0
            ? applyIndiaCompleteNorthernBoundary(poly[rIdx])
            : poly[rIdx];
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

  // Render India (356) after neighboring countries so complete J&K + Ladakh mask overlays any neighbor LoC edge cleanly
  shapes.sort((a, b) => (a.isoNumeric === '356' ? 1 : b.isoNumeric === '356' ? -1 : 0));

  cachedShapes = shapes;
  return shapes;
}
