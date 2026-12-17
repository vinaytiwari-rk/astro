import React, { useMemo, useState } from 'react';
import { RefreshCw, Scale, TrendingUp, Upload } from 'lucide-react';
import { evaluateEconomyAndArghaComparison } from '../comparison/mediniComparisonEngine';
import { evaluateArghaAndTejiMandi } from '../classical/mediniArghaTejiMandiEngine';
import { MediniYearControl } from '../components/MediniYearControl';
import {
  parseRbiMospiInputAuto,
  SAMPLE_RBI_MOSPI_CSV,
} from '../intelligence/indiaOfficialConnectors';
import { computeGuruShaniSynodicStatus } from '../classical/liveTopicalMundaneEngine';
import { computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';
import { compute7DayTejiMandiCalendar } from '../../utils/dailyAlertsAndCache';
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
  const [rbiCsvInput, setRbiCsvInput] = useState<string>(SAMPLE_RBI_MOSPI_CSV);
  const [rbiImportMsg, setRbiImportMsg] = useState<string>('');

  const arghaTejiMandi = useMemo(
    () =>
      evaluateArghaAndTejiMandi({
        year,
        targetUtcMs: Date.UTC(year, 3, 14, 12, 0, 0),
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
        latitude: 28.6139,
        longitude: 77.209,
        timezone: 'Asia/Kolkata',
        offsetMinutes: 330,
      }),
    [year, settings.ayanamsa, settings.nodeMode],
  );

  function handleImportRbiCsv() {
    const parsed = parseRbiMospiInputAuto(rbiCsvInput);
    if (parsed.indicators.length > 0) {
      const merged = mergeAndPersistIndicators(parsed.indicators);
      setIndicators(merged.indicators);
    }
    setRbiImportMsg(parsed.notes.join(' ') + (parsed.rejectedLines > 0 ? ` (${parsed.rejectedLines} skipped)` : ''));
  }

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
              <MediniYearControl year={year} onChangeYear={setYear} isHi={isHi} />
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

      {/* Classical Future Point Mediniya Jyotish Argha: Sasya Jataka + Velocity-Aware SBC Teji-Mandi & RBI Importer */}
      <section className="av-medini-card">
        <h3>
          <Scale size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {isHi
            ? 'अर्घ-कांड: शरद्/ग्रीष्म सस्य जातक, 15/30/45 मुहूर्ती संक्रांति व सर्वतोभद्र तेजी-मंदी (28 नक्षत्र)'
            : 'Argha-Kanda: Sharad & Grishma Sasya Jataka, Muhurti Sankranti & Sarvatobhadra Teji-Mandi'}
        </h3>

        <div className="av-medini-kpi-grid" style={{ marginTop: 10 }}>
          <div className="av-medini-kpi">
            <span>{isHi ? arghaTejiMandi.sharadSasya.titleHi : arghaTejiMandi.sharadSasya.titleEn}</span>
            <strong>{arghaTejiMandi.sharadSasya.priceBiasEn}</strong>
            <small>{arghaTejiMandi.sharadSasya.localDateDmy} · {arghaTejiMandi.sharadSasya.lagnaSignName} Lagna</small>
          </div>
          <div className="av-medini-kpi">
            <span>{isHi ? arghaTejiMandi.grishmaSasya.titleHi : arghaTejiMandi.grishmaSasya.titleEn}</span>
            <strong>{arghaTejiMandi.grishmaSasya.priceBiasEn}</strong>
            <small>{arghaTejiMandi.grishmaSasya.localDateDmy} · {arghaTejiMandi.grishmaSasya.lagnaSignName} Lagna</small>
          </div>
          <div className="av-medini-kpi">
            <span>{isHi ? 'मेष संक्रांति मुहूर्ती वर्गीकरण' : 'Mesha Sankranti Muhurti'}</span>
            <strong>{arghaTejiMandi.meshaMuhurti.muhurtiClass.replace(/_/g, ' ').toUpperCase()}</strong>
            <small>{arghaTejiMandi.meshaMuhurti.moonNakshatra} · {isHi ? arghaTejiMandi.meshaMuhurti.effectHi : arghaTejiMandi.meshaMuhurti.effectEn}</small>
          </div>
        </div>

        <div className="av-medini-two-col" style={{ marginTop: 12 }}>
          <div className="av-medini-table-wrap">
            <strong style={{ fontSize: 12.5 }}>{isHi ? 'सर्वतोभद्र गति-वेध वस्तु संकेत (तेजी vs मंदी)' : 'Velocity-Aware Sarvatobhadra Commodity Vedha (28 Stars)'}</strong>
            <table className="av-medini-table" style={{ marginTop: 6 }}>
              <thead>
                <tr>
                  <th>{isHi ? 'नक्षत्र (वस्तु वर्ग)' : 'Nakshatra (Commodities)'}</th>
                  <th>{isHi ? 'वेध ग्रह (गति)' : 'Vedha Planets & Motion'}</th>
                  <th>{isHi ? 'संकेत' : 'Bias'}</th>
                </tr>
              </thead>
              <tbody>
                {arghaTejiMandi.sbcCommoditySignals.slice(0, 8).map((sig) => (
                  <tr key={sig.targetNak28}>
                    <td>
                      <strong>{sig.targetNak28}</strong>
                      <div className="av-medini-muted" style={{ fontSize: 11 }}>{isHi ? sig.commoditySectorHi : sig.commoditySectorEn}</div>
                    </td>
                    <td style={{ fontSize: 11 }}>
                      {sig.vedhaSources.map((v) => `${v.planet} (${v.vedhaType.split('_')[0]})`).join(', ')}
                    </td>
                    <td>
                      <span
                        className="av-medini-pill"
                        style={{
                          fontSize: 10.5,
                          background:
                            sig.netBias === 'teji_bullish_up'
                              ? 'rgba(220,38,38,0.12)'
                              : sig.netBias === 'mandi_bearish_down'
                                ? 'rgba(212, 160, 23, 0.18)'
                                : 'rgba(100,116,139,0.12)',
                          color:
                            sig.netBias === 'teji_bullish_up'
                              ? '#b91c1c'
                              : sig.netBias === 'mandi_bearish_down'
                                ? '#78350F'
                                : '#475569',
                        }}
                      >
                        {sig.netBias === 'teji_bullish_up' ? 'TEJI (Up)' : sig.netBias === 'mandi_bearish_down' ? 'MANDI (Soft)' : 'MIXED'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <details style={{ padding: 10, borderRadius: 10, border: '1px solid var(--border, #e2e8f0)' }}>
            <summary style={{ fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>
              <TrendingUp size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {isHi ? '7-दिवसीय बाज़ार तेजी-मंदी कैलेंडर (Teji–Mandi Trigger Calendar)' : '7-Day Market & Commodity Teji–Mandi Trigger Calendar'}
            </summary>
            <div className="av-medini-table-wrap" style={{ marginTop: 8 }}>
              <table className="av-medini-table">
                <thead>
                  <tr>
                    <th>{isHi ? 'तिथि / वार' : 'Date / Day'}</th>
                    <th>{isHi ? 'चंद्र नक्षत्र' : 'Moon Nakshatra'}</th>
                    <th>{isHi ? 'तेजी / मंदी रुख' : 'Bias'}</th>
                    <th>{isHi ? 'प्रमुख कमोडिटी क्षेत्र' : 'Sector Focus'}</th>
                  </tr>
                </thead>
                <tbody>
                  {compute7DayTejiMandiCalendar({
                    startUtcMs: Date.now(),
                    latitude: 28.6139,
                    longitude: 77.209,
                    timezone: 'Asia/Kolkata',
                    offsetMinutes: 330,
                    ayanamsa: settings.ayanamsa,
                    nodeMode: settings.nodeMode,
                  }).map((row) => (
                    <tr key={row.dateIso}>
                      <td><strong>{row.dateIso}</strong> ({row.weekdayName})</td>
                      <td>{row.moonNakshatra}{row.mercuryRetro ? ' · Merc(R)' : ''}</td>
                      <td><strong>{row.bias}</strong></td>
                      <td style={{ fontSize: 12 }}>{row.sectorsNoteEn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>

          <details style={{ padding: 10, borderRadius: 10, border: '1px solid var(--border, #e2e8f0)' }}>
            <summary style={{ fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>
              <Upload size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {isHi ? 'उन्नत: आधिकारिक RBI DBIE / MOSPI आर्थिक CSV आयात' : 'Advanced: Import Official RBI DBIE & MOSPI Macro CSV'}
            </summary>
            <p className="av-medini-muted" style={{ fontSize: 11.5, marginTop: 6 }}>
              {arghaTejiMandi.disclaimerEn}
            </p>
            <textarea
              rows={4}
              value={rbiCsvInput}
              onChange={(e) => setRbiCsvInput(e.target.value)}
              style={{ width: '100%', marginTop: 6, fontSize: 11.5, fontFamily: 'monospace', padding: 6, borderRadius: 6, border: '1px solid var(--border, #cbd5e1)' }}
            />
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 6 }}>
              <button type="button" className="av-medini-btn-primary" onClick={handleImportRbiCsv}>
                {isHi ? 'RBI / MOSPI CSV आयात करें' : 'Import Official RBI/MOSPI CSV'}
              </button>
              {rbiImportMsg && <span style={{ fontSize: 11.5, color: '#78350F', fontWeight: 600 }}>{rbiImportMsg}</span>}
            </div>
          </details>
        </div>
      </section>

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
