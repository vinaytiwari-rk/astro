import React, { useMemo, useState } from 'react';
import { Calendar, Crown, Scale, ShieldAlert } from 'lucide-react';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import {
  computeNavVarshCabinet,
  PANCHANGA_TRADITIONS,
  type PanchangaTraditionId,
} from '../classical/navVarshCabinetEngine';
import { computeNewMoonDiwaliReport } from '../classical/knRaoMundaneEngine';
import { MediniYearControl } from '../components/MediniYearControl';
import type { MediniSettings } from '../types';

export interface MediniNavVarshViewProps {
  settings: MediniSettings;
  isHi: boolean;
}

export const MediniNavVarshView: React.FC<MediniNavVarshViewProps> = ({ settings, isHi }) => {
  const [year, setYear] = useState<number>(settings.referenceEpochYear || 2026);
  const [tradition, setTradition] = useState<PanchangaTraditionId>('drik_siddhanta');

  const country = useMemo(
    () => MEDINI_COUNTRIES.find((c) => c.countryId === settings.selectedCountryId) || MEDINI_COUNTRIES[0],
    [settings.selectedCountryId]
  );

  const offsetMinutes = country.countryId === 'IN' ? 330 : 0;

  const report = useMemo(
    () =>
      computeNavVarshCabinet({
        year,
        tradition,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
        latitude: country.latitude,
        longitude: country.longitude,
        timezone: country.primaryTimezone,
        offsetMinutes,
      }),
    [year, tradition, settings.ayanamsa, settings.nodeMode, country, offsetMinutes]
  );

  const activeTraditionMeta = PANCHANGA_TRADITIONS.find((t) => t.id === tradition) || PANCHANGA_TRADITIONS[0];

  const knRaoReport = useMemo(
    () =>
      computeNewMoonDiwaliReport({
        year,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
        latitude: country.latitude,
        longitude: country.longitude,
        timezone: country.primaryTimezone,
        offsetMinutes,
      }),
    [year, settings.ayanamsa, settings.nodeMode, country.latitude, country.longitude, country.primaryTimezone, offsetMinutes]
  );

  return (
    <div className="av-medini-stack">
      <section className="av-medini-card">
        <div className="av-medini-card-head">
          <div>
            <h2>
              <Crown size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {isHi
                ? 'हिन्दू नववर्ष व संपूर्ण 11-अधिकारी नवनायक मंडल'
                : 'Hindu Nav Varsh & Complete 11-Adhikari Nava Nayaka Mandal'}
            </h2>
            <p className="av-medini-muted">
              {isHi
                ? `चैत्र शुक्ल प्रतिपदा, मेष संक्रांति व आर्द्रा प्रवेश आधारित वर्षफल (${country.nameHi} · ${country.capitalCity})`
                : `Chaitra Shukla Pratipada, Mesha Sankranti & Ardra Pravesha annual cabinet (${country.nameEn} · ${country.capitalCity})`}
            </p>
          </div>

          <div className="av-medini-filter-row">
            <label className="av-medini-field-inline">
              <span>{isHi ? 'वर्ष:' : 'Year:'}</span>
              <MediniYearControl year={year} onChangeYear={setYear} isHi={isHi} />
            </label>

            <label className="av-medini-field-inline">
              <span>{isHi ? 'पंचांग परंपरा:' : 'Panchanga Tradition:'}</span>
              <select
                value={tradition}
                onChange={(e) => setTradition(e.target.value as PanchangaTraditionId)}
              >
                {PANCHANGA_TRADITIONS.map((tr) => (
                  <option key={tr.id} value={tr.id}>
                    {isHi ? tr.labelHi : tr.labelEn}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <p className="av-medini-muted" style={{ fontSize: 12, marginTop: 6 }}>
          {isHi ? activeTraditionMeta.descriptionHi : activeTraditionMeta.descriptionEn}
        </p>

        {/* Key Year Identity Cards */}
        <div className="av-medini-kpi-grid" style={{ marginTop: 12 }}>
          <div className="av-medini-kpi">
            <span>{isHi ? 'संवत्सर (60-वर्षीय चक्र)' : 'Samvatsara (60-Year)'}</span>
            <strong>{isHi ? report.samvatsara.samvatsaraNameHi : report.samvatsara.samvatsaraNameEn}</strong>
            <small>Saka {report.samvatsara.sakaYear} · Vikrama {report.samvatsara.vikramaYear}</small>
          </div>
          <div className="av-medini-kpi">
            <span>{isHi ? 'चैत्र प्रतिपदा व लग्न' : 'Pratipada Sunrise & Lagna'}</span>
            <strong>{report.pratipadaChart.ascendantSignName}</strong>
            <small>{report.samvatsara.pratipadaLocalDateDmy} · {report.pratipadaChart.ascendantDms}</small>
          </div>
          <div className="av-medini-kpi">
            <span>{isHi ? 'मेष संक्रांति / आर्द्रा प्रवेश' : 'Mesha Sankranti / Ardra'}</span>
            <strong>{report.samvatsara.meshaSankrantiLocalDateDmy}</strong>
            <small>{isHi ? `आर्द्रा: ${report.ardraPraveshaDateDmy}` : `Ardra: ${report.ardraPraveshaDateDmy}`}</small>
          </div>
          <div className="av-medini-kpi">
            <span>{isHi ? 'मंत्रिमंडल संतुलन' : 'Cabinet Saumya/Krura Ratio'}</span>
            <strong>
              {report.beneficCount} {isHi ? 'शुभ' : 'Benefic'} / {report.maleficCount} {isHi ? 'पाप' : 'Malefic'}
            </strong>
            <small>{isHi ? '10 ग्रहाधिकार + 1 संवत्सर देव' : '10 Planetary Portfolios + Samvatsara'}</small>
          </div>
        </div>
      </section>

      {/* Complete 11-Adhikari Table */}
      <section className="av-medini-card">
        <h3>
          <Calendar size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {isHi ? 'संपूर्ण 11-अधिकारी तालिका (Nava Nayaka Mandal)' : 'Complete 11-Adhikari Portfolio Registry'}
        </h3>
        <div className="av-medini-table-wrap">
          <table className="av-medini-table">
            <thead>
              <tr>
                <th>{isHi ? 'अधिकारी पद' : 'Portfolio Role'}</th>
                <th>{isHi ? 'अधिपति ग्रह' : 'Ruling Lord'}</th>
                <th>{isHi ? 'स्वभाव' : 'Nature'}</th>
                <th>{isHi ? 'गणना आधार (संक्रांति/प्रवेश)' : 'Astronomical Anchor'}</th>
                <th>{isHi ? 'शास्त्रीय वर्षफल संकेत' : 'Classical Sectoral Effect'}</th>
              </tr>
            </thead>
            <tbody>
              {report.cabinet.map((row) => (
                <tr key={row.roleId}>
                  <td><strong>{isHi ? row.titleHi : row.titleEn}</strong></td>
                  <td><strong>{row.planet}</strong></td>
                  <td>
                    <span
                      className="av-medini-pill"
                      style={{
                        fontSize: 11,
                        background:
                          row.nature === 'benefic'
                            ? 'rgba(212, 160, 23, 0.18)'
                            : row.nature === 'malefic'
                              ? 'rgba(220,38,38,0.12)'
                              : 'rgba(139,92,246,0.14)',
                        color:
                          row.nature === 'benefic'
                            ? '#78350F'
                            : row.nature === 'malefic'
                              ? '#b91c1c'
                              : '#6d28d9',
                      }}
                    >
                      {row.nature === 'benefic'
                        ? (isHi ? 'सौम्य (शुभ)' : 'Saumya / Benefic')
                        : row.nature === 'malefic'
                          ? (isHi ? 'क्रूर (कठोर)' : 'Krura / Malefic')
                          : (isHi ? 'त्रिदेव युग' : 'Cycle Devata')}
                    </span>
                  </td>
                  <td style={{ fontSize: 12 }}>
                    {isHi ? row.determiningAnchorHi : row.determiningAnchorEn}
                  </td>
                  <td style={{ fontSize: 12 }}>
                    {isHi ? row.domainImpactHi : row.domainImpactEn}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Macro Domain Synthesis */}
      <section className="av-medini-card">
        <h3>
          <Scale size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {isHi ? 'विभागवार वर्षफल संश्लेषण' : 'Sectoral Nav Varsh Synthesis'}
        </h3>
        <div className="av-medini-two-col">
          {report.domainSummaries.map((dom, i) => (
            <div key={i} style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border, #e2e8f0)' }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{isHi ? dom.domainHi : dom.domainEn}</div>
              <div className="av-medini-muted" style={{ fontSize: 11.5, marginTop: 2 }}>{dom.rulingLords}</div>
              <p style={{ fontSize: 12.5, marginTop: 6, marginBottom: 0 }}>
                {isHi ? dom.assessmentHi : dom.assessmentEn}
              </p>
            </div>
          ))}
        </div>

        <div className="av-medini-alert-banner" style={{ marginTop: 12 }}>
          <ShieldAlert size={15} />
          <span>{isHi ? report.traditionNoteHi : report.traditionNoteEn}</span>
        </div>
      </section>

      {/* Chaitra Shukla Pratipada 4-Condition Leadership Stability Audit */}
      <section className="av-medini-card">
        <div className="av-medini-card-head">
          <div>
            <h3>
              <ShieldAlert size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {isHi
                ? 'चैत्र शुक्ल प्रतिपदा: 4-चरणीय नेतृत्व एवं सत्ता स्थिरता ऑडिट'
                : 'Chaitra Shukla Pratipada: 4-Condition Leadership & Regime Stability Audit'}
            </h3>
            <p className="av-medini-muted">
              {isHi
                ? `सक्रिय संकेत: ${report.leadershipAudit.triggeredCount}/4 · स्तर: ${report.leadershipAudit.riskLevel}${report.leadershipAudit.navamsha10HAfflicted ? ' · नवांश (D9) दशम भाव पर क्रूर प्रभाव' : ''}`
                : `Triggered: ${report.leadershipAudit.triggeredCount}/4 · Risk Level: ${report.leadershipAudit.riskLevel}${report.leadershipAudit.navamsha10HAfflicted ? ' · Navamsha (D9) 10H Afflicted' : ''}`}
            </p>
          </div>
        </div>
        <div className="av-medini-status-grid" style={{ marginTop: 8 }}>
          {report.leadershipAudit.conditions.map((cond) => (
            <div
              key={cond.id}
              className="av-medini-info-box"
              style={{
                borderLeft: `3px solid ${cond.triggered ? '#d97706' : '#5C2A12'}`,
              }}
            >
              <strong>{isHi ? cond.labelHi : cond.labelEn}</strong>
              <p style={{ margin: '4px 0 0', fontSize: 12 }}>
                {cond.triggered ? (isHi ? 'सक्रिय: ' : 'Triggered: ') : isHi ? 'संतुलित: ' : 'Clear: '}
                {isHi ? cond.detailHi : cond.detailEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* K.N. Rao / Bharatiya Vidya Bhavan Mundane Parameters */}
      <section className="av-medini-card">
        <h3>
          <Calendar size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {isHi
            ? `वार्षिक दीपावली अमावस्या, संक्षिप्त दशा, संघट्ट चक्र व सौर चक्र (${year})`
            : `Annual Diwali New Moon, Condensed Dasha, Sanghatta Chakra & Solar Cycle (${year})`}
        </h3>
        <p className="av-medini-muted" style={{ fontSize: 12.5 }}>
          {isHi
            ? `दीपावली अमावस्या (New Moon): ${knRaoReport.amavasyaUtcIso.replace('T', ' ').slice(0, 16)} UTC · लग्न: ${knRaoReport.snapshot.ascendantSignName}`
            : `Diwali New Moon Chart: ${knRaoReport.amavasyaUtcIso.replace('T', ' ').slice(0, 16)} UTC · Lagna: ${knRaoReport.snapshot.ascendantSignName}`}
        </p>

        <div className="av-medini-two-col" style={{ marginTop: 10 }}>
          <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border, #e2e8f0)' }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>
              {isHi ? 'शनि–मंगल अंश व आर्थिक-व्यापारिक दृष्टि' : 'Saturn–Mars Degree Orb & Diwali Trade Outlook'}
            </div>
            <p style={{ fontSize: 12.5, marginTop: 6, marginBottom: 6 }}>
              {isHi ? knRaoReport.saturnMarsRelationHi : knRaoReport.saturnMarsRelationEn}
            </p>
            <p className="av-medini-muted" style={{ fontSize: 12, margin: 0 }}>
              {isHi ? knRaoReport.outlookHi : knRaoReport.outlookEn}
            </p>
          </div>

          <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border, #e2e8f0)' }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>
              {isHi ? '11-वर्षीय सौर चक्र व संघट्ट राशि चक्र' : '11-Year Solar Cycle & Sanghatta Rashi Chakra'}
            </div>
            <p style={{ fontSize: 12.5, marginTop: 6, marginBottom: 6 }}>
              {isHi ? knRaoReport.solarCycle.noteHi : knRaoReport.solarCycle.noteEn}
            </p>
            {knRaoReport.sanghattaLinks.length === 0 ? (
              <p className="av-medini-muted" style={{ fontSize: 12, margin: 0 }}>
                {isHi ? 'दीपावली कुंडली में कोई तीव्र संघट्ट क्रूर अक्ष सक्रिय नहीं।' : 'No high-severity malefic Sanghatta Chakra axis active in this chart.'}
              </p>
            ) : (
              <ul style={{ margin: '4px 0 0 16px', padding: 0, fontSize: 12 }}>
                {knRaoReport.sanghattaLinks.slice(0, 4).map((lnk, idx) => (
                  <li key={idx} style={{ marginBottom: 4 }}>
                    <strong>{lnk.planetA}–{lnk.planetB}</strong> ({lnk.signAName}–{lnk.signBName}): {isHi ? lnk.noteHi : lnk.noteEn}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Condensed Annual Vimshottari Dasha */}
        <div className="av-medini-table-wrap" style={{ marginTop: 12 }}>
          <table className="av-medini-table">
            <thead>
              <tr>
                <th>{isHi ? 'संक्षिप्त महादशा (Condensed Dasha)' : 'Condensed Mahadasha (1-Yr)'}</th>
                <th>{isHi ? 'अवधि (दिन)' : 'Duration (Days)'}</th>
                <th>{isHi ? 'प्रारंभ तिथि' : 'Start Date'}</th>
                <th>{isHi ? 'समाप्ति तिथि' : 'End Date'}</th>
              </tr>
            </thead>
            <tbody>
              {knRaoReport.condensedDasha.map((d, i) => (
                <tr key={i}>
                  <td><strong>{isHi ? `${d.lordHi} (${d.lord})` : d.lord}</strong></td>
                  <td>{d.durationDays} d</td>
                  <td>{d.startIso}</td>
                  <td>{d.endIso}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
