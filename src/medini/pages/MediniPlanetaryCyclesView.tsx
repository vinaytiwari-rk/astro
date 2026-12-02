import React, { useMemo, useState } from 'react';
import { Calendar } from 'lucide-react';
import { resolveUtcFromBirth } from '../../astro/time';
import {
  computeMediniPlanetaryCycles,
  computeMediniSamvatsara,
  computePlanetaryIngressesForYear,
  computeYearlySankrantis,
} from '../astronomy/mediniCalculationEngine';
import { MediniChartConsole } from '../components/MediniChartConsole';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import type { CountryChartCandidate, MediniSettings } from '../types';

interface MediniPlanetaryCyclesViewProps {
  settings: MediniSettings;
  customCharts: CountryChartCandidate[];
  isHi: boolean;
}

export const MediniPlanetaryCyclesView: React.FC<MediniPlanetaryCyclesViewProps> = ({
  settings,
  customCharts,
  isHi,
}) => {
  const [year, setYear] = useState<number>(settings.referenceEpochYear || 2026);
  const country =
    MEDINI_COUNTRIES.find((c) => c.countryId === settings.selectedCountryId) || MEDINI_COUNTRIES[0];
  const offsetMinutes = resolveUtcFromBirth(`${year}-04-14`, '12:00:00', country.primaryTimezone).offsetMinutes;

  const samvatsara = useMemo(
    () => computeMediniSamvatsara({ year, ayanamsha: settings.ayanamsa, offsetMinutes }),
    [year, settings.ayanamsa, offsetMinutes]
  );

  const sankrantis = useMemo(
    () => computeYearlySankrantis({ year, ayanamsha: settings.ayanamsa, offsetMinutes }),
    [year, settings.ayanamsa, offsetMinutes]
  );

  const ingresses = useMemo(
    () =>
      computePlanetaryIngressesForYear({
        year,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
        offsetMinutes,
      }),
    [year, settings.ayanamsa, settings.nodeMode, offsetMinutes]
  );

  const cycles = useMemo(
    () =>
      computeMediniPlanetaryCycles({
        utcMs: Date.parse(samvatsara.meshaSankrantiUtcIso) || Date.UTC(year, 3, 14),
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
      }),
    [samvatsara.meshaSankrantiUtcIso, year, settings.ayanamsa, settings.nodeMode]
  );

  return (
    <div className="av-medini-stack">
      <div className="av-medini-workspace-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div className="av-medini-workspace-badge">
              <Calendar size={14} />
              <span>{isHi ? 'ग्रह चक्र, संवत्सर एवं संक्रांति गणना' : 'PLANETARY CYCLES, SAMVATSARA & SANKRANTIS'}</span>
            </div>
            <h1 className="av-medini-workspace-title" style={{ marginTop: '6px' }}>
              {isHi
                ? `संवत्सर ${samvatsara.samvatsaraNameHi} · शक ${samvatsara.sakaYear} (${year})`
                : `Samvatsara ${samvatsara.samvatsaraNameEn} · Saka ${samvatsara.sakaYear} (${year})`}
            </h1>
            <p className="av-medini-workspace-desc">
              {isHi
                ? `वर्षेश (राजा): ${samvatsara.rajaLord} · मंत्री: ${samvatsara.mantriLord} · मेष संक्रांति: ${samvatsara.meshaSankrantiLocalDateDmy}`
                : `Year King (Raja): ${samvatsara.rajaLord} · Minister (Mantri): ${samvatsara.mantriLord} · Mesha Sankranti: ${samvatsara.meshaSankrantiLocalDateDmy}`}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="av-medini-pill" onClick={() => setYear((y) => Math.max(1900, y - 1))}>
              ← {year - 1}
            </button>
            <label style={{ fontSize: '12px', fontWeight: 700 }}>
              {isHi ? 'वर्ष:' : 'Year:'}{' '}
              <input
                type="number"
                min={1900}
                max={2100}
                value={year}
                onChange={(e) => setYear(Number(e.target.value) || 2026)}
                className="av-medini-input"
                style={{ width: '90px' }}
              />
            </label>
            <button type="button" className="av-medini-pill" onClick={() => setYear((y) => Math.min(2100, y + 1))}>
              {year + 1} →
            </button>
            <span className="av-medini-pill is-active" style={{ fontSize: '11px' }}>
              Cycle #{samvatsara.samvatsaraIndex + 1} / 60
            </span>
          </div>
        </div>

        {/* Jupiter / Saturn Cycles */}
        <div className="av-medini-status-grid">
          {cycles.map((cyc, idx) => (
            <div key={idx} className="av-medini-info-box">
              <strong>{isHi ? cyc.cycleNameHi : cyc.cycleNameEn}</strong>
              <p style={{ fontWeight: 700, color: '#0f766e' }}>{cyc.periodYears}</p>
              <p>{isHi ? cyc.currentPhaseSummaryHi : cyc.currentPhaseSummaryEn}</p>
            </div>
          ))}
        </div>

        {/* 12 Monthly Sankrantis */}
        <div>
          <strong style={{ display: 'block', marginBottom: '8px' }}>
            {isHi ? `12 मासिक सूर्य संक्रांतियां (${year} · ${country.primaryTimezone})` : `12 Monthly Solar Sankrantis (${year} · ${country.primaryTimezone})`}
          </strong>
          <div className="av-medini-status-grid">
            {sankrantis.map((sk) => (
              <div key={sk.signIndex} className="av-medini-info-box">
                <strong>{isHi ? sk.sankrantiNameHi : sk.sankrantiNameEn}</strong>
                <p>{sk.localDateDmy} · {sk.localTimeHms}</p>
                <p style={{ fontSize: '11.5px' }}>Varapesha: {sk.weekdayLord} · {sk.signName}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Planetary Sign Ingresses */}
        <div>
          <strong style={{ display: 'block', marginBottom: '8px' }}>
            {isHi ? `प्रमुख ग्रह राशि प्रवेश (${ingresses.length})` : `Planetary Sign Ingresses (${ingresses.length})`}
          </strong>
          <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', minWidth: '580px' }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '7px 9px' }}>{isHi ? 'ग्रह' : 'Planet'}</th>
                  <th style={{ padding: '7px 9px' }}>{isHi ? 'राशि परिवर्तन' : 'Sign Transition'}</th>
                  <th style={{ padding: '7px 9px' }}>{isHi ? 'स्थानीय दिनांक व समय' : 'Local Date & Time'}</th>
                  <th style={{ padding: '7px 9px' }}>{isHi ? 'गति' : 'Motion'}</th>
                </tr>
              </thead>
              <tbody>
                {ingresses.map((ing, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '6px 9px' }}><strong>{ing.planet}</strong></td>
                    <td style={{ padding: '6px 9px' }}>{ing.fromSignName} → {ing.toSignName}</td>
                    <td style={{ padding: '6px 9px' }}>{ing.localDateDmy} {ing.localTimeHms}</td>
                    <td style={{ padding: '6px 9px' }}>{ing.isRetrogradeEntry ? 'Retrograde' : 'Direct'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <MediniChartConsole settings={settings} customCharts={customCharts} initialKind="mesha_sankranti" isHi={isHi} />
    </div>
  );
};
