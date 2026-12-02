import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Play,
  Printer,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  runBenchmarkSampleSuite,
  runRuleTestingSuite,
  type BenchmarkRuleAuditRow,
  type UnifiedRuleTraceItem,
} from '../../astro/research/ruleTestingCentreEngine';
import type { ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { triggerAppPrint } from '../../utils/printHelper';

interface RuleTestingCentreViewProps {
  chart: ChartData;
  onNavigate: (view: string, sub?: string) => void;
}

export const RuleTestingCentreView: React.FC<RuleTestingCentreViewProps> = ({
  chart,
  onNavigate,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const report = useMemo(() => runRuleTestingSuite(chart), [chart]);
  const [benchmarkRows, setBenchmarkRows] = useState<BenchmarkRuleAuditRow[] | null>(null);

  const [originFilter, setOriginFilter] = useState<'all' | UnifiedRuleTraceItem['origin']>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Partial / Bhanga' | 'Inactive'>('all');
  const [query, setQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return report.traceItems
      .filter((item) => {
        if (originFilter !== 'all' && item.origin !== originFilter) return false;
        if (statusFilter !== 'all' && item.status !== statusFilter) return false;
        if (!q) return true;
        return (
          item.ruleId.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.conditions.toLowerCase().includes(q) ||
          item.statusDetail.toLowerCase().includes(q)
        );
      })
      .slice(0, 120);
  }, [report.traceItems, originFilter, statusFilter, query]);

  return (
    <div className="view-stack" style={{ gap: '16px' }}>
      {/* Header */}
      <div className="oj-page-header-card">
        <div className="oj-header-badge">
          {isHi
            ? 'फेज़ 2 · नियम परीक्षण, योग सत्यापन एवं विरोधाभास जांच केंद्र (Module 8)'
            : 'Phase 2 · Astro Data, Conflict Audit & Rule Testing Centre (Module 8)'}
        </div>
        <h1 className="oj-page-title">
          {isHi
            ? 'ज्योतिष नियम परीक्षण एवं 1,001 योग ट्रेसेबिलिटी लैब'
            : 'Astro Data & Rule Testing Centre (1,001+ Classical Yogas)'}
        </h1>
        <p className="oj-page-subtitle">
          {isHi
            ? 'प्रत्येक योग और नियम के लिए Rule ID, आवश्यक शर्तें, निषेध/भंग, विरोधी संकेत (Conflicting Signals) तथा बेंचमार्क कुंडलियों पर लाइव टेस्टिंग।'
            : 'Audits every prediction rule ID, required conditions, Bhanga exceptions, contradictory active yogas, and benchmark chart assertions across the 1,001 Classical Parashara Yoga database.'}
        </p>

        <div className="oj-page-actions-bar">
          <div className="oj-btn-group">
            <button
              type="button"
              className="oj-varga-btn"
              onClick={() => onNavigate('relationship-explorer')}
            >
              {isHi ? '1. ग्रह संबंध' : '1. Relationship'}
            </button>
            <button
              type="button"
              className="oj-varga-btn"
              onClick={() => onNavigate('event-intelligence')}
            >
              {isHi ? '2. संयुक्त घटना' : '2. Event Engine'}
            </button>
            <button
              type="button"
              className="oj-varga-btn"
              onClick={() => onNavigate('timing-research-lab')}
            >
              {isHi ? '3. घटना शोध' : '3. Timing Lab'}
            </button>
            <button
              type="button"
              className="oj-varga-btn"
              onClick={() => onNavigate('classical-library')}
            >
              {isHi ? '4. शास्त्रीय पुस्तकालय' : '4. Classical Library'}
            </button>
            <button type="button" className="oj-varga-btn is-active">
              {isHi ? '5. नियम परीक्षण केंद्र' : '5. Rule Testing'}
            </button>
          </div>
          <button
            type="button"
            className="oj-action-btn secondary"
            onClick={() => triggerAppPrint('AV Astro Vibe - Rule Testing Centre')}
          >
            <Printer size={14} />
            <span>{isHi ? 'प्रिंट करें' : 'Print'}</span>
          </button>
        </div>
      </div>

      {/* Testing KPI Strip */}
      <div
        className="oj-card"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '12px',
          borderLeft: '4px solid var(--accent)',
        }}
      >
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
            {isHi ? 'शास्त्रीय नियम परीक्षित' : 'Structured Rules Audited'}
          </div>
          <div style={{ fontSize: '20px', fontWeight: 800 }}>
            {report.activeStructuredRules}/{report.totalStructuredRules}{' '}
            <span style={{ fontSize: '12px', color: '#15803d' }}>Active</span>
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
            {isHi ? '1001 योग डेटाबेस परीक्षित' : '1,001 Yogas Evaluated'}
          </div>
          <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--accent)' }}>
            {report.active1001YogasCount}{' '}
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>/ {report.total1001YogasEvaluated}</span>
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
            {isHi ? 'भंग-सत्यापित योग' : 'Bhanga-Verified Yogas'}
          </div>
          <div style={{ fontSize: '20px', fontWeight: 800 }}>
            {report.detectedBhangaYogasCount}
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
            {isHi ? 'विरोधी संकेत / चेतावनियाँ' : 'Rule Conflicts / Warnings'}
          </div>
          <div style={{ fontSize: '20px', fontWeight: 800, color: report.conflicts.length > 0 ? '#d97706' : '#15803d' }}>
            {report.conflicts.length}
          </div>
        </div>
      </div>

      {/* Benchmark Sample Charts Suite Runner */}
      <div className="oj-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FlaskConical size={16} style={{ color: 'var(--accent)' }} />
              <span>{isHi ? 'बेंचमार्क कुंडली नियम परीक्षण (Automated Test Runner)' : 'Rule-Wise Benchmark Chart Test Runner'}</span>
            </h3>
            <p className="muted" style={{ margin: '3px 0 0', fontSize: '12px' }}>
              {isHi
                ? 'रेफरेंस कुंडलियों पर सभी शास्त्रीय नियम और 1,001 योग डेटाबेस का रीयल-टाइम सत्यापन चलाएँ।'
                : 'Runs live rule validation & conflict assertions across 5 reference Kundalis.'}
            </p>
          </div>
          <button
            type="button"
            className="oj-action-btn primary"
            onClick={() => setBenchmarkRows(runBenchmarkSampleSuite())}
          >
            <Play size={14} />
            <span>{isHi ? 'टेस्ट सूट चलाएँ' : 'Run Benchmark Rule Suite'}</span>
          </button>
        </div>

        {benchmarkRows && (
          <div style={{ overflowX: 'auto', marginTop: '12px' }}>
            <table className="oj-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>{isHi ? 'बेंचमार्क कुंडली' : 'Benchmark Chart'}</th>
                  <th>{isHi ? 'सक्रिय शास्त्रीय नियम' : 'Active Shastric Rules'}</th>
                  <th>{isHi ? 'सक्रिय 1001 योग' : 'Active 1001 Yogas'}</th>
                  <th>{isHi ? 'विरोधाभास' : 'Conflicts Flagged'}</th>
                  <th>{isHi ? 'परीक्षण स्थिति' : 'Assertion'}</th>
                </tr>
              </thead>
              <tbody>
                {benchmarkRows.map((row) => (
                  <tr key={row.chartName}>
                    <td><strong>{row.chartName}</strong></td>
                    <td>{row.activeShastricRules}</td>
                    <td>{row.active1001Yogas}</td>
                    <td>{row.conflictsFound}</td>
                    <td>
                      <span className={`signal-pill ${row.passedAssertions ? 'favorable' : 'caution'}`}>
                        {row.passedAssertions ? 'PASS' : 'FAIL'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Contradictory / Opposing Signals Audit */}
      <div className="oj-card">
        <h3 style={{ margin: '0 0 10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertTriangle size={16} style={{ color: '#d97706' }} />
          <span>{isHi ? 'कुंडली में परस्पर विरोधी फलादेश संकेतों की पहचान (Conflict Detector)' : 'Detected Rule Conflicts & Contradictory Indications'}</span>
        </h3>
        {report.conflicts.length === 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#15803d' }}>
            <ShieldCheck size={16} />
            <span>{isHi ? 'कोई बड़ा विरोधाभासी नियम सक्रिय नहीं है।' : 'No major contradictory rule pair flagged in this chart.'}</span>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '10px' }}>
            {report.conflicts.map((conf) => (
              <div
                key={conf.id}
                style={{
                  padding: '12px',
                  borderRadius: '10px',
                  background: 'var(--bg-subtle)',
                  borderLeft: `4px solid ${
                    conf.severity === 'Conflict'
                      ? '#dc2626'
                      : conf.severity === 'Resolved by Bhanga'
                        ? '#16a34a'
                        : '#d97706'
                  }`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <span className="badge badge-neutral mono">{conf.id}</span>
                  <span className={`signal-pill ${conf.severity === 'Resolved by Bhanga' ? 'favorable' : conf.severity === 'Conflict' ? 'caution' : 'balanced'}`}>
                    {conf.severity}
                  </span>
                </div>
                <strong style={{ display: 'block', fontSize: '13.5px', marginBottom: '4px' }}>
                  {isHi ? conf.titleHi : conf.titleEn}
                </strong>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                  <code>{conf.ruleA}</code> vs <code>{conf.ruleB}</code>
                </div>
                <div style={{ fontSize: '12px', lineHeight: 1.5, marginBottom: '4px' }}>
                  {isHi ? conf.explanationHi : conf.explanationEn}
                </div>
                <div style={{ fontSize: '12px', color: '#15803d', fontWeight: 600 }}>
                  {isHi ? 'समाधान:' : 'Resolution:'} {isHi ? conf.resolutionHi : conf.resolutionEn}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Unified Rule-ID Registry */}
      <div className="oj-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
          <h3 style={{ margin: 0, fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={16} style={{ color: '#16a34a' }} />
            <span>{isHi ? 'प्रत्येक योग का Rule ID एवं सक्रिय प्रमाण सूची' : 'Rule-ID Trace Registry (Active Rules & 1,001 Yogas)'}</span>
          </h3>
          <div style={{ position: 'relative', minWidth: '240px', flex: '1 1 240px', maxWidth: '360px' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="text-input"
              style={{ width: '100%', paddingLeft: '32px' }}
              placeholder={isHi ? 'Rule ID या योग नाम खोजें...' : 'Filter by Rule ID, Yoga name, condition...'}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
          {(['all', 'Structured Shastra', 'Bhanga Yoga Engine', '1001 Yoga DB'] as const).map((orig) => (
            <button
              key={orig}
              type="button"
              className={`btn btn-sm ${originFilter === orig ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setOriginFilter(orig)}
            >
              {orig === 'all' ? (isHi ? 'सभी स्रोत' : 'All Sources') : orig}
            </button>
          ))}
          {(['all', 'Active', 'Partial / Bhanga', 'Inactive'] as const).map((st) => (
            <button
              key={st}
              type="button"
              className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setStatusFilter(st)}
            >
              {st === 'all' ? (isHi ? 'सभी स्थिति' : 'Any Status') : st}
            </button>
          ))}
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="oj-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Rule ID</th>
                <th>{isHi ? 'नाम व स्रोत' : 'Rule / Yoga & Source'}</th>
                <th>{isHi ? 'शर्तें' : 'Conditions'}</th>
                <th>{isHi ? 'भंग / अपवाद व विरोधी संकेत' : 'Exceptions & Opposing Signals'}</th>
                <th>{isHi ? 'स्थिति' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.ruleId}>
                  <td className="mono" style={{ whiteSpace: 'nowrap', fontWeight: 700 }}>{item.ruleId}</td>
                  <td>
                    <strong>{isHi ? item.nameHi : item.name}</strong>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {item.category} · {item.treatiseOrSource}
                    </div>
                  </td>
                  <td style={{ fontSize: '12px' }}>{item.conditions}</td>
                  <td style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                    <div><strong>Bhanga:</strong> {item.exceptionsOrBhanga}</div>
                    <div><strong>Conflict:</strong> {item.opposingSignals}</div>
                  </td>
                  <td>
                    <span className={`signal-pill ${item.status === 'Active' ? 'favorable' : item.status === 'Partial / Bhanga' ? 'balanced' : 'caution'}`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
