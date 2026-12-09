import { computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';
import type { AyanamsaId, NodeMode } from '../../astro/types';
import { computeLiveSkyRadar } from '../classical/liveSkyRadarEngine';
import { evaluateMundaneChartDiagnostics } from '../classical/mundaneChartDiagnostics';
import { computeSarvatobhadraReport } from '../classical/sarvatobhadraEngine';
import { computeDynamicDepartmentImpacts } from '../forecasts/mediniEventHorizonEngine';
import {
  getDomainDefinition,
  type EventMentionRecord,
  type GlobalEventDomainId,
  type GlobalIntelligenceEventRecord,
  type VerificationTier,
} from './eventTaxonomy';
import {
  fetchLiveConnectorFeed,
  MEDINI_INTELLIGENCE_SOURCES,
  type LiveConnectorFetchResult,
} from './globalEventConnectors';

const INTELLIGENCE_EVENTS_KEY = 'av_medini_intelligence_events_v1';
const SOURCE_HEALTH_KEY = 'av_medini_source_health_v1';
const ALERT_RULES_KEY = 'av_medini_alert_rules_v1';
const TRIGGERED_ALERTS_KEY = 'av_medini_triggered_alerts_v1';

export interface SourceHealthRecord {
  sourceId: string;
  status: 'healthy' | 'degraded' | 'rate_limited' | 'offline' | 'manual_only';
  lastAttemptUtc?: string;
  lastSuccessUtc?: string;
  nextEligiblePollUtc?: string;
  consecutiveFailures: number;
  lastLatencyMs?: number;
  lastRecordsFetched: number;
  lastRecordsMerged: number;
  avgDetectionLagSeconds: number;
  lastError?: string;
}

export interface CustomAlertRule {
  id: string;
  name: string;
  domains: GlobalEventDomainId[]; // empty = all 20 domains
  countryIds: string[]; // empty = global
  minVerificationLevel: VerificationTier;
  minSeverityScore: number;
  enabled: boolean;
}

export interface DispatchedSourceAlert {
  id: string;
  ruleId: string;
  ruleName: string;
  eventId: string;
  canonicalGroupId: string;
  title: string;
  countryName: string;
  domain: GlobalEventDomainId;
  verificationLevel: VerificationTier;
  severityScore: number;
  sourceAttribution: string;
  triggeredAtUtc: string;
  safetyDisclaimer: string;
}

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  } catch {
    return null;
  }
  return null;
}

function tierRank(tier: VerificationTier): number {
  if (tier === 'level_3_officially_confirmed') return 3;
  if (tier === 'level_2_corroborated') return 2;
  return 1;
}

function highestTier(a: VerificationTier, b: VerificationTier): VerificationTier {
  return tierRank(a) >= tierRank(b) ? a : b;
}

/**
 * Multi-source clustering & deduplication:
 * Merges incoming events that share `canonicalGroupId` (or close geo+domain+time bucket)
 * into a single canonical event, linking mentions cleanly and upgrading verification tier
 * when >= 2 distinct independent sources corroborate the event.
 */
export function mergeIntelligenceEvents(
  existing: ReadonlyArray<GlobalIntelligenceEventRecord>,
  incoming: ReadonlyArray<GlobalIntelligenceEventRecord>
): { events: GlobalIntelligenceEventRecord[]; newlyAdded: number; updatedCount: number } {
  const map = new Map<string, GlobalIntelligenceEventRecord>();
  for (const ev of existing) {
    map.set(ev.canonicalGroupId, {
      ...ev,
      mentions: [...ev.mentions],
      updateLogs: [...ev.updateLogs],
    });
  }

  let newlyAdded = 0;
  let updatedCount = 0;

  for (const inc of incoming) {
    const current = map.get(inc.canonicalGroupId);
    if (!current) {
      map.set(inc.canonicalGroupId, {
        ...inc,
        mentions: [...inc.mentions],
        updateLogs: [...inc.updateLogs],
      });
      newlyAdded += 1;
      continue;
    }

    const existingMentionKeys = new Set(current.mentions.map((m) => `${m.sourceId}::${m.headline.slice(0, 48)}`));
    const newMentions: EventMentionRecord[] = [];
    for (const m of inc.mentions) {
      const k = `${m.sourceId}::${m.headline.slice(0, 48)}`;
      if (!existingMentionKeys.has(k)) {
        existingMentionKeys.add(k);
        newMentions.push(m);
      }
    }

    const distinctSourceIds = new Set([...current.mentions, ...newMentions].map((m) => m.sourceId));
    let nextTier = highestTier(current.verificationLevel, inc.verificationLevel);
    if (distinctSourceIds.size >= 2 && nextTier === 'level_1_detected') {
      nextTier = 'level_2_corroborated';
    }

    const prevTier = current.verificationLevel;
    const mergedSeverity = Math.max(current.severityScore, inc.severityScore);
    const earliestDetection = Date.parse(inc.detectedAtUtc) < Date.parse(current.detectedAtUtc)
      ? inc.detectedAtUtc
      : current.detectedAtUtc;

    const mergedMentions = [...current.mentions, ...newMentions];
    const sourceNames = Array.from(new Set(mergedMentions.map((m) => m.sourceName)));
    const newConfidence = `${distinctSourceIds.size} independent source(s) (${sourceNames.join(' + ')}); severity ${mergedSeverity}/10.`;

    const changed = newMentions.length > 0 || nextTier !== prevTier || mergedSeverity !== current.severityScore;
    if (changed) {
      updatedCount += 1;
      current.mentions = mergedMentions;
      current.verificationLevel = nextTier;
      current.lifecycleStatus = nextTier !== prevTier ? 'updated' : current.lifecycleStatus;
      current.severityScore = mergedSeverity;
      current.detectedAtUtc = earliestDetection;
      current.confidenceBasis = newConfidence;
      if (inc.magnitudeOrMetric && !current.magnitudeOrMetric) {
        current.magnitudeOrMetric = inc.magnitudeOrMetric;
      }
      if (newMentions.length > 0 || nextTier !== prevTier) {
        current.updateLogs = [
          ...current.updateLogs,
          {
            updateId: `u-${current.id}-${mergedMentions.length}`,
            recordedAtUtc: new Date().toISOString(),
            previousTier: prevTier,
            newTier: nextTier,
            lifecycleStatus: current.lifecycleStatus,
            summary: `Corroborated/merged mention from ${inc.mentions[0]?.sourceName || 'secondary feed'} (${distinctSourceIds.size} total sources).`,
            sourceId: inc.mentions[0]?.sourceId || 'multi_source',
          },
        ];
      }
    }
  }

  const sorted = Array.from(map.values()).sort(
    (a, b) => Date.parse(b.eventStartUtc) - Date.parse(a.eventStartUtc)
  );
  return { events: sorted.slice(0, 350), newlyAdded, updatedCount };
}

/**
 * Engine 2 decoupled sidereal analysis helper:
 * Computes local Lagna, Moon Nakshatra, and dominant Pancha-Tatva element strictly
 * for the event timestamp & coordinates WITHOUT touching or influencing verification level.
 */
export function analyzeVerifiedEventAstrology(
  event: GlobalIntelligenceEventRecord,
  options: { ayanamsha: AyanamsaId; nodeMode: NodeMode; allowDevelopingExperimental?: boolean }
): GlobalIntelligenceEventRecord {
  if (event.verificationLevel === 'level_1_detected' && !options.allowDevelopingExperimental) {
    return {
      ...event,
      astrologyAnalysisStatus: 'skipped_unconfirmed',
    };
  }

  const ms = Date.parse(event.eventStartUtc);
  if (!Number.isFinite(ms)) return event;
  const snap = computeMediniSnapshot({
    utcMs: ms,
    latitude: event.latitude,
    longitude: event.longitude,
    timezone: event.timezone,
    utcOffsetMinutes: 0,
    ayanamsha: options.ayanamsha,
    nodeMode: options.nodeMode,
  });

  const moon = snap.planets.find((p) => p.id === 'Moon');
  const sun = snap.planets.find((p) => p.id === 'Sun');
  const jupiter = snap.planets.find((p) => p.id === 'Jupiter');
  const mercury = snap.planets.find((p) => p.id === 'Mercury');
  const SIGN_TATVA: Record<string, string> = {
    Aries: 'Agni (Fire)', Leo: 'Agni (Fire)', Sagittarius: 'Agni (Fire)',
    Taurus: 'Prithvi (Earth)', Virgo: 'Prithvi (Earth)', Capricorn: 'Prithvi (Earth)',
    Gemini: 'Vayu (Air)', Libra: 'Vayu (Air)', Aquarius: 'Vayu (Air)',
    Cancer: 'Jala (Water)', Scorpio: 'Jala (Water)', Pisces: 'Jala (Water)',
  };
  const counts: Record<string, number> = {};
  for (const pl of snap.planets.slice(0, 7)) {
    const t = SIGN_TATVA[pl.signName] || 'Akasha';
    counts[t] = (counts[t] || 0) + 1;
  }
  const dominantTatva = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Mixed Tatva';
  const def = getDomainDefinition(event.domain);

  const saturn = snap.planets.find((p) => p.id === 'Saturn');
  const mars = snap.planets.find((p) => p.id === 'Mars');
  const rahu = snap.planets.find((p) => p.id === 'Rahu');
  const houseOf = (pl?: { signIndex: number }) =>
    pl ? ((pl.signIndex - snap.ascendantSignIndex + 12) % 12) + 1 : 1;

  const diagnostics = evaluateMundaneChartDiagnostics(snap, ms);
  const radar = computeLiveSkyRadar({
    utcMs: ms,
    ayanamsha: options.ayanamsha,
    nodeMode: options.nodeMode,
  });
  const sbc = computeSarvatobhadraReport({
    utcMs: ms,
    ayanamsha: options.ayanamsha,
    nodeMode: options.nodeMode,
  });
  const sbcCountry = sbc.countryScores.find((c) => c.countryId === event.countryId);
  const departments = computeDynamicDepartmentImpacts(snap, event.domain, event.countryId);

  const h1Planets = snap.planets.filter((p) => houseOf(p) === 1).map((p) => p.id);
  const h4Planets = snap.planets.filter((p) => houseOf(p) === 4).map((p) => p.id);
  const h6Planets = snap.planets.filter((p) => houseOf(p) === 6).map((p) => p.id);
  const h7Planets = snap.planets.filter((p) => houseOf(p) === 7).map((p) => p.id);
  const h8Planets = snap.planets.filter((p) => houseOf(p) === 8).map((p) => p.id);
  const h10Planets = snap.planets.filter((p) => houseOf(p) === 10).map((p) => p.id);

  const retroList = snap.planets.filter((p) => p.isRetrograde).map((p) => `${p.id} (${p.signName})`);
  const warList = snap.grahaYuddhaActive.map((g) => `${g.planetA} vs ${g.planetB}`);

  const weekdayUtc = new Date(ms).getUTCDay();
  const nakAlerts: string[] = [];
  if (weekdayUtc === 5 && moon?.nakshatraName === 'Krittika') {
    nakAlerts.push('Friday–Krittika Roga Yoga alert active');
  }
  if (saturn?.nakshatraName === 'Hasta') {
    nakAlerts.push('Saturn transiting Hasta (classical Mrityu/Yamaghanta stress factor)');
  }
  if (mars?.nakshatraName === 'Shatabhisha') {
    nakAlerts.push('Mars transiting Shatabhisha (aggravated volatility indicator)');
  }
  if (diagnostics.panchakam.isTravelRisk) {
    nakAlerts.push(`${diagnostics.panchakam.nameEn} active`);
  }
  if (warList.length > 0) {
    nakAlerts.push(`Graha Yuddha (Planetary War): ${warList.join(', ')}`);
  }
  if (event.domain === 'air_accidents' || event.domain === 'land_accidents' || event.domain === 'water_accidents') {
    const tatvaHint =
      event.domain === 'air_accidents'
        ? 'Aviation telemetry paired with Vayu-Tatva & Saturn/Rahu transit inspection'
        : event.domain === 'land_accidents'
          ? 'Surface transport telemetry paired with 3rd/4th house & Mars–Saturn transit inspection'
          : 'Maritime telemetry paired with Jala-Tatva & Moon–Rahu/Saturn inspection';
    nakAlerts.push(tatvaHint);
  }

  const keyHouseNote =
    `Mundane Houses — 1st (Executive/Public): ${h1Planets.join(', ') || 'Unoccupied'} | ` +
    `4th (Land/Food/Weather): ${h4Planets.join(', ') || 'Unoccupied'} | ` +
    `6th (Labour/Health/Service): ${h6Planets.join(', ') || 'Unoccupied'} | ` +
    `7th (Foreign/Opponents): ${h7Planets.join(', ') || 'Unoccupied'} | ` +
    `8th (Crises/Hidden): ${h8Planets.join(', ') || 'Unoccupied'} | ` +
    `10th (Govt/Authority): ${h10Planets.join(', ') || 'Unoccupied'}`;

  const planetRolesNote =
    `Graha Positions — Sun ${sun?.signName || '—'} (H${houseOf(sun)}), Moon ${moon?.signName || '—'} in ${moon?.nakshatraName || '—'} (H${houseOf(moon)}), ` +
    `Mars ${mars?.signName || '—'} (H${houseOf(mars)}), Mercury ${mercury?.signName || '—'}${mercury?.isRetrograde ? ' [Retro]' : ''} (H${houseOf(mercury)}), ` +
    `Jupiter ${jupiter?.signName || '—'} (H${houseOf(jupiter)}), Saturn ${saturn?.signName || '—'} (H${houseOf(saturn)}), Rahu in ${rahu?.nakshatraName || '—'} (H${houseOf(rahu)}).`;

  const skyStrainNote =
    `Medini Strain & Sarvatobhadra — Sky Strain ${radar.strainScore}/100 (Sun–Moon ${radar.sunMoonElongationDeg}°, Mars–Saturn ${radar.marsSaturnSeparationDeg}°)` +
    (sbcCountry ? ` | SBC (${event.countryId}): ${sbcCountry.supportCount} supportive vs ${sbcCountry.stressCount} stress Vedhas` : '') +
    (retroList.length > 0 ? ` | Retrograde: ${retroList.join(', ')}` : '');

  const deptNote =
    `Activated Ministries / Sectors — ${departments.slice(0, 3).map((d) => `${d.departmentEn} (${d.divisionEn})`).join('; ')}`;

  const outlookNote =
    radar.strainScore >= 50 || (sbcCountry && sbcCountry.stressCount > sbcCountry.supportCount)
      ? 'Mundane Research Verdict: Elevated tension/friction cycle — expect rapid policy pivots, regulatory enforcement, or operational disruption.'
      : 'Mundane Research Verdict: Constructive/administrative alignment — favors institutional deliberation, compliance drives, and steady execution.';

  return {
    ...event,
    astrologyAnalysisStatus: 'computed',
    astrologySummary: {
      analyzedAtUtc: new Date().toISOString(),
      ayanamsha: options.ayanamsha,
      lagnaSign: snap.ascendantSignName,
      moonNakshatra: moon?.nakshatraName || 'Unknown',
      dominantTatva,
      ruleNotes: [
        `Local Event Lagna: ${snap.ascendantSignName} (${snap.ascendantDms}) | Moon: ${moon?.nakshatraName || '—'} | Panchakam: ${diagnostics.panchakam.nameEn}`,
        planetRolesNote,
        keyHouseNote,
        skyStrainNote,
        deptNote,
        `Samhita Domain Focus: ${def.classicalSamhitaFocusEn}`,
        ...(nakAlerts.length > 0 ? [`Special Yoga / Panchanga Audit: ${nakAlerts.join('; ')}`] : []),
        outlookNote,
        'Strict separation notice: Astrological observations are research annotations only, not physical verification.',
      ],
    },
  };
}

export function loadDefaultSourceHealth(): SourceHealthRecord[] {
  const storage = getStorage();
  if (storage) {
    try {
      const raw = storage.getItem(SOURCE_HEALTH_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SourceHealthRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
  }
  return MEDINI_INTELLIGENCE_SOURCES.map((src) => ({
    sourceId: src.id,
    status: src.accessMode === 'manual_import_only' ? 'manual_only' : 'offline',
    consecutiveFailures: 0,
    lastRecordsFetched: 0,
    lastRecordsMerged: 0,
    avgDetectionLagSeconds: 0,
  }));
}

export function saveSourceHealth(records: SourceHealthRecord[]): SourceHealthRecord[] {
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(SOURCE_HEALTH_KEY, JSON.stringify(records));
    } catch {
      // ignore
    }
  }
  return records;
}

export function canPollSource(
  health: SourceHealthRecord | undefined,
  nowMs: number,
  forceBypass?: boolean
): { allowed: boolean; reason?: string } {
  const src = MEDINI_INTELLIGENCE_SOURCES.find((s) => s.id === health?.sourceId);
  if (src?.accessMode !== 'active_public_api') {
    return { allowed: false, reason: 'Manual / API-key connector only.' };
  }
  if (forceBypass) return { allowed: true };
  if (health?.nextEligiblePollUtc) {
    const nextMs = Date.parse(health.nextEligiblePollUtc);
    if (Number.isFinite(nextMs) && nowMs < nextMs) {
      const waitSec = Math.ceil((nextMs - nowMs) / 1000);
      return { allowed: false, reason: `Rate-limit cooldown: retry in ${waitSec}s` };
    }
  }
  return { allowed: true };
}

export function updateSourceHealthFromResult(
  current: SourceHealthRecord[],
  result: LiveConnectorFetchResult,
  mergedCount: number
): SourceHealthRecord[] {
  const src = MEDINI_INTELLIGENCE_SOURCES.find((s) => s.id === result.sourceId);
  const baseIntervalSec = src?.minPollIntervalSeconds ?? 300;
  const nowMs = Date.parse(result.fetchedAtUtc) || Date.now();

  const updated = current.map((item) => {
    if (item.sourceId !== result.sourceId) return item;
    if (result.status === 'healthy') {
      const avgLag = result.events.length > 0
        ? Math.round(result.events.reduce((s, e) => s + e.detectionLagSeconds, 0) / result.events.length)
        : item.avgDetectionLagSeconds;
      return {
        ...item,
        status: 'healthy' as const,
        lastAttemptUtc: result.fetchedAtUtc,
        lastSuccessUtc: result.fetchedAtUtc,
        nextEligiblePollUtc: new Date(nowMs + baseIntervalSec * 1000).toISOString(),
        consecutiveFailures: 0,
        lastLatencyMs: result.latencyMs,
        lastRecordsFetched: result.events.length,
        lastRecordsMerged: mergedCount,
        avgDetectionLagSeconds: avgLag,
        lastError: undefined,
      };
    }
    const failures = item.consecutiveFailures + 1;
    const backoffSec = Math.min(3600, baseIntervalSec * Math.pow(2, Math.min(failures - 1, 3)));
    return {
      ...item,
      status: result.status,
      lastAttemptUtc: result.fetchedAtUtc,
      nextEligiblePollUtc: new Date(nowMs + backoffSec * 1000).toISOString(),
      consecutiveFailures: failures,
      lastLatencyMs: result.latencyMs,
      lastRecordsFetched: 0,
      lastRecordsMerged: 0,
      lastError: result.errorMessage || 'Connector unavailable',
    };
  });

  return saveSourceHealth(updated);
}

export function loadIntelligenceEvents(): GlobalIntelligenceEventRecord[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(INTELLIGENCE_EVENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as GlobalIntelligenceEventRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveIntelligenceEvents(events: GlobalIntelligenceEventRecord[]): GlobalIntelligenceEventRecord[] {
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(INTELLIGENCE_EVENTS_KEY, JSON.stringify(events.slice(0, 350)));
    } catch {
      // ignore
    }
  }
  return events;
}

export const DEFAULT_ALERT_RULES: ReadonlyArray<CustomAlertRule> = [
  {
    id: 'rule-global-quakes',
    name: 'Global Confirmed Earthquakes & Tsunamis (Severity >= 7)',
    domains: ['earth_geology', 'water_flood'],
    countryIds: [],
    minVerificationLevel: 'level_2_corroborated',
    minSeverityScore: 7,
    enabled: true,
  },
  {
    id: 'rule-india-priority',
    name: 'India Multi-Domain Corroborated Alerts (Severity >= 5)',
    domains: [],
    countryIds: ['IN'],
    minVerificationLevel: 'level_2_corroborated',
    minSeverityScore: 5,
    enabled: true,
  },
];

export function loadAlertRules(): CustomAlertRule[] {
  const storage = getStorage();
  if (storage) {
    try {
      const raw = storage.getItem(ALERT_RULES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CustomAlertRule[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
  }
  return [...DEFAULT_ALERT_RULES];
}

export function saveAlertRules(rules: CustomAlertRule[]): CustomAlertRule[] {
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(ALERT_RULES_KEY, JSON.stringify(rules));
    } catch {
      // ignore
    }
  }
  return rules;
}

export function loadTriggeredAlerts(): DispatchedSourceAlert[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(TRIGGERED_ALERTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DispatchedSourceAlert[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function evaluateCustomAlertsForEvents(
  events: ReadonlyArray<GlobalIntelligenceEventRecord>,
  rules: ReadonlyArray<CustomAlertRule>,
  existingAlerts: ReadonlyArray<DispatchedSourceAlert>
): DispatchedSourceAlert[] {
  const seenKeys = new Set(existingAlerts.map((a) => `${a.ruleId}::${a.canonicalGroupId}`));
  const additions: DispatchedSourceAlert[] = [];

  for (const rule of rules) {
    if (!rule.enabled) continue;
    for (const ev of events) {
      if (ev.severityScore < rule.minSeverityScore) continue;
      if (tierRank(ev.verificationLevel) < tierRank(rule.minVerificationLevel)) continue;
      if (rule.domains.length > 0 && !rule.domains.includes(ev.domain)) continue;
      if (rule.countryIds.length > 0 && !rule.countryIds.includes(ev.countryId)) continue;

      const dedupKey = `${rule.id}::${ev.canonicalGroupId}`;
      if (seenKeys.has(dedupKey)) continue;
      seenKeys.add(dedupKey);

      additions.push({
        id: `al-${rule.id}-${ev.id}`,
        ruleId: rule.id,
        ruleName: rule.name,
        eventId: ev.id,
        canonicalGroupId: ev.canonicalGroupId,
        title: ev.title,
        countryName: ev.countryName,
        domain: ev.domain,
        verificationLevel: ev.verificationLevel,
        severityScore: ev.severityScore,
        sourceAttribution: ev.mentions.map((m) => m.sourceName).join(', '),
        triggeredAtUtc: new Date().toISOString(),
        safetyDisclaimer: 'Source-backed intelligence alert only; never substitutes official IMD/USGS/NDMA/NOAA/WHO safety advisories.',
      });
    }
  }

  const next = [...additions, ...existingAlerts].slice(0, 100);
  const storage = getStorage();
  if (storage && additions.length > 0) {
    try {
      storage.setItem(TRIGGERED_ALERTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export async function runAdaptivePollingCycle(options: {
  sourceIds?: string[];
  forceBypassCooldown?: boolean;
  ayanamsha: AyanamsaId;
  nodeMode: NodeMode;
}): Promise<{
  events: GlobalIntelligenceEventRecord[];
  health: SourceHealthRecord[];
  alerts: DispatchedSourceAlert[];
  results: LiveConnectorFetchResult[];
  skippedSources: Array<{ sourceId: string; reason: string }>;
}> {
  let events = loadIntelligenceEvents();
  let health = loadDefaultSourceHealth();
  const rules = loadAlertRules();
  let alerts = loadTriggeredAlerts();
  const targetIds = options.sourceIds || ['rss_realtime_feeds', 'usgs_earthquake', 'gdacs_disasters', 'gdelt_doc_v2', 'nasa_eonet'];
  const nowMs = Date.now();
  const results: LiveConnectorFetchResult[] = [];
  const skippedSources: Array<{ sourceId: string; reason: string }> = [];

  for (const srcId of targetIds) {
    const h = health.find((x) => x.sourceId === srcId);
    const gate = canPollSource(h, nowMs, options.forceBypassCooldown);
    if (!gate.allowed) {
      skippedSources.push({ sourceId: srcId, reason: gate.reason || 'Cooldown active' });
      continue;
    }

    const res = await fetchLiveConnectorFeed(srcId);
    results.push(res);

    const enriched = res.events.map((ev) =>
      ev.verificationLevel !== 'level_1_detected'
        ? analyzeVerifiedEventAstrology(ev, { ayanamsha: options.ayanamsha, nodeMode: options.nodeMode })
        : ev
    );
    const merged = mergeIntelligenceEvents(events, enriched);
    events = merged.events;
    health = updateSourceHealthFromResult(health, res, merged.newlyAdded + merged.updatedCount);
  }

  saveIntelligenceEvents(events);
  alerts = evaluateCustomAlertsForEvents(events, rules, alerts);
  return { events, health, alerts, results, skippedSources };
}
