import React, { useMemo, useState } from 'react';
import { Award, Clock, Layers, ShieldAlert } from 'lucide-react';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import { COUNTRY_CHARTS_CATALOG } from '../geography/countryChartsCatalog';
import {
  computeNationalVimshottariTimeline,
  evaluateOathOrInaugurationChart,
  OATH_INAUGURATION_PRESETS,
} from '../classical/oathAndInaugurationEngine';
import type { MediniSettings } from '../types';

export interface MediniOathInaugurationViewProps {
  settings: MediniSettings;
  isHi: boolean;
}

export const MediniOathInaugurationView: React.FC<MediniOathInaugurationViewProps> = ({
  settings,
  isHi,
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(OATH_INAUGURATION_PRESETS[0].id);
  const activePreset = useMemo(
    () => OATH_INAUGURATION_PRESETS.find((p) => p.id === selectedPresetId) || OATH_INAUGURATION_PRESETS[0],
    [selectedPresetId]
  );

  const [dateIso, setDateIso] = useState<string>(activePreset.eventDateIso);
  const [timeHms, setTimeHms] = useState<string>(activePreset.localTimeHms);
  const [offsetMin, setOffsetMin] = useState<number>(activePreset.utcOffsetMinutes);
  const [lat, setLat] = useState<number>(activePreset.latitude);
  const [lon, setLon] = useState<number>(activePreset.longitude);

  const selectedCountry = useMemo(
    () => MEDINI_COUNTRIES.find((c) => c.countryId === settings.selectedCountryId) || MEDINI_COUNTRIES[0],
    [settings.selectedCountryId]
  );

  const primaryCountryChart = useMemo(() => {
    const matches = COUNTRY_CHARTS_CATALOG.filter((c) => c.countryId === selectedCountry.countryId);
    return matches.find((c) => c.isPrimaryReference) || matches[0] || COUNTRY_CHARTS_CATALOG[0];
  }, [selectedCountry.countryId]);

  const nationalFoundationUtcIso = `${primaryCountryChart.eventDateIso}T${primaryCountryChart.localTimeHms || '00:00:00'}Z`;

  const applyPreset = (id: string) => {
    setSelectedPresetId(id);
    const p = OATH_INAUGURATION_PRESETS.find((item) => item.id === id);
    if (p) {
      setDateIso(p.eventDateIso);
      setTimeHms(p.localTimeHms);
      setOffsetMin(p.utcOffsetMinutes);
      setLat(p.latitude);
      setLon(p.longitude);
    }
  };

  const oathReport = useMemo(
    () =>
      evaluateOathOrInaugurationChart({
        eventDateIso: dateIso,
        localTimeHms: timeHms,
        utcOffsetMinutes: offsetMin,
        timezone: activePreset.timezone,
        latitude: lat,
        longitude: lon,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
        nationalFoundationUtcIso,
      }),
    [dateIso, timeHms, offsetMin, activePreset.timezone, lat, lon, settings.ayanamsa, settings.nodeMode, nationalFoundationUtcIso]
  );

  const vimshottari = useMemo(
    () =>
      computeNationalVimshottariTimeline({
        foundationUtcIso: nationalFoundationUtcIso,
        latitude: primaryCountryChart.latitude,
        longitude: primaryCountryChart.longitude,
        timezone: primaryCountryChart.timezone,
        offsetMinutes: primaryCountryChart.utcOffsetMinutes ?? 0,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
        referenceYear: settings.referenceEpochYear || 2026,
      }),
    [nationalFoundationUtcIso, primaryCountryChart, settings.ayanamsa, settings.nodeMode, settings.referenceEpochYear]
  );

  return (
    <div className="av-medini-stack">
      <section className="av-medini-card">
        <div className="av-medini-card-head">
          <div>
            <h2>
              <Award size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {isHi
                ? 'शपथ ग्रहण, संस्था स्थापना एवं राष्ट्रीय दशा विश्लेषण'
                : 'Oath Ceremony, Institutional Inauguration & National Dasha Engine'}
            </h2>
            <p className="av-medini-muted">
              {isHi
                ? 'प्रधानमंत्री, राष्ट्रपति, संविधान व केंद्रीय बैंक स्थापना कुंडली तथा राष्ट्र-कुंडली से 10वें/4थे/7वें भाव की तुलना।'
                : 'Evaluates PM/President swearing-in Muhurta, constitutional/institutional founding moments & National Vimshottari timing.'}
            </p>
          </div>
        </div>

        <div className="av-medini-filter-row" style={{ marginTop: 12 }}>
          <label className="av-medini-field-inline">
            <span>{isHi ? 'प्रमुख उदाहरण:' : 'Preset:'}</span>
            <select value={selectedPresetId} onChange={(e) => applyPreset(e.target.value)}>
              {OATH_INAUGURATION_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {isHi ? p.roleTitleHi : p.roleTitleEn}
                </option>
              ))}
            </select>
          </label>

          <label className="av-medini-field-inline">
            <span>{isHi ? 'दिनांक:' : 'Date:'}</span>
            <input
              type="date"
              value={dateIso}
              onChange={(e) => setDateIso(e.target.value)}
              style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid var(--border, #cbd5e1)' }}
            />
          </label>

          <label className="av-medini-field-inline">
            <span>{isHi ? 'स्थानीय समय:' : 'Local Time:'}</span>
            <input
              type="time"
              step="1"
              value={timeHms}
              onChange={(e) => setTimeHms(e.target.value.length === 5 ? `${e.target.value}:00` : e.target.value)}
              style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid var(--border, #cbd5e1)' }}
            />
          </label>
        </div>

        <div className="av-medini-kpi-grid" style={{ marginTop: 12 }}>
          <div className="av-medini-kpi">
            <span>{isHi ? 'शपथ लग्न' : 'Oath / Inauguration Lagna'}</span>
            <strong>{oathReport.chart.ascendantSignName}</strong>
            <small>{oathReport.chart.ascendantDms} · Moon: {oathReport.moonNakshatra}</small>
          </div>
          <div className="av-medini-kpi">
            <span>{isHi ? 'स्रोत विश्वसनीयता' : 'Timestamp Reliability'}</span>
            <strong>{activePreset.sourceReliability}</strong>
            <small>{activePreset.locationName}</small>
          </div>
          <div className="av-medini-kpi">
            <span>{isHi ? 'राष्ट्र-कुंडली संबंध' : 'National Chart Overlay'}</span>
            <strong style={{ fontSize: 13 }}>{isHi ? oathReport.nationalOverlaySummaryHi : oathReport.nationalOverlaySummaryEn}</strong>
          </div>
          <div className="av-medini-kpi">
            <span>{isHi ? `${selectedCountry.nameHi} विंशोत्तरी महादशा` : `${selectedCountry.nameEn} Active Vimshottari`}</span>
            <strong>{vimshottari.activeMahadasha?.lord || '—'} Mahadasha</strong>
            <small>
              {vimshottari.activeMahadasha
                ? `${vimshottari.activeMahadasha.startYear}–${vimshottari.activeMahadasha.endYear} (${vimshottari.moonNakshatraName})`
                : 'Base Cycle'}
            </small>
          </div>
        </div>
      </section>

      {/* Key Mundane Houses of the Oath Chart */}
      <section className="av-medini-card">
        <h3>
          <Layers size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {isHi ? 'शपथ कुंडली भाव विश्लेषण (1, 4, 6, 7, 10, 11 भाव)' : 'Executive & Civic House Audit (Houses 1, 4, 6, 7, 10, 11)'}
        </h3>
        <div className="av-medini-table-wrap">
          <table className="av-medini-table">
            <thead>
              <tr>
                <th>{isHi ? 'भाव व क्षेत्र' : 'House & Mandate'}</th>
                <th>{isHi ? 'राशि / स्वामी' : 'Sign / Lord'}</th>
                <th>{isHi ? 'स्थित ग्रह' : 'Occupants'}</th>
                <th>{isHi ? 'शास्त्रीय मूल्यांकन' : 'Assessment'}</th>
              </tr>
            </thead>
            <tbody>
              {oathReport.houseEvaluations.map((he) => (
                <tr key={he.houseNumber}>
                  <td><strong>{isHi ? he.labelHi : he.labelEn}</strong></td>
                  <td>{he.signName} ({he.lord})</td>
                  <td>{he.occupants.length > 0 ? he.occupants.join(', ') : '—'}</td>
                  <td style={{ fontSize: 12 }}>{isHi ? he.assessmentHi : he.assessmentEn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul style={{ margin: '10px 0 0 18px', fontSize: 12.5 }}>
          {oathReport.muhurtaObservations.map((obs, idx) => (
            <li key={idx}>{obs}</li>
          ))}
        </ul>
      </section>

      {/* National 120-Year Vimshottari Dasha Sequence */}
      <section className="av-medini-card">
        <h3>
          <Clock size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {isHi
            ? `${selectedCountry.nameHi} — राष्ट्रीय विंशोत्तरी दशा चक्र (120 वर्ष)`
            : `${selectedCountry.nameEn} — National Vimshottari Mahadasha Cycle (${primaryCountryChart.labelEn})`}
        </h3>
        <div className="av-medini-kpi-grid" style={{ marginTop: 8 }}>
          {vimshottari.periods.map((p) => (
            <div
              key={`${p.lord}-${p.startYear}`}
              className="av-medini-kpi"
              style={{
                border: p.isActiveNow ? '1.5px solid #0f766e' : undefined,
                background: p.isActiveNow ? 'rgba(15, 118, 110, 0.08)' : undefined,
              }}
            >
              <span>{p.isActiveNow ? (isHi ? 'वर्तमान महादशा' : 'ACTIVE NOW') : `${p.durationYears} yrs`}</span>
              <strong>{p.lord}</strong>
              <small>{p.startYear} – {p.endYear}</small>
            </div>
          ))}
        </div>

        <div className="av-medini-alert-banner" style={{ marginTop: 12 }}>
          <ShieldAlert size={15} />
          <span>{oathReport.disclaimerEn}</span>
        </div>
      </section>
    </div>
  );
};
