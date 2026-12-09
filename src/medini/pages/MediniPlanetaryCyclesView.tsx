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
import { MediniYearControl } from '../components/MediniYearControl';
import {
  MINA_KANYA_ECLIPSES_2023_2025,
  RAHU_KETU_MINA_KANYA_HISTORY,
  SATURN_ARIES_2027_2030_STEPS,
  SATURN_NEPTUNE_CONJUNCTIONS,
  SATURN_NEPTUNE_CYCLE_PHASES,
  SATURN_PISCES_2025_2028_STEPS,
  SATURN_PISCES_HISTORY,
} from '../classical/slowPlanetCyclesCatalog';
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
  const [cycleTab, setCycleTab] = useState<'saturn' | 'nodes' | 'saturn_neptune'>('saturn');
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
            <label style={{ fontSize: '12px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              {isHi ? 'वर्ष:' : 'Year:'}{' '}
              <MediniYearControl year={year} onChangeYear={setYear} isHi={isHi} />
            </label>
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

      {/* Historical Slow-Planet & Nodal Cycles (1846–2096) */}
      <div className="av-medini-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '16px' }}>
              {isHi ? 'ऐतिहासिक मंद-ग्रह एवं राहु-केतु चक्र (1846–2096)' : 'Historical Slow-Planet & Nodal Cycles (1846–2096)'}
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'var(--text-muted)' }}>
              {isHi
                ? 'निरयण लाहिड़ी गणना: मीन/मेष शनि (1907–2057), राहु-केतु अक्ष व ग्रहण (1940–2043), एवं शनि-नेप्च्यून युति चक्र (1846–2096)'
                : 'Sidereal Lahiri: Saturn in Pisces/Aries (1907–2057), Rahu–Ketu axis & eclipses (1940–2043), and Saturn–Neptune cycles (1846–2096)'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <button type="button" className={`av-medini-pill ${cycleTab === 'saturn' ? 'is-active' : ''}`} onClick={() => setCycleTab('saturn')}>
              {isHi ? 'शनि (मीन/मेष)' : 'Saturn (Pisces/Aries)'}
            </button>
            <button type="button" className={`av-medini-pill ${cycleTab === 'nodes' ? 'is-active' : ''}`} onClick={() => setCycleTab('nodes')}>
              {isHi ? 'राहु–केतु व ग्रहण' : 'Rahu–Ketu & Eclipses'}
            </button>
            <button type="button" className={`av-medini-pill ${cycleTab === 'saturn_neptune' ? 'is-active' : ''}`} onClick={() => setCycleTab('saturn_neptune')}>
              {isHi ? 'शनि–नेप्च्यून (1846–2096)' : 'Saturn–Neptune (1846–2096)'}
            </button>
          </div>
        </div>

        {cycleTab === 'saturn' && (
          <div style={{ display: 'grid', gap: '12px' }}>
            <div>
              <strong style={{ display: 'block', marginBottom: '6px', fontSize: '13px' }}>
                {isHi ? '1907 से 2057 तक प्रत्येक मीन शनि गोचर' : 'Every Sidereal Saturn-in-Pisces Transit (1907–2057)'}
              </strong>
              <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', minWidth: '580px' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                      <th style={{ padding: '7px 9px' }}>{isHi ? 'चक्र' : 'Cycle'}</th>
                      <th style={{ padding: '7px 9px' }}>{isHi ? 'निरयण अवधि' : 'Sidereal Dates'}</th>
                      <th style={{ padding: '7px 9px' }}>{isHi ? 'भारत व विश्व संदर्भ' : 'Historical & Mundane Context'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SATURN_PISCES_HISTORY.map((r) => (
                      <tr key={r.period} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '6px 9px', fontWeight: 700 }}>{r.period}</td>
                        <td style={{ padding: '6px 9px' }}>{r.dates}</td>
                        <td style={{ padding: '6px 9px' }}>{isHi ? r.contextHi : r.contextEn}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="av-medini-status-grid">
              <div className="av-medini-info-box">
                <strong style={{ display: 'block', marginBottom: '6px' }}>
                  {isHi ? '2025–2028 मीन शनि चरण (IST)' : '2025–2028 Saturn in Pisces Step-by-Step (IST)'}
                </strong>
                <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '11.8px', lineHeight: 1.55 }}>
                  {SATURN_PISCES_2025_2028_STEPS.map((s, idx) => (
                    <li key={idx}>
                      <strong>{s.dateIst}:</strong> {isHi ? s.eventHi : s.eventEn} <span style={{ color: 'var(--text-muted)' }}>({s.position})</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="av-medini-info-box">
                <strong style={{ display: 'block', marginBottom: '6px' }}>
                  {isHi ? 'आगामी चरण: मेष (नीच) शनि 2027–2030' : 'What Comes Next: Saturn in Aries (Debilitated) 2027–2030'}
                </strong>
                <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '11.8px', lineHeight: 1.55 }}>
                  {SATURN_ARIES_2027_2030_STEPS.map((s, idx) => (
                    <li key={idx}>
                      <strong>{s.dateIst}:</strong> {isHi ? s.eventHi : s.eventEn} <span style={{ color: 'var(--text-muted)' }}>({s.position})</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {cycleTab === 'nodes' && (
          <div style={{ display: 'grid', gap: '12px' }}>
            <div>
              <strong style={{ display: 'block', marginBottom: '6px', fontSize: '13px' }}>
                {isHi ? 'मीन–कन्या राहु-केतु अक्ष (1940–2043) एवं वर्तमान मकर–कर्क अक्ष (2026–2028)' : 'Rahu–Ketu Mina–Kanya Axis (1940–2043) & Active Makara–Karka Axis (2026–2028)'}
              </strong>
              <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', minWidth: '580px' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                      <th style={{ padding: '7px 9px' }}>{isHi ? 'स्थिति' : 'Arrangement'}</th>
                      <th style={{ padding: '7px 9px' }}>{isHi ? 'अवधि' : 'Period'}</th>
                      <th style={{ padding: '7px 9px' }}>{isHi ? 'संदर्भ' : 'Context'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RAHU_KETU_MINA_KANYA_HISTORY.map((r, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '6px 9px', fontWeight: 700 }}>{r.period}</td>
                        <td style={{ padding: '6px 9px' }}>{r.dates}</td>
                        <td style={{ padding: '6px 9px' }}>{isHi ? r.contextHi : r.contextEn}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <strong style={{ display: 'block', marginBottom: '6px', fontSize: '13px' }}>
                {isHi ? 'मीन–कन्या अक्ष के प्रमुख ग्रहण (2023–2025)' : 'Key Eclipses on the Mina–Kanya Axis (2023–2025)'}
              </strong>
              <div className="av-medini-status-grid">
                {MINA_KANYA_ECLIPSES_2023_2025.map((e, idx) => (
                  <div key={idx} className="av-medini-info-box">
                    <strong>{e.dateIst} · {isHi ? e.typeHi : e.typeEn}</strong>
                    <p style={{ margin: '4px 0 0', fontSize: '12px' }}>{e.position}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {cycleTab === 'saturn_neptune' && (
          <div style={{ display: 'grid', gap: '12px' }}>
            <div>
              <strong style={{ display: 'block', marginBottom: '6px', fontSize: '13px' }}>
                {isHi ? 'शनि–नेप्च्यून युतियाँ (1846–2096 · ~35.9-वर्षीय चक्र)' : 'Every Saturn–Neptune Conjunction (1846–2096 · ~35.9-Year Cycle)'}
              </strong>
              <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', minWidth: '600px' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                      <th style={{ padding: '7px 9px' }}>{isHi ? 'तिथि' : 'Date(s)'}</th>
                      <th style={{ padding: '7px 9px' }}>{isHi ? 'निरयण स्थिति' : 'Sidereal'}</th>
                      <th style={{ padding: '7px 9px' }}>{isHi ? 'सायन स्थिति' : 'Tropical'}</th>
                      <th style={{ padding: '7px 9px' }}>{isHi ? 'संदर्भ' : 'Historical Context'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SATURN_NEPTUNE_CONJUNCTIONS.map((r, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '6px 9px', fontWeight: 700 }}>{r.dates}</td>
                        <td style={{ padding: '6px 9px' }}>{r.siderealPos}</td>
                        <td style={{ padding: '6px 9px' }}>{r.tropicalPos}</td>
                        <td style={{ padding: '6px 9px' }}>{isHi ? r.contextHi : r.contextEn}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <strong style={{ display: 'block', marginBottom: '6px', fontSize: '13px' }}>
                {isHi ? '2026–2061 शनि–नेप्च्यून चक्र के आगामी चरण' : 'Saturn–Neptune Cycle Phases (2026–2061)'}
              </strong>
              <div className="av-medini-status-grid">
                {SATURN_NEPTUNE_CYCLE_PHASES.map((p, idx) => (
                  <div key={idx} className="av-medini-info-box">
                    <strong>{isHi ? p.phaseHi : p.phaseEn}</strong>
                    <p style={{ margin: '3px 0', fontWeight: 700, fontSize: '12px' }}>{p.dates} · {p.saturnPos}</p>
                    <p style={{ margin: 0, fontSize: '11.8px', color: 'var(--text-muted)' }}>{isHi ? p.readingHi : p.readingEn}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <MediniChartConsole settings={settings} customCharts={customCharts} initialKind="mesha_sankranti" isHi={isHi} />
    </div>
  );
};
