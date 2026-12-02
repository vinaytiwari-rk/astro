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
export function parseImdRainfallCsv(csvText: string): OfficialImportSummary {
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

    if (Number.isFinite(depPct) && (depPct >= 20 || depPct <= -20)) {
      const isExcess = depPct >= 20;
      const domain: GlobalEventDomainId = isExcess ? 'water_flood' : 'weather_climate';
      const eventStartUtc = `${yr}-09-30T12:00:00.000Z`;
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
