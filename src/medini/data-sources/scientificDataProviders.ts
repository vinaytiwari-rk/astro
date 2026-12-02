import type {
  MediniEventCategory,
  MediniEventInput,
  MediniEventSeverity,
  MediniExternalProviderDescriptor,
  MediniScientificIndicatorRecord,
} from '../events/historicalEventTypes';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';

export const MEDINI_EXTERNAL_PROVIDERS: ReadonlyArray<MediniExternalProviderDescriptor> = [
  {
    id: 'usgs_earthquake',
    name: 'USGS Earthquake Hazards Program (FDSN)',
    organization: 'United States Geological Survey',
    categoryCoverage: ['earthquakes', 'natural_disasters'],
    availability: 'active_public_api',
    endpointUrl: 'https://earthquake.usgs.gov/fdsnws/event/1/query',
    authRequirement: 'none',
    rateLimitNote: 'Public FDSN GeoJSON API; keep queries bounded (<= 200 records per request).',
    termsNote: 'Public domain USGS data; explicit citation to USGS earthquake catalog required.',
  },
  {
    id: 'nasa_eonet',
    name: 'NASA EONET v3 (Earth Observatory Natural Event Tracker)',
    organization: 'NASA Earth Science',
    categoryCoverage: ['volcanic_activity', 'cyclones', 'floods', 'earthquakes', 'natural_disasters'],
    availability: 'active_public_api',
    endpointUrl: 'https://eonet.gsfc.nasa.gov/api/v3/events',
    authRequirement: 'none',
    rateLimitNote: 'Open JSON v3 catalog feed; avoid rapid polling.',
    termsNote: 'Open NASA Earth Observatory curated natural hazard feed.',
  },
  {
    id: 'world_bank_open_data',
    name: 'World Bank Open Data v2',
    organization: 'The World Bank Group',
    categoryCoverage: ['inflation', 'economic_crises', 'agriculture', 'food_security'],
    availability: 'active_public_api',
    endpointUrl: 'https://api.worldbank.org/v2',
    authRequirement: 'none',
    rateLimitNote: 'Open REST v2 JSON API (CPI, GDP growth, Agriculture % GDP).',
    termsNote: 'CC-BY 4.0 Open Data with indicator code and retrieval timestamp provenance.',
  },
  {
    id: 'nasa_jpl_horizons',
    name: 'NASA / JPL Horizons Ephemeris API',
    organization: 'Jet Propulsion Laboratory',
    categoryCoverage: ['scientific_space_events'],
    availability: 'active_public_api',
    endpointUrl: 'https://ssd.jpl.nasa.gov/api/horizons.api',
    authRequirement: 'none',
    rateLimitNote: 'Proxied cleanly via /api/medini/horizons on web; rate-limited.',
    termsNote: 'Reference astronomical cross-verification only (never replaces local VSOP engine).',
  },
  {
    id: 'noaa_climate',
    name: 'NOAA Climate Data Online (CDO v2)',
    organization: 'National Oceanic and Atmospheric Administration',
    categoryCoverage: ['weather_events', 'cyclones', 'droughts'],
    availability: 'key_required',
    authRequirement: 'api_key_or_registration',
    rateLimitNote: 'Requires registered NOAA API token (5 req/sec, 10,000 req/day).',
    termsNote: 'Unauthenticated scraping blocked; configure server token or import downloaded NOAA CSV.',
  },
  {
    id: 'imd_manual_archive',
    name: 'India Meteorological Department (IMD)',
    organization: 'Ministry of Earth Sciences, Govt. of India',
    categoryCoverage: ['weather_events', 'cyclones', 'floods', 'droughts', 'agriculture'],
    availability: 'manual_import_only',
    authRequirement: 'official_portal_download',
    rateLimitNote: 'Official bulletins & seasonal monsoon datasets downloaded from mausam.imd.gov.in.',
    termsNote: 'No unauthenticated public bulk REST endpoint; import verified CSV/JSON files.',
  },
  {
    id: 'rbi_official_archive',
    name: 'RBI Database on Indian Economy (DBIE)',
    organization: 'Reserve Bank of India',
    categoryCoverage: ['inflation', 'currency_changes', 'economic_crises'],
    availability: 'manual_import_only',
    authRequirement: 'official_portal_download',
    rateLimitNote: 'Download official DBIE/MOSPI macro CSV releases and ingest with schema validation.',
    termsNote: 'No unauthorized scraping; direct portal downloads only.',
  },
  {
    id: 'mospi_india',
    name: 'MOSPI (CPI / IIP / GDP Statistics)',
    organization: 'Ministry of Statistics & Programme Implementation (India)',
    categoryCoverage: ['inflation', 'agriculture', 'economic_crises'],
    availability: 'manual_import_only',
    authRequirement: 'official_portal_download',
    rateLimitNote: 'Official Government of India statistical tables via CSV/JSON import.',
    termsNote: 'Respects official portal terms.',
  },
  {
    id: 'who_official_record',
    name: 'WHO Public Health & Epidemic Bulletins',
    organization: 'World Health Organization',
    categoryCoverage: ['public_health'],
    availability: 'manual_import_only',
    authRequirement: 'official_portal_download',
    rateLimitNote: 'GHO / Emergency outbreak announcements via validated JSON/CSV ingestion.',
    termsNote: 'Preserves publication timestamp separately from epidemiological onset date.',
  },
  {
    id: 'eci_official_record',
    name: 'Election Commissions & Official Gazettes',
    organization: 'ECI / National Electoral Authorities',
    categoryCoverage: ['elections', 'government_changes', 'politics'],
    availability: 'manual_import_only',
    authRequirement: 'official_portal_download',
    rateLimitNote: 'Official verified election result schedules imported manually or seeded from archives.',
    termsNote: 'No unofficial polling predictions treated as official outcomes.',
  },
];

function inferNearestCountryFromCoords(lat?: number, lon?: number, place?: string): string {
  if (place) {
    const lower = place.toLowerCase();
    for (const country of MEDINI_COUNTRIES) {
      if (lower.includes(country.nameEn.toLowerCase()) || lower.includes(country.capitalCity.toLowerCase())) {
        return country.countryId;
      }
    }
    // Common USGS abbreviations
    if (lower.includes('california') || lower.includes('alaska') || lower.includes('hawaii') || lower.includes(', ca') || lower.includes(', ak')) {
      return 'US';
    }
    if (lower.includes('honshu') || lower.includes('kyushu') || lower.includes('hokkaido')) return 'JP';
    if (lower.includes('sumatra') || lower.includes('java') || lower.includes('sulawesi')) return 'ID';
    if (lower.includes('kamchatka') || lower.includes('kuril')) return 'RU';
  }
  if (typeof lat === 'number' && typeof lon === 'number' && Number.isFinite(lat) && Number.isFinite(lon)) {
    let bestId = 'GLOBAL';
    let bestDist = Infinity;
    for (const c of MEDINI_COUNTRIES) {
      const d = Math.hypot(c.latitude - lat, c.longitude - lon);
      if (d < bestDist && d <= 12) {
        bestDist = d;
        bestId = c.countryId;
      }
    }
    return bestId;
  }
  return 'GLOBAL';
}

function mapMagnitudeToSeverity(mag?: number): MediniEventSeverity {
  if (typeof mag !== 'number' || !Number.isFinite(mag)) return 'moderate';
  if (mag >= 7.5) return 'critical';
  if (mag >= 6.4) return 'high';
  if (mag >= 5.0) return 'moderate';
  return 'low';
}

export interface UsgsFeature {
  id?: string;
  properties?: {
    mag?: number | null;
    place?: string | null;
    time?: number | null;
    updated?: number | null;
    url?: string | null;
    title?: string | null;
    tsunami?: number | null;
  };
  geometry?: {
    coordinates?: number[];
  };
}

export function normalizeUsgsGeoJsonFeatures(
  features: ReadonlyArray<UsgsFeature>,
  retrievedAtUtc = new Date().toISOString(),
): MediniEventInput[] {
  const out: MediniEventInput[] = [];
  for (const feat of features) {
    const props = feat.properties ?? {};
    const coords = feat.geometry?.coordinates ?? [];
    const lon = typeof coords[0] === 'number' ? coords[0] : undefined;
    const lat = typeof coords[1] === 'number' ? coords[1] : undefined;
    const eventTimeMs = typeof props.time === 'number' ? props.time : null;
    if (eventTimeMs === null || !Number.isFinite(eventTimeMs)) continue;

    const updatedMs = typeof props.updated === 'number' && Number.isFinite(props.updated) ? props.updated : eventTimeMs;
    const mag = typeof props.mag === 'number' && Number.isFinite(props.mag) ? Number(props.mag.toFixed(2)) : undefined;
    const place = (props.place || 'Unspecified Seismic Zone').trim();
    const countryId = inferNearestCountryFromCoords(lat, lon, place);

    out.push({
      title: (props.title || `Earthquake ${mag !== undefined ? `M ${mag} - ` : ''}${place}`).trim(),
      summary: `USGS seismic event${mag !== undefined ? ` magnitude Mw ${mag}` : ''} near ${place}.${props.tsunami ? ' Tsunami alert issued.' : ''}`,
      category: 'earthquakes',
      countryId,
      locationName: place,
      latitude: lat,
      longitude: lon,
      eventStartUtc: new Date(eventTimeMs).toISOString(),
      timezoneId: 'UTC',
      severity: mapMagnitudeToSeverity(mag),
      numericValue: mag,
      numericUnit: mag !== undefined ? 'Mw' : undefined,
      verificationStatus: 'verified',
      tags: ['usgs-live', 'seismic'],
      source: {
        providerId: 'usgs_earthquake',
        providerName: 'USGS Earthquake Catalog (FDSN)',
        externalRecordId: feat.id || undefined,
        sourceUrl: props.url || undefined,
        publishedAtUtc: new Date(updatedMs).toISOString(),
        retrievedAtUtc,
      },
    });
  }
  return out;
}

export interface NasaEonetEvent {
  id?: string;
  title?: string;
  description?: string | null;
  link?: string;
  categories?: Array<{ id?: string; title?: string }>;
  sources?: Array<{ id?: string; url?: string }>;
  geometry?: Array<{
    date?: string;
    type?: string;
    coordinates?: number[];
  }>;
}

function mapEonetCategory(catId?: string): MediniEventCategory {
  const id = (catId || '').toLowerCase();
  if (id.includes('volcano')) return 'volcanic_activity';
  if (id.includes('storm') || id.includes('cyclone')) return 'cyclones';
  if (id.includes('flood')) return 'floods';
  if (id.includes('drought')) return 'droughts';
  if (id.includes('earthquake')) return 'earthquakes';
  return 'natural_disasters';
}

export function normalizeNasaEonetEvents(
  events: ReadonlyArray<NasaEonetEvent>,
  retrievedAtUtc = new Date().toISOString(),
): MediniEventInput[] {
  const out: MediniEventInput[] = [];
  for (const item of events) {
    const title = item.title?.trim();
    const geom = item.geometry?.[0];
    if (!title || !geom?.date || Number.isNaN(Date.parse(geom.date))) continue;

    const coords = Array.isArray(geom.coordinates) ? geom.coordinates : [];
    const lon = typeof coords[0] === 'number' ? coords[0] : undefined;
    const lat = typeof coords[1] === 'number' ? coords[1] : undefined;
    const category = mapEonetCategory(item.categories?.[0]?.id);
    const countryId = inferNearestCountryFromCoords(lat, lon, title);

    out.push({
      title,
      summary: item.description?.trim() || `${item.categories?.[0]?.title || 'Natural hazard'} tracked by NASA EONET.`,
      category,
      countryId,
      locationName: title,
      latitude: lat,
      longitude: lon,
      eventStartUtc: new Date(Date.parse(geom.date)).toISOString(),
      timezoneId: 'UTC',
      severity: category === 'volcanic_activity' || category === 'cyclones' ? 'high' : 'moderate',
      verificationStatus: 'verified',
      tags: ['nasa-eonet', item.categories?.[0]?.id || 'hazard'],
      source: {
        providerId: 'nasa_eonet',
        providerName: 'NASA EONET v3',
        externalRecordId: item.id,
        sourceUrl: item.sources?.[0]?.url || item.link,
        publishedAtUtc: retrievedAtUtc,
        retrievedAtUtc,
      },
    });
  }
  return out;
}

export type WorldBankApiTuple = [
  { page?: number; pages?: number; total?: number },
  Array<{
    indicator?: { id?: string; value?: string };
    country?: { id?: string; value?: string };
    countryiso3code?: string;
    date?: string;
    value?: number | null;
  }>,
];

export const WORLD_BANK_MEDINI_INDICATORS = [
  { code: 'FP.CPI.TOTL.ZG', label: 'Inflation, consumer prices (annual %)', unit: '%' },
  { code: 'NY.GDP.MKTP.KD.ZG', label: 'GDP growth (annual %)', unit: '%' },
  { code: 'NV.AGR.TOTL.ZS', label: 'Agriculture, forestry, and fishing value added (% of GDP)', unit: '% GDP' },
] as const;

export function normalizeWorldBankResponse(
  payload: unknown,
  countryId: string,
  unit: string,
  retrievedAtUtc = new Date().toISOString(),
): MediniScientificIndicatorRecord[] {
  if (!Array.isArray(payload) || payload.length < 2 || !Array.isArray(payload[1])) {
    return [];
  }
  const rows = (payload as WorldBankApiTuple)[1];
  const out: MediniScientificIndicatorRecord[] = [];
  for (const row of rows) {
    if (typeof row.value !== 'number' || !Number.isFinite(row.value) || !row.date) continue;
    const year = Number(row.date);
    if (!Number.isInteger(year)) continue;
    const code = row.indicator?.id || 'UNKNOWN';
    out.push({
      id: `wb-${countryId.toLowerCase()}-${code}-${year}`,
      providerId: 'world_bank_open_data',
      providerName: 'World Bank Open Data',
      indicatorCode: code,
      indicatorName: row.indicator?.value || code,
      countryId: countryId.toUpperCase(),
      countryName: row.country?.value || countryId.toUpperCase(),
      year,
      periodLabel: String(year),
      value: Number(row.value.toFixed(3)),
      unit,
      sourceUrl: `https://data.worldbank.org/indicator/${code}?locations=${countryId.toUpperCase()}`,
      retrievedAtUtc,
    });
  }
  return out;
}

export interface LiveProviderFetchResult<T> {
  ok: boolean;
  providerId: string;
  availability: 'active_public_api' | 'unavailable';
  data: T[];
  fetchedAtUtc: string;
  errorMessage?: string;
  sourceUrl?: string;
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 9000): Promise<unknown> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller?.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} (${res.statusText || 'request failed'})`);
    }
    return await res.json();
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function fetchUsgsEarthquakes(params: {
  startDateIso: string;
  endDateIso: string;
  minMagnitude?: number;
  limit?: number;
}): Promise<LiveProviderFetchResult<MediniEventInput>> {
  const fetchedAtUtc = new Date().toISOString();
  const minMag = params.minMagnitude ?? 5.5;
  const limit = Math.min(Math.max(params.limit ?? 30, 1), 150);
  const qs = new URLSearchParams({
    format: 'geojson',
    starttime: params.startDateIso,
    endtime: params.endDateIso,
    minmagnitude: String(minMag),
    limit: String(limit),
    orderby: 'time',
  });
  const url = `https://earthquake.usgs.gov/fdsnws/event/1/query?${qs.toString()}`;

  try {
    const json = (await fetchJsonWithTimeout(url)) as { features?: UsgsFeature[] };
    const features = Array.isArray(json?.features) ? json.features : [];
    return {
      ok: true,
      providerId: 'usgs_earthquake',
      availability: 'active_public_api',
      data: normalizeUsgsGeoJsonFeatures(features, fetchedAtUtc),
      fetchedAtUtc,
      sourceUrl: url,
    };
  } catch (err) {
    return {
      ok: false,
      providerId: 'usgs_earthquake',
      availability: 'unavailable',
      data: [],
      fetchedAtUtc,
      sourceUrl: url,
      errorMessage: err instanceof Error ? err.message : 'USGS API unreachable or offline.',
    };
  }
}

export async function fetchNasaEonetEvents(limit = 25): Promise<LiveProviderFetchResult<MediniEventInput>> {
  const fetchedAtUtc = new Date().toISOString();
  const safeLimit = Math.min(Math.max(limit, 1), 80);
  const url = `https://eonet.gsfc.nasa.gov/api/v3/events?status=all&limit=${safeLimit}`;

  try {
    const json = (await fetchJsonWithTimeout(url)) as { events?: NasaEonetEvent[] };
    const events = Array.isArray(json?.events) ? json.events : [];
    return {
      ok: true,
      providerId: 'nasa_eonet',
      availability: 'active_public_api',
      data: normalizeNasaEonetEvents(events, fetchedAtUtc),
      fetchedAtUtc,
      sourceUrl: url,
    };
  } catch (err) {
    return {
      ok: false,
      providerId: 'nasa_eonet',
      availability: 'unavailable',
      data: [],
      fetchedAtUtc,
      sourceUrl: url,
      errorMessage: err instanceof Error ? err.message : 'NASA EONET v3 API unreachable or offline.',
    };
  }
}

export async function fetchWorldBankIndicator(params: {
  countryId: string;
  indicatorCode: string;
  unit: string;
  perPage?: number;
}): Promise<LiveProviderFetchResult<MediniScientificIndicatorRecord>> {
  const fetchedAtUtc = new Date().toISOString();
  const iso2 = params.countryId.trim().toUpperCase();
  const url = `https://api.worldbank.org/v2/country/${encodeURIComponent(iso2)}/indicator/${encodeURIComponent(
    params.indicatorCode,
  )}?format=json&per_page=${params.perPage ?? 12}`;

  try {
    const json = await fetchJsonWithTimeout(url);
    return {
      ok: true,
      providerId: 'world_bank_open_data',
      availability: 'active_public_api',
      data: normalizeWorldBankResponse(json, iso2, params.unit, fetchedAtUtc),
      fetchedAtUtc,
      sourceUrl: url,
    };
  } catch (err) {
    return {
      ok: false,
      providerId: 'world_bank_open_data',
      availability: 'unavailable',
      data: [],
      fetchedAtUtc,
      sourceUrl: url,
      errorMessage: err instanceof Error ? err.message : 'World Bank API unreachable or offline.',
    };
  }
}
