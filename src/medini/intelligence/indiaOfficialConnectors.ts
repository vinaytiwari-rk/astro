import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import type { MediniScientificIndicatorRecord } from '../events/historicalEventTypes';
import {
  computeDetectionLagSeconds,
  type GlobalEventDomainId,
  type GlobalIntelligenceEventRecord,
} from './eventTaxonomy';

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      out.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  out.push(current.trim());
  return out;
}

export interface OfficialImportSummary {
  providerId: string;
  indicators: MediniScientificIndicatorRecord[];
  events: GlobalIntelligenceEventRecord[];
  rejectedLines: number;
  notes: string[];
}

export const SAMPLE_IMD_RAINFALL_CSV = `subdivision,year,period,actual_mm,normal_mm,departure_pct,lat,lon
Konkan & Goa,2024,JJAS-Monsoon,3280,2915,12.5,18.96,72.82
Marathwada,2024,JJAS-Monsoon,795,642,23.8,19.87,75.34
East Uttar Pradesh,2024,JJAS-Monsoon,684,798,-14.3,26.85,80.95`;

export const SAMPLE_RBI_MOSPI_CSV = `series_code,series_name,year,period,value,unit
RBI_CPI_COMBINED,India Consumer Price Index (Combined YoY),2025,FY25-Q4,4.6,percent
RBI_REPO_RATE,RBI Policy Repo Rate,2025,FY25-Q4,6.25,percent
MOSPI_AGRI_GVA,India Agriculture & Allied GVA Growth,2025,FY25,3.8,percent`;

export const SAMPLE_ICAO_AVIATION_CSV = `date_utc,title,country_id,location,lat,lon,subcategory,severity
2025-05-14T08:20:00Z,Domestic turboprop runway excursion incident during crosswind landing,IN,Bengaluru Airport,13.1986,77.7066,runway_incident,6
2025-04-02T14:40:00Z,Cargo widebody precautionary emergency landing on hydraulic fault,DE,Frankfurt Airport,50.0379,8.5622,emergency_landing,6`;

/**
 * Parses official IMD Meteorological Subdivision Rainfall CSV exports into
 * normalized Scientific Indicator records + extreme anomaly events (Departure <= -20% or >= +25%).
 */
function resolveImdPeriodDateUtc(year: number, period: string, explicitDate?: string): string {
  if (explicitDate && Number.isFinite(Date.parse(explicitDate))) {
    return new Date(Date.parse(explicitDate)).toISOString();
  }
  const p = period.toUpperCase();
  if (p.includes('JF') || p.includes('WINTER')) return `${year}-02-28T12:00:00.000Z`;
  if (p.includes('MAM') || p.includes('PRE')) return `${year}-05-31T12:00:00.000Z`;
  if (p.includes('JJAS') || p.includes('MONSOON')) return `${year}-09-30T12:00:00.000Z`;
  if (p.includes('OND') || p.includes('POST') || p.includes('ANNUAL')) return `${year}-12-31T12:00:00.000Z`;
  return `${year}-09-30T12:00:00.000Z`;
}

export function parseImdRainfallCsv(
  csvText: string,
  options?: { excessThresholdPct?: number; deficitThresholdPct?: number }
): OfficialImportSummary {
  const excessThreshold = options?.excessThresholdPct ?? 20;
  const deficitThreshold = options?.deficitThresholdPct ?? -20;
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return { providerId: 'imd_india', indicators: [], events: [], rejectedLines: lines.length, notes: ['No data rows found in CSV.'] };
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const idxSub = headers.indexOf('subdivision');
  const idxYear = headers.indexOf('year');
  const idxPeriod = headers.indexOf('period');
  const idxActual = headers.indexOf('actual_mm');
  const idxDep = headers.indexOf('departure_pct');
  const idxLat = headers.indexOf('lat');
  const idxLon = headers.indexOf('lon');
  const idxDate = headers.indexOf('date_utc') >= 0 ? headers.indexOf('date_utc') : headers.indexOf('observation_date');

  const nowIso = new Date().toISOString();
  const indicators: MediniScientificIndicatorRecord[] = [];
  const events: GlobalIntelligenceEventRecord[] = [];
  let rejected = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const sub = cols[idxSub >= 0 ? idxSub : 0] || '';
    const yr = Number(cols[idxYear >= 0 ? idxYear : 1]);
    const period = cols[idxPeriod >= 0 ? idxPeriod : 2] || 'Annual';
    const actualMm = Number(cols[idxActual >= 0 ? idxActual : 3]);
    const depPct = Number(cols[idxDep >= 0 ? idxDep : 5]);
    const lat = Number(cols[idxLat >= 0 ? idxLat : 6]) || 22.5;
    const lon = Number(cols[idxLon >= 0 ? idxLon : 7]) || 79.0;

    if (!sub || !Number.isFinite(yr) || !Number.isFinite(actualMm)) {
      rejected += 1;
      continue;
    }

    const code = `IMD_RAIN_${sub.replace(/[^a-z0-9]+/gi, '_').toUpperCase()}`;
    indicators.push({
      id: `imd-${code}-${yr}-${period}`,
      providerId: 'imd_india',
      providerName: 'India Meteorological Department (IMD)',
      indicatorCode: code,
      indicatorName: `${sub} Rainfall (${period})`,
      countryId: 'IN',
      countryName: 'India',
      year: yr,
      periodLabel: period,
      value: actualMm,
      unit: Number.isFinite(depPct) ? `mm (${depPct > 0 ? '+' : ''}${depPct}% dep.)` : 'mm',
      sourceUrl: 'https://mausam.imd.gov.in/',
      retrievedAtUtc: nowIso,
    });

    if (Number.isFinite(depPct) && (depPct >= excessThreshold || depPct <= deficitThreshold)) {
      const isExcess = depPct >= excessThreshold;
      const domain: GlobalEventDomainId = isExcess ? 'water_flood' : 'weather_climate';
      const explicitDate = idxDate >= 0 ? cols[idxDate] : undefined;
      const eventStartUtc = resolveImdPeriodDateUtc(yr, period, explicitDate);
      events.push({
        id: `imd-anom-${code}-${yr}`,
        canonicalGroupId: `${domain}::imd-${code}-${yr}`,
        domain,
        subcategory: isExcess ? 'river_flood' : 'heatwave_drought',
        title: `IMD ${sub}: ${isExcess ? 'Excess Rainfall' : 'Rainfall Deficit'} (${depPct > 0 ? '+' : ''}${depPct}%)`,
        summary: `Official IMD subdivision rainfall ${actualMm} mm during ${period} ${yr}.`,
        countryId: 'IN',
        countryName: 'India',
        adminRegion: sub,
        latitude: lat,
        longitude: lon,
        timezone: 'Asia/Kolkata',
        eventStartUtc,
        sourcePublishedAtUtc: eventStartUtc,
        detectedAtUtc: nowIso,
        detectionLagSeconds: computeDetectionLagSeconds(eventStartUtc, nowIso),
        severityScore: Math.abs(depPct) >= 35 ? 8 : 6,
        magnitudeOrMetric: `${actualMm} mm (${depPct}%)`,
        verificationLevel: 'level_3_officially_confirmed',
        lifecycleStatus: 'updated',
        confidenceBasis: 'Official IMD Portal Meteorological Subdivision record imported by user.',
        mentions: [
          {
            mentionId: `m-imd-${code}-${yr}`,
            sourceId: 'imd_india',
            sourceName: 'IMD Official Portal',
            sourceTrustTier: 'official_agency',
            externalUrl: 'https://mausam.imd.gov.in/',
            headline: `IMD ${sub} Rainfall Departure ${depPct}%`,
            sourcePublishedAtUtc: eventStartUtc,
            detectedAtUtc: nowIso,
          },
        ],
        updateLogs: [],
        astrologyAnalysisStatus: 'pending',
      });
    }
  }

  return {
    providerId: 'imd_india',
    indicators,
    events,
    rejectedLines: rejected,
    notes: [`Imported ${indicators.length} IMD subdivision indicator(s) and ${events.length} anomaly event(s).`],
  };
}

/**
 * Parses official RBI DBIE / MOSPI CSV macro bulletins into Indicator records.
 */
export function parseRbiMospiCsv(csvText: string): OfficialImportSummary {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return { providerId: 'rbi_mospi_india', indicators: [], events: [], rejectedLines: lines.length, notes: ['No data rows found in CSV.'] };
  }

  const nowIso = new Date().toISOString();
  const indicators: MediniScientificIndicatorRecord[] = [];
  let rejected = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const code = (cols[0] || '').trim();
    const name = (cols[1] || '').trim();
    const year = Number(cols[2]);
    const period = (cols[3] || 'Annual').trim();
    const val = Number(cols[4]);
    const unit = (cols[5] || '').trim() || 'units';

    if (!code || !name || !Number.isFinite(year) || !Number.isFinite(val)) {
      rejected += 1;
      continue;
    }

    indicators.push({
      id: `rbi-${code}-${year}-${period}`,
      providerId: 'rbi_mospi_india',
      providerName: code.startsWith('MOSPI') ? 'MOSPI India' : 'Reserve Bank of India (DBIE)',
      indicatorCode: code,
      indicatorName: name,
      countryId: 'IN',
      countryName: 'India',
      year,
      periodLabel: period,
      value: val,
      unit,
      sourceUrl: 'https://data.rbi.org.in/',
      retrievedAtUtc: nowIso,
    });
  }

  return {
    providerId: 'rbi_mospi_india',
    indicators,
    events: [],
    rejectedLines: rejected,
    notes: [`Imported ${indicators.length} official RBI/MOSPI macro record(s).`],
  };
}

/**
 * Parses official ICAO ADREP / DGCA safety investigation bulletins (CSV) into Level 3 Official Events.
 */
export function parseIcaoAviationCsv(csvText: string): OfficialImportSummary {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return { providerId: 'icao_adrep', indicators: [], events: [], rejectedLines: lines.length, notes: ['No data rows found in CSV.'] };
  }

  const nowIso = new Date().toISOString();
  const events: GlobalIntelligenceEventRecord[] = [];
  let rejected = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const dateUtc = (cols[0] || '').trim();
    const title = (cols[1] || '').trim();
    const countryId = (cols[2] || 'GLOBAL').trim().toUpperCase();
    const location = (cols[3] || countryId).trim();
    const lat = Number(cols[4]) || 20.59;
    const lon = Number(cols[5]) || 78.96;
    const subcat = (cols[6] || 'aircraft_crash').trim();
    const sev = Math.min(10, Math.max(1, Number(cols[7]) || 7));

    if (!title || !Number.isFinite(Date.parse(dateUtc))) {
      rejected += 1;
      continue;
    }

    const countryRec = MEDINI_COUNTRIES.find((c) => c.countryId === countryId);
    const id = `icao-${i}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 22)}`;

    events.push({
      id,
      canonicalGroupId: `air_accidents::${countryId}::${dateUtc.slice(0, 10)}::${id}`,
      domain: 'air_accidents',
      subcategory: subcat,
      title,
      summary: `Official aviation safety bulletin recorded at ${location} (${countryRec?.nameEn || countryId}).`,
      countryId,
      countryName: countryRec?.nameEn || countryId,
      localityName: location,
      latitude: lat,
      longitude: lon,
      timezone: countryRec?.primaryTimezone || 'UTC',
      eventStartUtc: new Date(Date.parse(dateUtc)).toISOString(),
      sourcePublishedAtUtc: new Date(Date.parse(dateUtc)).toISOString(),
      detectedAtUtc: nowIso,
      detectionLagSeconds: computeDetectionLagSeconds(dateUtc, nowIso),
      severityScore: sev,
      verificationLevel: 'level_3_officially_confirmed',
      lifecycleStatus: 'updated',
      confidenceBasis: 'Official ICAO ADREP / Civil Aviation bulletin CSV record.',
      mentions: [
        {
          mentionId: `m-${id}`,
          sourceId: 'icao_adrep',
          sourceName: 'ICAO / DGCA Official Bulletin',
          sourceTrustTier: 'official_agency',
          externalUrl: 'https://www.icao.int/safety/',
          headline: title,
          sourcePublishedAtUtc: new Date(Date.parse(dateUtc)).toISOString(),
          detectedAtUtc: nowIso,
        },
      ],
      updateLogs: [],
      astrologyAnalysisStatus: 'pending',
    });
  }

  return {
    providerId: 'icao_adrep',
    indicators: [],
    events,
    rejectedLines: rejected,
    notes: [`Imported ${events.length} official aviation event record(s).`],
  };
}

export const SAMPLE_IMD_CYCLONE_JSON = JSON.stringify(
  [
    {
      name: 'Cyclone Dana',
      basin: 'Bay of Bengal / Odisha Coast',
      landfall_utc: '2024-10-25T01:30:00Z',
      lat: 20.72,
      lon: 86.98,
      category: 'Severe Cyclonic Storm',
      wind_kt: 65,
    },
    {
      subdivision: 'Saurashtra & Kutch',
      year: 2024,
      period: 'JJAS-Monsoon',
      actual_mm: 942,
      departure_pct: 74.1,
      lat: 22.3,
      lon: 70.8,
    },
  ],
  null,
  2
);

/**
 * Auto-detects JSON vs CSV for IMD Rainfall Subdivisions & Cyclone Bulletins.
 */
export function parseImdInputAuto(rawText: string): OfficialImportSummary {
  const trimmed = rawText.trim();
  if (!trimmed.startsWith('[') && !trimmed.startsWith('{')) {
    return parseImdRainfallCsv(trimmed);
  }
  try {
    const parsed = JSON.parse(trimmed);
    const rows: Array<Record<string, unknown>> = Array.isArray(parsed)
      ? parsed
      : Array.isArray((parsed as { records?: unknown[] })?.records)
        ? ((parsed as { records: Array<Record<string, unknown>> }).records)
        : [parsed as Record<string, unknown>];

    const nowIso = new Date().toISOString();
    const indicators: MediniScientificIndicatorRecord[] = [];
    const events: GlobalIntelligenceEventRecord[] = [];
    let rejected = 0;

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!r || typeof r !== 'object') {
        rejected += 1;
        continue;
      }
      // Cyclone record check
      if (r.name && (r.landfall_utc || r.date_utc)) {
        const dt = String(r.landfall_utc || r.date_utc);
        if (!Number.isFinite(Date.parse(dt))) {
          rejected += 1;
          continue;
        }
        const basin = String(r.basin || 'Indian Seas');
        const wind = Number(r.wind_kt || 50);
        const sev = wind >= 85 ? 9 : wind >= 55 ? 8 : 6;
        const iso = new Date(Date.parse(dt)).toISOString();
        const id = `imd-cyc-${i}-${String(r.name).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
        events.push({
          id,
          canonicalGroupId: `weather_climate::${id}`,
          domain: 'weather_climate',
          subcategory: 'tropical_cyclone',
          title: `IMD Cyclone Bulletin: ${String(r.name)} (${String(r.category || 'Cyclonic Storm')})`,
          summary: `Official IMD cyclone track near ${basin}; sustained winds ~${wind} kt.`,
          countryId: 'IN',
          countryName: 'India',
          adminRegion: basin,
          latitude: Number(r.lat) || 19.8,
          longitude: Number(r.lon) || 85.8,
          timezone: 'Asia/Kolkata',
          eventStartUtc: iso,
          sourcePublishedAtUtc: iso,
          detectedAtUtc: nowIso,
          detectionLagSeconds: computeDetectionLagSeconds(iso, nowIso),
          severityScore: sev,
          magnitudeOrMetric: `${wind} kt`,
          verificationLevel: 'level_3_officially_confirmed',
          lifecycleStatus: 'updated',
          confidenceBasis: 'Official IMD Cyclone Track JSON bulletin.',
          mentions: [
            {
              mentionId: `m-${id}`,
              sourceId: 'imd_india',
              sourceName: 'IMD Cyclone Warning Division',
              sourceTrustTier: 'official_agency',
              externalUrl: 'https://rsmcnewdelhi.imd.gov.in/',
              headline: `${String(r.name)} (${basin})`,
              sourcePublishedAtUtc: iso,
              detectedAtUtc: nowIso,
            },
          ],
          updateLogs: [],
          astrologyAnalysisStatus: 'pending',
        });
        continue;
      }

      // Subdivision rainfall JSON check
      const sub = String(r.subdivision || '').trim();
      const yr = Number(r.year);
      const actualMm = Number(r.actual_mm);
      const depPct = Number(r.departure_pct);
      const period = String(r.period || 'Annual');
      if (!sub || !Number.isFinite(yr) || !Number.isFinite(actualMm)) {
        rejected += 1;
        continue;
      }
      const code = `IMD_RAIN_${sub.replace(/[^a-z0-9]+/gi, '_').toUpperCase()}`;
      indicators.push({
        id: `imd-${code}-${yr}-${period}`,
        providerId: 'imd_india',
        providerName: 'India Meteorological Department (IMD)',
        indicatorCode: code,
        indicatorName: `${sub} Rainfall (${period})`,
        countryId: 'IN',
        countryName: 'India',
        year: yr,
        periodLabel: period,
        value: actualMm,
        unit: Number.isFinite(depPct) ? `mm (${depPct > 0 ? '+' : ''}${depPct}% dep.)` : 'mm',
        sourceUrl: 'https://mausam.imd.gov.in/',
        retrievedAtUtc: nowIso,
      });
    }

    return {
      providerId: 'imd_india',
      indicators,
      events,
      rejectedLines: rejected,
      notes: [`Parsed IMD JSON: ${indicators.length} rainfall series + ${events.length} cyclone bulletin(s).`],
    };
  } catch {
    return { providerId: 'imd_india', indicators: [], events: [], rejectedLines: 1, notes: ['Malformed JSON syntax.'] };
  }
}

/**
 * Auto-detects JSON vs CSV for RBI DBIE / MOSPI macroeconomic bulletins.
 */
export function parseRbiMospiInputAuto(rawText: string): OfficialImportSummary {
  const trimmed = rawText.trim();
  if (!trimmed.startsWith('[') && !trimmed.startsWith('{')) {
    return parseRbiMospiCsv(trimmed);
  }
  try {
    const parsed = JSON.parse(trimmed);
    const rows: Array<Record<string, unknown>> = Array.isArray(parsed)
      ? parsed
      : Array.isArray((parsed as { records?: unknown[] })?.records)
        ? ((parsed as { records: Array<Record<string, unknown>> }).records)
        : [parsed as Record<string, unknown>];
    const nowIso = new Date().toISOString();
    const indicators: MediniScientificIndicatorRecord[] = [];
    let rejected = 0;
    for (const r of rows) {
      const code = String(r.series_code || r.indicatorCode || '').trim();
      const name = String(r.series_name || r.indicatorName || code).trim();
      const year = Number(r.year);
      const val = Number(r.value);
      if (!code || !Number.isFinite(year) || !Number.isFinite(val)) {
        rejected += 1;
        continue;
      }
      const period = String(r.period || r.periodLabel || 'Annual');
      const unit = String(r.unit || 'percent');
      indicators.push({
        id: `rbi-${code}-${year}-${period}`,
        providerId: 'rbi_mospi_india',
        providerName: code.startsWith('MOSPI') ? 'MOSPI India' : 'Reserve Bank of India (DBIE)',
        indicatorCode: code,
        indicatorName: name,
        countryId: 'IN',
        countryName: 'India',
        year,
        periodLabel: period,
        value: val,
        unit,
        sourceUrl: 'https://data.rbi.org.in/',
        retrievedAtUtc: nowIso,
      });
    }
    return {
      providerId: 'rbi_mospi_india',
      indicators,
      events: [],
      rejectedLines: rejected,
      notes: [`Parsed RBI/MOSPI JSON: ${indicators.length} macro indicator(s).`],
    };
  } catch {
    return { providerId: 'rbi_mospi_india', indicators: [], events: [], rejectedLines: 1, notes: ['Malformed JSON syntax.'] };
  }
}

/**
 * Auto-detects JSON vs CSV for ICAO / DGCA Aviation Safety Bulletins.
 */
export function parseIcaoAviationInputAuto(rawText: string): OfficialImportSummary {
  const trimmed = rawText.trim();
  if (!trimmed.startsWith('[') && !trimmed.startsWith('{')) {
    return parseIcaoAviationCsv(trimmed);
  }
  try {
    const parsed = JSON.parse(trimmed);
    const rows: Array<Record<string, unknown>> = Array.isArray(parsed)
      ? parsed
      : [parsed as Record<string, unknown>];
    const nowIso = new Date().toISOString();
    const events: GlobalIntelligenceEventRecord[] = [];
    let rejected = 0;

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const dateUtc = String(r.date_utc || r.eventStartUtc || '').trim();
      const title = String(r.title || '').trim();
      if (!title || !Number.isFinite(Date.parse(dateUtc))) {
        rejected += 1;
        continue;
      }
      const countryId = String(r.country_id || r.countryId || 'GLOBAL').toUpperCase();
      const location = String(r.location || countryId);
      const countryRec = MEDINI_COUNTRIES.find((c) => c.countryId === countryId);
      const iso = new Date(Date.parse(dateUtc)).toISOString();
      const id = `icao-j-${i}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 20)}`;
      events.push({
        id,
        canonicalGroupId: `air_accidents::${countryId}::${iso.slice(0, 10)}::${id}`,
        domain: 'air_accidents',
        subcategory: String(r.subcategory || 'aircraft_crash'),
        title,
        summary: `Official ICAO/DGCA aviation safety JSON bulletin at ${location}.`,
        countryId,
        countryName: countryRec?.nameEn || countryId,
        localityName: location,
        latitude: Number(r.lat) || countryRec?.latitude || 20.59,
        longitude: Number(r.lon) || countryRec?.longitude || 78.96,
        timezone: countryRec?.primaryTimezone || 'UTC',
        eventStartUtc: iso,
        sourcePublishedAtUtc: iso,
        detectedAtUtc: nowIso,
        detectionLagSeconds: computeDetectionLagSeconds(iso, nowIso),
        severityScore: Math.min(10, Math.max(1, Number(r.severity) || 7)),
        verificationLevel: 'level_3_officially_confirmed',
        lifecycleStatus: 'updated',
        confidenceBasis: 'Official ICAO ADREP / DGCA JSON safety bulletin.',
        mentions: [
          {
            mentionId: `m-${id}`,
            sourceId: 'icao_adrep',
            sourceName: 'ICAO / DGCA Official Bulletin',
            sourceTrustTier: 'official_agency',
            externalUrl: 'https://www.icao.int/safety/',
            headline: title,
            sourcePublishedAtUtc: iso,
            detectedAtUtc: nowIso,
          },
        ],
        updateLogs: [],
        astrologyAnalysisStatus: 'pending',
      });
    }
    return {
      providerId: 'icao_adrep',
      indicators: [],
      events,
      rejectedLines: rejected,
      notes: [`Parsed ICAO/DGCA JSON: ${events.length} official aviation event(s).`],
    };
  } catch {
    return { providerId: 'icao_adrep', indicators: [], events: [], rejectedLines: 1, notes: ['Malformed JSON syntax.'] };
  }
}

export interface ComparativeResearchDashboardSummary {
  totalStoredEvents: number;
  officialLevel3Events: number;
  corroboratedLevel2Events: number;
  indiaEventsCount: number;
  computedChartsCount: number;
  storedIndicatorsCount: number;
  indiaOfficialIndicatorsCount: number;
}

export function buildComparativeResearchSummary(
  events: ReadonlyArray<GlobalIntelligenceEventRecord>,
  indicators: ReadonlyArray<MediniScientificIndicatorRecord>
): ComparativeResearchDashboardSummary {
  return {
    totalStoredEvents: events.length,
    officialLevel3Events: events.filter((e) => e.verificationLevel === 'level_3_officially_confirmed').length,
    corroboratedLevel2Events: events.filter((e) => e.verificationLevel === 'level_2_corroborated').length,
    indiaEventsCount: events.filter((e) => e.countryId === 'IN').length,
    computedChartsCount: events.filter((e) => e.astrologyAnalysisStatus === 'computed').length,
    storedIndicatorsCount: indicators.length,
    indiaOfficialIndicatorsCount: indicators.filter(
      (ind) => ind.providerId === 'imd_india' || ind.providerId === 'rbi_mospi_india' || ind.countryId === 'IN'
    ).length,
  };
}

