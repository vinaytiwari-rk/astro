import { MEDINI_EVENT_CATEGORIES } from './historicalEventTypes';
import type {
  MediniEventCategory,
  MediniEventFilter,
  MediniEventIngestResult,
  MediniEventInput,
  MediniEventSeverity,
  MediniEventSourceRecord,
  MediniEventVerificationStatus,
  MediniHistoricalEvent,
  MediniScientificIndicatorRecord,
} from './historicalEventTypes';
import { CURATED_HISTORICAL_EVENT_SEEDS, CURATED_INDICATOR_SEEDS } from './historicalEventBaseline';

export const MEDINI_EVENTS_STORAGE_KEY = 'av_medini_events_v1';
export const MEDINI_INDICATORS_STORAGE_KEY = 'av_medini_indicators_v1';

const VALID_CATEGORY_SET = new Set<string>(MEDINI_EVENT_CATEGORIES.map((c) => c.id));
const VALID_SEVERITIES = new Set<MediniEventSeverity>(['low', 'moderate', 'high', 'critical']);
const VALID_VERIFICATION = new Set<MediniEventVerificationStatus>(['verified', 'unverified', 'disputed']);

function safeLocalStorageGet(key: string): string | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeLocalStorageSet(key: string, value: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, value);
  } catch {
    // Ignore quota or storage restriction failures cleanly
  }
}

function isValidIsoTimestamp(value: string | undefined): value is string {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  const parsed = Date.parse(trimmed);
  return !Number.isNaN(parsed);
}

function normalizeIsoUtc(value: string): string {
  return new Date(Date.parse(value)).toISOString();
}

function normalizeTitleSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/\b(the|a|an|of|in|on|at|mw|magnitude)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56);
}

/**
 * Deterministic deduplication key built from category, country, UTC day, and normalized title stem.
 */
export function computeEventDedupeFingerprint(input: {
  category: MediniEventCategory;
  countryId: string;
  eventStartUtc: string;
  title: string;
}): string {
  const dayUtc = normalizeIsoUtc(input.eventStartUtc).slice(0, 10);
  const country = (input.countryId || 'GLOBAL').trim().toUpperCase();
  const slug = normalizeTitleSlug(input.title);
  return `${input.category}::${country}::${dayUtc}::${slug}`;
}

function areCoordinateAndTimeProximate(existing: MediniHistoricalEvent, incoming: MediniEventInput): boolean {
  if (existing.category !== incoming.category) return false;
  if (
    existing.latitude == null ||
    existing.longitude == null ||
    incoming.latitude == null ||
    incoming.longitude == null
  ) {
    return false;
  }
  const t1 = Date.parse(existing.eventStartUtc);
  const t2 = Date.parse(incoming.eventStartUtc);
  if (Number.isNaN(t1) || Number.isNaN(t2)) return false;
  // Within 2 hours and 0.65 degrees (~70 km) for same geophysical/weather category
  const withinTwoHours = Math.abs(t1 - t2) <= 2 * 3600 * 1000;
  const withinCoords =
    Math.abs(existing.latitude - incoming.latitude) <= 0.65 &&
    Math.abs(existing.longitude - incoming.longitude) <= 0.65;
  return withinTwoHours && withinCoords;
}

function hasSameExternalSourceRecord(
  sources: MediniEventSourceRecord[],
  incoming: MediniEventSourceRecord,
): boolean {
  return sources.some(
    (src) =>
      src.providerId === incoming.providerId &&
      ((src.externalRecordId && incoming.externalRecordId && src.externalRecordId === incoming.externalRecordId) ||
        (!src.externalRecordId && !incoming.externalRecordId && src.publishedAtUtc === incoming.publishedAtUtc)),
  );
}

function buildCanonicalEvent(input: MediniEventInput, fingerprint: string, nowUtc: string): MediniHistoricalEvent {
  const eventStartUtc = normalizeIsoUtc(input.eventStartUtc);
  const eventEndUtc = input.eventEndUtc && isValidIsoTimestamp(input.eventEndUtc) ? normalizeIsoUtc(input.eventEndUtc) : undefined;
  const publishedAtUtc = isValidIsoTimestamp(input.source.publishedAtUtc)
    ? normalizeIsoUtc(input.source.publishedAtUtc)
    : nowUtc;
  const retrievedAtUtc = isValidIsoTimestamp(input.source.retrievedAtUtc)
    ? normalizeIsoUtc(input.source.retrievedAtUtc)
    : nowUtc;

  const id =
    input.id?.trim() ||
    `evt-${input.category}-${input.countryId.toLowerCase()}-${eventStartUtc.slice(0, 10)}-${Math.abs(
      fingerprint.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7),
    ).toString(36)}`;

  return {
    id,
    dedupeFingerprint: fingerprint,
    title: input.title.trim(),
    summary: input.summary.trim() || input.title.trim(),
    category: input.category,
    countryId: (input.countryId || 'GLOBAL').trim().toUpperCase(),
    regionId: input.regionId?.trim() || undefined,
    locationName: input.locationName.trim() || input.countryId.trim().toUpperCase(),
    latitude: typeof input.latitude === 'number' && Number.isFinite(input.latitude) ? input.latitude : undefined,
    longitude: typeof input.longitude === 'number' && Number.isFinite(input.longitude) ? input.longitude : undefined,
    eventStartUtc,
    eventEndUtc,
    localTimeIso: input.localTimeIso?.trim() || undefined,
    timezoneId: input.timezoneId?.trim() || 'UTC',
    severity: VALID_SEVERITIES.has(input.severity ?? 'moderate') ? (input.severity ?? 'moderate') : 'moderate',
    numericValue: typeof input.numericValue === 'number' && Number.isFinite(input.numericValue) ? input.numericValue : undefined,
    numericUnit: input.numericUnit?.trim() || undefined,
    verificationStatus: VALID_VERIFICATION.has(input.verificationStatus ?? 'unverified')
      ? (input.verificationStatus ?? 'unverified')
      : 'unverified',
    publishedAtUtc,
    sources: [
      {
        ...input.source,
        publishedAtUtc,
        retrievedAtUtc,
      },
    ],
    tags: Array.isArray(input.tags) ? Array.from(new Set(input.tags.map((t) => t.trim()).filter(Boolean))) : [],
    createdAtUtc: nowUtc,
    updatedAtUtc: nowUtc,
  };
}

/**
 * Pure ingest & deduplication reducer.
 * - Matches exact `dedupeFingerprint`
 * - OR matches identical `(providerId, externalRecordId)`
 * - OR matches spatial/temporal proximity for geophysical events
 * Duplicate reports enrich `sources[]` and update metadata without double-counting the event.
 */
export function ingestHistoricalEventsIntoList(
  existingEvents: ReadonlyArray<MediniHistoricalEvent>,
  incomingInputs: ReadonlyArray<MediniEventInput>,
  nowUtc = new Date().toISOString(),
): MediniEventIngestResult {
  const working: MediniHistoricalEvent[] = existingEvents.map((e) => ({
    ...e,
    sources: [...e.sources],
    tags: e.tags ? [...e.tags] : [],
  }));

  let insertedCount = 0;
  let mergedDuplicateCount = 0;
  let rejectedCount = 0;
  const errors: string[] = [];

  for (let idx = 0; idx < incomingInputs.length; idx++) {
    const raw = incomingInputs[idx];
    if (!raw || !raw.title?.trim()) {
      rejectedCount++;
      errors.push(`Record #${idx + 1}: missing required event title.`);
      continue;
    }
    if (!VALID_CATEGORY_SET.has(raw.category)) {
      rejectedCount++;
      errors.push(`Record #${idx + 1} (${raw.title}): invalid category "${String(raw.category)}".`);
      continue;
    }
    if (!isValidIsoTimestamp(raw.eventStartUtc)) {
      rejectedCount++;
      errors.push(`Record #${idx + 1} (${raw.title}): invalid or missing UTC timestamp "eventStartUtc".`);
      continue;
    }
    if (raw.eventEndUtc && !isValidIsoTimestamp(raw.eventEndUtc)) {
      rejectedCount++;
      errors.push(`Record #${idx + 1} (${raw.title}): invalid "eventEndUtc" timestamp.`);
      continue;
    }
    if (raw.eventEndUtc && Date.parse(raw.eventEndUtc) < Date.parse(raw.eventStartUtc)) {
      rejectedCount++;
      errors.push(`Record #${idx + 1} (${raw.title}): eventEndUtc precedes eventStartUtc.`);
      continue;
    }
    if (!raw.source?.providerId?.trim() || !raw.source?.providerName?.trim()) {
      rejectedCount++;
      errors.push(`Record #${idx + 1} (${raw.title}): missing source providerId/providerName.`);
      continue;
    }
    if (!isValidIsoTimestamp(raw.source.publishedAtUtc)) {
      rejectedCount++;
      errors.push(`Record #${idx + 1} (${raw.title}): missing valid source.publishedAtUtc (must remain distinct from event time).`);
      continue;
    }

    const fingerprint = computeEventDedupeFingerprint({
      category: raw.category,
      countryId: raw.countryId || 'GLOBAL',
      eventStartUtc: raw.eventStartUtc,
      title: raw.title,
    });

    const matchIndex = working.findIndex((item) => {
      if (item.dedupeFingerprint === fingerprint) return true;
      if (
        raw.source.externalRecordId &&
        item.sources.some(
          (s) => s.providerId === raw.source.providerId && s.externalRecordId === raw.source.externalRecordId,
        )
      ) {
        return true;
      }
      return areCoordinateAndTimeProximate(item, raw);
    });

    if (matchIndex >= 0) {
      const target = working[matchIndex];
      const normalizedSource: MediniEventSourceRecord = {
        ...raw.source,
        publishedAtUtc: normalizeIsoUtc(raw.source.publishedAtUtc),
        retrievedAtUtc: isValidIsoTimestamp(raw.source.retrievedAtUtc)
          ? normalizeIsoUtc(raw.source.retrievedAtUtc)
          : nowUtc,
      };
      if (!hasSameExternalSourceRecord(target.sources, normalizedSource)) {
        target.sources.push(normalizedSource);
      }
      if (Date.parse(normalizedSource.publishedAtUtc) < Date.parse(target.publishedAtUtc)) {
        target.publishedAtUtc = normalizedSource.publishedAtUtc;
      }
      if (raw.verificationStatus === 'verified' && target.verificationStatus === 'unverified') {
        target.verificationStatus = 'verified';
      }
      if (raw.summary && raw.summary.trim().length > target.summary.length) {
        target.summary = raw.summary.trim();
      }
      target.updatedAtUtc = nowUtc;
      mergedDuplicateCount++;
    } else {
      working.push(buildCanonicalEvent(raw, fingerprint, nowUtc));
      insertedCount++;
    }
  }

  working.sort((a, b) => Date.parse(b.eventStartUtc) - Date.parse(a.eventStartUtc));

  return {
    insertedCount,
    mergedDuplicateCount,
    rejectedCount,
    errors,
    events: working,
  };
}

export function loadHistoricalEvents(): MediniHistoricalEvent[] {
  const raw = safeLocalStorageGet(MEDINI_EVENTS_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as MediniHistoricalEvent[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const deleted = new Set(safeLocalStorageGet('av_medini_deleted_events_v1') ? JSON.parse(safeLocalStorageGet('av_medini_deleted_events_v1')!) : []);
        const missingSeeds = CURATED_HISTORICAL_EVENT_SEEDS.filter(
          (s) => !deleted.has(s.id) && !parsed.some((e) => e.id === s.id),
        );
        if (missingSeeds.length > 0) {
          const merged = ingestHistoricalEventsIntoList(parsed, missingSeeds, '2026-01-01T00:00:00.000Z').events;
          safeLocalStorageSet(MEDINI_EVENTS_STORAGE_KEY, JSON.stringify(merged));
          return merged;
        }
        return parsed.sort((a, b) => Date.parse(b.eventStartUtc) - Date.parse(a.eventStartUtc));
      }
    } catch {
      // Fallback to seeded catalog on parse failure
    }
  }
  const seeded = ingestHistoricalEventsIntoList([], CURATED_HISTORICAL_EVENT_SEEDS, '2026-01-01T00:00:00.000Z');
  safeLocalStorageSet(MEDINI_EVENTS_STORAGE_KEY, JSON.stringify(seeded.events));
  return seeded.events;
}

export function saveHistoricalEvents(events: ReadonlyArray<MediniHistoricalEvent>): void {
  safeLocalStorageSet(MEDINI_EVENTS_STORAGE_KEY, JSON.stringify(events));
}

export function ingestAndPersistHistoricalEvents(incoming: ReadonlyArray<MediniEventInput>): MediniEventIngestResult {
  const current = loadHistoricalEvents();
  const result = ingestHistoricalEventsIntoList(current, incoming);
  saveHistoricalEvents(result.events);
  return result;
}

export function updateHistoricalEvent(
  eventId: string,
  patch: Partial<
    Pick<
      MediniHistoricalEvent,
      'title' | 'category' | 'countryId' | 'locationName' | 'eventStartUtc' | 'publishedAtUtc' | 'severity' | 'verificationStatus' | 'summary'
    >
  >,
): MediniHistoricalEvent[] {
  const current = loadHistoricalEvents();
  const nowUtc = new Date().toISOString();
  const next = current.map((evt) => {
    if (evt.id !== eventId) return evt;
    const eventStartUtc =
      patch.eventStartUtc && isValidIsoTimestamp(patch.eventStartUtc)
        ? normalizeIsoUtc(patch.eventStartUtc)
        : evt.eventStartUtc;
    const publishedAtUtc =
      patch.publishedAtUtc && isValidIsoTimestamp(patch.publishedAtUtc)
        ? normalizeIsoUtc(patch.publishedAtUtc)
        : evt.publishedAtUtc;
    const title = patch.title?.trim() || evt.title;
    const category = patch.category || evt.category;
    const countryId = patch.countryId?.trim().toUpperCase() || evt.countryId;
    return {
      ...evt,
      title,
      category,
      countryId,
      locationName: patch.locationName?.trim() || evt.locationName,
      eventStartUtc,
      publishedAtUtc,
      severity: patch.severity || evt.severity,
      verificationStatus: patch.verificationStatus || evt.verificationStatus,
      summary: patch.summary !== undefined ? patch.summary.trim() : evt.summary,
      dedupeFingerprint: computeEventDedupeFingerprint({ category, countryId, eventStartUtc, title }),
      updatedAtUtc: nowUtc,
    };
  });
  next.sort((a, b) => Date.parse(b.eventStartUtc) - Date.parse(a.eventStartUtc));
  saveHistoricalEvents(next);
  return next;
}

export function deleteHistoricalEvent(eventId: string): MediniHistoricalEvent[] {
  const next = loadHistoricalEvents().filter((evt) => evt.id !== eventId);
  try {
    const rawDel = safeLocalStorageGet('av_medini_deleted_events_v1');
    const delList: string[] = rawDel ? JSON.parse(rawDel) : [];
    if (!delList.includes(eventId)) delList.push(eventId);
    safeLocalStorageSet('av_medini_deleted_events_v1', JSON.stringify(delList));
  } catch {
    // ignore
  }
  saveHistoricalEvents(next);
  return next;
}

export function filterHistoricalEvents(
  events: ReadonlyArray<MediniHistoricalEvent>,
  filter: MediniEventFilter,
): MediniHistoricalEvent[] {
  const fromMs = filter.fromUtc && isValidIsoTimestamp(filter.fromUtc) ? Date.parse(filter.fromUtc) : null;
  const toMs = filter.toUtc && isValidIsoTimestamp(filter.toUtc) ? Date.parse(filter.toUtc) : null;
  const q = filter.searchQuery?.trim().toLowerCase() ?? '';

  return events.filter((evt) => {
    if (filter.category && filter.category !== 'all' && evt.category !== filter.category) return false;
    if (filter.countryId && filter.countryId !== 'all' && evt.countryId !== filter.countryId) return false;
    if (filter.regionId && filter.regionId !== 'all' && evt.regionId !== filter.regionId) return false;
    if (
      filter.verificationStatus &&
      filter.verificationStatus !== 'all' &&
      evt.verificationStatus !== filter.verificationStatus
    ) {
      return false;
    }
    const t = Date.parse(evt.eventStartUtc);
    if (fromMs !== null && t < fromMs) return false;
    if (toMs !== null && t > toMs) return false;
    if (q) {
      const hay = `${evt.title} ${evt.summary} ${evt.locationName} ${evt.countryId} ${(evt.tags ?? []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function splitCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

/**
 * Validated CSV importer for official datasets downloaded from IMD, RBI, MOSPI, WHO, or UN portals.
 * Expected columns: title,category,countryId,locationName,eventStartUtc,publishedAtUtc,timezoneId,severity,numericValue,numericUnit,providerName,externalRecordId,summary
 */
export function parseHistoricalEventsCsv(csvText: string): {
  inputs: MediniEventInput[];
  parseErrors: string[];
} {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return {
      inputs: [],
      parseErrors: ['CSV must contain a header row and at least one event row.'],
    };
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const idx = (name: string) => headers.indexOf(name.toLowerCase());

  const titleIdx = idx('title');
  const categoryIdx = idx('category');
  const countryIdx = idx('countryid');
  const startIdx = idx('eventstartutc');
  const pubIdx = idx('publishedatutc');

  if (titleIdx < 0 || categoryIdx < 0 || startIdx < 0) {
    return {
      inputs: [],
      parseErrors: ['CSV header missing required columns: title, category, eventStartUtc.'],
    };
  }

  const inputs: MediniEventInput[] = [];
  const parseErrors: string[] = [];
  const nowUtc = new Date().toISOString();

  for (let r = 1; r < lines.length; r++) {
    const cols = splitCsvLine(lines[r]);
    const get = (colName: string) => {
      const i = idx(colName);
      return i >= 0 && i < cols.length ? cols[i] : '';
    };
    const title = cols[titleIdx] ?? '';
    const category = (cols[categoryIdx] ?? '') as MediniEventCategory;
    const countryId = (countryIdx >= 0 ? cols[countryIdx] : '') || 'GLOBAL';
    const eventStartUtc = cols[startIdx] ?? '';
    const publishedAtUtc = pubIdx >= 0 && cols[pubIdx] ? cols[pubIdx] : nowUtc;
    const numericRaw = get('numericvalue');
    const numericValue = numericRaw !== '' && !Number.isNaN(Number(numericRaw)) ? Number(numericRaw) : undefined;
    const latRaw = get('latitude');
    const lonRaw = get('longitude');

    if (!title || !eventStartUtc) {
      parseErrors.push(`Row ${r + 1}: missing title or eventStartUtc.`);
      continue;
    }

    inputs.push({
      title,
      summary: get('summary') || title,
      category,
      countryId,
      regionId: get('regionid') || undefined,
      locationName: get('locationname') || countryId,
      latitude: latRaw !== '' && !Number.isNaN(Number(latRaw)) ? Number(latRaw) : undefined,
      longitude: lonRaw !== '' && !Number.isNaN(Number(lonRaw)) ? Number(lonRaw) : undefined,
      eventStartUtc,
      eventEndUtc: get('eventendutc') || undefined,
      localTimeIso: get('localtimeiso') || undefined,
      timezoneId: get('timezoneid') || 'UTC',
      severity: (get('severity') as MediniEventSeverity) || 'moderate',
      numericValue,
      numericUnit: get('numericunit') || undefined,
      verificationStatus: (get('verificationstatus') as MediniEventVerificationStatus) || 'unverified',
      source: {
        providerId: get('providerid') || 'manual_csv_import',
        providerName: get('providername') || 'Manual Official CSV Import',
        externalRecordId: get('externalrecordid') || undefined,
        sourceUrl: get('sourceurl') || undefined,
        publishedAtUtc,
        retrievedAtUtc: nowUtc,
      },
    });
  }

  return { inputs, parseErrors };
}

export function importEventsFromJsonPayload(jsonText: string): MediniEventIngestResult {
  try {
    const parsed = JSON.parse(jsonText);
    const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.events) ? parsed.events : null;
    if (!arr) {
      return {
        insertedCount: 0,
        mergedDuplicateCount: 0,
        rejectedCount: 1,
        errors: ['JSON payload must be an array of MediniEventInput objects or { "events": [...] }.'],
        events: loadHistoricalEvents(),
      };
    }
    return ingestAndPersistHistoricalEvents(arr as MediniEventInput[]);
  } catch (err) {
    return {
      insertedCount: 0,
      mergedDuplicateCount: 0,
      rejectedCount: 1,
      errors: [err instanceof Error ? `Invalid JSON: ${err.message}` : 'Invalid JSON payload.'],
      events: loadHistoricalEvents(),
    };
  }
}

export function importEventsFromCsvPayload(csvText: string): MediniEventIngestResult {
  const { inputs, parseErrors } = parseHistoricalEventsCsv(csvText);
  if (inputs.length === 0) {
    return {
      insertedCount: 0,
      mergedDuplicateCount: 0,
      rejectedCount: parseErrors.length || 1,
      errors: parseErrors,
      events: loadHistoricalEvents(),
    };
  }
  const result = ingestAndPersistHistoricalEvents(inputs);
  if (parseErrors.length > 0) {
    result.errors = [...parseErrors, ...result.errors];
    result.rejectedCount += parseErrors.length;
  }
  return result;
}

export function loadScientificIndicators(): MediniScientificIndicatorRecord[] {
  const raw = safeLocalStorageGet(MEDINI_INDICATORS_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as MediniScientificIndicatorRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.sort((a, b) => b.year - a.year || a.countryId.localeCompare(b.countryId));
      }
    } catch {
      // fallback
    }
  }
  const seeded = [...CURATED_INDICATOR_SEEDS];
  safeLocalStorageSet(MEDINI_INDICATORS_STORAGE_KEY, JSON.stringify(seeded));
  return seeded;
}

export function mergeAndPersistIndicators(
  incoming: ReadonlyArray<MediniScientificIndicatorRecord>,
): { total: number; upserted: number; indicators: MediniScientificIndicatorRecord[] } {
  const existing = loadScientificIndicators();
  const byKey = new Map<string, MediniScientificIndicatorRecord>();
  for (const item of existing) {
    byKey.set(`${item.providerId}::${item.indicatorCode}::${item.countryId}::${item.year}`, item);
  }
  let upserted = 0;
  for (const rec of incoming) {
    if (!Number.isFinite(rec.value) || !rec.countryId || !rec.indicatorCode) continue;
    byKey.set(`${rec.providerId}::${rec.indicatorCode}::${rec.countryId}::${rec.year}`, rec);
    upserted++;
  }
  const merged = Array.from(byKey.values()).sort((a, b) => b.year - a.year || a.countryId.localeCompare(b.countryId));
  safeLocalStorageSet(MEDINI_INDICATORS_STORAGE_KEY, JSON.stringify(merged));
  return { total: merged.length, upserted, indicators: merged };
}
