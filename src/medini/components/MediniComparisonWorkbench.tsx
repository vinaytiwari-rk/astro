import React, { useMemo, useState } from 'react';
import { BarChart3, ShieldAlert } from 'lucide-react';
import {
  compareTriggerAgainstHistoricalSeries,
  matchHistoricalEventsToCelestialWindows,
  type AstroTriggerKey,
  type ContingencyComparisonMetrics,
} from '../comparison/mediniComparisonEngine';
import type {
  MediniEventCategory,
  MediniHistoricalEvent,
  MediniScientificIndicatorRecord,
} from '../events/historicalEventTypes';
import type { MediniSettings } from '../types';

interface MediniComparisonWorkbenchProps {
  metrics: ContingencyComparisonMetrics;
  events: ReadonlyArray<MediniHistoricalEvent>;
  indicators: ReadonlyArray<MediniScientificIndicatorRecord>;
  settings: MediniSettings;
  countryId: string;
  defaultCategories: MediniEventCategory[];
  isHi: boolean;
}

const TRIGGER_OPTIONS: ReadonlyArray<{ key: AstroTriggerKey; labelEn: string; labelHi: string }> = [
  { key: 'visible_or_global_eclipse', labelEn: 'Solar / Locally Visible Eclipses', labelHi: 'सूर्य / स्थानीय दृश्य ग्रहण' },
  { key: 'graha_yuddha_or_tight_malefic_conjunction', labelEn: 'Graha Yuddha / Tight Malefic Conjunction', labelHi: 'ग्रह युद्ध / सघन क्रूर युति' },
  { key: 'saturn_or_jupiter_ingress', labelEn: 'Saturn / Jupiter Sign Ingress', labelHi: 'शनि / गुरु राशि संक्रांति' },
  { key: 'outer_planet_macro_conjunction', labelEn: 'Jupiter–Saturn 20-Year Conjunction', labelHi: 'गुरु–शनि २०-वर्षीय महायुति' },
];

function pct(val: number | null): string {
  if (val === null) return 'N/A';
  return `${(val * 100).toFixed(1)}%`;
}

export const MediniComparisonWorkbench: React.FC<MediniComparisonWorkbenchProps> = ({
  metrics,
  events,
  indicators,
  settings,
  countryId,
  defaultCategories,
  isHi,
}) => {
  const [selectedTrigger, setSelectedTrigger] = useState<AstroTriggerKey>(metrics.triggerKey);
  const [cutoffYear, setCutoffYear] = useState<number>(metrics.cutoffYear);
  const [windowDays, setWindowDays] = useState<number>(30);

  const activeMetrics = useMemo(() => {
    if (selectedTrigger === metrics.triggerKey && cutoffYear === metrics.cutoffYear) {
      return metrics;
    }
    return compareTriggerAgainstHistoricalSeries({
      triggerKey: selectedTrigger,
      triggerLabel: TRIGGER_OPTIONS.find((t) => t.key === selectedTrigger)?.labelEn ?? selectedTrigger,
      targetCategories: defaultCategories,
      countryId,
      startYear: metrics.startYear,
      endYear: metrics.endYear,
      cutoffYear,
      settings,
      events,
      indicators,
      indicatorCode: metrics.indicatorCode,
      indicatorThreshold: metrics.indicatorThreshold,
    });
  }, [selectedTrigger, cutoffYear, metrics, defaultCategories, countryId, settings, events, indicators]);

  const proximityRows = useMemo(
    () =>
      matchHistoricalEventsToCelestialWindows({
        events: events.filter(
          (e) =>
            defaultCategories.includes(e.category) &&
            (countryId === 'ALL' || e.countryId === countryId || e.countryId === 'GLOBAL'),
        ),
        settings,
        windowDays,
      }),
    [events, defaultCategories, countryId, settings, windowDays],
  );

  return (
    <div className="av-medini-workspace-card">
      <div className="av-medini-workspace-badge">
        <BarChart3 size={14} />
        <span>
          {isHi
            ? 'ऐतिहासिक आधार-दर एवं वैज्ञानिक तुलना कार्यशाला (लीक-मुक्त)'
            : 'EMPIRICAL BASE-RATE & CHRONOLOGICAL OUT-OF-SAMPLE COMPARISON WORKBENCH'}
        </span>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'flex-end' }}>
        <label style={{ fontSize: '12px', fontWeight: 600 }}>
          {isHi ? 'खगोलीय कारक चुनें:' : 'Astronomical Trigger Factor:'}
          <select
            className="av-medini-input"
            style={{ display: 'block', marginTop: '4px' }}
            value={selectedTrigger}
            onChange={(e) => setSelectedTrigger(e.target.value as AstroTriggerKey)}
          >
            {TRIGGER_OPTIONS.map((t) => (
              <option key={t.key} value={t.key}>
                {isHi ? t.labelHi : t.labelEn}
              </option>
            ))}
          </select>
        </label>

        <label style={{ fontSize: '12px', fontWeight: 600 }}>
          {isHi ? 'आउट-ऑफ-सैंपल कटऑफ़ वर्ष:' : 'In-Sample / Out-of-Sample Cutoff Year:'}
          <input
            type="number"
            min={metrics.startYear + 1}
            max={metrics.endYear}
            className="av-medini-input"
            style={{ display: 'block', marginTop: '4px', width: '110px' }}
            value={cutoffYear}
            onChange={(e) => setCutoffYear(Number(e.target.value) || metrics.cutoffYear)}
          />
        </label>

        <label style={{ fontSize: '12px', fontWeight: 600 }}>
          {isHi ? 'इवेंट-निकटता विंडो (± दिन):' : 'Event Proximity Window (± Days):'}
          <select
            className="av-medini-input"
            style={{ display: 'block', marginTop: '4px' }}
            value={windowDays}
            onChange={(e) => setWindowDays(Number(e.target.value))}
          >
            <option value={15}>±15 days</option>
            <option value={30}>±30 days</option>
            <option value={60}>±60 days</option>
            <option value={90}>±90 days</option>
          </select>
        </label>
      </div>

      {/* Small Sample / Non-Causality Warning */}
      <div className="av-medini-info-box" style={{ borderColor: 'rgba(245, 158, 11, 0.45)', background: 'rgba(245, 158, 11, 0.07)' }}>
        <ShieldAlert size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
        <strong>{isHi ? 'पद्धति व सांख्यिकीय सीमा चेतावनी:' : 'Statistical Boundary & Non-Causality Disclosure:'}</strong>{' '}
        {activeMetrics.smallSampleWarning}
      </div>

      {/* 2x2 Contingency & Rates Grid */}
      <div className="av-medini-status-grid">
        <div className="av-medini-info-box">
          <strong>{isHi ? '2×2 ऐतिहासिक सह-अस्तित्व तालिका (वर्ष)' : '2×2 Contingency Matrix (Observed Years)'}</strong>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', marginTop: '6px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(148,163,184,0.3)', textAlign: 'left' }}>
                <th style={{ padding: '4px' }} />
                <th style={{ padding: '4px' }}>Recorded Anomaly</th>
                <th style={{ padding: '4px' }}>No Anomaly Recorded</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: '4px', fontWeight: 600 }}>Trigger Active</td>
                <td style={{ padding: '4px' }}>TP: <strong>{activeMetrics.tp}</strong></td>
                <td style={{ padding: '4px' }}>FP: <strong>{activeMetrics.fp}</strong></td>
              </tr>
              <tr>
                <td style={{ padding: '4px', fontWeight: 600 }}>Trigger Absent</td>
                <td style={{ padding: '4px' }}>FN: <strong>{activeMetrics.fn}</strong></td>
                <td style={{ padding: '4px' }}>TN: <strong>{activeMetrics.tn}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="av-medini-info-box">
          <strong>{isHi ? 'आधार-दर बनाम सशर्त दर (Base Rate vs Trigger Rate)' : 'Base Rate vs Trigger-Active Frequency'}</strong>
          <div style={{ fontSize: '12px', marginTop: '6px', lineHeight: 1.65 }}>
            <div><strong>Window:</strong> {activeMetrics.startYear}–{activeMetrics.endYear} ({activeMetrics.sampleYears} yrs)</div>
            <div><strong>Unconditional Base Rate:</strong> {pct(activeMetrics.overallBaseRate)}</div>
            <div><strong>Rate When Trigger Active:</strong> {pct(activeMetrics.triggerActiveRate)} | <strong>When Absent:</strong> {pct(activeMetrics.triggerAbsentRate)}</div>
            <div>
              <strong>Relative Ratio (Trigger / Base):</strong>{' '}
              {activeMetrics.liftOverBaseRate !== null ? `${activeMetrics.liftOverBaseRate}×` : 'N/A'}
            </div>
            <div>
              <strong>Chronological Split (&lt;{activeMetrics.cutoffYear} vs ≥{activeMetrics.cutoffYear}):</strong>{' '}
              In-Sample {pct(activeMetrics.inSampleTriggerRate)} ({activeMetrics.inSampleYears}y) / Out-of-Sample{' '}
              {pct(activeMetrics.outOfSampleTriggerRate)} ({activeMetrics.outOfSampleYears}y)
            </div>
          </div>
        </div>
      </div>

      {/* Nearest Celestial Offset for Stored Empirical Events */}
      {proximityRows.length > 0 && (
        <div>
          <strong style={{ display: 'block', fontSize: '12.5px', marginBottom: '6px' }}>
            {isHi ? `सत्यापित घटनाओं का खगोलीय समय-अंतर (±${windowDays} दिन)` : `Recorded Event Proximity to Nearest Computed Eclipse / War / Conjunction (±${windowDays}d)`}
          </strong>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(148,163,184,0.35)' }}>
                  <th style={{ padding: '5px' }}>Event</th>
                  <th style={{ padding: '5px' }}>Event UTC</th>
                  <th style={{ padding: '5px' }}>Nearest Celestial Event</th>
                  <th style={{ padding: '5px' }}>Offset (Days)</th>
                </tr>
              </thead>
              <tbody>
                {proximityRows.slice(0, 10).map((row) => (
                  <tr key={row.eventId} style={{ borderBottom: '1px solid rgba(148,163,184,0.16)' }}>
                    <td style={{ padding: '5px' }}>{row.title}</td>
                    <td style={{ padding: '5px' }}>{row.eventStartUtc.slice(0, 10)}</td>
                    <td style={{ padding: '5px' }}>{row.nearestCelestialEventLabel ?? 'None computed in year'}</td>
                    <td style={{ padding: '5px', fontWeight: 700 }}>
                      {row.offsetDays !== null ? `${row.offsetDays > 0 ? '+' : ''}${row.offsetDays}d ${row.withinWindow ? '(in window)' : ''}` : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
