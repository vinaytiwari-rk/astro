import React, { useMemo, useState } from 'react';
import { Crown, Compass, Globe, Moon } from 'lucide-react';
import { SIGNS } from '../../astro/constants';
import { resolveUtcFromBirth } from '../../astro/time';
import { DateDmyInput } from '../../components/DateDmyInput';
import { computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';
import {
  COUNTRY_CLASSICAL_RULING_SIGNS,
  MUNDANE_PLANET_SIGNIFICATIONS,
  MUNDANE_TWELVE_HOUSES,
  computeLunationMultiCountryImpact,
  computeMundaneCabinetAndHouseBrief,
} from '../classical/mundaneSignificationsCatalog';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import type { MediniSettings } from '../types';

interface MediniMundaneSynthesisPanelProps {
  year: number;
  settings: MediniSettings;
  isHi: boolean;
}

export const MediniMundaneSynthesisPanel: React.FC<MediniMundaneSynthesisPanelProps> = ({
  year,
  settings,
  isHi,
}) => {
  const [tab, setTab] = useState<'houses' | 'lunation' | 'significations' | 'ruler'>('houses');
  const [lunationMonth, setLunationMonth] = useState<number>(new Date().getMonth() + 1);

  // Optional Leader / Head-of-State Chart Comparator
  const [rulerLabel, setRulerLabel] = useState<string>('Head of State / National Leader');
  const [rulerDate, setRulerDate] = useState<string>('1960-01-01');
  const [rulerTime, setRulerTime] = useState<string>('12:00:00');
  const [rulerCalculated, setRulerCalculated] = useState<boolean>(false);

  const brief = useMemo(
    () =>
      computeMundaneCabinetAndHouseBrief({
        year,
        countryId: settings.selectedCountryId,
        settings,
      }),
    [year, settings],
  );

  const lunationImpact = useMemo(
    () =>
      computeLunationMultiCountryImpact({
        year,
        month: lunationMonth,
        settings,
      }),
    [year, lunationMonth, settings],
  );

  const activeCountry = useMemo(
    () => MEDINI_COUNTRIES.find((c) => c.countryId === settings.selectedCountryId) ?? MEDINI_COUNTRIES[0],
    [settings.selectedCountryId],
  );

  const rulerSnapshot = useMemo(() => {
    if (!rulerCalculated || !rulerDate) return null;
    try {
      const resolved = resolveUtcFromBirth(rulerDate, rulerTime || '12:00:00', activeCountry.primaryTimezone);
      return computeMediniSnapshot({
        utcMs: resolved.utcMs,
        latitude: activeCountry.latitude,
        longitude: activeCountry.longitude,
        timezone: activeCountry.primaryTimezone,
        utcOffsetMinutes: resolved.offsetMinutes,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
      });
    } catch {
      return null;
    }
  }, [rulerCalculated, rulerDate, rulerTime, activeCountry, settings]);

  return (
    <div className="av-medini-workspace-card">
      <div className="av-medini-workspace-badge">
        <Compass size={14} />
        <span>
          {isHi
            ? 'मेदिनी १२ भाव, ग्रह मंत्रिमंडल, अमावस्या प्रभाव व शासक कुंडली तुलना'
            : 'MUNDANE 12 HOUSES, PLANETARY CABINET, LUNATION MATRIX & RULER COMPARISON'}
        </span>
      </div>

      {/* Interactive Tab Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {(
          [
            { id: 'houses', label: isHi ? '१२ मेदिनी भाव व दशमेश' : '12 Mundane Houses & 10th Lord' },
            { id: 'lunation', label: isHi ? 'अमावस्या बहु-देशीय प्रभाव' : 'Lunation Multi-Country Matrix' },
            { id: 'significations', label: isHi ? 'ग्रह व देश राशियाँ' : 'Planets & Country Signs' },
            { id: 'ruler', label: isHi ? 'शासक / नेता कुंडली तुलना' : 'Ruler Chart Overlay' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            className={`av-medini-nav-btn ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Tab 1: 12 Mundane Houses + Planetary Cabinet + 10th Lord */}
      {tab === 'houses' && (
        <div className="av-medini-stack">
          <div className="av-medini-status-grid">
            <div className="av-medini-info-box">
              <strong>
                <Crown size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                {isHi ? 'संवत्सर ग्रह मंत्रिमंडल (Planetary Cabinet)' : 'Annual Planetary Cabinet Check'}
              </strong>
              <div style={{ fontSize: '12px', marginTop: '6px' }}>
                <div><strong>King (Raja):</strong> {brief.rajaLord} · <strong>Minister (Mantri):</strong> {brief.mantriLord}</div>
                <p style={{ margin: '6px 0 0' }}>{brief.cabinetRoyalCheckNote}</p>
              </div>
            </div>

            <div className="av-medini-info-box">
              <strong>{isHi ? 'मेष संक्रांति दशमेश स्थिति (10th Lord Analysis)' : 'Mesha Ingress 10th-Lord Governance Focus'}</strong>
              <div style={{ fontSize: '12px', marginTop: '6px' }}>
                <div>
                  <strong>Mesha Lagna:</strong> {brief.tenthLordEval.meshaLagnaSign} ·{' '}
                  <strong>10th Sign:</strong> {brief.tenthLordEval.tenthHouseSign} ({brief.tenthLordEval.tenthLordPlanet}) →{' '}
                  <strong>House {brief.tenthLordEval.tenthLordHousePlaced}</strong>
                </div>
                <p style={{ margin: '6px 0 0' }}>{brief.tenthLordEval.indicationEn}</p>
              </div>
            </div>
          </div>

          <div className="av-medini-status-grid">
            {MUNDANE_TWELVE_HOUSES.map((h) => {
              const occupants = brief.meshaSnapshot.planets.filter((p) => p.houseNumber === h.houseNumber);
              return (
                <div key={h.houseNumber} className="av-medini-info-box">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                    <strong style={{ fontSize: '12.5px' }}>{isHi ? h.titleHi : h.titleEn}</strong>
                    {occupants.length > 0 && (
                      <span className="av-medini-pill" style={{ fontSize: '10px', flexShrink: 0 }}>
                        {occupants.map((o) => `${o.id}${o.isRetrograde ? '(R)' : ''}`).join(', ')}
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: '11.5px', margin: '4px 0 0' }}>{isHi ? h.domainsHi : h.domainsEn}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Single Lunation Multi-Country House Impact */}
      {tab === 'lunation' && (
        <div className="av-medini-stack">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <label style={{ fontSize: '12px', fontWeight: 600 }}>
              <Moon size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
              {isHi ? 'माह चुनें (1–12):' : 'Target Month (1–12):'}{' '}
              <input
                type="number"
                className="av-medini-input"
                style={{ width: '76px' }}
                min={1}
                max={12}
                value={lunationMonth}
                onChange={(e) => setLunationMonth(Math.min(Math.max(Number(e.target.value) || 1, 1), 12))}
              />
            </label>
            <div style={{ fontSize: '12px' }}>
              <strong>Amavasya (New Moon):</strong> {lunationImpact.amavasyaUtcIso} ·{' '}
              <strong>Sign:</strong> {lunationImpact.signName} ({lunationImpact.nakshatraName})
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(148,163,184,0.35)' }}>
                  <th style={{ padding: '6px' }}>Country</th>
                  <th style={{ padding: '6px' }}>Classical Ruling Sign</th>
                  <th style={{ padding: '6px' }}>House Affected by Lunation</th>
                  <th style={{ padding: '6px' }}>National Domain Activated</th>
                </tr>
              </thead>
              <tbody>
                {lunationImpact.countryImpacts.map((row) => (
                  <tr key={row.countryId} style={{ borderBottom: '1px solid rgba(148,163,184,0.16)' }}>
                    <td style={{ padding: '6px', fontWeight: 700 }}>{row.countryNameEn} ({row.countryId})</td>
                    <td style={{ padding: '6px' }}>{row.rulingSignName}</td>
                    <td style={{ padding: '6px', fontWeight: 700 }}>H{row.houseAffected}</td>
                    <td style={{ padding: '6px' }}>{row.houseDomainEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Planets & Classical Country Ruling Signs */}
      {tab === 'significations' && (
        <div className="av-medini-stack">
          <strong>{isHi ? 'मेदिनी ज्योतिष में ग्रह कारकत्व (वैदिक व आधुनिक संदर्भ)' : 'Planetary Significators in Mundane Astrology'}</strong>
          <div className="av-medini-status-grid">
            {MUNDANE_PLANET_SIGNIFICATIONS.map((p) => (
              <div key={p.bodyId} className="av-medini-info-box">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{p.bodyId}</strong>
                  <span className="av-medini-pill" style={{ fontSize: '10px' }}>
                    {p.tradition === 'classical_jyotish' ? 'Classical Jyotish' : 'Modern Western'}
                  </span>
                </div>
                <p style={{ fontSize: '12px', margin: '4px 0' }}>{isHi ? p.roleHi : p.roleEn}</p>
                <div style={{ fontSize: '11px', opacity: 0.78 }}>{p.commoditiesAndSectors}</div>
              </div>
            ))}
          </div>

          <strong style={{ marginTop: '6px' }}>
            <Globe size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
            {isHi ? 'प्रमुख देशों की शास्त्रीय राशियाँ (बृहत् संहिता / बी.वी. रमन मत)' : 'Classical Zodiacal Signs Attributed to Countries'}
          </strong>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(148,163,184,0.35)' }}>
                  <th style={{ padding: '6px' }}>Country</th>
                  <th style={{ padding: '6px' }}>Classical Sign</th>
                  <th style={{ padding: '6px' }}>Tradition / Source</th>
                </tr>
              </thead>
              <tbody>
                {COUNTRY_CLASSICAL_RULING_SIGNS.map((c) => (
                  <tr key={c.countryId} style={{ borderBottom: '1px solid rgba(148,163,184,0.16)' }}>
                    <td style={{ padding: '6px', fontWeight: 700 }}>{c.countryNameEn} ({c.countryId})</td>
                    <td style={{ padding: '6px' }}>{c.rulingSignName}</td>
                    <td style={{ padding: '6px' }}>{c.traditionSource}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Optional Ruler / Head-of-State Chart Comparison */}
      {tab === 'ruler' && (
        <div className="av-medini-stack">
          <div className="av-medini-info-box">
            <strong>{isHi ? 'राष्ट्राध्यक्ष / नेता जन्म कुंडली तुलना (स्वैच्छिक शोध)' : 'Head of State / Ruler Natal Chart Comparator'}</strong>
            <p style={{ fontSize: '12px', margin: '4px 0 8px' }}>
              {isHi
                ? 'शास्त्रीय नियम के अनुसार किसी राष्ट्र की कुंडली के साथ वर्तमान शासक की कुंडली की तुलना करें।'
                : `Compute a Ruler's sidereal placements alongside ${activeCountry.nameEn}'s ${year} Mesha Sankranti chart (${activeCountry.capitalCity}, ${activeCountry.primaryTimezone}).`}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'flex-end' }}>
              <label style={{ fontSize: '12px' }}>
                Leader Name / Title
                <input className="av-medini-input" style={{ display: 'block' }} value={rulerLabel} onChange={(e) => setRulerLabel(e.target.value)} />
              </label>
              <label style={{ fontSize: '12px' }}>
                Birth Date (DD-MM-YYYY)
                <DateDmyInput className="av-medini-input mono" compact value={rulerDate} onChange={setRulerDate} />
              </label>
              <label style={{ fontSize: '12px' }}>
                Birth Time (HH:MM:SS)
                <input className="av-medini-input" style={{ display: 'block', width: '115px' }} value={rulerTime} onChange={(e) => setRulerTime(e.target.value)} />
              </label>
              <button type="button" className="av-medini-pill" onClick={() => setRulerCalculated(true)}>
                Compute Ruler vs Nation Alignment
              </button>
            </div>
          </div>

          {rulerSnapshot && (
            <div className="av-medini-status-grid">
              <div className="av-medini-info-box">
                <strong>{rulerLabel} (Sidereal Positions)</strong>
                <div style={{ fontSize: '12px', marginTop: '6px', lineHeight: 1.6 }}>
                  <div><strong>Lagna:</strong> {SIGNS[rulerSnapshot.ascendantSignIndex].name} ({rulerSnapshot.ascendantDms})</div>
                  {rulerSnapshot.planets.slice(0, 9).map((p) => (
                    <div key={p.id}>
                      <strong>{p.id}:</strong> {p.signName} {p.dms} ({p.nakshatraName}) · H{p.houseNumber}
                    </div>
                  ))}
                </div>
              </div>

              <div className="av-medini-info-box">
                <strong>{activeCountry.nameEn} Mesha Sankranti ({year}) Comparison</strong>
                <div style={{ fontSize: '12px', marginTop: '6px', lineHeight: 1.6 }}>
                  <div><strong>Nation Mesha Lagna:</strong> {brief.tenthLordEval.meshaLagnaSign}</div>
                  <div><strong>Nation 10th House (Executive):</strong> {brief.tenthLordEval.tenthHouseSign} (Lord: {brief.tenthLordEval.tenthLordPlanet} in H{brief.tenthLordEval.tenthLordHousePlaced})</div>
                  <div>
                    <strong>Ruler Sun vs Nation Saturn/Jupiter Transits ({year}):</strong>{' '}
                    Compare Sun ({rulerSnapshot.planets.find((p) => p.id === 'Sun')?.signName}) & Moon ({rulerSnapshot.planets.find((p) => p.id === 'Moon')?.signName}) against Mesha Saturn ({brief.meshaSnapshot.planets.find((p) => p.id === 'Saturn')?.signName}) & Jupiter ({brief.meshaSnapshot.planets.find((p) => p.id === 'Jupiter')?.signName}).
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
