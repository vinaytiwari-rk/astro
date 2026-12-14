import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Clock, ShieldCheck } from 'lucide-react';
import {
  computeClassicalVerificationReport,
  rectifyBirthTimeFromEvents,
  type BirthTimeRectificationResult,
} from '../../astro/predictions/classicalVerificationGate';
import type { ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';

interface ClassicalVerificationBannerProps {
  chart: ChartData;
  targetDate?: string;
}

export const ClassicalVerificationBanner: React.FC<ClassicalVerificationBannerProps> = ({
  chart,
  targetDate,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [expanded, setExpanded] = useState(false);
  const [btrResult, setBtrResult] = useState<BirthTimeRectificationResult | null>(null);

  const report = useMemo(
    () => computeClassicalVerificationReport(chart, targetDate),
    [chart, targetDate],
  );

  const sensColor =
    report.sensitivity.level === 'High'
      ? 'var(--bad, #b91c1c)'
      : report.sensitivity.level === 'Moderate'
        ? 'var(--warn, #b45309)'
        : 'var(--good, #15803d)';
  const sensBg =
    report.sensitivity.level === 'High'
      ? 'var(--bad-soft, rgba(185,28,28,0.11))'
      : report.sensitivity.level === 'Moderate'
        ? 'var(--warn-soft, rgba(180,83,9,0.12))'
        : 'var(--good-soft, rgba(21,128,61,0.12))';

  return (
    <div
      className="card"
      style={{
        padding: '10px 14px',
        background: 'var(--bg-subtle)',
        border: '1px solid var(--border)',
        fontSize: '12.5px',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <ShieldCheck size={15} color="var(--accent)" />
          <strong>
            {isHi ? 'शास्त्रीय सत्यापन (भंग + D-9 + त्रि-दशा + समय संवेदनशीलता)' : 'Classical Verification (Bhanga + D-9 + Multi-Dasha + Birth-Time Check)'}
          </strong>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '999px',
              background: sensBg,
              color: sensColor,
              border: `1px solid ${sensColor}`,
            }}
          >
            {isHi ? 'जन्म समय:' : 'Time Sensitivity:'} {report.sensitivity.level}
          </span>
          {report.convergence.highConfidenceHouses.length > 0 && (
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '999px',
                background: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              {isHi
                ? `उच्च-विश्वास भाव: ${report.convergence.highConfidenceHouses.map((h) => `${h}वाँ`).join(', ')}`
                : `Convergent Houses: ${report.convergence.highConfidenceHouses.map((h) => `H${h}`).join(', ')}`}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => {
              setBtrResult(rectifyBirthTimeFromEvents(chart));
              setExpanded(true);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 9px',
              borderRadius: '6px',
              border: '1px solid var(--accent)',
              background: 'var(--accent-soft)',
              color: 'var(--accent)',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Clock size={12} />
            {isHi ? 'समय सुधार (±15m)' : 'Rectify Birth Time (±15m)'}
          </button>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 9px',
              borderRadius: '6px',
              border: '1px solid var(--border)',
              background: 'var(--bg-card)',
              color: 'var(--text)',
              fontSize: '11.5px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {expanded ? (isHi ? 'कम देखें' : 'Hide Details') : (isHi ? 'विवरण देखें' : 'Inspect Rules')}
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div style={{ display: 'grid', gap: '8px', marginTop: '10px', lineHeight: 1.55 }}>
          <div style={{ padding: '7px 10px', borderRadius: '8px', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <strong>{isHi ? '1. जन्म-समय संवेदनशीलता:' : '1. Birth-Time Sensitivity:'}</strong>{' '}
            {isHi ? report.sensitivity.warningHi : report.sensitivity.warningEn}
          </div>

          <div style={{ padding: '7px 10px', borderRadius: '8px', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <strong>{isHi ? '2. त्रि-दशा व गुरु-शनि दोहरा गोचर:' : '2. Multi-Dasha & Double Transit:'}</strong>{' '}
            {isHi ? report.convergence.summaryHi : report.convergence.summaryEn}
          </div>

          <div style={{ padding: '7px 10px', borderRadius: '8px', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <strong style={{ display: 'block', marginBottom: '4px' }}>
              {isHi ? '3. भंग (अपवाद), अस्त व D-9 नवांश पुष्टिकरण:' : '3. Dynamic Bhanga (Cancellations), Combustion & D-9 Confirmation:'}
            </strong>
            {report.bhangaItems.length > 0 ? (
              <ul style={{ margin: 0, paddingLeft: '18px', display: 'grid', gap: '3px' }}>
                {report.bhangaItems.map((b, i) => (
                  <li key={`${b.planet}-${i}`}>{isHi ? b.noteHi : b.noteEn}</li>
                ))}
              </ul>
            ) : (
              <span>
                {isHi
                  ? 'कुंडली में कोई प्रमुख नीचभंग/अस्त अपवाद सक्रिय नहीं है।'
                  : 'No major Neechabhanga, D-9 reversal, or combustion exceptions detected.'}
              </span>
            )}
          </div>

          {btrResult && (
            <div style={{ padding: '8px 10px', borderRadius: '8px', background: 'var(--bg-card)', border: '1px solid var(--accent)' }}>
              <strong style={{ display: 'block', marginBottom: '5px', color: 'var(--accent)' }}>
                {isHi ? `4. ±15 मिनट जन्म-समय सुधार परिणाम (मूल: ${btrResult.originalTime}):` : `4. ±15m Birth-Time Rectification Candidates (Base: ${btrResult.originalTime}):`}
              </strong>
              <div style={{ display: 'grid', gap: '4px' }}>
                {btrResult.candidates.map((c, idx) => (
                  <div key={`${c.offsetMin}-${idx}`} style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', fontSize: '12px' }}>
                    <span>
                      <strong>#{idx + 1} {c.time}</strong> ({c.offsetMin >= 0 ? `+${c.offsetMin}` : c.offsetMin}m) · D1: {c.d1Lagna} · D9: {c.d9Lagna} · D10: {c.d10Lagna}
                    </span>
                    <span className="muted">{isHi ? c.reasonHi : c.reasonEn} · <strong>{c.score} pts</strong></span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
