import React, { useMemo, useState } from 'react';
import { Activity, CheckCircle2, AlertTriangle, XCircle, ShieldCheck } from 'lucide-react';
import { runChartCalculationAudit, type AuditCheckStatus } from '../../astro/auditVerifier';
import { formatDateDmy, formatDms, formatOffsetString, getLocalTodayIso } from '../../astro/time';
import type { ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet, trSign } from '../../i18n/translations';
import { DateDmyInput } from '../DateDmyInput';
import { ResearchNavTabs } from './ResearchNavTabs';

interface CalculationAuditViewProps {
  chart: ChartData;
  onNavigate: (view: string, sub?: string) => void;
}

function statusPill(status: AuditCheckStatus) {
  if (status === 'PASS') {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '2px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, background: 'rgba(16,185,129,0.14)', color: '#047857' }}>
        <CheckCircle2 size={12} /> PASS
      </span>
    );
  }
  if (status === 'WARN') {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '2px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, background: 'rgba(245,158,11,0.16)', color: '#b45309' }}>
        <AlertTriangle size={12} /> WARN
      </span>
    );
  }
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '2px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, background: 'rgba(239,68,68,0.16)', color: '#b91c1c' }}>
      <XCircle size={12} /> FAIL
    </span>
  );
}

export const CalculationAuditView: React.FC<CalculationAuditViewProps> = ({
  chart,
  onNavigate,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [transitDate, setTransitDate] = useState(() => getLocalTodayIso(chart.input.timezone));

  const audit = useMemo(
    () => runChartCalculationAudit(chart, transitDate),
    [chart, transitDate]
  );

  return (
    <div className="oj-page-container" style={{ width: '100%', maxWidth: '100%', padding: '16px', boxSizing: 'border-box' }}>
      <div className="oj-page-header-card">
        <div className="oj-header-badge-row">
          <span className="oj-badge-pill">
            <ShieldCheck size={14} />
            <span>{isHi ? 'ज्योतिषीय गणना ऑडिट केंद्र' : 'Astro Calculation Audit Center'}</span>
          </span>
          {statusPill(audit.overallStatus)}
        </div>
        <h1 className="oj-page-title">
          {isHi
            ? `खगोलीय व गणितीय गणना सत्यापन — ${chart.input.name}`
            : `Astronomical & Ephemeris Verification — ${chart.input.name}`}
        </h1>
        <p className="oj-page-subtitle">
          {isHi
            ? 'यह केंद्र वास्तविक जूलियन दिवस, समय क्षेत्र ऑफ़सेट, सायन-अयनांश अंतर, भाव संधि, अष्टकवर्ग 337 योग एवं विंशोत्तरी 120-वर्ष चक्र की गणितीय सत्यता दर्शाता है।'
            : 'Inspect exact birth coordinates, timezone offset, Julian Day, Ayanamsa offset, Tropical-to-Sidereal subtraction, 12 Bhava cusps, Ashtakavarga 337 invariant, Vimshottari 120-year sum, and active transit positions.'}
        </p>

        <ResearchNavTabs
          activeView="calculation-audit"
          onNavigate={onNavigate}
          printTitle={`AV Astro Vibe - Calculation Audit (${chart.input.name})`}
        />
      </div>

      {/* Birth Metadata & Astronomical Frame */}
      <div className="oj-card" style={{ marginBottom: '16px' }}>
        <h3 style={{ margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Activity size={17} />
          <span>{isHi ? 'जन्म विवरण व खगोलीय संदर्भ' : 'Birth Reference & Astronomical Constants'}</span>
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px', fontSize: '12.5px' }}>
          <div className="oj-kv-box">
            <span>{isHi ? 'जन्म समय (स्थानीय)' : 'Local Birth Time'}</span>
            <strong>{formatDateDmy(chart.input.date)} · {chart.input.time}</strong>
          </div>
          <div className="oj-kv-box">
            <span>{isHi ? 'समय क्षेत्र व ऑफ़सेट' : 'Timezone & Offset'}</span>
            <strong>{chart.input.timezone} (UTC{formatOffsetString(chart.offsetMinutesUsed)})</strong>
          </div>
          <div className="oj-kv-box">
            <span>{isHi ? 'UTC समकक्ष' : 'Resolved UTC'}</span>
            <strong className="mono">{chart.utcIso}</strong>
          </div>
          <div className="oj-kv-box">
            <span>{isHi ? 'अक्षांश / देशांतर' : 'Lat / Lon'}</span>
            <strong className="mono">{chart.input.latitude.toFixed(4)}°, {chart.input.longitude.toFixed(4)}°</strong>
          </div>
          <div className="oj-kv-box">
            <span>{isHi ? 'जूलियन दिवस (UT)' : 'Julian Day (UT)'}</span>
            <strong className="mono">{chart.julianDayUT.toFixed(6)}</strong>
          </div>
          <div className="oj-kv-box">
            <span>{isHi ? 'अयनांश मान' : 'Ayanamsa Applied'}</span>
            <strong className="mono">{chart.settings.ayanamsa} · {chart.ayanamsaDms}</strong>
          </div>
          <div className="oj-kv-box">
            <span>{isHi ? 'स्थानीय नक्षत्र समय (LMST)' : 'Sidereal Time (LMST)'}</span>
            <strong className="mono">{chart.lmstHours.toFixed(4)} h</strong>
          </div>
          <div className="oj-kv-box">
            <span>{isHi ? 'भाव व राहु प्रणाली' : 'Houses & Nodes'}</span>
            <strong>{chart.settings.houseSystem} / {chart.settings.nodeMode}</strong>
          </div>
        </div>
      </div>

      {/* Mathematical Invariants */}
      <div className="oj-card" style={{ marginBottom: '16px' }}>
        <h3 style={{ margin: '0 0 10px' }}>
          {isHi ? 'गणितीय व शास्त्रीय सत्यता जांच (Invariants)' : 'Mathematical & Classical Invariant Checks'}
        </h3>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>{isHi ? 'जांच नियम' : 'Invariant Rule'}</th>
                <th>{isHi ? 'प्रेक्षित मान' : 'Observed'}</th>
                <th>{isHi ? 'अपेक्षित मान' : 'Expected'}</th>
                <th>{isHi ? 'स्थिति' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {audit.invariants.map((inv) => (
                <tr key={inv.id}>
                  <td><strong>{isHi ? inv.labelHi : inv.labelEn}</strong></td>
                  <td className="mono">{inv.observed}</td>
                  <td className="mono">{inv.expected}</td>
                  <td>{statusPill(inv.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Planetary Tropical -> Sidereal Verification */}
      <div className="oj-card" style={{ marginBottom: '16px' }}>
        <h3 style={{ margin: '0 0 10px' }}>
          {isHi ? 'ग्रह स्पष्ट: सायन बनाम निरयण सत्यापन' : 'Planetary Coordinates: Tropical vs Sidereal Verification'}
        </h3>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>{isHi ? 'ग्रह' : 'Body'}</th>
                <th>{isHi ? 'सायन अंश' : 'Tropical'}</th>
                <th>{isHi ? 'अपेक्षित निरयण' : 'Trop − Ayan'}</th>
                <th>{isHi ? 'वास्तविक निरयण' : 'Computed'}</th>
                <th>{isHi ? 'राशि' : 'Sign'}</th>
                <th>{isHi ? 'नक्षत्र (पाद)' : 'Nakshatra (Pada)'}</th>
                <th>{isHi ? 'भाव' : 'House'}</th>
                <th>{isHi ? 'सत्यापन' : 'Check'}</th>
              </tr>
            </thead>
            <tbody>
              {audit.planetRows.map((row) => (
                <tr key={row.id}>
                  <td><strong>{trPlanet(row.id, lang)}</strong>{row.retrograde ? ' (R)' : ''}</td>
                  <td className="mono">{formatDms(row.tropicalDeg)}</td>
                  <td className="mono">{formatDms(row.expectedSiderealDeg)}</td>
                  <td className="mono">{formatDms(row.actualSiderealDeg)}</td>
                  <td>{trSign(row.signIndex, lang)}</td>
                  <td>{row.nakshatraName} ({row.pada})</td>
                  <td className="mono">H{row.houseNumber} (R{row.rasiHouseNumber})</td>
                  <td>{statusPill(row.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 12 Bhava Cusps + Active Transit Positions */}
      <div className="oj-two-col-grid">
        <div className="oj-card">
          <h3 style={{ margin: '0 0 10px' }}>
            {isHi ? 'द्वादश भाव स्पष्ट व संधि' : '12 Bhava Cusps'}
          </h3>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{isHi ? 'भाव' : 'Bhava'}</th>
                  <th>{isHi ? 'राशि' : 'Sign'}</th>
                  <th>{isHi ? 'मध्य' : 'Midpoint'}</th>
                  <th>{isHi ? 'आरंभ संधि' : 'Start Sandhi'}</th>
                </tr>
              </thead>
              <tbody>
                {chart.houses.map((h) => (
                  <tr key={h.house}>
                    <td><strong>H{h.house}</strong></td>
                    <td>{trSign(h.signIndex, lang)}</td>
                    <td className="mono">{h.dms}</td>
                    <td className="mono">{formatDms(h.start)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="oj-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
            <h3 style={{ margin: 0 }}>{isHi ? 'गोचर स्थिति सत्यापन' : 'Active Transit Longitudes'}</h3>
            <DateDmyInput value={transitDate} onChange={setTransitDate} compact />
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{isHi ? 'ग्रह' : 'Planet'}</th>
                  <th>{isHi ? 'गोचर राशि' : 'Sign'}</th>
                  <th>{isHi ? 'अंश' : 'DMS'}</th>
                  <th>{isHi ? 'गति' : 'Motion'}</th>
                </tr>
              </thead>
              <tbody>
                {audit.transitBodies.map((tb) => (
                  <tr key={tb.id}>
                    <td><strong>{trPlanet(tb.id, lang)}</strong></td>
                    <td>{tb.signName}</td>
                    <td className="mono">{tb.dms}</td>
                    <td>{tb.retrograde ? (isHi ? 'वक्री' : 'Retrograde') : (isHi ? 'मार्गी' : 'Direct')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
