import React, { useMemo, useState } from 'react';
import { RefreshCw, TrendingUp } from 'lucide-react';
import { evaluateEconomyAndArghaComparison } from '../comparison/mediniComparisonEngine';
import { computeGuruShaniSynodicStatus } from '../classical/liveTopicalMundaneEngine';
import { computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';
import { MediniComparisonWorkbench } from '../components/MediniComparisonWorkbench';
import {
  WORLD_BANK_MEDINI_INDICATORS,
  fetchWorldBankIndicator,
} from '../data-sources/scientificDataProviders';
import {
  loadHistoricalEvents,
  loadScientificIndicators,
  mergeAndPersistIndicators,
} from '../events/historicalEventStore';
import type { MediniSettings } from '../types';

interface MediniEconomyComparisonViewProps {
  settings: MediniSettings;
  isHi: boolean;
}

export const MediniEconomyComparisonView: React.FC<MediniEconomyComparisonViewProps> = ({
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
      evaluateEconomyAndArghaComparison({
        year,
        countryId: settings.selectedCountryId,
        settings,
        events,
        indicators,
      }),
    [year, settings, events, indicators],
  );

  const guruShani = useMemo(() => {
    const snap = computeMediniSnapshot({
      utcMs: Date.UTC(year, 3, 14, 12, 0, 0),
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'UTC',
      utcOffsetMinutes: 0,
      ayanamsha: settings.ayanamsa,
      nodeMode: settings.nodeMode,
    });
    return computeGuruShaniSynodicStatus(snap);
  }, [year, settings]);

  async function handleRefreshMacro() {
    setIsSyncing(true);
    setSyncMsg(null);
    const collected = [];
    let firstErr: string | null = null;
    for (const item of WORLD_BANK_MEDINI_INDICATORS.slice(0, 2)) {
      const res = await fetchWorldBankIndicator({
        countryId: settings.selectedCountryId,
        indicatorCode: item.code,
        unit: item.unit,
        perPage: 15,
      });
      if (res.ok) collected.push(...res.data);
      else if (!firstErr) firstErr = res.errorMessage ?? 'unavailable';
    }
    setIsSyncing(false);
    if (collected.length > 0) {
      const merged = mergeAndPersistIndicators(collected);
      setIndicators(merged.indicators);
      setSyncMsg(`World Bank synced ${merged.upserted} macro series points for ${settings.selectedCountryId}.`);
    } else {
      setSyncMsg(`World Bank API unavailable (${firstErr}). Using stored empirical snapshots.`);
    }
  }

  return (
    <div className="av-medini-stack">
      <div className="av-medini-workspace-card">
        <div className="av-medini-workspace-badge">
          <TrendingUp size={14} />
          <span>{isHi ? 'अर्थव्यवस्था, वस्तु मूल्य (अर्घ-कांड) व मैक्रो तुलना' : 'ECONOMY, COMMODITIES (ARGHA-KANDA) & MACRO COMPARISON'}</span>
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
            <button type="button" className="av-medini-pill" disabled={isSyncing} onClick={handleRefreshMacro}>
              <RefreshCw size={12} /> {isHi ? 'World Bank डेटा लाएँ' : 'Sync World Bank CPI/GDP'}
            </button>
          </div>
        </div>

        {syncMsg && <div className="av-medini-info-box">{syncMsg}</div>}

        {/* Separated Classical vs Empirical Columns */}
        <div className="av-medini-status-grid">
          <div className="av-medini-info-box">
            <strong>{isHi ? 'स्तंभ 1: शास्त्रीय अर्घ-कांड व संक्रांति संकेत (Brihat Samhita Ch. 42)' : 'Layer A: Classical Argha-Kanda & Mesha Frame (Brihat Samhita Ch. 42)'}</strong>
            <div style={{ fontSize: '12px', marginTop: '6px', lineHeight: 1.65 }}>
              <div><strong>Samvatsara:</strong> {brief.samvatsaraName} · Raja: {brief.rajaLord} · Mantri: {brief.mantriLord}</div>
              <div><strong>Mesha Sankranti Lagna:</strong> {brief.meshaLagnaSign}</div>
              <div><strong>2nd House (Treasury / Trade):</strong> {brief.treasurySecondHouseSign} (Lord: {brief.treasurySecondLord})</div>
              <div><strong>11th House (Gains / Supply):</strong> {brief.gainsEleventhHouseSign} (Lord: {brief.gainsEleventhLord})</div>
              <div><strong>Guru–Shani Cycle:</strong> {guruShani.angularSeparationDeg}° ({guruShani.cycleProgressPct}% · {isHi ? guruShani.phaseLabelHi : guruShani.phaseLabelEn})</div>
              <div><strong>Classical Sectors:</strong> Gold (Sun/Jup) · Grains (Jupiter in {guruShani.jupiterSign}) · Crude/Metals (Saturn in {guruShani.saturnSign}{guruShani.saturnRetrograde ? ' R' : ''}) · Silver (Moon/Venus)</div>
              <div><strong>BS-ARGHA-01 Audit:</strong> {brief.arghaRuleEvalSummary}</div>
            </div>
          </div>

          <div className="av-medini-info-box">
            <strong>{isHi ? 'स्तंभ 2: वास्तविक आर्थिक व ऐतिहासिक रिकॉर्ड' : 'Layer B: Official Macro Indicators & Historical Shocks'}</strong>
            <div style={{ fontSize: '12px', marginTop: '6px', lineHeight: 1.6 }}>
              <div>
                <strong>Stored CPI / GDP Indicators ({brief.relevantIndicators.length}):</strong>
                {brief.relevantIndicators.slice(0, 4).map((ind) => (
                  <div key={ind.id}>
                    {ind.year}: <code>{ind.indicatorCode}</code> = <strong>{ind.value}{ind.unit}</strong> ({ind.providerName})
                  </div>
                ))}
                {brief.relevantIndicators.length === 0 && <div> No indicators stored yet for {brief.countryId}.</div>}
              </div>
              <div style={{ marginTop: '6px' }}>
                <strong>Economic Crises / Inflation Records ({brief.relevantEconomicEvents.length}):</strong>
                {brief.relevantEconomicEvents.slice(0, 3).map((evt) => (
                  <div key={evt.id}>• {evt.eventStartUtc.slice(0, 10)} — {evt.title}</div>
                ))}
              </div>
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
        defaultCategories={['economic_crises', 'inflation', 'currency_changes']}
        isHi={isHi}
      />
    </div>
  );
};
