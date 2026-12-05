import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  Edit3,
  FileUp,
  Globe,
  History,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { computeMediniEclipsesForYear, computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';
import { runMediniHistoricalBacktest } from '../events/mediniBacktestEngine';
import {
  MEDINI_EVENT_CATEGORIES,
  type MediniEventCategory,
  type MediniEventIngestResult,
  type MediniEventSeverity,
  type MediniEventVerificationStatus,
  type MediniHistoricalEvent,
  type MediniScientificIndicatorRecord,
} from '../events/historicalEventTypes';
import {
  deleteHistoricalEvent,
  filterHistoricalEvents,
  importEventsFromCsvPayload,
  importEventsFromJsonPayload,
  ingestAndPersistHistoricalEvents,
  loadHistoricalEvents,
  loadScientificIndicators,
  mergeAndPersistIndicators,
  updateHistoricalEvent,
} from '../events/historicalEventStore';
import {
  MEDINI_EXTERNAL_PROVIDERS,
  WORLD_BANK_MEDINI_INDICATORS,
  fetchNasaEonetEvents,
  fetchUsgsEarthquakes,
  fetchWorldBankIndicator,
} from '../data-sources/scientificDataProviders';
import { MEDINI_COUNTRIES, getRegionsForCountry } from '../geography/globalGeographyCatalog';

interface MediniHistoricalEventsViewProps {
  selectedCountryId: string;
  isHi: boolean;
}

const SAMPLE_CSV_TEMPLATE = `title,category,countryId,regionId,locationName,eventStartUtc,publishedAtUtc,timezoneId,severity,numericValue,numericUnit,verificationStatus,providerId,providerName,externalRecordId,summary
2024 Cyclone Dana Landfall (Odisha Coast),cyclones,IN,IN-COASTAL,Bhitarkanika / Dhamra Odisha India,2024-10-24T19:00:00Z,2024-10-25T02:00:00Z,Asia/Kolkata,high,115,km/h peak sustained wind,verified,imd_manual_archive,India Meteorological Department,IMD-2024-DANA,Severe Cyclonic Storm Dana landfall along north Odisha coast.`;

export const MediniHistoricalEventsView: React.FC<MediniHistoricalEventsViewProps> = ({
  selectedCountryId,
  isHi,
}) => {
  const [events, setEvents] = useState<MediniHistoricalEvent[]>(() => loadHistoricalEvents());
  const [indicators, setIndicators] = useState<MediniScientificIndicatorRecord[]>(() => loadScientificIndicators());
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState<string>('');
  const [editCategory, setEditCategory] = useState<MediniEventCategory>('earthquakes');
  const [editCountryId, setEditCountryId] = useState<string>('IN');
  const [editLocation, setEditLocation] = useState<string>('');
  const [editEventUtc, setEditEventUtc] = useState<string>('');
  const [editSeverity, setEditSeverity] = useState<MediniEventSeverity>('moderate');
  const [editStatus, setEditStatus] = useState<MediniEventVerificationStatus>('verified');
  const [editSummary, setEditSummary] = useState<string>('');
  const [expandedSkyEventId, setExpandedSkyEventId] = useState<string | null>(null);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState<MediniEventCategory | 'all'>('all');
  const [countryFilter, setCountryFilter] = useState<string>('all');
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<MediniEventVerificationStatus | 'all'>('all');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Sync / Importer UI state
  const [activeTab, setActiveTab] = useState<'events' | 'indicators' | 'import' | 'providers'>('events');
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Import state
  const [importMode, setImportMode] = useState<'csv' | 'json'>('csv');
  const [importText, setImportText] = useState<string>(SAMPLE_CSV_TEMPLATE);
  const [lastIngestResult, setLastIngestResult] = useState<MediniEventIngestResult | null>(null);

  // Manual single-event entry state
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<MediniEventCategory>('politics');
  const [newCountryId, setNewCountryId] = useState<string>(selectedCountryId || 'IN');
  const [newLocation, setNewLocation] = useState('');
  const [newEventUtc, setNewEventUtc] = useState('2025-01-15T06:00:00Z');
  const [newPublishedUtc, setNewPublishedUtc] = useState('2025-01-15T12:00:00Z');
  const [newSeverity, setNewSeverity] = useState<MediniEventSeverity>('moderate');
  const [newProviderName, setNewProviderName] = useState('Official Gazette / Manual Archive');
  const [newSummary, setNewSummary] = useState('');

  const regionOptions = useMemo(
    () => (countryFilter !== 'all' && countryFilter !== 'GLOBAL' ? getRegionsForCountry(countryFilter) : []),
    [countryFilter],
  );

  const filteredEvents = useMemo(
    () =>
      filterHistoricalEvents(events, {
        category: categoryFilter,
        countryId: countryFilter,
        regionId: regionFilter,
        verificationStatus: statusFilter,
        fromUtc: fromDate ? `${fromDate}T00:00:00Z` : undefined,
        toUtc: toDate ? `${toDate}T23:59:59Z` : undefined,
        searchQuery,
      }),
    [events, categoryFilter, countryFilter, regionFilter, statusFilter, fromDate, toDate, searchQuery],
  );

  const filteredIndicators = useMemo(
    () =>
      indicators.filter(
        (ind) => countryFilter === 'all' || countryFilter === 'GLOBAL' || ind.countryId === countryFilter,
      ),
    [indicators, countryFilter],
  );

  async function handleSyncUsgs() {
    setIsSyncing(true);
    setSyncError(null);
    setSyncMessage(null);
    const end = new Date().toISOString().slice(0, 10);
    const startDt = new Date(Date.now() - 60 * 86400 * 1000).toISOString().slice(0, 10);
    const res = await fetchUsgsEarthquakes({ startDateIso: startDt, endDateIso: end, minMagnitude: 5.5, limit: 25 });
    setIsSyncing(false);

    if (!res.ok) {
      setSyncError(`USGS sync unavailable: ${res.errorMessage}`);
      return;
    }
    const ingested = ingestAndPersistHistoricalEvents(res.data);
    setEvents(ingested.events);
    setSyncMessage(
      `USGS synced (${res.data.length} records): ${ingested.insertedCount} added, ${ingested.mergedDuplicateCount} deduplicated.`,
    );
  }

  async function handleSyncEonet() {
    setIsSyncing(true);
    setSyncError(null);
    setSyncMessage(null);
    const res = await fetchNasaEonetEvents(20);
    setIsSyncing(false);

    if (!res.ok) {
      setSyncError(`NASA EONET unavailable: ${res.errorMessage}`);
      return;
    }
    const ingested = ingestAndPersistHistoricalEvents(res.data);
    setEvents(ingested.events);
    setSyncMessage(
      `NASA EONET synced (${res.data.length} events): ${ingested.insertedCount} added, ${ingested.mergedDuplicateCount} deduplicated.`,
    );
  }

  async function handleSyncWorldBank() {
    const iso = countryFilter !== 'all' && countryFilter !== 'GLOBAL' ? countryFilter : selectedCountryId || 'IN';
    setIsSyncing(true);
    setSyncError(null);
    setSyncMessage(null);

    const collected: MediniScientificIndicatorRecord[] = [];
    const errors: string[] = [];
    for (const ind of WORLD_BANK_MEDINI_INDICATORS) {
      const res = await fetchWorldBankIndicator({ countryId: iso, indicatorCode: ind.code, unit: ind.unit, perPage: 10 });
      if (res.ok) {
        collected.push(...res.data);
      } else {
        errors.push(`${ind.code}: ${res.errorMessage}`);
      }
    }
    setIsSyncing(false);

    if (collected.length === 0) {
      setSyncError(`World Bank Open Data unavailable (${errors[0] || 'network error'}).`);
      return;
    }
    const merged = mergeAndPersistIndicators(collected);
    setIndicators(merged.indicators);
    setSyncMessage(`World Bank (${iso}): upserted ${merged.upserted} scientific indicator series points.`);
  }

  function handleBatchImport() {
    const result =
      importMode === 'csv' ? importEventsFromCsvPayload(importText) : importEventsFromJsonPayload(importText);
    setLastIngestResult(result);
    setEvents(result.events);
  }

  function handleManualAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = ingestAndPersistHistoricalEvents([
      {
        title: newTitle,
        summary: newSummary || newTitle,
        category: newCategory,
        countryId: newCountryId || 'IN',
        locationName: newLocation || newCountryId || 'IN',
        eventStartUtc: newEventUtc,
        timezoneId: 'UTC',
        severity: newSeverity,
        verificationStatus: 'unverified',
        source: {
          providerId: 'manual_user_archive',
          providerName: newProviderName || 'Manual Verified Record',
          publishedAtUtc: newPublishedUtc,
          retrievedAtUtc: new Date().toISOString(),
        },
      },
    ]);
    setLastIngestResult(res);
    setEvents(res.events);
    if (res.rejectedCount === 0) {
      setNewTitle('');
      setNewSummary('');
      setShowAddForm(false);
    }
  }

  const categoryMap = useMemo(
    () => new Map(MEDINI_EVENT_CATEGORIES.map((c) => [c.id, c])),
    [],
  );

  const backtest = useMemo(() => runMediniHistoricalBacktest({ maxEvents: 20 }), []);

  return (
    <div className="av-medini-stack">
      {/* Header Card */}
      <div className="av-medini-workspace-card">
        <div className="av-medini-workspace-badge">
          <History size={14} />
          <span>{isHi ? 'ऐतिहासिक घटना डेटाबेस व वैज्ञानिक प्रदाता (Phase 6)' : 'HISTORICAL EVENT DATABASE & VERIFIED SCIENTIFIC FEEDS (PHASE 6)'}</span>
        </div>
        <h1 className="av-medini-workspace-title">
          {isHi
            ? 'विश्व व भारत ऐतिहासिक घटना रजिस्ट्री (21 श्रेणियाँ एवं डिडुप्लिकेशन)'
            : 'Global & India Historical Event Registry (21 Categories + Source Deduplication)'}
        </h1>
        <p className="av-medini-workspace-desc">
          {isHi
            ? 'घटना घटित होने का समय (Event UTC/Local) और समाचार/रिपोर्ट प्रकाशन समय (Published UTC) अलग रखे जाते हैं। समान घटना की बहु-स्रोत रिपोर्ट एक ही रिकॉर्ड में जुड़ती हैं।'
            : 'Occurrence timestamps (eventStartUtc / localTimeIso) are strictly separated from report publication timestamps (publishedAtUtc). Duplicate reports merge into provenance sources[] without double-counting.'}
        </p>

        {/* Sub-navigation + Live Sync Triggers */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginTop: '6px' }}>
          {(
            [
              { id: 'events', label: isHi ? `घटनाएँ (${filteredEvents.length})` : `Events (${filteredEvents.length})` },
              { id: 'indicators', label: isHi ? `वैज्ञानिक संकेतक (${filteredIndicators.length})` : `Scientific Indicators (${filteredIndicators.length})` },
              { id: 'import', label: isHi ? 'CSV / JSON आयात' : 'Validated CSV / JSON Import' },
              { id: 'providers', label: isHi ? 'प्रदाता नीति व स्थिति' : 'External Provider Policy' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              className={`av-medini-nav-btn ${activeTab === t.id ? 'active' : ''}`}
              style={{ width: 'auto', padding: '7px 12px' }}
              onClick={() => setActiveTab(t.id)}
            >
              <span>{t.label}</span>
            </button>
          ))}

          <div style={{ marginLeft: 'auto', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            <button type="button" className="av-medini-pill" disabled={isSyncing} onClick={handleSyncUsgs}>
              <RefreshCw size={12} /> {isHi ? 'USGS भूकंप सिंक' : 'Sync USGS Seismic'}
            </button>
            <button type="button" className="av-medini-pill" disabled={isSyncing} onClick={handleSyncEonet}>
              <Globe size={12} /> {isHi ? 'NASA EONET सिंक' : 'Sync NASA EONET'}
            </button>
            <button type="button" className="av-medini-pill" disabled={isSyncing} onClick={handleSyncWorldBank}>
              <TrendingUp size={12} /> {isHi ? 'World Bank संकेतक' : 'Sync World Bank'}
            </button>
          </div>
        </div>

        {syncMessage && (
          <div className="av-medini-info-box" style={{ borderColor: 'rgba(16, 185, 129, 0.45)', background: 'rgba(16, 185, 129, 0.08)' }}>
            <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
            <span>{syncMessage}</span>
          </div>
        )}
        {syncError && (
          <div className="av-medini-info-box" style={{ borderColor: 'rgba(239, 68, 68, 0.45)', background: 'rgba(239, 68, 68, 0.08)' }}>
            <ShieldAlert size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
            <span>{syncError}</span>
          </div>
        )}
      </div>

      {/* Research Backtest & Trigger Verification Scoreboard */}
      <section className="av-medini-card">
        <div className="av-medini-card-head">
          <div>
            <h3>
              <Sparkles size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {isHi
                ? 'ऐतिहासिक अनुसंधान बैकटेस्ट व नियम सटीकता स्कोरबोर्ड'
                : 'Research Library Verification & Rule Trigger Scoreboard'}
            </h3>
            <p className="av-medini-muted">
              {isHi
                ? `${backtest.totalEvaluated} सत्यापित घटनाओं में से ${backtest.triggeredEvents} (${backtest.hitRatePercent}%) में कम से कम 1 मेदिनी योग/संकट नियम सक्रिय पाया गया।`
                : `${backtest.triggeredEvents} of ${backtest.totalEvaluated} verified historical events (${backtest.hitRatePercent}%) triggered ≥1 classical mundane indicator.`}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {backtest.ruleFrequency.map((rf) => (
              <span key={rf.rule} className="av-medini-pill" style={{ fontSize: 11 }}>
                {rf.rule}: <strong>{rf.count}</strong>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Filter Bar (Shown on Events & Indicators) */}
      {(activeTab === 'events' || activeTab === 'indicators') && (
        <div className="av-medini-workspace-card" style={{ gap: '10px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px' }}>
            {activeTab === 'events' && (
              <label style={{ fontSize: '12px', fontWeight: 600 }}>
                {isHi ? 'श्रेणी (21 श्रेणियाँ)' : 'Category (21 Categories)'}
                <select
                  className="av-medini-input"
                  style={{ width: '100%', marginTop: '4px' }}
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as MediniEventCategory | 'all')}
                >
                  <option value="all">{isHi ? 'सभी 21 श्रेणियाँ' : 'All 21 Categories'}</option>
                  {MEDINI_EVENT_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isHi ? `${c.labelHi} (${c.labelEn})` : c.labelEn}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label style={{ fontSize: '12px', fontWeight: 600 }}>
              {isHi ? 'देश / ग्लोबल' : 'Country / Global'}
              <select
                className="av-medini-input"
                style={{ width: '100%', marginTop: '4px' }}
                value={countryFilter}
                onChange={(e) => {
                  setCountryFilter(e.target.value);
                  setRegionFilter('all');
                }}
              >
                <option value="all">{isHi ? 'सभी देश व वैश्विक' : 'All Countries & Global'}</option>
                <option value="GLOBAL">Global / Multi-Nation</option>
                {MEDINI_COUNTRIES.map((c) => (
                  <option key={c.countryId} value={c.countryId}>
                    {c.nameEn} ({c.countryId})
                  </option>
                ))}
              </select>
            </label>

            {activeTab === 'events' && regionOptions.length > 0 && (
              <label style={{ fontSize: '12px', fontWeight: 600 }}>
                {isHi ? 'क्षेत्र / राज्य' : 'Region / State'}
                <select
                  className="av-medini-input"
                  style={{ width: '100%', marginTop: '4px' }}
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value)}
                >
                  <option value="all">{isHi ? 'सभी क्षेत्र' : 'All Regions'}</option>
                  {regionOptions.map((r) => (
                    <option key={r.regionId} value={r.regionId}>
                      {r.nameEn}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {activeTab === 'events' && (
              <>
                <label style={{ fontSize: '12px', fontWeight: 600 }}>
                  {isHi ? 'सत्यापन स्थिति' : 'Verification Status'}
                  <select
                    className="av-medini-input"
                    style={{ width: '100%', marginTop: '4px' }}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as MediniEventVerificationStatus | 'all')}
                  >
                    <option value="all">{isHi ? 'सभी' : 'All Statuses'}</option>
                    <option value="verified">verified</option>
                    <option value="unverified">unverified</option>
                    <option value="disputed">disputed</option>
                  </select>
                </label>

                <label style={{ fontSize: '12px', fontWeight: 600 }}>
                  {isHi ? 'तिथि से (UTC)' : 'From Date (UTC)'}
                  <input
                    type="date"
                    className="av-medini-input"
                    style={{ width: '100%', marginTop: '4px' }}
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                  />
                </label>

                <label style={{ fontSize: '12px', fontWeight: 600 }}>
                  {isHi ? 'तिथि तक (UTC)' : 'To Date (UTC)'}
                  <input
                    type="date"
                    className="av-medini-input"
                    style={{ width: '100%', marginTop: '4px' }}
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                  />
                </label>

                <label style={{ fontSize: '12px', fontWeight: 600 }}>
                  <Search size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  {isHi ? 'खोजें' : 'Search'}
                  <input
                    type="text"
                    className="av-medini-input"
                    style={{ width: '100%', marginTop: '4px' }}
                    placeholder={isHi ? 'शीर्षक, स्थान, टैग...' : 'Title, location, tag...'}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </label>
              </>
            )}
          </div>

          {activeTab === 'events' && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', opacity: 0.78 }}>
                {isHi ? `कुल ${events.length} में से ${filteredEvents.length} प्रदर्शित` : `Showing ${filteredEvents.length} of ${events.length} deduplicated historical records`}
              </span>
              <button type="button" className="av-medini-pill" onClick={() => setShowAddForm((s) => !s)}>
                <Plus size={12} /> {isHi ? 'मैनुअल घटना जोड़ें' : 'Add Historical Record'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Manual Single Event Form */}
      {showAddForm && activeTab === 'events' && (
        <form className="av-medini-workspace-card" onSubmit={handleManualAdd}>
          <strong>{isHi ? 'नया सत्यापन योग्य घटना रिकॉर्ड जोड़ें' : 'Record New Historical Event (Event UTC & Published UTC Separated)'}</strong>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
            <label style={{ fontSize: '12px' }}>
              Title *
              <input className="av-medini-input" style={{ width: '100%' }} required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
            </label>
            <label style={{ fontSize: '12px' }}>
              Category *
              <select className="av-medini-input" style={{ width: '100%' }} value={newCategory} onChange={(e) => setNewCategory(e.target.value as MediniEventCategory)}>
                {MEDINI_EVENT_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.labelEn}</option>
                ))}
              </select>
            </label>
            <label style={{ fontSize: '12px' }}>
              Country ISO2 / GLOBAL
              <input className="av-medini-input" style={{ width: '100%' }} value={newCountryId} onChange={(e) => setNewCountryId(e.target.value)} />
            </label>
            <label style={{ fontSize: '12px' }}>
              Location Name
              <input className="av-medini-input" style={{ width: '100%' }} value={newLocation} onChange={(e) => setNewLocation(e.target.value)} />
            </label>
            <label style={{ fontSize: '12px' }}>
              Event Occurrence Time (UTC ISO) *
              <input className="av-medini-input" style={{ width: '100%' }} required value={newEventUtc} onChange={(e) => setNewEventUtc(e.target.value)} />
            </label>
            <label style={{ fontSize: '12px' }}>
              Source Published Time (UTC ISO) *
              <input className="av-medini-input" style={{ width: '100%' }} required value={newPublishedUtc} onChange={(e) => setNewPublishedUtc(e.target.value)} />
            </label>
            <label style={{ fontSize: '12px' }}>
              Severity
              <select className="av-medini-input" style={{ width: '100%' }} value={newSeverity} onChange={(e) => setNewSeverity(e.target.value as MediniEventSeverity)}>
                <option value="low">low</option>
                <option value="moderate">moderate</option>
                <option value="high">high</option>
                <option value="critical">critical</option>
              </select>
            </label>
            <label style={{ fontSize: '12px' }}>
              Source Agency / Archive Name *
              <input className="av-medini-input" style={{ width: '100%' }} required value={newProviderName} onChange={(e) => setNewProviderName(e.target.value)} />
            </label>
          </div>
          <label style={{ fontSize: '12px' }}>
            Summary
            <textarea className="av-medini-input" style={{ width: '100%', minHeight: '64px' }} value={newSummary} onChange={(e) => setNewSummary(e.target.value)} />
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="submit" className="av-medini-pill">Save Deduplicated Record</button>
            <button type="button" className="av-medini-pill" onClick={() => setShowAddForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {/* Tab 1: Historical Events List */}
      {activeTab === 'events' && (
        <div className="av-medini-status-grid">
          {filteredEvents.map((evt) => {
            const catMeta = categoryMap.get(evt.category);
            const isEditing = editingEventId === evt.id;
            const showSky = expandedSkyEventId === evt.id;
            const evtMs = Date.parse(evt.eventStartUtc);
            const skySnap =
              showSky && Number.isFinite(evtMs)
                ? computeMediniSnapshot({
                    utcMs: evtMs,
                    latitude: evt.latitude ?? 28.6139,
                    longitude: evt.longitude ?? 77.209,
                    timezone: evt.timezoneId || 'UTC',
                    ayanamsha: 'lahiri',
                    nodeMode: 'mean',
                  })
                : null;
            const nearbyEclipses =
              showSky && Number.isFinite(evtMs)
                ? computeMediniEclipsesForYear({
                    year: new Date(evtMs).getUTCFullYear(),
                    latitude: evt.latitude ?? 28.6139,
                    longitude: evt.longitude ?? 77.209,
                    ayanamsha: 'lahiri',
                    nodeMode: 'mean',
                    offsetMinutes: 0,
                  }).filter((ec) => Math.abs(Date.parse(ec.peakUtcIso) - evtMs) <= 14 * 86_400_000)
                : [];

            return (
              <div key={evt.id} className="av-medini-info-box" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                  <strong>{evt.title}</strong>
                  <div style={{ display: 'flex', gap: '4px', alignItems: 'center', flexShrink: 0 }}>
                    <span className="av-medini-pill" style={{ fontSize: '10px' }}>
                      {evt.verificationStatus}
                    </span>
                    <button
                      type="button"
                      className="av-medini-pill"
                      style={{ fontSize: '10px' }}
                      title={isHi ? 'ज्योतिष आकाश व ग्रहण' : 'Sky & Eclipses'}
                      onClick={() => setExpandedSkyEventId(showSky ? null : evt.id)}
                    >
                      <Sparkles size={11} /> {isHi ? 'आकाश' : 'Sky'}
                    </button>
                    <button
                      type="button"
                      className="av-medini-pill"
                      style={{ fontSize: '10px' }}
                      title={isHi ? 'घटना संपादित करें' : 'Edit Event'}
                      onClick={() => {
                        setEditingEventId(evt.id);
                        setEditTitle(evt.title);
                        setEditCategory(evt.category);
                        setEditCountryId(evt.countryId);
                        setEditLocation(evt.locationName);
                        setEditEventUtc(evt.eventStartUtc);
                        setEditSeverity(evt.severity);
                        setEditStatus(evt.verificationStatus);
                        setEditSummary(evt.summary);
                      }}
                    >
                      <Edit3 size={11} />
                    </button>
                    <button
                      type="button"
                      className="av-medini-pill"
                      style={{ fontSize: '10px', color: '#fca5a5' }}
                      title={isHi ? 'घटना हटाएँ' : 'Delete Event'}
                      onClick={() => setEvents(deleteHistoricalEvent(evt.id))}
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>

                {isEditing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setEvents(
                        updateHistoricalEvent(evt.id, {
                          title: editTitle,
                          category: editCategory,
                          countryId: editCountryId,
                          locationName: editLocation,
                          eventStartUtc: editEventUtc,
                          severity: editSeverity,
                          verificationStatus: editStatus,
                          summary: editSummary,
                        }),
                      );
                      setEditingEventId(null);
                    }}
                    style={{ display: 'grid', gap: '6px', padding: '8px', borderRadius: '6px', background: 'rgba(15,23,42,0.35)' }}
                  >
                    <input className="av-medini-input" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required placeholder="Title" />
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '6px' }}>
                      <select className="av-medini-input" value={editCategory} onChange={(e) => setEditCategory(e.target.value as MediniEventCategory)}>
                        {MEDINI_EVENT_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>{c.labelEn}</option>
                        ))}
                      </select>
                      <input className="av-medini-input" value={editCountryId} onChange={(e) => setEditCountryId(e.target.value)} placeholder="Country ISO2" />
                      <input className="av-medini-input" value={editLocation} onChange={(e) => setEditLocation(e.target.value)} placeholder="Location" />
                      <input className="av-medini-input" value={editEventUtc} onChange={(e) => setEditEventUtc(e.target.value)} placeholder="UTC ISO" />
                      <select className="av-medini-input" value={editSeverity} onChange={(e) => setEditSeverity(e.target.value as MediniEventSeverity)}>
                        <option value="low">low</option>
                        <option value="moderate">moderate</option>
                        <option value="high">high</option>
                        <option value="critical">critical</option>
                      </select>
                      <select className="av-medini-input" value={editStatus} onChange={(e) => setEditStatus(e.target.value as MediniEventVerificationStatus)}>
                        <option value="verified">verified</option>
                        <option value="unverified">unverified</option>
                        <option value="disputed">disputed</option>
                      </select>
                    </div>
                    <textarea className="av-medini-input" value={editSummary} onChange={(e) => setEditSummary(e.target.value)} rows={2} />
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button type="submit" className="av-medini-pill">{isHi ? 'सहेजें' : 'Save Changes'}</button>
                      <button type="button" className="av-medini-pill" onClick={() => setEditingEventId(null)}>{isHi ? 'रद्द' : 'Cancel'}</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div style={{ fontSize: '11.5px', opacity: 0.85 }}>
                      <span>{isHi ? catMeta?.labelHi : catMeta?.labelEn}</span> ·{' '}
                      <strong>{evt.countryId}</strong> ({evt.locationName}) ·{' '}
                      <span>Severity: {evt.severity}</span>
                      {evt.numericValue !== undefined && (
                        <span> · <strong>{evt.numericValue} {evt.numericUnit}</strong></span>
                      )}
                    </div>
                    <p style={{ margin: 0, fontSize: '12px' }}>{evt.summary}</p>
                  </>
                )}

                {skySnap && (
                  <div style={{ fontSize: '11.5px', padding: '8px', borderRadius: '6px', background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.25)' }}>
                    <strong>{isHi ? 'लहिरी आकाश स्थिति (Event Time):' : 'Lahiri Sky Snapshot (Event Time):'}</strong>{' '}
                    Asc {skySnap.ascendantSignName} ·{' '}
                    {['Sun', 'Moon', 'Mars', 'Saturn'].map((pid) => {
                      const pl = skySnap.planets.find((x) => x.id === pid);
                      return pl ? `${pid} ${pl.signName} (${pl.nakshatraName}${pl.isRetrograde ? ', R' : ''})` : pid;
                    }).join(' | ')}
                    {nearbyEclipses.length > 0 && (
                      <div style={{ marginTop: '4px', color: '#fde047' }}>
                        <strong>{isHi ? '±14 दिन में ग्रहण:' : 'Nearby Eclipse (±14d):'}</strong>{' '}
                        {nearbyEclipses.map((ec) => `${ec.kind} (${ec.localDateDmy}, ${ec.signName})`).join(', ')}
                      </div>
                    )}
                  </div>
                )}

                <div style={{ fontSize: '11px', opacity: 0.78, borderTop: '1px solid rgba(148,163,184,0.2)', paddingTop: '6px' }}>
                  <div><strong>Event UTC:</strong> {evt.eventStartUtc} {evt.localTimeIso ? `| Local: ${evt.localTimeIso}` : ''}</div>
                  <div><strong>Published UTC:</strong> {evt.publishedAtUtc} | <strong>TZ:</strong> {evt.timezoneId}</div>
                  <div><strong>Dedupe Fingerprint:</strong> <code>{evt.dedupeFingerprint}</code></div>
                  <div>
                    <strong>Provenance Sources ({evt.sources.length}):</strong>{' '}
                    {evt.sources.map((s) => `${s.providerName}${s.externalRecordId ? ` [${s.externalRecordId}]` : ''}`).join(' ; ')}
                  </div>
                </div>
              </div>
            );
          })}
          {filteredEvents.length === 0 && (
            <div className="av-medini-info-box">
              {isHi ? 'वर्तमान फ़िल्टर से कोई ऐतिहासिक घटना नहीं मिली।' : 'No historical events match the current filters.'}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Scientific Indicators */}
      {activeTab === 'indicators' && (
        <div className="av-medini-workspace-card">
          <strong>{isHi ? 'वैज्ञानिक एवं आर्थिक संकेतक (World Bank / आधिकारिक श्रृंखला)' : 'Official Scientific & Macroeconomic Indicators'}</strong>
          <p style={{ fontSize: '12px', margin: 0, opacity: 0.8 }}>
            {isHi
              ? 'केवल वास्तविक आधिकारिक डेटा श्रृंखला (CPI मुद्रास्फीति, GDP वृद्धि, कृषि %)। ज्योतिष तुलना Phase 7 में की जाएगी।'
              : 'Raw verified empirical baseline series (CPI Inflation, GDP growth, Agriculture % GDP). Astrological hypothesis comparison runs in Phase 7.'}
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(148,163,184,0.35)' }}>
                  <th style={{ padding: '6px' }}>Country</th>
                  <th style={{ padding: '6px' }}>Year</th>
                  <th style={{ padding: '6px' }}>Indicator Code</th>
                  <th style={{ padding: '6px' }}>Indicator Name</th>
                  <th style={{ padding: '6px' }}>Value</th>
                  <th style={{ padding: '6px' }}>Provider</th>
                </tr>
              </thead>
              <tbody>
                {filteredIndicators.map((ind) => (
                  <tr key={ind.id} style={{ borderBottom: '1px solid rgba(148,163,184,0.16)' }}>
                    <td style={{ padding: '6px' }}>{ind.countryName} ({ind.countryId})</td>
                    <td style={{ padding: '6px' }}>{ind.year}</td>
                    <td style={{ padding: '6px' }}><code>{ind.indicatorCode}</code></td>
                    <td style={{ padding: '6px' }}>{ind.indicatorName}</td>
                    <td style={{ padding: '6px', fontWeight: 700 }}>{ind.value} {ind.unit}</td>
                    <td style={{ padding: '6px' }}>{ind.providerName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Validated CSV / JSON Batch Import */}
      {activeTab === 'import' && (
        <div className="av-medini-workspace-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <strong>
              <FileUp size={15} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
              {isHi ? 'सत्यापित CSV / JSON बैच इम्पोर्टर (IMD, RBI, MOSPI, WHO, ECI के लिए)' : 'Validated Batch Importer (CSV / JSON for IMD, RBI, MOSPI, WHO, ECI Downloads)'}
            </strong>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button type="button" className="av-medini-pill" onClick={() => setImportMode('csv')}>CSV Mode</button>
              <button type="button" className="av-medini-pill" onClick={() => setImportMode('json')}>JSON Mode</button>
              <button type="button" className="av-medini-pill" onClick={() => { setImportMode('csv'); setImportText(SAMPLE_CSV_TEMPLATE); }}>
                <Download size={12} /> Load CSV Sample
              </button>
            </div>
          </div>

          <textarea
            className="av-medini-input"
            style={{ width: '100%', minHeight: '160px', fontFamily: 'monospace', fontSize: '11.5px' }}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
          />
          <div>
            <button type="button" className="av-medini-pill" onClick={handleBatchImport}>
              Validate, Deduplicate & Ingest
            </button>
          </div>

          {lastIngestResult && (
            <div className="av-medini-info-box">
              <div>
                <strong>Ingest Summary:</strong> Inserted {lastIngestResult.insertedCount}, Deduplicated/Merged{' '}
                {lastIngestResult.mergedDuplicateCount}, Rejected {lastIngestResult.rejectedCount}.
              </div>
              {lastIngestResult.errors.length > 0 && (
                <ul style={{ margin: '6px 0 0 16px', fontSize: '11.5px' }}>
                  {lastIngestResult.errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: External Provider Policy */}
      {activeTab === 'providers' && (
        <div className="av-medini-workspace-card">
          <strong>
            <Database size={15} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
            {isHi ? 'शर्त-सम्मानजनक बाहरी डेटा प्रदाता रजिस्ट्री' : 'Terms-Respecting External Provider Registry'}
          </strong>
          <div className="av-medini-status-grid">
            {MEDINI_EXTERNAL_PROVIDERS.map((p) => (
              <div key={p.id} className="av-medini-info-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <strong>{p.name}</strong>
                  <span className="av-medini-pill" style={{ fontSize: '10px' }}>{p.availability}</span>
                </div>
                <div style={{ fontSize: '11.5px', marginTop: '4px' }}>{p.organization} · Auth: {p.authRequirement}</div>
                <p style={{ fontSize: '11.5px', margin: '4px 0' }}>{p.rateLimitNote}</p>
                <p style={{ fontSize: '11px', margin: 0, opacity: 0.78 }}>{p.termsNote}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
