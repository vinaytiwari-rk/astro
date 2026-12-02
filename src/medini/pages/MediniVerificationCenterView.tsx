import React, { useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, Download, FileText, Printer, ShieldAlert } from 'lucide-react';
import { evaluateMediniClassicalRules } from '../classical/mediniRuleEngine';
import type { AstroTriggerKey } from '../comparison/mediniComparisonEngine';
import { loadHistoricalEvents, loadScientificIndicators } from '../events/historicalEventStore';
import type { MediniEventCategory } from '../events/historicalEventTypes';
import {
  loadBacktestHistory,
  runMediniChronologicalBacktest,
  saveBacktestRun,
  type MediniBacktestRun,
} from '../forecasts/mediniBacktestEngine';
import {
  loadPublishedForecasts,
  loadVerificationRecords,
  summarizeVerificationLedger,
  verifyForecastSnapshotIntegrity,
} from '../forecasts/mediniForecastStore';
import type { MediniVerificationOutcome } from '../forecasts/mediniForecastTypes';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import {
  buildMediniBacktestsCsv,
  buildMediniForecastsAndVerificationsCsv,
  buildMediniJsonBundle,
  buildMediniMarkdownReport,
  printMediniPublicationReport,
  triggerTextDownload,
} from '../reports/mediniReportExporter';
import type { ClassicalSamhitaRule, MediniSettings } from '../types';

interface MediniVerificationCenterViewProps {
  settings: MediniSettings;
  experimentalRules?: ClassicalSamhitaRule[];
  isHi: boolean;
}

const DOMAIN_PRESETS: ReadonlyArray<{
  id: string;
  labelEn: string;
  categories: MediniEventCategory[];
  indicatorCode?: string;
  indicatorThreshold?: number;
}> = [
  { id: 'seismic_hazards', labelEn: 'Seismic & Geophysical (Earthquakes / Cyclones / Floods)', categories: ['earthquakes', 'cyclones', 'floods', 'natural_disasters'] },
  { id: 'macro_inflation', labelEn: 'Economic Crises & CPI Inflation', categories: ['economic_crises', 'inflation', 'currency_changes'], indicatorCode: 'FP.CPI.TOTL.ZG', indicatorThreshold: 6.5 },
  { id: 'weather_agri', labelEn: 'Monsoon Droughts & Extreme Weather', categories: ['droughts', 'floods', 'cyclones', 'weather_events'] },
];

function pct(val: number | null): string {
  return val === null ? 'N/A' : `${(val * 100).toFixed(1)}%`;
}

export const MediniVerificationCenterView: React.FC<MediniVerificationCenterViewProps> = ({
  settings,
  experimentalRules,
  isHi,
}) => {
  const [activeTab, setActiveTab] = useState<'scorecard' | 'backtests' | 'reports'>('scorecard');
  const [outcomeFilter, setOutcomeFilter] = useState<MediniVerificationOutcome | 'all'>('all');

  const forecasts = useMemo(() => loadPublishedForecasts(), []);
  const verifications = useMemo(() => loadVerificationRecords(), []);
  const events = useMemo(() => loadHistoricalEvents(), []);
  const indicators = useMemo(() => loadScientificIndicators(), []);

  const [backtests, setBacktests] = useState<MediniBacktestRun[]>(() => loadBacktestHistory());

  // Backtest config state
  const [btName, setBtName] = useState('Chronological Out-of-Sample Audit');
  const [btCountry, setBtCountry] = useState(settings.selectedCountryId || 'IN');
  const [btTrigger, setBtTrigger] = useState<AstroTriggerKey>('visible_or_global_eclipse');
  const [btDomainId, setBtDomainId] = useState('seismic_hazards');
  const [trainStart, setTrainStart] = useState(2014);
  const [trainEnd, setTrainEnd] = useState(2020);
  const [testStart, setTestStart] = useState(2021);
  const [testEnd, setTestEnd] = useState(2026);
  const [btError, setBtError] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const ledgerStats = useMemo(() => summarizeVerificationLedger(verifications), [verifications]);

  const filteredVerifications = useMemo(
    () =>
      outcomeFilter === 'all'
        ? verifications
        : verifications.filter((v) => v.outcome === outcomeFilter),
    [verifications, outcomeFilter],
  );

  const ruleAudit = useMemo(() => {
    if (activeTab !== 'reports') return undefined;
    return evaluateMediniClassicalRules({
      year: settings.referenceEpochYear,
      settings,
      customRules: experimentalRules,
    });
  }, [activeTab, settings, experimentalRules]);

  const reportContext = useMemo(
    () => ({
      title: `AV Medini Mundane Research Dossier — ${settings.selectedCountryId} (${settings.referenceEpochYear})`,
      countryId: settings.selectedCountryId,
      year: settings.referenceEpochYear,
      settings,
      ruleAudit,
      forecasts,
      verifications,
      backtests,
    }),
    [settings, ruleAudit, forecasts, verifications, backtests],
  );

  const markdownPreview = useMemo(
    () => (activeTab === 'reports' ? buildMediniMarkdownReport(reportContext) : ''),
    [activeTab, reportContext],
  );

  function handleRunBacktest(e: React.FormEvent) {
    e.preventDefault();
    setBtError(null);
    const domain = DOMAIN_PRESETS.find((d) => d.id === btDomainId) ?? DOMAIN_PRESETS[0];
    try {
      const run = runMediniChronologicalBacktest({
        name: btName,
        triggerKey: btTrigger,
        triggerLabel: btTrigger,
        targetCategories: domain.categories,
        countryId: btCountry,
        trainStartYear: trainStart,
        trainEndYear: trainEnd,
        testStartYear: testStart,
        testEndYear: testEnd,
        settings: { ...settings, selectedCountryId: btCountry },
        events,
        indicators,
        indicatorCode: domain.indicatorCode,
        indicatorThreshold: domain.indicatorThreshold,
      });
      setBacktests(saveBacktestRun(run));
    } catch (err) {
      setBtError(err instanceof Error ? err.message : 'Backtest configuration rejected.');
    }
  }

  async function handlePrintPdf() {
    setExportNotice(null);
    const res = await printMediniPublicationReport(reportContext.title);
    if (!res.ok) {
      setExportNotice(`Print unavailable (${res.error || res.method}); use Markdown / CSV / JSON downloads below.`);
    } else {
      setExportNotice(`Print / PDF dialog dispatched via ${res.method}.`);
    }
  }

  return (
    <div className="av-medini-stack">
      {/* Header Card */}
      <div className="av-medini-workspace-card">
        <div className="av-medini-workspace-badge">
          <BarChart3 size={14} />
          <span>{isHi ? 'भविष्यवाणी सत्यापन, बैकटेस्ट व प्रकाशन रिपोर्ट केंद्र (Phase 9)' : 'PREDICTION VERIFICATION, OUT-OF-SAMPLE BACKTESTS & PUBLICATION REPORTS (PHASE 9)'}</span>
        </div>
        <h1 className="av-medini-workspace-title">
          {isHi
            ? 'निष्पक्ष परिणाम सत्यापन, वॉक-फॉरवर्ड बैकटेस्ट एवं शोध प्रकाशन'
            : 'Objective Outcome Ledger, Leak-Free Backtesting & Publication Studio'}
        </h1>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          {(
            [
              { id: 'scorecard', label: isHi ? `सत्यापन बही (${verifications.length})` : `Verification Scorecard (${verifications.length})` },
              { id: 'backtests', label: isHi ? `आउट-ऑफ-सैंपल बैकटेस्ट (${backtests.length})` : `Chronological Backtester (${backtests.length})` },
              { id: 'reports', label: isHi ? 'प्रकाशन रिपोर्ट व PDF/CSV निर्यात' : 'Publication Reports & PDF/MD/CSV/JSON' },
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

          <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px' }}>
            <button type="button" className="av-medini-pill" onClick={() => void handlePrintPdf()}>
              <Printer size={12} /> {isHi ? 'प्रिंट / PDF सहेजें' : 'Print / Save PDF'}
            </button>
          </div>
        </div>

        {exportNotice && (
          <div className="av-medini-info-box">
            <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
            <span>{exportNotice}</span>
          </div>
        )}
      </div>

      {/* Tab 1: Outcome Verification Scorecard */}
      {activeTab === 'scorecard' && (
        <div className="av-medini-workspace-card">
          <div className="av-medini-status-grid">
            <div className="av-medini-info-box">
              <strong>{isHi ? 'निष्पक्ष परिणाम वर्गीकरण' : 'Outcome Classification Ledger'}</strong>
              <div style={{ fontSize: '12px', marginTop: '6px', lineHeight: 1.65 }}>
                <div><strong>Match:</strong> {ledgerStats.matchCount} · <strong>Partial Match:</strong> {ledgerStats.partialCount}</div>
                <div><strong>Miss:</strong> {ledgerStats.missCount} · <strong>False Positive:</strong> {ledgerStats.falsePositiveCount}</div>
                <div><strong>Inconclusive:</strong> {ledgerStats.inconclusiveCount} · <strong>Decided Total:</strong> {ledgerStats.decidedCount}</div>
              </div>
            </div>

            <div className="av-medini-info-box">
              <strong>{isHi ? 'सांख्यिकीय सीमा व अखंडता' : 'Statistical Honesty & Immutability Check'}</strong>
              <p style={{ fontSize: '12px', margin: '6px 0' }}>{ledgerStats.smallSampleDisclosure}</p>
              <div style={{ fontSize: '11.5px', opacity: 0.85 }}>
                Published Snapshots: <strong>{forecasts.length}</strong> (All verified against SHA/FNV-1a hash:{' '}
                <strong>{forecasts.filter((f) => verifyForecastSnapshotIntegrity(f)).length}/{forecasts.length} intact</strong>)
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <label style={{ fontSize: '12px', fontWeight: 600 }}>
              {isHi ? 'परिणाम फ़िल्टर:' : 'Filter Outcomes:'}{' '}
              <select className="av-medini-input" value={outcomeFilter} onChange={(e) => setOutcomeFilter(e.target.value as MediniVerificationOutcome | 'all')}>
                <option value="all">all</option>
                <option value="match">match</option>
                <option value="partial_match">partial_match</option>
                <option value="miss">miss</option>
                <option value="false_positive">false_positive</option>
                <option value="inconclusive">inconclusive</option>
              </select>
            </label>
          </div>

          {filteredVerifications.length === 0 ? (
            <div className="av-medini-info-box">
              {isHi
                ? 'अभी कोई सत्यापन रिकॉर्ड दर्ज नहीं है। "Annual & Monthly Forecast" अनुभाग में प्रकाशित स्नैपशॉट पर परिणाम दर्ज करें।'
                : 'No outcome verifications recorded yet. Record post-window outcomes directly on locked snapshots in Annual & Monthly Forecast.'}
            </div>
          ) : (
            <div className="av-medini-status-grid">
              {filteredVerifications.map((v) => (
                <div key={v.verificationId} className="av-medini-info-box">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <code>{v.forecastId}</code>
                    <span className="av-medini-pill" style={{ fontSize: '10px' }}>{v.outcome}</span>
                  </div>
                  <p style={{ fontSize: '12px', margin: '6px 0' }}>{v.reviewNotes}</p>
                  <div style={{ fontSize: '11px', opacity: 0.78 }}>
                    Reviewer: {v.reviewer} · {v.verifiedAtUtc}
                    {v.matchedEventTitle ? ` · Linked Event: ${v.matchedEventTitle}` : ''}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Leak-Free Chronological Backtester */}
      {activeTab === 'backtests' && (
        <div className="av-medini-workspace-card">
          <form onSubmit={handleRunBacktest} className="av-medini-stack">
            <strong>{isHi ? 'लीक-मुक्त क्रोनोलॉजिकल वॉक-फॉरवर्ड बैकटेस्ट कॉन्फ़िगरेशन' : 'Leak-Free Chronological Walk-Forward Backtest Configuration'}</strong>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '10px' }}>
              <label style={{ fontSize: '12px' }}>
                Experiment Name
                <input className="av-medini-input" style={{ width: '100%' }} value={btName} onChange={(e) => setBtName(e.target.value)} />
              </label>
              <label style={{ fontSize: '12px' }}>
                Country
                <select className="av-medini-input" style={{ width: '100%' }} value={btCountry} onChange={(e) => setBtCountry(e.target.value)}>
                  {MEDINI_COUNTRIES.map((c) => (
                    <option key={c.countryId} value={c.countryId}>{c.nameEn} ({c.countryId})</option>
                  ))}
                </select>
              </label>
              <label style={{ fontSize: '12px' }}>
                Astronomical Trigger
                <select className="av-medini-input" style={{ width: '100%' }} value={btTrigger} onChange={(e) => setBtTrigger(e.target.value as AstroTriggerKey)}>
                  <option value="visible_or_global_eclipse">Solar / Locally Visible Eclipses</option>
                  <option value="graha_yuddha_or_tight_malefic_conjunction">Graha Yuddha / Malefic Conjunction</option>
                  <option value="saturn_or_jupiter_ingress">Saturn / Jupiter Sign Ingress</option>
                  <option value="outer_planet_macro_conjunction">Jupiter–Saturn 20-Year Conjunction</option>
                </select>
              </label>
              <label style={{ fontSize: '12px' }}>
                Empirical Target Domain
                <select className="av-medini-input" style={{ width: '100%' }} value={btDomainId} onChange={(e) => setBtDomainId(e.target.value)}>
                  {DOMAIN_PRESETS.map((d) => (
                    <option key={d.id} value={d.id}>{d.labelEn}</option>
                  ))}
                </select>
              </label>
              <label style={{ fontSize: '12px' }}>
                Train Start Year
                <input type="number" className="av-medini-input" style={{ width: '100%' }} value={trainStart} onChange={(e) => setTrainStart(Number(e.target.value))} />
              </label>
              <label style={{ fontSize: '12px' }}>
                Train End Year
                <input type="number" className="av-medini-input" style={{ width: '100%' }} value={trainEnd} onChange={(e) => setTrainEnd(Number(e.target.value))} />
              </label>
              <label style={{ fontSize: '12px' }}>
                Test Start Year (Strict &gt; Train End)
                <input type="number" className="av-medini-input" style={{ width: '100%' }} value={testStart} onChange={(e) => setTestStart(Number(e.target.value))} />
              </label>
              <label style={{ fontSize: '12px' }}>
                Test End Year
                <input type="number" className="av-medini-input" style={{ width: '100%' }} value={testEnd} onChange={(e) => setTestEnd(Number(e.target.value))} />
              </label>
            </div>
            <div>
              <button type="submit" className="av-medini-pill">Run Out-of-Sample Backtest</button>
            </div>
          </form>

          {btError && (
            <div className="av-medini-info-box" style={{ borderColor: 'rgba(239,68,68,0.45)', background: 'rgba(239,68,68,0.08)' }}>
              <ShieldAlert size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
              <span>{btError}</span>
            </div>
          )}

          {backtests.length > 0 && (
            <div className="av-medini-status-grid">
              {backtests.map((bt) => (
                <div key={bt.backtestId} className="av-medini-info-box">
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>{bt.name}</strong>
                    <span className="av-medini-pill" style={{ fontSize: '10px' }}>{bt.countryId}</span>
                  </div>
                  <div style={{ fontSize: '11.5px', marginTop: '4px' }}>
                    <strong>Train ({bt.trainStartYear}–{bt.trainEndYear}, {bt.trainMetrics.sampleYears}y):</strong> Base {pct(bt.trainMetrics.baselineFrequency)} | Prec {pct(bt.trainMetrics.precision)} | Rec {pct(bt.trainMetrics.recall)} | FPR {pct(bt.trainMetrics.falsePositiveRate)}
                  </div>
                  <div style={{ fontSize: '11.5px', marginTop: '4px' }}>
                    <strong>Out-of-Sample Test ({bt.testStartYear}–{bt.testEndYear}, {bt.testMetrics.sampleYears}y):</strong> Base {pct(bt.testMetrics.baselineFrequency)} | Prec {pct(bt.testMetrics.precision)} | Rec {pct(bt.testMetrics.recall)} | FPR {pct(bt.testMetrics.falsePositiveRate)}
                  </div>
                  <div style={{ fontSize: '11px', marginTop: '6px', opacity: 0.8 }}>{bt.smallSampleDisclosure}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Publication Reports & Export Studio */}
      {activeTab === 'reports' && (
        <div className="av-medini-workspace-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <strong>
              <FileText size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
              {isHi ? 'प्रकाशन योग्य शोध रिपोर्ट निर्यात' : 'Export Reproducible Publication Reports'}
            </strong>
            <div style={{ marginLeft: 'auto', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              <button
                type="button"
                className="av-medini-pill"
                onClick={() => triggerTextDownload(`av-medini-report-${settings.selectedCountryId}-${settings.referenceEpochYear}.md`, markdownPreview, 'text/markdown;charset=utf-8')}
              >
                <Download size={12} /> Markdown (.md)
              </button>
              <button
                type="button"
                className="av-medini-pill"
                onClick={() => triggerTextDownload(`av-medini-forecasts-verifications.csv`, buildMediniForecastsAndVerificationsCsv(forecasts, verifications), 'text/csv;charset=utf-8')}
              >
                <Download size={12} /> Forecasts CSV
              </button>
              <button
                type="button"
                className="av-medini-pill"
                onClick={() => triggerTextDownload(`av-medini-backtests.csv`, buildMediniBacktestsCsv(backtests), 'text/csv;charset=utf-8')}
              >
                <Download size={12} /> Backtests CSV
              </button>
              <button
                type="button"
                className="av-medini-pill"
                onClick={() => triggerTextDownload(`av-medini-research-bundle-${settings.selectedCountryId}.json`, buildMediniJsonBundle(reportContext), 'application/json;charset=utf-8')}
              >
                <Download size={12} /> JSON Bundle
              </button>
              <button type="button" className="av-medini-pill" onClick={() => void handlePrintPdf()}>
                <Printer size={12} /> Print / PDF
              </button>
            </div>
          </div>

          <pre style={{ whiteSpace: 'pre-wrap', fontSize: '11.5px', padding: '12px', background: 'rgba(15,23,42,0.05)', borderRadius: '8px', maxHeight: '400px', overflowY: 'auto', margin: 0 }}>
            {markdownPreview}
          </pre>
        </div>
      )}
    </div>
  );
};
