import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import { resolveMediniApiUrl } from '../mediniApiBase';
import {
  computeDetectionLagSeconds,
  type GlobalEventDomainId,
  type GlobalIntelligenceEventRecord,
  type SourceTrustTier,
  type VerificationTier,
} from './eventTaxonomy';

export type SourceAccessMode = 'active_public_api' | 'key_required' | 'manual_import_only';

export interface IntelligenceSourceConfig {
  id: string;
  name: string;
  nameHi: string;
  trustTier: SourceTrustTier;
  accessMode: SourceAccessMode;
  minPollIntervalSeconds: number;
  defaultVerificationTier: VerificationTier;
  regionsCovered: string;
  termsNote: string;
  endpointUrl: string;
  enabledByDefault: boolean;
}

export const MEDINI_INTELLIGENCE_SOURCES: ReadonlyArray<IntelligenceSourceConfig> = [
  {
    id: 'usgs_earthquake',
    name: 'USGS ComCat Earthquake Hazards',
    nameHi: 'USGS भूकंप टेलीमेट्री',
    trustTier: 'scientific_telemetry',
    accessMode: 'active_public_api',
    minPollIntervalSeconds: 180,
    defaultVerificationTier: 'level_3_officially_confirmed',
    regionsCovered: 'Global + India Seismic Zones',
    termsNote: 'Public US Government Open GeoJSON API (no API key, attribution USGS).',
    endpointUrl: 'https://earthquake.usgs.gov/fdsnws/event/1/query',
    enabledByDefault: true,
  },
  {
    id: 'gdacs_disasters',
    name: 'GDACS (UN / European Commission Disaster Alerts)',
    nameHi: 'GDACS वैश्विक आपदा चेतावनी',
    trustTier: 'official_agency',
    accessMode: 'active_public_api',
    minPollIntervalSeconds: 300,
    defaultVerificationTier: 'level_2_corroborated',
    regionsCovered: 'Global Multi-Hazard (Quake, Flood, Cyclone, Volcano, Wildfire)',
    termsNote: 'Public UN OCHA / EC JRC disaster feed. 5-minute polite polling minimum.',
    endpointUrl: 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH',
    enabledByDefault: true,
  },
  {
    id: 'gdelt_doc_v2',
    name: 'GDELT 2.0 Global Event & News Wire',
    nameHi: 'GDELT 2.0 वैश्विक समाचार संकलन',
    trustTier: 'wire_aggregator',
    accessMode: 'active_public_api',
    minPollIntervalSeconds: 900,
    defaultVerificationTier: 'level_1_detected',
    regionsCovered: 'Global & India Multi-Sector News Wire (15-min cycle)',
    termsNote: 'Open GDELT Project REST v2. Batch polling strictly >= 15 min (900s). Tagged Level 1 Detected until corroborated.',
    endpointUrl: 'https://api.gdeltproject.org/api/v2/doc/doc',
    enabledByDefault: true,
  },
  {
    id: 'rss_realtime_feeds',
    name: 'Real-Time RSS / Atom Feeds (NDMA Sachet, PIB India, NDTV World, GDACS, USGS, BBC)',
    nameHi: 'रियल-टाइम RSS / Atom फ़ीड (NDMA सचेत, PIB भारत, NDTV, GDACS, USGS, BBC)',
    trustTier: 'official_agency',
    accessMode: 'active_public_api',
    minPollIntervalSeconds: 120,
    defaultVerificationTier: 'level_2_corroborated',
    regionsCovered: 'India Official (NDMA Sachet, PIB) + Global Real-Time Disasters & Breaking News',
    termsNote: 'CORS-safe server proxy RSS/Atom parser with 2-minute real-time cadence.',
    endpointUrl: '/api/medini/providers?provider=rss',
    enabledByDefault: true,
  },
  {
    id: 'nws_noaa_alerts',
    name: 'NOAA / NWS Active Weather Alerts',
    nameHi: 'NOAA/NWS मौसम अलर्ट',
    trustTier: 'official_agency',
    accessMode: 'active_public_api',
    minPollIntervalSeconds: 30,
    defaultVerificationTier: 'level_3_officially_confirmed',
    regionsCovered: 'United States & Pacific/Atlantic Territories',
    termsNote: 'NOAA National Weather Service public GeoJSON alerts. Polite polling >= 30s with User-Agent.',
    endpointUrl: 'https://api.weather.gov/alerts/active',
    enabledByDefault: false,
  },
  {
    id: 'nasa_eonet',
    name: 'NASA EONET v3 Natural Events Tracker',
    nameHi: 'NASA EONET प्राकृतिक घटनाएँ',
    trustTier: 'scientific_telemetry',
    accessMode: 'active_public_api',
    minPollIntervalSeconds: 300,
    defaultVerificationTier: 'level_2_corroborated',
    regionsCovered: 'Global Wildfires, Volcanoes, Severe Storms, Sea/Lake Ice',
    termsNote: 'NASA Open Earth Observatory Natural Event Tracker v3.',
    endpointUrl: 'https://eonet.gsfc.nasa.gov/api/v3/events',
    enabledByDefault: true,
  },
  {
    id: 'world_bank_open_data',
    name: 'World Bank Open Data v2',
    nameHi: 'विश्व बैंक आर्थिक डेटा',
    trustTier: 'official_agency',
    accessMode: 'active_public_api',
    minPollIntervalSeconds: 3600,
    defaultVerificationTier: 'level_3_officially_confirmed',
    regionsCovered: 'Global Sovereign Economies & CPI/GDP/Agri Series',
    termsNote: 'Public World Bank REST v2 API (CC-BY 4.0). Hourly+ cadence.',
    endpointUrl: 'https://api.worldbank.org/v2',
    enabledByDefault: false,
  },
  {
    id: 'imd_india',
    name: 'India Meteorological Department (IMD)',
    nameHi: 'भारतीय मौसम विज्ञान विभाग (IMD)',
    trustTier: 'manual_archive',
    accessMode: 'manual_import_only',
    minPollIntervalSeconds: 3600,
    defaultVerificationTier: 'level_3_officially_confirmed',
    regionsCovered: 'India 36 Met Subdivisions, Monsoon, Cyclone & Heatwave',
    termsNote: 'Milestone 3 connector: requires authorized IMD data export / official portal CSV-JSON upload (never unauthorized scraping).',
    endpointUrl: 'https://mausam.imd.gov.in/',
    enabledByDefault: false,
  },
  {
    id: 'icao_adrep',
    name: 'ICAO / DGCA Official Aviation Safety Registry',
    nameHi: 'विमानन सुरक्षा पंजी (ICAO / DGCA)',
    trustTier: 'manual_archive',
    accessMode: 'manual_import_only',
    minPollIntervalSeconds: 3600,
    defaultVerificationTier: 'level_3_officially_confirmed',
    regionsCovered: 'Global & India Civil Aviation Safety Bulletins',
    termsNote: 'Verified aviation bulletins imported cleanly via ADREP / official investigation summaries.',
    endpointUrl: 'https://www.icao.int/safety/',
    enabledByDefault: false,
  },
  {
    id: 'rbi_mospi_india',
    name: 'RBI DBIE & MOSPI Official India Bulletins',
    nameHi: 'RBI व MOSPI आधिकारिक आँकड़े',
    trustTier: 'manual_archive',
    accessMode: 'manual_import_only',
    minPollIntervalSeconds: 3600,
    defaultVerificationTier: 'level_3_officially_confirmed',
    regionsCovered: 'India CPI, IIP, Repo Rate, Agri & Infrastructure',
    termsNote: 'Official Reserve Bank of India & MOSPI series imported via official JSON/CSV downloads.',
    endpointUrl: 'https://data.rbi.org.in/',
    enabledByDefault: false,
  },
];

export interface LiveConnectorFetchResult {
  sourceId: string;
  status: 'healthy' | 'degraded' | 'rate_limited' | 'offline';
  httpStatus?: number;
  fetchedAtUtc: string;
  latencyMs: number;
  events: GlobalIntelligenceEventRecord[];
  errorMessage?: string;
}

function guessCountryFromTextOrCoords(
  placeText: string,
  lat: number,
  lon: number
): { countryId: string; countryName: string; timezone: string } {
  const lower = placeText.toLowerCase();
  for (const c of MEDINI_COUNTRIES) {
    if (
      lower.includes(c.nameEn.toLowerCase()) ||
      lower.includes(c.capitalCity.toLowerCase()) ||
      lower.includes(c.countryId.toLowerCase() === 'us' ? 'united states' : '__never__')
    ) {
      return { countryId: c.countryId, countryName: c.nameEn, timezone: c.primaryTimezone };
    }
  }
  if (lower.includes('india') || lower.includes('delhi') || lower.includes('mumbai') || lower.includes('kashmir')) {
    return { countryId: 'IN', countryName: 'India', timezone: 'Asia/Kolkata' };
  }
  if (Number.isFinite(lat) && Number.isFinite(lon) && !(lat === 0 && lon === 0)) {
    let best = MEDINI_COUNTRIES[0];
    let bestDist = Number.POSITIVE_INFINITY;
    for (const c of MEDINI_COUNTRIES) {
      const dist = (c.latitude - lat) ** 2 + (c.longitude - lon) ** 2;
      if (dist < bestDist) {
        bestDist = dist;
        best = c;
      }
    }
    if (bestDist < 1200) {
      return { countryId: best.countryId, countryName: best.nameEn, timezone: best.primaryTimezone };
    }
  }
  return { countryId: 'GLOBAL', countryName: 'Global / International', timezone: 'UTC' };
}

export function classifyGdeltArticleDomain(title: string): {
  domain: GlobalEventDomainId;
  subcategory: string;
  severityScore: number;
} {
  const t = title.toLowerCase();
  if (/(plane crash|aircraft crash|emergency landing|airliner|aviation|flight.*crash|missing aircraft)/.test(t)) {
    return { domain: 'air_accidents', subcategory: t.includes('emergency') ? 'emergency_landing' : 'aircraft_crash', severityScore: 7 };
  }
  if (/(train derail|railway|rail accident|bus crash|bridge collapse|tunnel collapse|highway pileup)/.test(t)) {
    return { domain: 'land_accidents', subcategory: t.includes('train') || t.includes('rail') ? 'train_derailment_collision' : 'highway_bus_crash', severityScore: 7 };
  }
  if (/(ship sank|vessel sinking|ferry capsize|maritime collision|oil spill|cargo ship)/.test(t)) {
    return { domain: 'water_accidents', subcategory: 'vessel_sinking', severityScore: 7 };
  }
  if (/(factory blast|industrial fire|chemical leak|gas leak|refinery explosion|nuclear alert)/.test(t)) {
    return { domain: 'industrial_disasters', subcategory: 'factory_explosion', severityScore: 7 };
  }
  if (/(earthquake|seismic|aftershock|volcano|volcanic eruption|landslide)/.test(t)) {
    return { domain: 'earth_geology', subcategory: t.includes('volcan') ? 'volcanic_eruption' : 'earthquake', severityScore: 7 };
  }
  if (/(flood|tsunami|cloudburst|flash flood|dam breach|inundation)/.test(t)) {
    return { domain: 'water_flood', subcategory: t.includes('tsunami') ? 'tsunami_surge' : 'river_flood', severityScore: 7 };
  }
  if (/(cyclone|hurricane|typhoon|heatwave|drought|wildfire|blizzard)/.test(t)) {
    return { domain: 'weather_climate', subcategory: /(cyclone|hurricane|typhoon)/.test(t) ? 'tropical_cyclone' : 'heatwave_drought', severityScore: 7 };
  }
  if (/(ceasefire|airstrike|missile|military|war |coup|troops|border clash)/.test(t)) {
    return { domain: 'war_military', subcategory: t.includes('ceasefire') ? 'ceasefire_truce' : 'armed_escalation', severityScore: 7 };
  }
  if (/(election|swearing-in|oath ceremony|prime minister|president|parliament|cabinet)/.test(t)) {
    return { domain: 'politics', subcategory: t.includes('oath') || t.includes('swearing') ? 'oath_swearing_in' : 'national_election', severityScore: 6 };
  }
  if (/(treaty|summit|sanctions|diplomat|bilateral)/.test(t)) {
    return { domain: 'geopolitics', subcategory: 'treaty_summit', severityScore: 5 };
  }
  if (/(inflation|central bank|rbi|fed rate|recession|currency|gdp)/.test(t)) {
    return { domain: 'economy', subcategory: 'central_bank_rate', severityScore: 6 };
  }
  if (/(stock market|nifty|sensex|crash|crude oil|gold price)/.test(t)) {
    return { domain: 'financial_markets', subcategory: 'equity_drawdown', severityScore: 6 };
  }
  if (/(epidemic|outbreak|pandemic|cholera|virus|who emergency)/.test(t)) {
    return { domain: 'public_health', subcategory: 'outbreak_epidemic', severityScore: 7 };
  }
  if (/(solar flare|geomagnetic|isro|nasa launch|spacecraft|rocket)/.test(t)) {
    return { domain: 'science_space', subcategory: 'space_launch', severityScore: 5 };
  }
  return { domain: 'society', subcategory: 'mass_protest', severityScore: 5 };
}

function parseGdeltSeenDate(raw?: string): string {
  if (!raw) return new Date().toISOString();
  const clean = String(raw).trim();
  // Format: YYYYMMDDTHHMMSSZ
  const m = /^(\d{4})(\d{2})(\d{2})T?(\d{2})(\d{2})(\d{2})Z?$/i.exec(clean);
  if (m) {
    return `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}.000Z`;
  }
  const ms = Date.parse(clean);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : new Date().toISOString();
}

export function buildCanonicalGeoTimeGroupId(
  domain: GlobalEventDomainId,
  lat: number,
  lon: number,
  eventStartUtc: string,
  fallbackSlug: string
): string {
  const ms = Date.parse(eventStartUtc);
  const bucket6h = Number.isFinite(ms) ? Math.floor(ms / (6 * 3600 * 1000)) : 0;
  if (Number.isFinite(lat) && Number.isFinite(lon) && !(lat === 0 && lon === 0)) {
    return `${domain}::${Math.round(lat)}:${Math.round(lon)}::b${bucket6h}`;
  }
  return `${domain}::${fallbackSlug.slice(0, 28)}::b${bucket6h}`;
}

export function normalizeUsgsPayloadToGlobalEvents(
  payload: unknown,
  detectedAtUtc: string
): GlobalIntelligenceEventRecord[] {
  const features = Array.isArray((payload as { features?: unknown[] })?.features)
    ? (payload as { features: Array<{ id?: string; properties?: Record<string, unknown>; geometry?: { coordinates?: number[] } }> }).features
    : [];

  return features
    .map((f, idx): GlobalIntelligenceEventRecord | null => {
      const p = f.properties || {};
      const coords = Array.isArray(f.geometry?.coordinates) ? f.geometry.coordinates : [0, 0, 0];
      const lon = Number(coords[0] ?? 0);
      const lat = Number(coords[1] ?? 0);
      const mag = typeof p.mag === 'number' ? p.mag : Number(p.mag ?? 5.0);
      const place = String(p.place || 'Unknown Seismic Location');
      const timeMs = typeof p.time === 'number' ? p.time : Date.parse(detectedAtUtc);
      const updatedMs = typeof p.updated === 'number' ? p.updated : timeMs;
      const eventStartUtc = new Date(timeMs).toISOString();
      const sourcePublishedAtUtc = new Date(updatedMs).toISOString();
      const geo = guessCountryFromTextOrCoords(place, lat, lon);
      const id = `usgs-${String(f.id || idx)}`;

      return {
        id,
        canonicalGroupId: buildCanonicalGeoTimeGroupId('earth_geology', lat, lon, eventStartUtc, id),
        domain: 'earth_geology',
        subcategory: 'earthquake',
        title: String(p.title || `M${mag.toFixed(1)} Earthquake - ${place}`),
        summary: `Official USGS ComCat seismic telemetry: magnitude M${mag.toFixed(1)} at depth ${Number(coords[2] ?? 10).toFixed(1)} km near ${place}.`,
        countryId: geo.countryId,
        countryName: geo.countryName,
        localityName: place,
        latitude: Number.isFinite(lat) ? lat : 0,
        longitude: Number.isFinite(lon) ? lon : 0,
        timezone: geo.timezone,
        eventStartUtc,
        sourcePublishedAtUtc,
        detectedAtUtc,
        detectionLagSeconds: computeDetectionLagSeconds(sourcePublishedAtUtc, detectedAtUtc),
        severityScore: Math.min(10, Math.max(1, Math.round(mag + 1))),
        magnitudeOrMetric: `M${mag.toFixed(1)}`,
        verificationLevel: 'level_3_officially_confirmed',
        lifecycleStatus: 'updated',
        confidenceBasis: 'Official USGS ComCat instrumental seismic telemetry (Level 3 Officially Confirmed).',
        mentions: [
          {
            mentionId: `m-${id}`,
            sourceId: 'usgs_earthquake',
            sourceName: 'USGS ComCat',
            sourceTrustTier: 'scientific_telemetry',
            externalUrl: typeof p.url === 'string' ? p.url : undefined,
            headline: String(p.title || place),
            sourcePublishedAtUtc,
            detectedAtUtc,
            rawCategoryHint: 'EQ',
          },
        ],
        updateLogs: [
          {
            updateId: `u-${id}`,
            recordedAtUtc: detectedAtUtc,
            previousTier: 'level_3_officially_confirmed',
            newTier: 'level_3_officially_confirmed',
            lifecycleStatus: 'updated',
            summary: 'Ingested official USGS ComCat GeoJSON waveform record.',
            sourceId: 'usgs_earthquake',
          },
        ],
        astrologyAnalysisStatus: 'pending',
      };
    })
    .filter((item): item is GlobalIntelligenceEventRecord => item !== null);
}

export function normalizeGdacsPayloadToGlobalEvents(
  payload: unknown,
  detectedAtUtc: string
): GlobalIntelligenceEventRecord[] {
  const features = Array.isArray((payload as { features?: unknown[] })?.features)
    ? (payload as { features: Array<{ properties?: Record<string, unknown>; geometry?: { coordinates?: number[] } }> }).features
    : [];

  return features
    .map((f, idx): GlobalIntelligenceEventRecord | null => {
      const p = f.properties || {};
      const coords = Array.isArray(f.geometry?.coordinates) ? f.geometry.coordinates : [0, 0];
      const lon = Number(coords[0] ?? 0);
      const lat = Number(coords[1] ?? 0);
      const eventType = String(p.eventtype || 'EQ').toUpperCase();
      const alertLevel = String(p.alertlevel || 'Green');
      const countryRaw = String(p.country || p.name || 'Global');
      const title = String(p.eventname || p.name || p.description || `GDACS ${eventType} Alert`);
      const fromDate = typeof p.fromdate === 'string' ? p.fromdate : detectedAtUtc;
      const eventStartUtc = Number.isFinite(Date.parse(fromDate)) ? new Date(fromDate).toISOString() : detectedAtUtc;
      const sourcePublishedAtUtc = typeof p.datemodified === 'string' && Number.isFinite(Date.parse(p.datemodified))
        ? new Date(p.datemodified).toISOString()
        : eventStartUtc;

      let domain: GlobalEventDomainId = 'earth_geology';
      let subcategory = 'earthquake';
      if (eventType === 'FL') {
        domain = 'water_flood';
        subcategory = 'river_flood';
      } else if (eventType === 'TS') {
        domain = 'water_flood';
        subcategory = 'tsunami_surge';
      } else if (eventType === 'TC') {
        domain = 'weather_climate';
        subcategory = 'tropical_cyclone';
      } else if (eventType === 'VO') {
        domain = 'earth_geology';
        subcategory = 'volcanic_eruption';
      } else if (eventType === 'WF') {
        domain = 'weather_climate';
        subcategory = 'wildfire_haze';
      } else if (eventType === 'DR') {
        domain = 'weather_climate';
        subcategory = 'heatwave_drought';
      }

      const geo = guessCountryFromTextOrCoords(countryRaw, lat, lon);
      const severity = alertLevel.toLowerCase() === 'red' ? 9 : alertLevel.toLowerCase() === 'orange' ? 7 : 5;
      const tier: VerificationTier = alertLevel.toLowerCase() === 'red'
        ? 'level_3_officially_confirmed'
        : 'level_2_corroborated';
      const id = `gdacs-${eventType}-${String(p.eventid || idx)}`;

      return {
        id,
        canonicalGroupId: buildCanonicalGeoTimeGroupId(domain, lat, lon, eventStartUtc, id),
        domain,
        subcategory,
        title,
        summary: String(p.htmldescription || p.description || `GDACS ${alertLevel} hazard alert for ${countryRaw}.`).replace(/<[^>]+>/g, '').slice(0, 260),
        countryId: geo.countryId,
        countryName: geo.countryName,
        localityName: countryRaw,
        latitude: Number.isFinite(lat) ? lat : 0,
        longitude: Number.isFinite(lon) ? lon : 0,
        timezone: geo.timezone,
        eventStartUtc,
        sourcePublishedAtUtc,
        detectedAtUtc,
        detectionLagSeconds: computeDetectionLagSeconds(sourcePublishedAtUtc, detectedAtUtc),
        severityScore: severity,
        magnitudeOrMetric: `GDACS ${alertLevel}`,
        verificationLevel: tier,
        lifecycleStatus: 'developing',
        confidenceBasis: `UN OCHA / EC GDACS multi-agency hazard bulletin (${alertLevel} alert).`,
        mentions: [
          {
            mentionId: `m-${id}`,
            sourceId: 'gdacs_disasters',
            sourceName: 'GDACS',
            sourceTrustTier: 'official_agency',
            externalUrl: typeof (p.url as { report?: string })?.report === 'string' ? (p.url as { report: string }).report : undefined,
            headline: title,
            sourcePublishedAtUtc,
            detectedAtUtc,
            rawCategoryHint: eventType,
          },
        ],
        updateLogs: [
          {
            updateId: `u-${id}`,
            recordedAtUtc: detectedAtUtc,
            previousTier: tier,
            newTier: tier,
            lifecycleStatus: 'developing',
            summary: `Ingested GDACS ${alertLevel} (${eventType}) alert feed.`,
            sourceId: 'gdacs_disasters',
          },
        ],
        astrologyAnalysisStatus: 'pending',
      };
    })
    .filter((item): item is GlobalIntelligenceEventRecord => item !== null);
}

export function normalizeGdeltPayloadToGlobalEvents(
  payload: unknown,
  detectedAtUtc: string
): GlobalIntelligenceEventRecord[] {
  const articles = Array.isArray((payload as { articles?: unknown[] })?.articles)
    ? (payload as { articles: Array<{ url?: string; title?: string; seendate?: string; domain?: string; sourcecountry?: string }> }).articles
    : [];

  return articles
    .slice(0, 25)
    .map((art, idx): GlobalIntelligenceEventRecord | null => {
      const title = String(art.title || '').trim();
      if (!title) return null;
      const publishedUtc = parseGdeltSeenDate(art.seendate);
      const sourceCountry = String(art.sourcecountry || '');
      const geo = guessCountryFromTextOrCoords(`${sourceCountry} ${title}`, 0, 0);
      const classified = classifyGdeltArticleDomain(title);
      const countryRec = MEDINI_COUNTRIES.find((c) => c.countryId === geo.countryId);
      const lat = countryRec?.latitude ?? 20.59;
      const lon = countryRec?.longitude ?? 78.96;
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28);
      const id = `gdelt-${idx}-${slug}`;

      return {
        id,
        canonicalGroupId: buildCanonicalGeoTimeGroupId(classified.domain, lat, lon, publishedUtc, slug),
        domain: classified.domain,
        subcategory: classified.subcategory,
        title,
        summary: `GDELT 2.0 news wire detection via ${art.domain || 'public news'}. Classified as Level 1 Detected pending independent agency corroboration.`,
        countryId: geo.countryId,
        countryName: geo.countryName,
        latitude: lat,
        longitude: lon,
        timezone: geo.timezone,
        eventStartUtc: publishedUtc,
        sourcePublishedAtUtc: publishedUtc,
        detectedAtUtc,
        detectionLagSeconds: computeDetectionLagSeconds(publishedUtc, detectedAtUtc),
        severityScore: classified.severityScore,
        verificationLevel: 'level_1_detected',
        lifecycleStatus: 'developing',
        confidenceBasis: `Single-source GDELT 2.0 wire mention (${art.domain || 'media'}); awaiting independent corroboration.`,
        mentions: [
          {
            mentionId: `m-${id}`,
            sourceId: 'gdelt_doc_v2',
            sourceName: `GDELT (${art.domain || 'wire'})`,
            sourceTrustTier: 'wire_aggregator',
            externalUrl: typeof art.url === 'string' ? art.url : undefined,
            headline: title,
            sourcePublishedAtUtc: publishedUtc,
            detectedAtUtc,
            rawCategoryHint: classified.domain,
          },
        ],
        updateLogs: [
          {
            updateId: `u-${id}`,
            recordedAtUtc: detectedAtUtc,
            previousTier: 'level_1_detected',
            newTier: 'level_1_detected',
            lifecycleStatus: 'developing',
            summary: 'Initial GDELT 2.0 15-min wire scan match.',
            sourceId: 'gdelt_doc_v2',
          },
        ],
        astrologyAnalysisStatus: 'skipped_unconfirmed',
      };
    })
    .filter((item): item is GlobalIntelligenceEventRecord => item !== null);
}

export function normalizeNwsAlertsPayloadToGlobalEvents(
  payload: unknown,
  detectedAtUtc: string
): GlobalIntelligenceEventRecord[] {
  const features = Array.isArray((payload as { features?: unknown[] })?.features)
    ? (payload as { features: Array<{ id?: string; properties?: Record<string, unknown> }> }).features
    : [];

  return features
    .slice(0, 25)
    .map((f, idx): GlobalIntelligenceEventRecord | null => {
      const p = f.properties || {};
      const eventName = String(p.event || 'Weather Alert');
      const headline = String(p.headline || `${eventName} - ${String(p.areaDesc || 'US')}`);
      const effectiveUtc = typeof p.effective === 'string' && Number.isFinite(Date.parse(p.effective))
        ? new Date(p.effective).toISOString()
        : detectedAtUtc;
      const sentUtc = typeof p.sent === 'string' && Number.isFinite(Date.parse(p.sent))
        ? new Date(p.sent).toISOString()
        : effectiveUtc;
      const lower = eventName.toLowerCase();
      const domain: GlobalEventDomainId = lower.includes('flood') || lower.includes('tsunami') ? 'water_flood' : 'weather_climate';
      const sevStr = String(p.severity || 'Moderate').toLowerCase();
      const sevScore = sevStr === 'extreme' ? 9 : sevStr === 'severe' ? 7 : 5;
      const id = `nws-${String(p.id || idx).slice(-24)}`;

      return {
        id,
        canonicalGroupId: buildCanonicalGeoTimeGroupId(domain, 38.9, -77.0, effectiveUtc, id),
        domain,
        subcategory: lower.includes('flood') ? 'river_flood' : 'tropical_cyclone',
        title: headline.slice(0, 140),
        summary: String(p.description || headline).slice(0, 260),
        countryId: 'US',
        countryName: 'United States',
        adminRegion: String(p.areaDesc || '').slice(0, 90),
        latitude: 38.9072,
        longitude: -77.0369,
        timezone: 'America/New_York',
        eventStartUtc: effectiveUtc,
        sourcePublishedAtUtc: sentUtc,
        detectedAtUtc,
        detectionLagSeconds: computeDetectionLagSeconds(sentUtc, detectedAtUtc),
        severityScore: sevScore,
        magnitudeOrMetric: String(p.severity || 'Alert'),
        verificationLevel: 'level_3_officially_confirmed',
        lifecycleStatus: 'developing',
        confidenceBasis: 'Official NOAA National Weather Service (NWS) CAP active warning feed.',
        mentions: [
          {
            mentionId: `m-${id}`,
            sourceId: 'nws_noaa_alerts',
            sourceName: 'NOAA / NWS',
            sourceTrustTier: 'official_agency',
            headline,
            sourcePublishedAtUtc: sentUtc,
            detectedAtUtc,
            rawCategoryHint: eventName,
          },
        ],
        updateLogs: [],
        astrologyAnalysisStatus: 'pending',
      };
    })
    .filter((item): item is GlobalIntelligenceEventRecord => item !== null);
}

export function normalizeEonetPayloadToGlobalEvents(
  payload: unknown,
  detectedAtUtc: string
): GlobalIntelligenceEventRecord[] {
  const events = Array.isArray((payload as { events?: unknown[] })?.events)
    ? (payload as { events: Array<{ id?: string; title?: string; link?: string; categories?: Array<{ id?: string; title?: string }>; geometry?: Array<{ date?: string; coordinates?: number[] }> }> }).events
    : [];

  return events
    .slice(0, 25)
    .map((ev, idx): GlobalIntelligenceEventRecord | null => {
      const catId = String(ev.categories?.[0]?.id || 'severeStorms');
      const geom = ev.geometry?.[ev.geometry.length - 1];
      const coords = Array.isArray(geom?.coordinates) ? geom.coordinates : [0, 0];
      const lon = Number(coords[0] ?? 0);
      const lat = Number(coords[1] ?? 0);
      const eventStartUtc = typeof geom?.date === 'string' && Number.isFinite(Date.parse(geom.date))
        ? new Date(geom.date).toISOString()
        : detectedAtUtc;

      let domain: GlobalEventDomainId = 'weather_climate';
      let subcategory = 'wildfire_haze';
      if (catId === 'volcanoes' || catId === 'earthquakes') {
        domain = 'earth_geology';
        subcategory = catId === 'volcanoes' ? 'volcanic_eruption' : 'earthquake';
      } else if (catId === 'floods') {
        domain = 'water_flood';
        subcategory = 'river_flood';
      } else if (catId === 'severeStorms') {
        domain = 'weather_climate';
        subcategory = 'tropical_cyclone';
      }

      const geo = guessCountryFromTextOrCoords(String(ev.title || ''), lat, lon);
      const id = `eonet-${String(ev.id || idx)}`;

      return {
        id,
        canonicalGroupId: buildCanonicalGeoTimeGroupId(domain, lat, lon, eventStartUtc, id),
        domain,
        subcategory,
        title: String(ev.title || 'NASA EONET Earth Event'),
        summary: `NASA EONET v3 earth observation track (${ev.categories?.[0]?.title || catId}).`,
        countryId: geo.countryId,
        countryName: geo.countryName,
        latitude: Number.isFinite(lat) ? lat : 0,
        longitude: Number.isFinite(lon) ? lon : 0,
        timezone: geo.timezone,
        eventStartUtc,
        sourcePublishedAtUtc: eventStartUtc,
        detectedAtUtc,
        detectionLagSeconds: computeDetectionLagSeconds(eventStartUtc, detectedAtUtc),
        severityScore: 6,
        verificationLevel: 'level_2_corroborated',
        lifecycleStatus: 'updated',
        confidenceBasis: 'NASA Earth Observatory EONET v3 telemetry tracker.',
        mentions: [
          {
            mentionId: `m-${id}`,
            sourceId: 'nasa_eonet',
            sourceName: 'NASA EONET',
            sourceTrustTier: 'scientific_telemetry',
            externalUrl: ev.link,
            headline: String(ev.title || 'NASA EONET Event'),
            sourcePublishedAtUtc: eventStartUtc,
            detectedAtUtc,
            rawCategoryHint: catId,
          },
        ],
        updateLogs: [],
        astrologyAnalysisStatus: 'pending',
      };
    })
    .filter((item): item is GlobalIntelligenceEventRecord => item !== null);
}

async function fetchJsonWithFallback(directUrl: string, proxyUrl: string): Promise<{ ok: boolean; status?: number; payload?: unknown; error?: string }> {
  for (const url of [proxyUrl, directUrl]) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 9000);
      const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: controller.signal });
      clearTimeout(timer);
      if (res.status === 429) {
        return { ok: false, status: 429, error: 'Upstream rate limit (HTTP 429)' };
      }
      if (!res.ok) continue;
      const json = await res.json();
      const unwrapped = json && typeof json === 'object' && 'payload' in json ? (json as { payload: unknown }).payload : json;
      return { ok: true, status: res.status, payload: unwrapped };
    } catch {
      // Fall back cleanly to next endpoint
    }
  }
  return { ok: false, error: 'Upstream endpoint unreachable or timed out.' };
}

export async function fetchLiveConnectorFeed(
  sourceId: string,
  options?: { minMagnitude?: number; gdeltQuery?: string }
): Promise<LiveConnectorFetchResult> {
  const startedMs = Date.now();
  const detectedAtUtc = new Date().toISOString();

  if (sourceId === 'usgs_earthquake') {
    const startDate = new Date(Date.now() - 14 * 86400_000).toISOString().slice(0, 10);
    const minmag = options?.minMagnitude ?? 5.0;
    const direct = `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=${startDate}&minmagnitude=${minmag}&limit=30&orderby=time`;
    const proxy = resolveMediniApiUrl(`/api/medini/providers?provider=usgs&starttime=${startDate}&minmagnitude=${minmag}&limit=30`);
    const resp = await fetchJsonWithFallback(direct, proxy);
    if (!resp.ok) {
      return {
        sourceId,
        status: resp.status === 429 ? 'rate_limited' : 'offline',
        httpStatus: resp.status,
        fetchedAtUtc: detectedAtUtc,
        latencyMs: Date.now() - startedMs,
        events: [],
        errorMessage: resp.error,
      };
    }
    return {
      sourceId,
      status: 'healthy',
      httpStatus: resp.status ?? 200,
      fetchedAtUtc: detectedAtUtc,
      latencyMs: Date.now() - startedMs,
      events: normalizeUsgsPayloadToGlobalEvents(resp.payload, detectedAtUtc),
    };
  }

  if (sourceId === 'gdacs_disasters') {
    const direct = 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?eventlist=EQ;FL;TC;VO;WF&alertlevel=Orange;Red;Green';
    const proxy = resolveMediniApiUrl('/api/medini/providers?provider=gdacs&eventlist=EQ;FL;TC;VO;WF&alertlevel=Orange;Red;Green');
    const resp = await fetchJsonWithFallback(direct, proxy);
    if (!resp.ok) {
      return {
        sourceId,
        status: resp.status === 429 ? 'rate_limited' : 'offline',
        httpStatus: resp.status,
        fetchedAtUtc: detectedAtUtc,
        latencyMs: Date.now() - startedMs,
        events: [],
        errorMessage: resp.error,
      };
    }
    return {
      sourceId,
      status: 'healthy',
      httpStatus: resp.status ?? 200,
      fetchedAtUtc: detectedAtUtc,
      latencyMs: Date.now() - startedMs,
      events: normalizeGdacsPayloadToGlobalEvents(resp.payload, detectedAtUtc),
    };
  }

  if (sourceId === 'gdelt_doc_v2') {
    const q = options?.gdeltQuery || '(earthquake OR flood OR cyclone OR plane crash OR train derailment OR election OR summit) sourcelang:eng';
    const enc = encodeURIComponent(q);
    const direct = `https://api.gdeltproject.org/api/v2/doc/doc?query=${enc}&mode=ArtList&format=json&maxrecords=25&timespan=24h&sort=DateDesc`;
    const proxy = resolveMediniApiUrl(`/api/medini/providers?provider=gdelt&query=${enc}&maxrecords=25&timespan=24h`);
    const resp = await fetchJsonWithFallback(direct, proxy);
    if (!resp.ok) {
      return {
        sourceId,
        status: resp.status === 429 ? 'rate_limited' : 'offline',
        httpStatus: resp.status,
        fetchedAtUtc: detectedAtUtc,
        latencyMs: Date.now() - startedMs,
        events: [],
        errorMessage: resp.error,
      };
    }
    return {
      sourceId,
      status: 'healthy',
      httpStatus: resp.status ?? 200,
      fetchedAtUtc: detectedAtUtc,
      latencyMs: Date.now() - startedMs,
      events: normalizeGdeltPayloadToGlobalEvents(resp.payload, detectedAtUtc),
    };
  }

  if (sourceId === 'nws_noaa_alerts') {
    const direct = 'https://api.weather.gov/alerts/active?status=actual&message_type=alert&limit=25';
    const proxy = resolveMediniApiUrl('/api/medini/providers?provider=nws&limit=25');
    const resp = await fetchJsonWithFallback(direct, proxy);
    if (!resp.ok) {
      return {
        sourceId,
        status: resp.status === 429 ? 'rate_limited' : 'offline',
        httpStatus: resp.status,
        fetchedAtUtc: detectedAtUtc,
        latencyMs: Date.now() - startedMs,
        events: [],
        errorMessage: resp.error,
      };
    }
    return {
      sourceId,
      status: 'healthy',
      httpStatus: resp.status ?? 200,
      fetchedAtUtc: detectedAtUtc,
      latencyMs: Date.now() - startedMs,
      events: normalizeNwsAlertsPayloadToGlobalEvents(resp.payload, detectedAtUtc),
    };
  }

  if (sourceId === 'nasa_eonet') {
    const direct = 'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=25';
    const proxy = resolveMediniApiUrl('/api/medini/providers?provider=eonet&limit=25');
    const resp = await fetchJsonWithFallback(direct, proxy);
    if (!resp.ok) {
      return {
        sourceId,
        status: resp.status === 429 ? 'rate_limited' : 'offline',
        httpStatus: resp.status,
        fetchedAtUtc: detectedAtUtc,
        latencyMs: Date.now() - startedMs,
        events: [],
        errorMessage: resp.error,
      };
    }
    return {
      sourceId,
      status: 'healthy',
      httpStatus: resp.status ?? 200,
      fetchedAtUtc: detectedAtUtc,
      latencyMs: Date.now() - startedMs,
      events: normalizeEonetPayloadToGlobalEvents(resp.payload, detectedAtUtc),
    };
  }

  if (sourceId === 'rss_realtime_feeds') {
    return fetchRealtimeRssFeeds();
  }

  return {
    sourceId,
    status: 'offline',
    fetchedAtUtc: detectedAtUtc,
    latencyMs: 0,
    events: [],
    errorMessage: 'Manual or key-gated connector; no live polling executed.',
  };
}

export interface RawRssParsedItem {
  feedId?: string;
  title: string;
  link?: string;
  publishedUtc: string;
  summary?: string;
  latitude?: number | null;
  longitude?: number | null;
}

export const RSS_FEED_CATALOG: ReadonlyArray<{ id: string; labelEn: string; labelHi: string; defaultTier: VerificationTier; trustTier: SourceTrustTier }> = [
  { id: 'ndma_sachet', labelEn: 'NDMA Sachet India CAP Alerts RSS', labelHi: 'NDMA सचेत भारत आपदा व मौसम अलर्ट RSS', defaultTier: 'level_3_officially_confirmed', trustTier: 'official_agency' },
  { id: 'pib_india', labelEn: 'PIB India Official Press Releases RSS', labelHi: 'PIB भारत सरकार आधिकारिक RSS', defaultTier: 'level_3_officially_confirmed', trustTier: 'official_agency' },
  { id: 'usgs_atom', labelEn: 'USGS M4.5+ Real-Time Quakes Atom', labelHi: 'USGS भूकंप रियल-टाइम Atom', defaultTier: 'level_3_officially_confirmed', trustTier: 'scientific_telemetry' },
  { id: 'wto_latest', labelEn: 'WTO Global Trade & Tariff News RSS', labelHi: 'WTO वैश्विक व्यापार समाचार RSS', defaultTier: 'level_3_officially_confirmed', trustTier: 'official_agency' },
  { id: 'the_hindu_national', labelEn: 'The Hindu National RSS', labelHi: 'द हिंदू राष्ट्रीय RSS', defaultTier: 'level_1_detected', trustTier: 'wire_aggregator' },
  { id: 'the_hindu_international', labelEn: 'The Hindu International RSS', labelHi: 'द हिंदू अंतरराष्ट्रीय RSS', defaultTier: 'level_1_detected', trustTier: 'wire_aggregator' },
  { id: 'the_hindu_economy', labelEn: 'The Hindu Economy & Markets RSS', labelHi: 'द हिंदू अर्थव्यवस्था व बाज़ार RSS', defaultTier: 'level_1_detected', trustTier: 'wire_aggregator' },
  { id: 'the_hindu_agri', labelEn: 'The Hindu Agri-Business RSS', labelHi: 'द हिंदू कृषि-व्यवसाय RSS', defaultTier: 'level_1_detected', trustTier: 'wire_aggregator' },
  { id: 'toi_india', labelEn: 'Times of India National RSS', labelHi: 'टाइम्स ऑफ इंडिया राष्ट्रीय RSS', defaultTier: 'level_1_detected', trustTier: 'wire_aggregator' },
  { id: 'toi_business', labelEn: 'Times of India Business RSS', labelHi: 'टाइम्स ऑफ इंडिया व्यापार RSS', defaultTier: 'level_1_detected', trustTier: 'wire_aggregator' },
  { id: 'ndtv_india', labelEn: 'NDTV India News RSS', labelHi: 'NDTV भारत समाचार RSS', defaultTier: 'level_1_detected', trustTier: 'wire_aggregator' },
  { id: 'ndtv_khabar', labelEn: 'NDTV Khabar Hindi RSS', labelHi: 'NDTV खबर हिंदी RSS', defaultTier: 'level_1_detected', trustTier: 'wire_aggregator' },
  { id: 'ndtv_profit', labelEn: 'NDTV Profit Economy RSS', labelHi: 'NDTV प्रॉफिट अर्थव्यवस्था RSS', defaultTier: 'level_1_detected', trustTier: 'wire_aggregator' },
  { id: 'ndtv_world', labelEn: 'NDTV World News RSS', labelHi: 'NDTV विश्व समाचार RSS', defaultTier: 'level_1_detected', trustTier: 'wire_aggregator' },
  { id: 'nyt_world', labelEn: 'NYTimes World News RSS', labelHi: 'NYTimes विश्व समाचार RSS', defaultTier: 'level_1_detected', trustTier: 'wire_aggregator' },
  { id: 'nyt_asiapacific', labelEn: 'NYTimes Asia-Pacific RSS', labelHi: 'NYTimes एशिया-प्रशांत RSS', defaultTier: 'level_1_detected', trustTier: 'wire_aggregator' },
  { id: 'bhaskar_4587', labelEn: 'Dainik Bhaskar National Hindi RSS', labelHi: 'दैनिक भास्कर राष्ट्रीय हिंदी RSS', defaultTier: 'level_1_detected', trustTier: 'wire_aggregator' },
  { id: 'google_news_in', labelEn: 'Google News India RSS', labelHi: 'गूगल न्यूज़ भारत RSS', defaultTier: 'level_1_detected', trustTier: 'wire_aggregator' },
  { id: 'bbc_world', labelEn: 'BBC World Breaking News RSS', labelHi: 'BBC विश्व समाचार RSS', defaultTier: 'level_1_detected', trustTier: 'wire_aggregator' },
  { id: 'frontpage_ink', labelEn: 'Frontpage.ink Global News RSS', labelHi: 'Frontpage.ink वैश्विक समाचार RSS', defaultTier: 'level_1_detected', trustTier: 'wire_aggregator' },
];

export function normalizeRssFeedItemsToGlobalEvents(
  feedId: string,
  items: ReadonlyArray<RawRssParsedItem>,
  detectedAtUtc: string
): GlobalIntelligenceEventRecord[] {
  const feedMeta = RSS_FEED_CATALOG.find((f) => f.id === feedId) || RSS_FEED_CATALOG[0];

  return items.slice(0, 20).map((item, idx): GlobalIntelligenceEventRecord => {
    const classified = classifyGdeltArticleDomain(`${item.title} ${item.summary || ''}`);
    const isIndiaFeed = feedId === 'pib_india' || feedId === 'ndma_sachet';
    const lat = typeof item.latitude === 'number' && Number.isFinite(item.latitude) ? item.latitude : (isIndiaFeed ? 28.6139 : 20);
    const lon = typeof item.longitude === 'number' && Number.isFinite(item.longitude) ? item.longitude : (isIndiaFeed ? 77.209 : 0);
    const geo = isIndiaFeed
      ? { countryId: 'IN', countryName: 'India', timezone: 'Asia/Kolkata' }
      : guessCountryFromTextOrCoords(`${item.title} ${item.summary || ''}`, lat, lon);

    const pubUtc = Number.isFinite(Date.parse(item.publishedUtc)) ? new Date(Date.parse(item.publishedUtc)).toISOString() : detectedAtUtc;
    const slug = item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 26);
    const id = `rss-${feedId}-${idx}-${slug}`;

    return {
      id,
      canonicalGroupId: buildCanonicalGeoTimeGroupId(classified.domain, lat, lon, pubUtc, slug),
      domain: classified.domain,
      subcategory: classified.subcategory,
      title: item.title,
      summary: item.summary || `Real-time RSS update from ${feedMeta.labelEn}.`,
      countryId: geo.countryId,
      countryName: geo.countryName,
      latitude: lat,
      longitude: lon,
      timezone: geo.timezone,
      eventStartUtc: pubUtc,
      sourcePublishedAtUtc: pubUtc,
      detectedAtUtc,
      detectionLagSeconds: computeDetectionLagSeconds(pubUtc, detectedAtUtc),
      severityScore: classified.severityScore,
      verificationLevel: feedMeta.defaultTier,
      lifecycleStatus: 'developing',
      confidenceBasis: `Real-time RSS/Atom stream (${feedMeta.labelEn}).`,
      mentions: [
        {
          mentionId: `m-${id}`,
          sourceId: 'rss_realtime_feeds',
          sourceName: feedMeta.labelEn,
          sourceTrustTier: feedMeta.trustTier,
          externalUrl: item.link,
          headline: item.title,
          sourcePublishedAtUtc: pubUtc,
          detectedAtUtc,
          rawCategoryHint: feedId,
        },
      ],
      updateLogs: [],
      astrologyAnalysisStatus: feedMeta.defaultTier === 'level_1_detected' ? 'skipped_unconfirmed' : 'pending',
    };
  });
}

export async function fetchRealtimeRssFeeds(
  feedIds: string[] = [
    'ndma_sachet',
    'pib_india',
    'usgs_atom',
    'wto_latest',
    'the_hindu_national',
    'the_hindu_economy',
    'toi_india',
    'ndtv_india',
    'ndtv_khabar',
    'nyt_world',
    'bhaskar_4587',
    'google_news_in',
    'bbc_world',
  ]
): Promise<LiveConnectorFetchResult> {
  const startedMs = Date.now();
  const detectedAtUtc = new Date().toISOString();
  const collected: GlobalIntelligenceEventRecord[] = [];
  let okFeeds = 0;

  const results = await Promise.allSettled(
    feedIds.map(async (feedId) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      try {
        const res = await fetch(resolveMediniApiUrl(`/api/medini/providers?provider=rss&feed=${encodeURIComponent(feedId)}`), {
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (!res.ok) return [];
        const json = (await res.json()) as { payload?: { items?: RawRssParsedItem[] } };
        const items = json?.payload?.items;
        if (Array.isArray(items) && items.length > 0) {
          return normalizeRssFeedItemsToGlobalEvents(feedId, items, detectedAtUtc);
        }
        return [];
      } catch {
        clearTimeout(timer);
        return [];
      }
    })
  );

  for (const r of results) {
    if (r.status === 'fulfilled' && r.value.length > 0) {
      okFeeds += 1;
      collected.push(...r.value);
    }
  }

  if (okFeeds === 0) {
    return {
      sourceId: 'rss_realtime_feeds',
      status: 'offline',
      fetchedAtUtc: detectedAtUtc,
      latencyMs: Date.now() - startedMs,
      events: [],
      errorMessage: 'RSS proxy unreachable (works on deployed Vercel / API host; use offline CSV/JSON import locally).',
    };
  }

  return {
    sourceId: 'rss_realtime_feeds',
    status: 'healthy',
    httpStatus: 200,
    fetchedAtUtc: detectedAtUtc,
    latencyMs: Date.now() - startedMs,
    events: collected,
  };
}
