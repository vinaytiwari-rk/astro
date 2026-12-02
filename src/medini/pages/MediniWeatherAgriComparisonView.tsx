import React, { useMemo, useState } from 'react';
import { RefreshCw, ShieldAlert, Sprout } from 'lucide-react';
import { evaluateWeatherAndAgricultureComparison } from '../comparison/mediniComparisonEngine';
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
