import React, { useMemo, useState } from 'react';
import { CloudRain, RefreshCw, ShieldAlert, Sprout, Upload } from 'lucide-react';
import { evaluateWeatherAndAgricultureComparison } from '../comparison/mediniComparisonEngine';
import {
  computeMediniMeteorologyReport,
  lookupWinterToMonsoonMirrorDate,
  ROHINI_AVARODHAKA_DAYS,
} from '../classical/mediniMeteorologyEngine';
import {
  parseImdInputAuto,
  SAMPLE_IMD_CYCLONE_JSON,
  SAMPLE_IMD_RAINFALL_CSV,
} from '../intelligence/indiaOfficialConnectors';
import {
  analyzeVerifiedEventAstrology,
  loadAlertRules,
  loadIntelligenceEvents,
  loadTriggeredAlerts,
  mergeIntelligenceEvents,
  saveIntelligenceEvents,
  evaluateCustomAlertsForEvents,
} from '../intelligence/adaptiveMonitoringScheduler';
import { MediniComparisonWorkbench } from '../components/MediniComparisonWorkbench';
import { fetchWorldBankIndicator } from '../data-sources/scientificDataProviders';
import {
  loadHistoricalEvents,
  loadScientificIndicators,
  mergeAndPersistIndicators,
} from '../events/historicalEventStore';
import type { MediniSettings } from '../types';

interface MediniWeatherAgriComparisonViewProps {
  settings: MediniSettings;
  isHi: boolean;
}

export const MediniWeatherAgriComparisonView: React.FC<MediniWeatherAgriComparisonViewProps> = ({
  settings,
  isHi,
}) => {
  const [year, setYear] = useState<number>(settings.referenceEpochYear);
  const [events] = useState(() => loadHistoricalEvents());
  const [indicators, setIndicators] = useState(() => loadScientificIndicators());
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [winterDateIso, setWinterDateIso] = useState<string>(`${settings.referenceEpochYear}-02-04`);
  const [imdCsvInput, setImdCsvInput] = useState<string>(SAMPLE_IMD_RAINFALL_CSV);
  const [imdImportMsg, setImdImportMsg] = useState<string>('');

  const meteorology = useMemo(
    () =>
      computeMediniMeteorologyReport({
        year,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
        latitude: 28.6139,
        longitude: 77.209,
        timezone: 'Asia/Kolkata',
        offsetMinutes: 330,
      }),
    [year, settings.ayanamsa, settings.nodeMode],
  );

  const winterMirror = useMemo(
    () => lookupWinterToMonsoonMirrorDate(winterDateIso),
    [winterDateIso],
  );

  function handleImportImdCsv() {
    const parsed = parseImdInputAuto(imdCsvInput);
    if (parsed.indicators.length > 0) {
      const mergedInd = mergeAndPersistIndicators(parsed.indicators);
      setIndicators(mergedInd.indicators);
    }
    if (parsed.events.length > 0) {
      const analyzed = parsed.events.map((ev) =>
        analyzeVerifiedEventAstrology(ev, { ayanamsha: settings.ayanamsa, nodeMode: settings.nodeMode }),
      );
      const mergedEv = mergeIntelligenceEvents(loadIntelligenceEvents(), analyzed);
      saveIntelligenceEvents(mergedEv.events);
      evaluateCustomAlertsForEvents(mergedEv.events, loadAlertRules(), loadTriggeredAlerts());
    }
    setImdImportMsg(parsed.notes.join(' ') + (parsed.rejectedLines > 0 ? ` (${parsed.rejectedLines} skipped)` : ''));
  }

  const brief = useMemo(
    () =>
      evaluateWeatherAndAgricultureComparison({
        year,
        countryId: settings.selectedCountryId,
        settings,
        events,
        indicators,
      }),
    [year, settings, events, indicators],
  );

  async function handleRefreshAgriGdp() {
    setIsSyncing(true);
    setSyncMsg(null);
    const res = await fetchWorldBankIndicator({
      countryId: settings.selectedCountryId,
      indicatorCode: 'NV.AGR.TOTL.ZS',
      unit: '% GDP',
      perPage: 15,
    });
    setIsSyncing(false);
    if (res.ok) {
      const merged = mergeAndPersistIndicators(res.data);
      setIndicators(merged.indicators);
      setSyncMsg(`World Bank synced Agriculture % GDP (${merged.upserted} records) for ${settings.selectedCountryId}.`);
    } else {
      setSyncMsg(`World Bank API unavailable (${res.errorMessage}). Using locally stored climate & event baselines.`);
    }
  }

  return (
    <div className="av-medini-stack">
      <div className="av-medini-workspace-card">
        <div className="av-medini-workspace-badge">
          <Sprout size={14} />
          <span>{isHi ? 'मौसम, मानसून (आर्द्रा प्रवेश) व कृषि तुलना (IMD/NOAA बनाम संहिता)' : 'WEATHER, MONSOON (ARDRA PRAVESHA) & AGRICULTURE COMPARISON'}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
          <h1 className="av-medini-workspace-title" style={{ margin: 0 }}>
            {brief.countryName} ({brief.countryId}) · {year}
          </h1>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <label style={{ fontSize: '12px', fontWeight: 600 }}>
              {isHi ? 'वर्ष:' : 'Year:'}{' '}
              <input
                type="number"
                className="av-medini-input"
                style={{ width: '90px' }}
                min={1950}
                max={2050}
                value={year}
                onChange={(e) => setYear(Number(e.target.value) || settings.referenceEpochYear)}
              />
            </label>
            <button type="button" className="av-medini-pill" disabled={isSyncing} onClick={handleRefreshAgriGdp}>
              <RefreshCw size={12} /> {isHi ? 'कृषि % GDP सिंक' : 'Sync Agri % GDP'}
            </button>
          </div>
        </div>

        <div className="av-medini-info-box" style={{ borderColor: 'rgba(14, 165, 233, 0.4)', background: 'rgba(14, 165, 233, 0.08)' }}>
          <ShieldAlert size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
          {isHi
            ? 'परिचालन अस्वीकरण: आधिकारिक मौसम, चक्रवात व कृषि पूर्वानुमानों के लिए केवल IMD / NOAA एवं राष्ट्रीय मौसम विज्ञान एजेंसियाँ ही प्रामाणिक हैं। यहाँ आर्द्रा प्रवेश व शस्य-जातक नियम केवल ऐतिहासिक तुलनात्मक अध्ययन हेतु हैं।'
            : 'Operational Disclaimer: Official meteorological agencies (IMD, NOAA) remain the sole authority for operational weather warnings. Samhita Ardra Pravesha & Sasya-Jataka inputs are evaluated strictly as historical/research baselines.'}
        </div>

        {syncMsg && <div className="av-medini-info-box">{syncMsg}</div>}

        <div className="av-medini-status-grid">
          <div className="av-medini-info-box">
            <strong>{isHi ? 'स्तंभ 1: आर्द्रा प्रवेश व मेष संक्रांति (Brihat Samhita Ch. 21–24, 29)' : 'Layer A: Ardra Pravesha & Mesha Agricultural Signals (Brihat Samhita Ch. 21–24, 29)'}</strong>
            <div style={{ fontSize: '12px', marginTop: '6px', lineHeight: 1.6 }}>
              <div><strong>Ardra Sun Ingress (66°40′):</strong> {brief.ardraIngressUtc}</div>
              <div><strong>Ardra Lagna:</strong> {brief.ardraLagnaSign} · <strong>Moon Nakshatra:</strong> {brief.ardraMoonNakshatra}</div>
              <div><strong>Mesha Lagna:</strong> {brief.meshaLagnaSign} · <strong>Samvatsara:</strong> {brief.samvatsaraName} (Raja: {brief.rajaLord}, Mantri: {brief.mantriLord})</div>
              {brief.qualitativeSamhitaSignals.map((sig, i) => (
                <div key={i} style={{ marginTop: '4px' }}>• {sig}</div>
              ))}
              {brief.contradictorySamhitaSignals.map((sig, i) => (
                <div key={`c-${i}`} style={{ marginTop: '4px', color: '#b45309' }}>⚠ {sig}</div>
              ))}
            </div>
          </div>

          <div className="av-medini-info-box">
            <strong>{isHi ? 'स्तंभ 2: सत्यापित मौसम आपदा व कृषि डेटा' : 'Layer B: Verified Climate Hazards & Agricultural Baselines'}</strong>
            <div style={{ fontSize: '12px', marginTop: '6px', lineHeight: 1.6 }}>
              <div>
                <strong>Verified Weather / Flood / Drought / Cyclone Events ({brief.relevantWeatherAgriEvents.length}):</strong>
                {brief.relevantWeatherAgriEvents.slice(0, 5).map((evt) => (
                  <div key={evt.id}>• {evt.eventStartUtc.slice(0, 10)} ({evt.category}) — {evt.title}</div>
                ))}
                {brief.relevantWeatherAgriEvents.length === 0 && <div> No stored records for {brief.countryId}; import IMD/NOAA CSV or sync EONET.</div>}
              </div>
              {brief.agricultureGdpIndicators.length > 0 && (
                <div style={{ marginTop: '6px' }}>
                  <strong>Agriculture Value Added (% GDP):</strong>
                  {brief.agricultureGdpIndicators.slice(0, 4).map((ind) => (
                    <div key={ind.id}>{ind.year}: <strong>{ind.value}{ind.unit}</strong></div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Classical Future Point Mediniya Jyotish Astro-Meteorology (9 Megha, 12 Naga, 4 Stambha, Rohini Vasa & Sapta Nadi) */}
      <section className="av-medini-card">
        <h3>
          <CloudRain size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {isHi
            ? 'शास्त्रीय मौसम विज्ञान: नव-मेघ, द्वादश नाग, 4 स्तम्भ, रोहिणी वास व सप्त-नाड़ी चक्र'
            : 'Classical Astro-Meteorology: 9 Megha, 12 Naga, 4 Samvat Stambha, Rohini Vasa & Sapta Nadi'}
        </h3>
        <div className="av-medini-kpi-grid" style={{ marginTop: 10 }}>
          <div className="av-medini-kpi">
            <span>{isHi ? 'नव-मेघ (Megha)' : '9 Megha Rain Cloud'}</span>
            <strong>{isHi ? meteorology.megha.nameHi : meteorology.megha.nameEn}</strong>
            <small>{isHi ? meteorology.megha.rainfallHi : meteorology.megha.rainfallEn}</small>
          </div>
          <div className="av-medini-kpi">
            <span>{isHi ? 'द्वादश नाग (Naga)' : '12 Naga Moisture'}</span>
            <strong>{isHi ? meteorology.naga.nameHi : meteorology.naga.nameEn}</strong>
            <small>{isHi ? meteorology.naga.effectHi : meteorology.naga.effectEn}</small>
          </div>
          <div className="av-medini-kpi">
            <span>{isHi ? 'रोहिणी वास (समुद्र चक्र)' : 'Rohini Vasa (Samudra Chakra)'}</span>
            <strong>{isHi ? meteorology.rohiniVasa.vasaLocationHi : meteorology.rohiniVasa.vasaLocation}</strong>
            <small>Samaya: {meteorology.rohiniVasa.samayaVasa} · {isHi ? meteorology.rohiniVasa.rainForecastHi : meteorology.rohiniVasa.rainForecastEn}</small>
          </div>
          <div className="av-medini-kpi">
            <span>{isHi ? 'संवत् स्तम्भ (4 स्तम्भ)' : '4 Samvat Stambhas'}</span>
            <strong>{meteorology.activeStambhaCount} / 4 Active</strong>
            <small>{meteorology.stambhas.map((s) => `${s.id.toUpperCase()}: ${s.overlapPct}%`).join(' · ')}</small>
          </div>
        </div>

        <div className="av-medini-two-col" style={{ marginTop: 12 }}>
          <div className="av-medini-table-wrap">
            <strong style={{ fontSize: 12.5 }}>{isHi ? 'आर्द्रा प्रवेश सप्तनाड़ी व त्रिनाड़ी विश्लेषण' : 'Sapta Nadi & Tri-Nadi Chakra (at Ardra Pravesha)'}</strong>
            <table className="av-medini-table" style={{ marginTop: 6 }}>
              <thead>
                <tr>
                  <th>{isHi ? 'नाड़ी (स्वामी)' : 'Nadi (Lord)'}</th>
                  <th>{isHi ? '4 नक्षत्र' : '4 Stars'}</th>
                  <th>{isHi ? 'ग्रह व फल' : 'Planets & Weather'}</th>
                </tr>
              </thead>
              <tbody>
                {meteorology.saptaNadiAtArdra.map((row) => (
                  <tr key={row.nadi}>
                    <td><strong>{isHi ? row.nadiHi : row.nadi}</strong> ({row.ruler})</td>
                    <td style={{ fontSize: 11 }}>{row.nakshatras.join(', ')}</td>
                    <td style={{ fontSize: 11.5 }}>
                      {row.occupants.length > 0 ? `[${row.occupants.join(',')}] · ` : ''}
                      {isHi ? row.weatherSignalHi : row.weatherSignalEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="av-medini-muted" style={{ fontSize: 11.5, marginTop: 6 }}>
              <strong>Tri-Nadi:</strong> {isHi ? meteorology.triNadiAtArdra.interpretationHi : meteorology.triNadiAtArdra.interpretationEn}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ padding: 10, borderRadius: 10, border: '1px solid var(--border, #e2e8f0)' }}>
              <strong style={{ fontSize: 12.5 }}>
                {isHi ? 'वर्षा विज्ञान सारणी (शीत वर्षा → ग्रीष्म/मानसून प्रतिबिंब)' : '6-Month Winter-to-Monsoon Mirror Table & Rohini Blockage'}
              </strong>
              <div className="av-medini-filter-row" style={{ marginTop: 6 }}>
                <label className="av-medini-field-inline">
                  <span>{isHi ? 'शीत वर्षा तिथि:' : 'Winter Rain Date (Dec 12–Apr 30):'}</span>
                  <input
                    type="date"
                    value={winterDateIso}
                    onChange={(e) => setWinterDateIso(e.target.value)}
                    style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--border, #cbd5e1)' }}
                  />
                </label>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#0f766e' }}>
                  → Monsoon Echo: {winterMirror.monsoonEchoDateIso || '—'}
                </span>
              </div>
              <div style={{ fontSize: 11.5, marginTop: 6 }}>
                <strong>Rohini Avarodhaka (May 25–Jun 6 Blockage Days):</strong>{' '}
                {ROHINI_AVARODHAKA_DAYS.slice(0, 7).map((d) => `${d.dayLabel}: ${d.blockageDays}d`).join(' · ')}
              </div>
            </div>

            <div style={{ padding: 10, borderRadius: 10, border: '1px solid var(--border, #e2e8f0)' }}>
              <strong style={{ fontSize: 12.5 }}>
                <Upload size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                {isHi ? 'आधिकारिक IMD उप-मंडल वर्षा CSV आयात (IMD Connector)' : 'Official IMD Subdivision Rainfall CSV Importer'}
              </strong>
              <textarea
                rows={4}
                value={imdCsvInput}
                onChange={(e) => setImdCsvInput(e.target.value)}
                style={{ width: '100%', marginTop: 6, fontSize: 11.5, fontFamily: 'monospace', padding: 6, borderRadius: 6, border: '1px solid var(--border, #cbd5e1)' }}
              />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 6 }}>
                <button type="button" className="av-medini-btn-primary" onClick={handleImportImdCsv}>
                  {isHi ? 'IMD CSV / JSON आयात करें' : 'Import Official IMD CSV / JSON'}
                </button>
                <button
                  type="button"
                  className="av-medini-pill"
                  onClick={() => setImdCsvInput(SAMPLE_IMD_CYCLONE_JSON)}
                >
                  {isHi ? 'चक्रवात JSON टेम्पलेट लोड करें' : 'Load Cyclone JSON Sample'}
                </button>
                {imdImportMsg && <span style={{ fontSize: 11.5, color: '#0f766e', fontWeight: 600 }}>{imdImportMsg}</span>}
              </div>
            </div>
          </div>
        </div>
      </section>

      <MediniComparisonWorkbench
        metrics={brief.comparisonMetrics}
        events={events}
        indicators={indicators}
        settings={settings}
        countryId={brief.countryId}
        defaultCategories={['floods', 'droughts', 'cyclones', 'weather_events', 'agriculture']}
        isHi={isHi}
      />
    </div>
  );
};
