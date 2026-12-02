import type {
  MediniForecastDraft,
  MediniPublishedForecast,
  MediniVerificationOutcome,
  MediniVerificationRecord,
  MediniVerificationSummaryStats,
} from './mediniForecastTypes';

export const MEDINI_FORECASTS_STORAGE_KEY = 'av_medini_immutable_forecasts_v1';
export const MEDINI_VERIFICATIONS_STORAGE_KEY = 'av_medini_verifications_v1';

function safeGet(key: string): string | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, value);
  } catch {
    // Ignore restricted/offline storage quota errors
  }
}

/**
 * Deterministic 64-bit FNV-1a integrity fingerprint over frozen snapshot contents.
 * Any post-publication modification of `originalText`, `expectedCriteria`, or period window changes the hash.
 */
export function computeForecastIntegrityHash(draft: Pick<MediniForecastDraft, 'originalText' | 'expectedCriteria' | 'periodStart' | 'periodEnd' | 'countryId'>): string {
  const payload = JSON.stringify({
    countryId: draft.countryId,
    periodStart: draft.periodStart,
    periodEnd: draft.periodEnd,
    originalText: draft.originalText,
    expectedCriteria: draft.expectedCriteria,
  });
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < payload.length; i++) {
    const c = payload.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= c ^ (i & 0xff);
    h2 = Math.imul(h2, 0x01000193) >>> 0;
  }
  return `fnv1a64-${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

export function verifyForecastSnapshotIntegrity(snapshot: MediniPublishedForecast): boolean {
  if (!snapshot.isImmutable) return false;
  return computeForecastIntegrityHash(snapshot) === snapshot.contentIntegrityHash;
}

export function loadPublishedForecasts(): MediniPublishedForecast[] {
  const raw = safeGet(MEDINI_FORECASTS_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as MediniPublishedForecast[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => Object.freeze({ ...item, isImmutable: true as const }))
      .sort((a, b) => Date.parse(b.publishedAtUtc) - Date.parse(a.publishedAtUtc));
  } catch {
    return [];
  }
}

function savePublishedForecasts(list: ReadonlyArray<MediniPublishedForecast>): void {
  safeSet(MEDINI_FORECASTS_STORAGE_KEY, JSON.stringify(list));
}

/**
 * Locks and publishes a brand-new immutable v1 forecast snapshot.
 * Once published, it cannot be overwritten or deleted — revisions must call `createForecastRevision`.
 */
export function publishImmutableForecast(
  draft: MediniForecastDraft,
  publishedAtUtc = new Date().toISOString(),
): MediniPublishedForecast {
  if (!draft.title.trim() || !draft.originalText.trim() || draft.expectedCriteria.length === 0) {
    throw new Error('Forecast draft must include title, narrative text, and at least one falsifiable verification criterion.');
  }
  const existing = loadPublishedForecasts();
  const hash = computeForecastIntegrityHash(draft);
  const forecastId = `fc-${draft.countryId.toLowerCase()}-${draft.reportType}-${Date.now().toString(36)}-${hash.slice(8, 14)}`;

  const published: MediniPublishedForecast = Object.freeze({
    ...draft,
    forecastId,
    parentForecastId: null,
    forecastVersion: 1,
    contentIntegrityHash: hash,
    publishedAtUtc,
    isImmutable: true as const,
  });

  savePublishedForecasts([published, ...existing]);
  return published;
}

/**
 * Explicitly blocks in-place mutation of immutable forecast snapshots.
 */
export function attemptMutatePublishedForecast(forecastId: string): never {
  throw new Error(
    `Immutability violation blocked for "${forecastId}": Published forecast snapshots are permanently locked. Publish a versioned revision via createForecastRevision() instead.`,
  );
}

/**
 * Creates a new version (`forecastVersion = parent.forecastVersion + 1`) linked via `parentForecastId`
 * while keeping the original v1 forecast untouched forever.
 */
export function createForecastRevision(
  parentForecastId: string,
  revisedDraft: MediniForecastDraft,
  publishedAtUtc = new Date().toISOString(),
): MediniPublishedForecast {
  const existing = loadPublishedForecasts();
  const parent = existing.find((f) => f.forecastId === parentForecastId);
  if (!parent) {
    throw new Error(`Parent forecast "${parentForecastId}" not found.`);
  }
  const hash = computeForecastIntegrityHash(revisedDraft);
  const nextVersion = parent.forecastVersion + 1;
  const forecastId = `fc-${revisedDraft.countryId.toLowerCase()}-v${nextVersion}-${Date.now().toString(36)}-${hash.slice(8, 14)}`;

  const revised: MediniPublishedForecast = Object.freeze({
    ...revisedDraft,
    forecastId,
    parentForecastId: parent.forecastId,
    forecastVersion: nextVersion,
    contentIntegrityHash: hash,
    publishedAtUtc,
    isImmutable: true as const,
  });

  savePublishedForecasts([revised, ...existing]);
  return revised;
}

export function loadVerificationRecords(): MediniVerificationRecord[] {
  const raw = safeGet(MEDINI_VERIFICATIONS_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as MediniVerificationRecord[];
    if (!Array.isArray(parsed)) return [];
    return parsed.sort((a, b) => Date.parse(b.verifiedAtUtc) - Date.parse(a.verifiedAtUtc));
  } catch {
    return [];
  }
}

export function recordForecastVerification(params: {
  forecastId: string;
  outcome: MediniVerificationOutcome;
  reviewer: string;
  reviewNotes: string;
  matchedEventId?: string | null;
  matchedEventTitle?: string | null;
  verifiedAtUtc?: string;
}): MediniVerificationRecord {
  const forecasts = loadPublishedForecasts();
  if (!forecasts.some((f) => f.forecastId === params.forecastId)) {
    throw new Error(`Cannot verify unknown forecast "${params.forecastId}".`);
  }
  if (!params.reviewer.trim() || !params.reviewNotes.trim()) {
    throw new Error('Reviewer name and objective verification notes are required.');
  }

  const record: MediniVerificationRecord = {
    verificationId: `ver-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    forecastId: params.forecastId,
    matchedEventId: params.matchedEventId ?? null,
    matchedEventTitle: params.matchedEventTitle ?? null,
    outcome: params.outcome,
    reviewer: params.reviewer.trim(),
    reviewNotes: params.reviewNotes.trim(),
    verifiedAtUtc: params.verifiedAtUtc ?? new Date().toISOString(),
  };

  const existing = loadVerificationRecords();
  safeSet(MEDINI_VERIFICATIONS_STORAGE_KEY, JSON.stringify([record, ...existing]));
  return record;
}

export function summarizeVerificationLedger(
  verifications: ReadonlyArray<MediniVerificationRecord>,
): MediniVerificationSummaryStats {
  let matchCount = 0;
  let partialCount = 0;
  let missCount = 0;
  let falsePositiveCount = 0;
  let inconclusiveCount = 0;

  for (const v of verifications) {
    if (v.outcome === 'match') matchCount++;
    else if (v.outcome === 'partial_match') partialCount++;
    else if (v.outcome === 'miss') missCount++;
    else if (v.outcome === 'false_positive') falsePositiveCount++;
    else inconclusiveCount++;
  }

  const decidedCount = matchCount + partialCount + missCount + falsePositiveCount;
  const rawHitRatio =
    decidedCount > 0 ? Number(((matchCount + partialCount * 0.5) / decidedCount).toFixed(3)) : null;

  const smallSampleDisclosure =
    decidedCount < 10
      ? `Only ${decidedCount} decided verifications recorded (< 10 threshold) — raw descriptive counts only; never treat as statistical accuracy.`
      : `Descriptive ledger over ${decidedCount} resolved outcomes (${matchCount} match, ${partialCount} partial, ${missCount} miss, ${falsePositiveCount} false positive).`;

  return {
    totalVerifications: verifications.length,
    matchCount,
    partialCount,
    missCount,
    falsePositiveCount,
    inconclusiveCount,
    decidedCount,
    rawHitRatio,
    smallSampleDisclosure,
  };
}
