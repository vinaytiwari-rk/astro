import React, { useMemo, useState } from 'react';
import { Compass, Layers, ShieldAlert } from 'lucide-react';
import { evaluateMediniClassicalRules } from '../classical/mediniRuleEngine';
import { MediniLiveSkyTopicalPanel } from '../components/MediniLiveSkyTopicalPanel';
import { MediniMundaneSynthesisPanel } from '../components/MediniMundaneSynthesisPanel';
import { MediniRuleAuditPanel } from '../components/MediniRuleAuditPanel';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import type {
  ClassicalSamhitaRule,
  MediniRuleCategory,
  MediniSettings,
} from '../types';

interface MediniRuleAnalysisViewProps {
  mode: 'global-events' | 'geopolitical';
  settings: MediniSettings;
  experimentalRules: ClassicalSamhitaRule[];
  onSelectCountry: (countryId: string) => void;
  isHi: boolean;
}

export const MediniRuleAnalysisView: React.FC<MediniRuleAnalysisViewProps> = ({
  mode,
  settings,
  experimentalRules,
  onSelectCountry,
  isHi,
}) => {
  const [year, setYear] = useState<number>(settings.referenceEpochYear || 2026);
  const [categoryFilter, setCategoryFilter] = useState<MediniRuleCategory | 'all'>('all');

  const auditReport = useMemo(
    () =>
      evaluateMediniClassicalRules({
        settings,
        year,
        customRules: experimentalRules,
        categoryFilter,
      }),
    [settings, year, experimentalRules, categoryFilter]
  );

  return (
    <div className="av-medini-stack">
      <div className="av-medini-workspace-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div className="av-medini-workspace-badge">
              {mode === 'geopolitical' ? <Compass size={14} /> : <Layers size={14} />}
              <span>
                {mode === 'geopolitical'
                  ? isHi
                    ? 'भू-राजनीतिक शास्त्रीय नियम मूल्यांकन'
                    : 'GEOPOLITICAL CLASSICAL RULE EVALUATION'
                  : isHi
                    ? 'वैश्विक घटना शास्त्रीय नियम मूल्यांकन'
                    : 'GLOBAL EVENTS CLASSICAL RULE EVALUATION'}
              </span>
            </div>
            <h1 className="av-medini-workspace-title" style={{ marginTop: '6px' }}>
              {isHi
                ? `${auditReport.countryNameHi} (${year}) — शास्त्रीय संहिता ऑडिट`
                : `${auditReport.countryNameEn} (${year}) — Classical Rule Audit`}
            </h1>
            <p className="av-medini-workspace-desc">
              {isHi
                ? `सक्रिय क्षेत्र: ${auditReport.regionLabel} · संवत्सर: ${auditReport.astronomicalFacts.samvatsaraNameHi}`
                : `Region: ${auditReport.regionLabel} · Samvatsara: ${auditReport.astronomicalFacts.samvatsaraNameEn}`}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <select
              aria-label="Country Selection"
              className="av-medini-input"
              value={settings.selectedCountryId}
              onChange={(e) => onSelectCountry(e.target.value)}
            >
              {MEDINI_COUNTRIES.map((c) => (
                <option key={c.countryId} value={c.countryId}>
                  {isHi ? c.nameHi : c.nameEn}
                </option>
              ))}
            </select>

            <input
              aria-label="Evaluation Year"
              type="number"
              min={1900}
              max={2100}
              value={year}
              onChange={(e) => setYear(Number(e.target.value) || 2026)}
              className="av-medini-input"
              style={{ width: '90px' }}
            />

            <select
              aria-label="Category Focus"
              className="av-medini-input"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as MediniRuleCategory | 'all')}
            >
              <option value="all">{isHi ? 'सभी श्रेणियां' : 'All Rule Categories'}</option>
              <option value="eclipses_grahana">Eclipses (Rahu-Chara)</option>
              <option value="graha_yuddha">Graha Yuddha</option>
              <option value="planetary_movements">Planetary Movements</option>
              <option value="annual_samvatsara">Samvatsara / Annual</option>
              <option value="nakshatra_desha">Desha / Kurma-Vibhaga</option>
            </select>
          </div>
        </div>

        {/* Strict Separation Banner: Astronomical Facts vs Astrological Indications */}
        <div
          className="av-medini-info-box"
          style={{ borderLeft: '4px solid #0284c7', background: 'rgba(2, 132, 199, 0.06)' }}
        >
          <strong style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldAlert size={14} />
            <span>
              {isHi
                ? 'खगोलीय तथ्य (वैज्ञानिक गणना) बनाम शास्त्रीय संकेत'
                : 'Astronomical Facts Summary (Strictly Separated from Rule Interpretations)'}
            </span>
          </strong>
          <p>
            Mesha Sankranti: <strong>{auditReport.astronomicalFacts.meshaSankrantiDateDmy}</strong> (Lagna{' '}
            <strong>{auditReport.astronomicalFacts.meshaLagnaSign}</strong>) · Raja:{' '}
            <strong>{auditReport.astronomicalFacts.rajaLord}</strong> · Eclipses:{' '}
            <strong>{auditReport.astronomicalFacts.eclipseCount}</strong> · Graha Yuddha:{' '}
            <strong>{auditReport.astronomicalFacts.grahaYuddhaCount}</strong> · Ingresses:{' '}
            <strong>{auditReport.astronomicalFacts.majorIngressesCount}</strong>
          </p>
        </div>

        <MediniRuleAuditPanel report={auditReport} isHi={isHi} />
      </div>

      <MediniLiveSkyTopicalPanel settings={settings} isHi={isHi} />

      <MediniMundaneSynthesisPanel year={year} settings={settings} isHi={isHi} />
    </div>
  );
};
