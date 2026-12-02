import React, { useMemo, useState } from 'react';
import { Compass, Layers, ShieldAlert, Sparkles } from 'lucide-react';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import { COUNTRY_CHARTS_CATALOG } from '../geography/countryChartsCatalog';
import {
  computeKoormaFullReport,
  computeSudarshanaDashaReport,
  KOORMA_GEO_ANCHORS,
  type KoormaMode,
} from '../classical/koormaAndSudarshanaEngine';
import type { MediniSettings } from '../types';

export interface MediniKoormaSudarshanaViewProps {
  settings: MediniSettings;
  isHi: boolean;
}

const TORT_DIR_COORDS: Record<string, { x: number; y: number }> = {
  center: { x: 250, y: 195 },
  east: { x: 250, y: 55 },
  south_east: { x: 375, y: 105 },
  south: { x: 405, y: 195 },
  south_west: { x: 375, y: 295 },
  west: { x: 250, y: 345 },
  north_west: { x: 125, y: 295 },
  north: { x: 95, y: 195 },
  north_east: { x: 125, y: 105 },
};

export const MediniKoormaSudarshanaView: React.FC<MediniKoormaSudarshanaViewProps> = ({
  settings,
  isHi,
}) => {
  const [koormaMode, setKoormaMode] = useState<KoormaMode>('dynamic_pvnr_lunar_ny');
  const [anchorId, setAnchorId] = useState<'india_center' | 'world_center' | 'selected_country'>('india_center');
  const [year, setYear] = useState<number>(settings.referenceEpochYear || 2026);

  const selectedCountry = useMemo(
    () => MEDINI_COUNTRIES.find((c) => c.countryId === settings.selectedCountryId) || MEDINI_COUNTRIES[0],
    [settings.selectedCountryId]
  );

  const anchor = useMemo(() => {
    if (anchorId === 'selected_country') {
      return {
        labelEn: `${selectedCountry.nameEn} (${selectedCountry.capitalCity})`,
        latitude: selectedCountry.latitude,
        longitude: selectedCountry.longitude,
        timezone: selectedCountry.primaryTimezone,
        offsetMinutes: selectedCountry.countryId === 'IN' ? 330 : 0,
      };
    }
    const preset = KOORMA_GEO_ANCHORS.find((a) => a.id === anchorId) || KOORMA_GEO_ANCHORS[0];
    return {
      labelEn: preset.labelEn,
      latitude: preset.latitude,
      longitude: preset.longitude,
      timezone: preset.timezone,
      offsetMinutes: preset.offsetMinutes,
    };
  }, [anchorId, selectedCountry]);

  const koorma = useMemo(
    () =>
      computeKoormaFullReport({
        mode: koormaMode,
        year,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
        latitude: anchor.latitude,
        longitude: anchor.longitude,
        timezone: anchor.timezone,
        offsetMinutes: anchor.offsetMinutes,
        anchorLabelEn: anchor.labelEn,
      }),
    [koormaMode, year, settings.ayanamsa, settings.nodeMode, anchor]
  );

  const primaryCountryChart = useMemo(() => {
    const matches = COUNTRY_CHARTS_CATALOG.filter((c) => c.countryId === selectedCountry.countryId);
    return matches.find((c) => c.isPrimaryReference) || matches[0] || COUNTRY_CHARTS_CATALOG[0];
  }, [selectedCountry.countryId]);

  const sudarshana = useMemo(() => {
    const baseIso = `${primaryCountryChart.eventDateIso}T${primaryCountryChart.localTimeHms || '00:00:00'}Z`;
    return computeSudarshanaDashaReport({
      foundationUtcIso: baseIso,
      targetYear: year,
      latitude: primaryCountryChart.latitude,
      longitude: primaryCountryChart.longitude,
      timezone: primaryCountryChart.timezone,
      offsetMinutes: primaryCountryChart.utcOffsetMinutes ?? 0,
      ayanamsha: settings.ayanamsa,
      nodeMode: settings.nodeMode,
    });
  }, [primaryCountryChart, year, settings.ayanamsa, settings.nodeMode]);

  return (
    <div className="av-medini-stack">
      {/* Koorma Chakra Panel */}
      <section className="av-medini-card">
        <div className="av-medini-card-head">
          <div>
            <h2>
              <Compass size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {isHi
                ? 'कूर्म चक्र (Static & Dynamic), सर्वतोभद्र वेध व D30/D40/D60'
                : 'Koorma Chakra (Static & Dynamic), Sarvatobhadra Vedha & D30/D40/D60'}
            </h2>
            <p className="av-medini-muted">
              {isHi
                ? 'बृहत् संहिता स्थिर कूर्म मानचित्र एवं चैत्र प्रतिपदा लग्न-नक्षत्र आधारित डायनामिक भौगोलिक केंद्र विश्लेषण।'
                : 'Classical Brihat Samhita & Rudrayamala Tortoise Wheel + PVNR Dynamic Chaitra Lunar NY Geographical Centre mapping.'}
            </p>
          </div>

          <div className="av-medini-filter-row">
            <label className="av-medini-field-inline">
              <span>{isHi ? 'पद्धति:' : 'Mode:'}</span>
              <select value={koormaMode} onChange={(e) => setKoormaMode(e.target.value as KoormaMode)}>
                <option value="dynamic_pvnr_lunar_ny">
                  {isHi ? 'डायनामिक (चैत्र प्रतिपदा लग्न=पूर्व)' : 'Dynamic (Chaitra NY Lagna = East)'}
                </option>
                <option value="varahamihira_static">
                  {isHi ? 'वराहमिहिर (कृतिका मध्य)' : 'Brihat Samhita (Krittika Center)'}
                </option>
                <option value="rudrayamala_static">
                  {isHi ? 'रुद्रयामल (अश्विनी उत्तर)' : 'Rudrayamala (Ashwini North)'}
                </option>
              </select>
            </label>

            <label className="av-medini-field-inline">
              <span>{isHi ? 'भौगोलिक केंद्र:' : 'Geo Centre:'}</span>
              <select
                value={anchorId}
                onChange={(e) => setAnchorId(e.target.value as 'india_center' | 'world_center' | 'selected_country')}
              >
                <option value="india_center">{isHi ? 'भारत केंद्र (विदिशा/उज्जैन)' : 'India Geo Centre (Vidisha/Ujjain)'}</option>
                <option value="world_center">{isHi ? 'विश्व केंद्र (माउंट मेरु, केन्या)' : 'World Geo Centre (Mt. Meru, Kenya)'}</option>
                <option value="selected_country">{selectedCountry.nameEn}</option>
              </select>
            </label>

            <label className="av-medini-field-inline">
              <span>{isHi ? 'वर्ष:' : 'Year:'}</span>
              <input
                type="number"
                min={1900}
                max={2100}
                value={year}
                onChange={(e) => setYear(Math.min(2100, Math.max(1900, Number(e.target.value) || 2026)))}
                style={{ width: 82, padding: '6px 8px', borderRadius: 8, border: '1px solid var(--border, #cbd5e1)' }}
              />
            </label>
          </div>
        </div>

        <p style={{ fontSize: 12.5, marginTop: 8 }}>
          <strong>{isHi ? 'लग्न नक्षत्र:' : 'Anchor Lagna & Star:'}</strong> {koorma.lagnaSignName} · {koorma.lagnaNakshatraName} ·{' '}
          <span className="av-medini-muted">{isHi ? koorma.methodologyNoteHi : koorma.methodologyNoteEn}</span>
        </p>

        {/* Interactive Tortoise Wheel SVG + Direction Risk Cards */}
        <div className="av-medini-two-col" style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 8, border: '1px solid var(--border, #e2e8f0)', borderRadius: 12 }}>
            <svg viewBox="0 0 500 390" style={{ width: '100%', maxWidth: 460, height: 'auto' }} role="img" aria-label="Koorma Chakra Tortoise Diagram">
              {/* Outer Tortoise Carapace Ellipse */}
              <ellipse cx="250" cy="195" rx="125" ry="110" fill="rgba(15, 118, 110, 0.06)" stroke="#0f766e" strokeWidth="2" />
              {/* Head (East Top in diagram matching user's diagram) */}
              <path d="M 225 90 L 225 56 L 250 40 L 275 56 L 275 90" fill="rgba(245, 158, 11, 0.1)" stroke="#0f766e" strokeWidth="1.6" />
              {/* Tail (West Bottom) */}
              <polygon points="230,304 250,350 270,304" fill="rgba(100,116,139,0.1)" stroke="#0f766e" strokeWidth="1.6" />
              {/* Center Ring */}
              <circle cx="250" cy="195" r="46" fill="rgba(255,255,255,0.85)" stroke="#0f766e" strokeWidth="1.8" />
              {/* Radial Spokes */}
              <line x1="250" y1="40" x2="250" y2="149" stroke="#94a3b8" strokeWidth="1.2" />
              <line x1="250" y1="241" x2="250" y2="350" stroke="#94a3b8" strokeWidth="1.2" />
              <line x1="125" y1="195" x2="204" y2="195" stroke="#94a3b8" strokeWidth="1.2" />
              <line x1="296" y1="195" x2="375" y2="195" stroke="#94a3b8" strokeWidth="1.2" />
              <line x1="160" y1="115" x2="218" y2="162" stroke="#94a3b8" strokeWidth="1.1" />
              <line x1="340" y1="115" x2="282" y2="162" stroke="#94a3b8" strokeWidth="1.1" />
              <line x1="160" y1="275" x2="218" y2="228" stroke="#94a3b8" strokeWidth="1.1" />
              <line x1="340" y1="275" x2="282" y2="228" stroke="#94a3b8" strokeWidth="1.1" />

              {koorma.zones.map((z) => {
                const pos = TORT_DIR_COORDS[z.direction] || { x: 250, y: 195 };
                const isHigh = z.stressScore >= 5;
                return (
                  <g key={z.direction}>
                    <text
                      x={pos.x}
                      y={pos.y - 10}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="800"
                      fill={isHigh ? '#b91c1c' : '#0f172a'}
                    >
                      {z.sanskritLabel} ({z.labelEn.split(' ')[0]})
                    </text>
                    <text x={pos.x} y={pos.y + 4} textAnchor="middle" fontSize="9.2" fill="#334155">
                      {z.nakshatraNames.map((n) => n.slice(0, 6)).join(', ')}
                    </text>
                    {z.occupyingPlanets.length > 0 && (
                      <text x={pos.x} y={pos.y + 16} textAnchor="middle" fontSize="9" fontWeight="700" fill="#0369a1">
                        [{z.occupyingPlanets.join(',')}] · V:{z.maleficVedhaCount}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="av-medini-table-wrap">
            <table className="av-medini-table">
              <thead>
                <tr>
                  <th>{isHi ? 'दिशा / शरीर भाग' : 'Direction'}</th>
                  <th>{isHi ? 'नक्षत्र (आंतरिक / मध्य / बाह्य)' : '3 Stars (Near / Mid / Outer)'}</th>
                  <th>{isHi ? 'ग्रह व स.भ. वेध' : 'Planets & SBC Vedha'}</th>
                  <th>{isHi ? 'क्षेत्र व स्थिति' : 'Region & Stress'}</th>
                </tr>
              </thead>
              <tbody>
                {koorma.zones.map((z) => (
                  <tr key={z.direction}>
                    <td>
                      <strong>{isHi ? z.labelHi : z.labelEn}</strong>
                      <div className="av-medini-muted" style={{ fontSize: 10.5 }}>
                        {z.planetaryRuler}
                      </div>
                    </td>
                    <td style={{ fontSize: 11.5 }}>{z.nakshatraNames.join(' · ')}</td>
                    <td style={{ fontSize: 11.5 }}>
                      {z.occupyingPlanets.length > 0 ? z.occupyingPlanets.join(', ') : '—'} ·{' '}
                      <span style={{ color: z.maleficVedhaCount > 0 ? '#b91c1c' : '#15803d', fontWeight: 700 }}>
                        M:{z.maleficVedhaCount} / B:{z.beneficVedhaCount}
                      </span>
                    </td>
                    <td style={{ fontSize: 11.5 }}>
                      <div><strong>{isHi ? z.statusLabelHi : z.statusLabelEn}</strong></div>
                      <div className="av-medini-muted">{isHi ? z.modernRegionsHi : z.modernRegionsEn}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Mundane Higher Divisionals D1 / D9 / D30 / D40 / D60 */}
      <section className="av-medini-card">
        <h3>
          <Layers size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {isHi
            ? 'मेदिनी उच्च वर्ग कुंडली (D30, D40, D60 — सटीक समय होने से पूर्ण विश्वसनीय)'
            : 'Mundane Higher Divisionals (D30, D40, D60 — Exact Ingress Moment Precision)'}
        </h3>
        <div className="av-medini-kpi-grid" style={{ marginTop: 8 }}>
          {koorma.vargas.map((v) => (
            <div key={v.varga} className="av-medini-kpi">
              <span>{v.titleEn}</span>
              <strong>{v.ascendantSign} Lagna</strong>
              <small>
                Sa: {v.keyPlanets.find((p) => p.id === 'Saturn')?.signName} · Ma: {v.keyPlanets.find((p) => p.id === 'Mars')?.signName}
              </small>
            </div>
          ))}
        </div>
      </section>

      {/* Parashara Sudarshana Chakra Dasha (SC Dasha) */}
      <section className="av-medini-card">
        <h3>
          <Sparkles size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {isHi
            ? `सुदर्शन चक्र दशा (SC Dasha): ${selectedCountry.nameHi} — वर्ष ${year}`
            : `Parashara Sudarshana Chakra Dasha (SC Dasha): ${selectedCountry.nameEn} — Year ${year}`}
        </h3>
        <p className="av-medini-muted" style={{ fontSize: 12 }}>
          Foundation: {primaryCountryChart.labelEn} ({sudarshana.foundationDateIso}) · Running Age: {sudarshana.runningAgeYear} ·{' '}
          Active Progression House: <strong>{sudarshana.activeAnnualHouse}H</strong> · Dasha Pravesha Lagna: <strong>{sudarshana.praveshaLagnaSign}</strong>
        </p>

        <div className="av-medini-table-wrap" style={{ marginTop: 10 }}>
          <table className="av-medini-table">
            <thead>
              <tr>
                <th>{isHi ? 'भाव व विषय' : 'House & Theme'}</th>
                <th>{isHi ? 'प्रगति राशि (लग्न / चंद्र / सूर्य)' : 'Progressed Signs (La / Mo / Su)'}</th>
                <th>{isHi ? 'शक्ति स्कोर' : 'Strength Scores'}</th>
                <th>{isHi ? '2+ संदर्भ संगम (Convergence)' : '2+ Reference Convergence'}</th>
                <th>{isHi ? 'प्रबल / राहु कारण' : 'Key Factors'}</th>
              </tr>
            </thead>
            <tbody>
              {sudarshana.houseSignals.map((hs) => (
                <tr key={hs.houseNumber} style={{ background: hs.strongReferencesCount >= 2 ? 'rgba(15, 118, 110, 0.06)' : undefined }}>
                  <td>
                    <strong>{isHi ? hs.themesHi : hs.themesEn}</strong>
                  </td>
                  <td style={{ fontSize: 12 }}>
                    {hs.signFromLagna} / {hs.signFromMoon} / {hs.signFromSun}
                  </td>
                  <td style={{ fontSize: 12 }}>
                    La:{hs.lagnaStrengthScore} · Mo:{hs.moonStrengthScore} · Su:{hs.sunStrengthScore}
                  </td>
                  <td>
                    <span
                      className="av-medini-pill"
                      style={{
                        fontSize: 11,
                        background: hs.strongReferencesCount >= 2 ? 'rgba(22,163,74,0.16)' : 'rgba(100,116,139,0.12)',
                        color: hs.strongReferencesCount >= 2 ? '#15803d' : '#475569',
                      }}
                    >
                      {hs.strongReferencesCount}/3 {hs.strongReferencesCount >= 2 ? 'Strong' : 'Mixed'}
                      {hs.rahuWeakenedRefs > 0 ? ` · Ra:${hs.rahuWeakenedRefs}` : ''}
                    </span>
                  </td>
                  <td style={{ fontSize: 11.5 }}>{hs.reasons.join(' · ') || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="av-medini-alert-banner" style={{ marginTop: 12 }}>
          <ShieldAlert size={15} />
          <span>{sudarshana.cautionTextEn}</span>
        </div>
      </section>
    </div>
  );
};
