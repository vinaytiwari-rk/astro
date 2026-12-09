import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Globe,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { MediniSettings } from '../types';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import { convertGlobalEventToHistoricalInput, getDomainDefinition, GLOBAL_EVENT_DOMAINS, type GlobalEventDomainId, type GlobalIntelligenceEventRecord, type VerificationTier } from '../intelligence/eventTaxonomy';
import { ingestAndPersistHistoricalEvents, loadHistoricalEvents, loadScientificIndicators, mergeAndPersistIndicators } from '../events/historicalEventStore';
import {
  buildComparativeResearchSummary,
  parseIcaoAviationInputAuto,
  parseImdInputAuto,
  parseRbiMospiInputAuto,
  SAMPLE_ICAO_AVIATION_CSV,
  SAMPLE_IMD_CYCLONE_JSON,
  SAMPLE_IMD_RAINFALL_CSV,
  SAMPLE_RBI_MOSPI_CSV,
} from '../intelligence/indiaOfficialConnectors';
import {
  analyzeVerifiedEventAstrology,
  DEFAULT_ALERT_RULES,
  evaluateCustomAlertsForEvents,
  loadAlertRules,
  loadDefaultSourceHealth,
  loadIntelligenceEvents,
  loadTriggeredAlerts,
  mergeIntelligenceEvents,
  runAdaptivePollingCycle,
  saveAlertRules,
  saveIntelligenceEvents,
  type CustomAlertRule,
  type DispatchedSourceAlert,
  type SourceHealthRecord,
} from '../intelligence/adaptiveMonitoringScheduler';
import { MEDINI_INTELLIGENCE_SOURCES } from '../intelligence/globalEventConnectors';

export interface MediniGlobalMonitorViewProps {
  settings: MediniSettings;
  isHi: boolean;
  initialFocusMode?: 'all' | 'accidents_human';
}

const ACCIDENT_HUMAN_DOMAINS: GlobalEventDomainId[] = [
  'air_accidents',
  'land_accidents',
  'water_accidents',
  'industrial_disasters',
  'infrastructure',
  'public_health',
  'society',
];

function tierBadgeLabel(tier: VerificationTier, isHi: boolean): { label: string; bg: string; fg: string } {
  if (tier === 'level_3_officially_confirmed') {
    return {
      label: isHi ? 'स्तर 3: आधिकारिक पुष्टि' : 'Level 3: Officially Confirmed',
      bg: 'rgba(22, 163, 74, 0.14)',
      fg: '#15803d',
    };
  }
  if (tier === 'level_2_corroborated') {
    return {
      label: isHi ? 'स्तर 2: बहु-स्रोत समर्थित' : 'Level 2: Corroborated',
      bg: 'rgba(14, 116, 144, 0.14)',
      fg: '#0369a1',
    };
  }
  return {
    label: isHi ? 'स्तर 1: प्रारंभिक पहचान' : 'Level 1: Detected (Unconfirmed)',
    bg: 'rgba(217, 119, 6, 0.16)',
    fg: '#b45309',
  };
}

function buildBaselineIntelligenceEvents(ayanamsha: MediniSettings['ayanamsa'], nodeMode: MediniSettings['nodeMode']): GlobalIntelligenceEventRecord[] {
  const existing = loadIntelligenceEvents();
  if (existing.length > 0) return existing;
  const seeds = loadHistoricalEvents().slice(0, 10);
  return seeds.map((s) => {
    const base: GlobalIntelligenceEventRecord = {
      id: `seed-${s.id}`,
      canonicalGroupId: s.dedupeFingerprint,
      title: s.title,
      summary: s.summary,
      domain: (GLOBAL_EVENT_DOMAINS.some((d) => d.id === s.category) ? s.category : 'earthquakes') as GlobalEventDomainId,
      subcategory: s.category,
      countryId: s.countryId,
      countryName: s.locationName || s.countryId,
      latitude: s.latitude ?? 28.6139,
      longitude: s.longitude ?? 77.209,
      timezone: s.timezoneId || 'UTC',
      eventStartUtc: s.eventStartUtc,
      sourcePublishedAtUtc: s.publishedAtUtc,
      detectedAtUtc: s.updatedAtUtc,
      detectionLagSeconds: 0,
      severityScore: s.severity === 'critical' ? 9 : s.severity === 'high' ? 7 : s.severity === 'moderate' ? 5 : 3,
      verificationLevel: s.verificationStatus === 'verified' ? 'level_3_officially_confirmed' : 'level_2_corroborated',
      lifecycleStatus: 'updated',
      astrologyAnalysisStatus: 'pending',
      updateLogs: [],
      confidenceBasis: s.sources.map((src) => src.providerName).join(', ') || 'Verified Historical Baseline',
      mentions: s.sources.map((src, idx) => ({
        mentionId: `seed-m-${s.id}-${idx}`,
        sourceId: 'usgs_earthquakes',
        sourceName: src.providerName,
        sourceTrustTier: 'official_agency',
        headline: s.title,
        sourcePublishedAtUtc: src.publishedAtUtc,
        detectedAtUtc: s.updatedAtUtc,
      })),
    };
    return analyzeVerifiedEventAstrology(base, {
      ayanamsha,
      nodeMode,
      allowDevelopingExperimental: true,
    });
  });
}

export const MediniGlobalMonitorView: React.FC<MediniGlobalMonitorViewProps> = ({
  settings,
  isHi,
  initialFocusMode = 'all',
}) => {
  const [events, setEvents] = useState<GlobalIntelligenceEventRecord[]>(() =>
    buildBaselineIntelligenceEvents(settings.ayanamsa, settings.nodeMode)
  );
  const [sourceHealth, setSourceHealth] = useState<SourceHealthRecord[]>(loadDefaultSourceHealth);
  const [alertRules, setAlertRules] = useState<CustomAlertRule[]>(loadAlertRules);
  const [alerts, setAlerts] = useState<DispatchedSourceAlert[]>(loadTriggeredAlerts);

  const [domainFilter, setDomainFilter] = useState<GlobalEventDomainId | 'all' | 'accidents_human'>(
    initialFocusMode === 'accidents_human' ? 'accidents_human' : 'all'
  );
  const [tierFilter, setTierFilter] = useState<VerificationTier | 'all'>('all');
  const [regionFilter, setRegionFilter] = useState<'all' | 'IN' | 'selected'>('all');
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [syncing, setSyncing] = useState(false);
  const [autoSync, setAutoSync] = useState(true);
  const [syncMessage, setSyncMessage] = useState<string>('');
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleDomain, setNewRuleDomain] = useState<GlobalEventDomainId | ''>('air_accidents');
  const [officialFeedType, setOfficialFeedType] = useState<'icao_adrep' | 'imd_india' | 'imd_cyclone_json' | 'rbi_mospi_india'>('icao_adrep');
  const [officialCsvText, setOfficialCsvText] = useState<string>(SAMPLE_ICAO_AVIATION_CSV);
  const [officialImportStatus, setOfficialImportStatus] = useState<string>('');
  const [storedIndicatorsCount, setStoredIndicatorsCount] = useState<number>(() => loadScientificIndicators().length);

  const researchSummary = useMemo(
    () => buildComparativeResearchSummary(events, loadScientificIndicators()),
    [events, storedIndicatorsCount],
  );

  const handleImportOfficialPortalCsv = () => {
    const parsed = officialFeedType === 'icao_adrep'
      ? parseIcaoAviationInputAuto(officialCsvText)
      : officialFeedType === 'rbi_mospi_india'
        ? parseRbiMospiInputAuto(officialCsvText)
        : parseImdInputAuto(officialCsvText);
    if (parsed.indicators.length > 0) {
      const mergedInd = mergeAndPersistIndicators(parsed.indicators);
      setStoredIndicatorsCount(mergedInd.indicators.length);
    }
    if (parsed.events.length > 0) {
      const analyzed = parsed.events.map((ev) =>
        analyzeVerifiedEventAstrology(ev, { ayanamsha: settings.ayanamsa, nodeMode: settings.nodeMode }),
      );
      const merged = mergeIntelligenceEvents(events, analyzed);
      const persisted = saveIntelligenceEvents(merged.events);
      setEvents(persisted);
      const nextAlerts = evaluateCustomAlertsForEvents(persisted, alertRules, alerts);
      setAlerts(nextAlerts);
      ingestAndPersistHistoricalEvents(analyzed.map(convertGlobalEventToHistoricalInput));
    }
    setOfficialImportStatus(parsed.notes.join(' '));
  };

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (domainFilter === 'accidents_human') {
        if (!ACCIDENT_HUMAN_DOMAINS.includes(ev.domain)) return false;
      } else if (domainFilter !== 'all' && ev.domain !== domainFilter) {
        return false;
      }
      if (tierFilter !== 'all' && ev.verificationLevel !== tierFilter) return false;
      if (regionFilter === 'IN' && ev.countryId !== 'IN') return false;
      if (regionFilter === 'selected' && ev.countryId !== settings.selectedCountryId) return false;
      return true;
    });
  }, [events, domainFilter, tierFilter, regionFilter, settings.selectedCountryId]);

  const activeEvent = useMemo(() => {
    if (selectedEventId) {
      const found = filteredEvents.find((e) => e.id === selectedEventId);
      if (found) return found;
    }
    return filteredEvents[0] || null;
  }, [filteredEvents, selectedEventId]);

  const handleSyncFeeds = async (forceBypassCooldown = false) => {
    setSyncing(true);
    setSyncMessage('');
    try {
      const cycle = await runAdaptivePollingCycle({
        forceBypassCooldown,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
      });
      setEvents(cycle.events);
      setSourceHealth(cycle.health);
      setAlerts(cycle.alerts);

      // Sync verified events cleanly into Phase 6 Historical Event Archive
      const verifiedToPersist = cycle.events
        .filter((e) => e.verificationLevel !== 'level_1_detected')
        .slice(0, 40)
        .map(convertGlobalEventToHistoricalInput);
      if (verifiedToPersist.length > 0) {
        await ingestAndPersistHistoricalEvents(verifiedToPersist);
      }

      const fetchedTotal = cycle.results.reduce((s, r) => s + r.events.length, 0);
      const healthyCount = cycle.results.filter((r) => r.status === 'healthy').length;
      const skipNote = cycle.skippedSources.length > 0
        ? ` | ${cycle.skippedSources.length} source(s) in polite cooldown`
        : '';
      setSyncMessage(
        isHi
          ? `सिंक पूर्ण: ${healthyCount}/${cycle.results.length} लाइव स्रोत सक्रिय, ${fetchedTotal} घटनाएँ प्राप्त${skipNote}`
          : `Sync completed: ${healthyCount}/${cycle.results.length} active feeds healthy, ${fetchedTotal} records inspected${skipNote}`
      );
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    void handleSyncFeeds(false);
    if (!autoSync) return undefined;
    const timer = setInterval(() => {
      void handleSyncFeeds(false);
    }, 120_000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSync]);

  const handleComputeExperimentalAstrology = (eventId: string) => {
    const next = events.map((ev) =>
      ev.id === eventId
        ? analyzeVerifiedEventAstrology(ev, {
            ayanamsha: settings.ayanamsa,
            nodeMode: settings.nodeMode,
            allowDevelopingExperimental: true,
          })
        : ev
    );
    setEvents(saveIntelligenceEvents(next));
  };

  const handleAddAlertRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName.trim()) return;
    const rule: CustomAlertRule = {
      id: `rule-${Date.now()}`,
      name: newRuleName.trim(),
      domains: newRuleDomain ? [newRuleDomain] : [],
      countryIds: [],
      minVerificationLevel: 'level_2_corroborated',
      minSeverityScore: 6,
      enabled: true,
    };
    const nextRules = saveAlertRules([rule, ...alertRules]);
    setAlertRules(nextRules);
    setAlerts(evaluateCustomAlertsForEvents(events, nextRules, alerts));
    setNewRuleName('');
  };

  const selectedCountryName = MEDINI_COUNTRIES.find((c) => c.countryId === settings.selectedCountryId)?.nameEn || settings.selectedCountryId;

  return (
    <div className="av-medini-stack">
      {/* Top Banner + Integrity Guarantee */}
      <section className="av-medini-card">
        <div className="av-medini-card-head">
          <div>
            <h2>
              <Activity size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {initialFocusMode === 'accidents_human'
                ? (isHi ? 'विभाग E: दुर्घटनाएँ, औद्योगिक व मानवीय घटना निगरानी' : 'Department E: Accidents, Industrial & Human Events Monitor')
                : (isHi ? 'वैश्विक घटना इंटेलिजेंस व लाइव निगरानी केंद्र' : 'Global Events Intelligence & Adaptive Monitoring Centre')}
            </h2>
            <p className="av-medini-muted">
              {isHi
                ? 'तीन स्वतंत्र इंजन: (1) तथ्य व बहु-स्रोत सत्यापन, (2) मेदिनी कुंडली/संहिता विश्लेषण, (3) वैज्ञानिक व ऐतिहासिक संदर्भ।'
                : 'Strictly separated architecture: (1) Multi-source factual telemetry & 3-tier verification, (2) Decoupled Sidereal Event Astrology, (3) Historical baseline archive.'}
            </p>
          </div>
          <div className="av-medini-actions-row">
            <button
              type="button"
              className="av-medini-pill"
              onClick={() => setAutoSync((v) => !v)}
              style={{
                background: autoSync ? 'rgba(16, 185, 129, 0.14)' : undefined,
                borderColor: autoSync ? 'rgba(16, 185, 129, 0.45)' : undefined,
              }}
            >
              <Clock size={12} />{' '}
              {autoSync
                ? (isHi ? 'ऑटो-सिंक: चालू (2m)' : 'Auto-Sync: ON (2m)')
                : (isHi ? 'ऑटो-सिंक: बंद' : 'Auto-Sync: OFF')}
            </button>
            <button
              type="button"
              className="av-medini-btn-primary"
              disabled={syncing}
              onClick={() => void handleSyncFeeds(false)}
            >
              <RefreshCw size={14} className={syncing ? 'spin' : ''} />
              {syncing
                ? (isHi ? 'सिंक जारी...' : 'Polling Feeds...')
                : (isHi ? 'सक्रिय फ़ीड सिंक करें' : 'Poll Eligible Public Feeds')}
            </button>
            <button
              type="button"
              className="av-medini-pill"
              disabled={syncing}
              onClick={() => void handleSyncFeeds(true)}
            >
              {isHi ? 'तत्काल री-चेक' : 'Force Poll'}
            </button>
          </div>
        </div>

        <div className="av-medini-alert-banner">
          <ShieldAlert size={15} />
          <span>
            {isHi
              ? 'सुरक्षा नीति: ज्योतिषीय विश्लेषण कभी भी मौसम, भूकंप, यातायात या महामारी की आधिकारिक चेतावनियों (IMD / USGS / GDACS / NOAA / WHO) का स्थान नहीं लेता। सभी अलर्ट केवल सत्यापित स्रोतों पर आधारित हैं।'
              : 'Safety Integrity Policy: Astrological rule notes never substitute official IMD, USGS, GDACS, NOAA, ICAO, or WHO safety alerts. Confidence badges strictly measure source corroboration.'}
          </span>
        </div>

        {syncMessage && (
          <div style={{ marginTop: 10, fontSize: 12.5, fontWeight: 600, color: '#0f766e' }}>
            {syncMessage}
          </div>
        )}

        {/* Filter Bar */}
        <div className="av-medini-filter-row" style={{ marginTop: 12 }}>
          <label className="av-medini-field-inline">
            <span>{isHi ? '20 विभाग:' : '20 Domains:'}</span>
            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value as GlobalEventDomainId | 'all' | 'accidents_human')}
            >
              <option value="all">{isHi ? 'सभी 20 विभाग' : 'All 20 Event Domains'}</option>
              <option value="accidents_human">{isHi ? 'दुर्घटनाएँ व मानवीय (वायु/भूमि/जल/स्वास्थ्य)' : 'Accidents, Industrial, Health & Society'}</option>
              {GLOBAL_EVENT_DOMAINS.map((d) => (
                <option key={d.id} value={d.id}>
                  {isHi ? d.labelHi : d.labelEn}
                </option>
              ))}
            </select>
          </label>

          <label className="av-medini-field-inline">
            <span>{isHi ? 'सत्यापन स्तर:' : 'Verification:'}</span>
            <select value={tierFilter} onChange={(e) => setTierFilter(e.target.value as VerificationTier | 'all')}>
              <option value="all">{isHi ? 'सभी स्तर' : 'All Levels'}</option>
              <option value="level_3_officially_confirmed">{isHi ? 'स्तर 3: आधिकारिक' : 'Level 3: Official'}</option>
              <option value="level_2_corroborated">{isHi ? 'स्तर 2: समर्थित' : 'Level 2: Corroborated'}</option>
              <option value="level_1_detected">{isHi ? 'स्तर 1: प्रारंभिक' : 'Level 1: Detected'}</option>
            </select>
          </label>

          <label className="av-medini-field-inline">
            <span>{isHi ? 'क्षेत्र:' : 'Geography:'}</span>
            <select value={regionFilter} onChange={(e) => setRegionFilter(e.target.value as 'all' | 'IN' | 'selected')}>
              <option value="all">{isHi ? 'संपूर्ण विश्व' : 'Global'}</option>
              <option value="IN">{isHi ? 'केवल भारत (IN)' : 'India Only (IN)'}</option>
              <option value="selected">{selectedCountryName}</option>
            </select>
          </label>
        </div>
      </section>

      {/* Live Feed + Event Detail Inspector Split */}
      <div className="av-medini-two-col">
        <section className="av-medini-card">
          <h3>
            <Globe size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
            {isHi ? `एकत्रित घटना धारा (${filteredEvents.length})` : `Canonical Event Stream (${filteredEvents.length})`}
          </h3>
          {filteredEvents.length === 0 ? (
            <p className="av-medini-muted">
              {isHi
                ? 'अभी स्थानीय इंटेलिजेंस बफर खाली है। USGS, GDACS, GDELT 2.0 व NASA EONET से वास्तविक घटनाएँ लाने के लिए ऊपर "सक्रिय फ़ीड सिंक करें" पर क्लिक करें।'
                : 'No ingested events match this filter yet. Click "Poll Eligible Public Feeds" above to fetch live telemetry from USGS, GDACS, GDELT 2.0, and NASA EONET (offline failures never fabricate fake events).'}
            </p>
          ) : (
            <div className="av-medini-list">
              {filteredEvents.slice(0, 35).map((ev) => {
                const badge = tierBadgeLabel(ev.verificationLevel, isHi);
                const def = getDomainDefinition(ev.domain);
                const isSelected = activeEvent?.id === ev.id;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSelectedEventId(ev.id)}
                    style={{
                      textAlign: 'left',
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: isSelected ? '1.5px solid #0f766e' : '1px solid var(--border, #e2e8f0)',
                      background: isSelected ? 'rgba(15, 118, 110, 0.08)' : 'transparent',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                      <strong style={{ fontSize: 13 }}>{ev.title}</strong>
                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 700,
                          padding: '2px 7px',
                          borderRadius: 999,
                          background: badge.bg,
                          color: badge.fg,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <div className="av-medini-muted" style={{ fontSize: 11.5, marginTop: 4 }}>
                      {isHi ? def.labelHi : def.labelEn} · {ev.countryName} · {ev.mentions.length}{' '}
                      {isHi ? 'स्रोत' : 'source(s)'} · {new Date(ev.eventStartUtc).toISOString().slice(0, 16).replace('T', ' ')} UTC
                    </div>
                    {ev.astrologySummary && (
                      <div style={{ fontSize: 11, marginTop: 4, color: '#38bdf8' }}>
                        {isHi ? 'मेदिनी:' : 'Astrology:'} Lagna {ev.astrologySummary.lagnaSign} · Moon {ev.astrologySummary.moonNakshatra} · {ev.astrologySummary.dominantTatva}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Inspector: Record 1 (Facts + Separated Timestamps) + Record 2 (Decoupled Astrology) */}
        <section className="av-medini-card">
          <h3>
            <CheckCircle2 size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
            {isHi ? 'घटना विवरण व द्वि-स्तरीय विश्लेषण' : 'Event Inspector: Facts vs. Astrology'}
          </h3>
          {!activeEvent ? (
            <p className="av-medini-muted">
              {isHi ? 'विवरण देखने के लिए सूची में से किसी घटना का चयन करें।' : 'Select an event from the canonical stream to inspect its verification lineage and decoupled sidereal chart.'}
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border, #e2e8f0)' }}>
                <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: '#0f766e' }}>
                  {isHi ? 'इंजन 1 — वास्तविक घटना तथ्य (गैर-ज्योतिषीय)' : 'Engine 1 — Verified Event Record (Non-Astrological)'}
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, marginTop: 4 }}>{activeEvent.title}</div>
                <p style={{ fontSize: 12.5, margin: '6px 0' }}>{activeEvent.summary}</p>
                <div style={{ fontSize: 11.5, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <span><strong>{isHi ? 'घटना प्रारंभ:' : 'Event Start UTC:'}</strong> {activeEvent.eventStartUtc.slice(0, 19)}Z</span>
                  <span><strong>{isHi ? 'स्रोत प्रकाशन:' : 'Published UTC:'}</strong> {activeEvent.sourcePublishedAtUtc.slice(0, 19)}Z</span>
                  <span><strong>{isHi ? 'सिस्टम पहचान:' : 'Detected UTC:'}</strong> {activeEvent.detectedAtUtc.slice(0, 19)}Z</span>
                  <span><strong>{isHi ? 'पहचान अंतराल:' : 'Detection Lag:'}</strong> {activeEvent.detectionLagSeconds}s</span>
                </div>
                <div style={{ marginTop: 8, fontSize: 11.5 }}>
                  <strong>{isHi ? 'विश्वास आधार (स्रोत मात्र):' : 'Confidence Basis (Source Only):'}</strong> {activeEvent.confidenceBasis}
                </div>
                <div style={{ marginTop: 6, fontSize: 11.5 }}>
                  <strong>{isHi ? 'लिंक्ड रिपोर्ट्स:' : 'Linked Mentions:'}</strong>{' '}
                  {(() => {
                    const counts = new Map<string, number>();
                    for (const m of activeEvent.mentions) {
                      counts.set(m.sourceName, (counts.get(m.sourceName) || 0) + 1);
                    }
                    return Array.from(counts.entries())
                      .map(([name, cnt]) => (cnt > 1 ? `${name} (${cnt})` : name))
                      .join(' · ');
                  })()}
                </div>
              </div>

              <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border, #e2e8f0)', background: 'rgba(139, 92, 246, 0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: '#6d28d9' }}>
                    <Sparkles size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {isHi ? 'इंजन 2 — निरयण मेदिनी विश्लेषण (पृथक)' : 'Engine 2 — Decoupled Sidereal Event Analysis'}
                  </span>
                  {activeEvent.astrologyAnalysisStatus !== 'computed' && (
                    <button
                      type="button"
                      className="av-medini-pill"
                      onClick={() => handleComputeExperimentalAstrology(activeEvent.id)}
                    >
                      {isHi ? 'घटना कुंडली गणना करें' : 'Compute Event Chart'}
                    </button>
                  )}
                </div>

                {activeEvent.astrologySummary ? (
                  <div style={{ marginTop: 8, fontSize: 12 }}>
                    <div>
                      <strong>{isHi ? 'घटना लग्न:' : 'Event Lagna:'}</strong> {activeEvent.astrologySummary.lagnaSign} ·{' '}
                      <strong>{isHi ? 'चंद्र नक्षत्र:' : 'Moon Nakshatra:'}</strong> {activeEvent.astrologySummary.moonNakshatra} ·{' '}
                      <strong>{isHi ? 'प्रबल तत्व:' : 'Dominant Tatva:'}</strong> {activeEvent.astrologySummary.dominantTatva}
                    </div>
                    <ul style={{ margin: '6px 0 0 16px', padding: 0, fontSize: 11.5 }}>
                      {activeEvent.astrologySummary.ruleNotes.map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="av-medini-muted" style={{ marginTop: 6, fontSize: 12 }}>
                    {activeEvent.astrologyAnalysisStatus === 'skipped_unconfirmed'
                      ? (isHi
                          ? 'स्तर 1 असत्यापित समाचार पर स्वतः ज्योतिष गणना रोकी गई है। शोध हेतु मैन्युअल गणना बटन दबाएँ।'
                          : 'Automatic astrology paused for Level 1 single-source news detection. Click "Compute Event Chart" for exploratory research.')
                      : (isHi ? 'कुंडली गणना प्रतीक्षारत।' : 'Click "Compute Event Chart" to run sidereal Pancha-Tatva & Samhita rules.')}
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
