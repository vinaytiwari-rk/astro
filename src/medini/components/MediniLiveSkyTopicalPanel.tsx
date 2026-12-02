import React, { useMemo, useState } from 'react';
import { Activity, Clock, Flame, ShieldAlert, TrendingUp } from 'lucide-react';
import { evaluateLiveSkyTopicalDomains } from '../classical/liveTopicalMundaneEngine';
import type { MediniSettings } from '../types';

interface MediniLiveSkyTopicalPanelProps {
  settings: MediniSettings;
  isHi: boolean;
}

export const MediniLiveSkyTopicalPanel: React.FC<MediniLiveSkyTopicalPanelProps> = ({
  settings,
  isHi,
}) => {
  const [utcIsoInput, setUtcIsoInput] = useState<string>(() => new Date().toISOString().slice(0, 16));
  const [activeCountryOverride, setActiveCountryOverride] = useState<string | null>(null);

  const effectiveCountryId = activeCountryOverride ?? settings.selectedCountryId;

  const targetMs = useMemo(() => {
    const parsed = Date.parse(utcIsoInput.endsWith('Z') ? utcIsoInput : `${utcIsoInput}Z`);
    return Number.isNaN(parsed) ? Date.now() : parsed;
  }, [utcIsoInput]);

  const report = useMemo(
    () =>
      evaluateLiveSkyTopicalDomains({
        utcMs: targetMs,
        countryId: effectiveCountryId,
        settings,
      }),
    [targetMs, effectiveCountryId, settings],
  );

  return (
    <div className="av-medini-workspace-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
        <div>
          <div className="av-medini-workspace-badge">
            <Activity size={14} />
            <span>
              {isHi
                ? 'लाइव आकाश, नवमांश पंचतत्व, पंचांग योग व विषयगत विश्लेषण'
                : 'LIVE SKY GRAHAS, D9 PANCHA-TATVA, PANCHANGA YOGAS & TOPICAL WATCH'}
            </span>
          </div>
          <h2 className="av-medini-workspace-title" style={{ marginTop: '6px', fontSize: '19px' }}>
            {isHi
              ? `तत्काल गोचर एवं विषय-वार मेदिनी विश्लेषण (${report.countryNameEn})`
              : `Topical Sky Monitor & Navagraha D1/D9 Matrix (${report.countryNameEn})`}
          </h2>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
          <label style={{ fontSize: '11.5px', fontWeight: 600 }}>
            <Clock size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
            UTC Instant:{' '}
            <input
              type="datetime-local"
              aria-label="Topical Sky UTC Time"
              className="av-medini-input"
              value={utcIsoInput.slice(0, 16)}
              onChange={(e) => {
                setActiveCountryOverride(null);
                setUtcIsoInput(e.target.value);
              }}
            />
          </label>
          <button
            type="button"
            className="av-medini-pill"
            onClick={() => {
              setActiveCountryOverride(null);
              setUtcIsoInput(new Date().toISOString().slice(0, 16));
            }}
          >
            Now (UTC)
          </button>
          <button
            type="button"
            className="av-medini-pill"
            onClick={() => {
              setActiveCountryOverride('JP');
              setUtcIsoInput('2011-03-11T05:46');
            }}
            title="Test mathematical engine on 11 Mar 2011 Sendai Japan earthquake chart"
          >
            2011 Japan Case Study
          </button>
        </div>
      </div>

      {/* Summary Bar */}
      <div className="av-medini-info-box" style={{ fontSize: '12px' }}>
        <strong>Weekday:</strong> {report.weekdayName} · <strong>Nitya Yoga:</strong> {report.nityaYogaName} ·{' '}
        <strong>Lagna:</strong> {report.lagnaSignName} ({report.lagnaNakshatra}) ·{' '}
        <strong>Pancha-Tatva:</strong> Agni {report.tatvaBalance.Agni} / Bhoomi {report.tatvaBalance.Bhoomi} / Vayu{' '}
        {report.tatvaBalance.Vayu} / Jala {report.tatvaBalance.Jala}
        {report.varshaMuntha && (
          <div style={{ marginTop: '4px' }}>
            <strong>Varshaphala:</strong> {report.varshaMuntha.summaryEn}
          </div>
        )}
      </div>

      {/* Guru-Shani Synodic Cycle Bar */}
      <div className="av-medini-info-box" style={{ fontSize: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <strong>
            <TrendingUp size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
            {isHi ? 'गुरु–शनि २०-वर्षीय संयुति चक्र' : 'Jupiter–Saturn Synodic Cycle Meter'}
          </strong>
          <span className="av-medini-pill">
            {isHi ? report.guruShani.phaseLabelHi : report.guruShani.phaseLabelEn}
          </span>
        </div>
        <div style={{ marginTop: '6px' }}>
          Guru ({report.guruShani.jupiterSign} {report.guruShani.jupiterLon.toFixed(1)}°) ↔ Shani ({report.guruShani.saturnSign}{' '}
          {report.guruShani.saturnLon.toFixed(1)}°) · Separation: <strong>{report.guruShani.angularSeparationDeg}°</strong> (
          <strong>{report.guruShani.cycleProgressPct}%</strong> cycle progress)
        </div>
      </div>

      {/* Panchanga Alerts + D9 Exchanges */}
      {report.panchangAlerts.length > 0 && (
        <div className="av-medini-status-grid">
          {report.panchangAlerts.map((al, idx) => (
            <div
              key={idx}
              className="av-medini-info-box"
              style={{ borderColor: al.severity === 'high' ? 'rgba(239,68,68,0.45)' : 'rgba(245,158,11,0.45)' }}
            >
              <strong>
                <ShieldAlert size={13} style={{ verticalAlign: 'middle', marginRight: '5px' }} />
                {al.name}
              </strong>
              <p style={{ margin: '4px 0 0', fontSize: '11.5px' }}>{isHi ? al.detailHi : al.detailEn}</p>
            </div>
          ))}
        </div>
      )}

      {/* 5 Topical Domain Cards */}
      <div className="av-medini-status-grid">
        {report.topicalDomains.map((dom) => (
          <div key={dom.domainId} className="av-medini-info-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
              <strong style={{ fontSize: '12.5px' }}>{isHi ? dom.titleHi : dom.titleEn}</strong>
              <span className="av-medini-pill" style={{ fontSize: '10px', flexShrink: 0 }}>
                {dom.vigilanceLevel}
              </span>
            </div>
            <ul style={{ margin: '6px 0 0 16px', fontSize: '11.5px', lineHeight: 1.5 }}>
              {dom.activeSignals.map((sig, i) => (
                <li key={i}>{sig}</li>
              ))}
              {dom.d9AndTatvaNotes.map((nt, i) => (
                <li key={`n-${i}`} style={{ opacity: 0.85 }}>{nt}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* D1 + D9 Navamsa Planet Matrix */}
      <div style={{ overflowX: 'auto' }}>
        <strong style={{ display: 'block', marginBottom: '6px', fontSize: '12.5px' }}>
          <Flame size={13} style={{ verticalAlign: 'middle', marginRight: '5px' }} />
          Navagraha D1 + Navamsa (D9) + Element (Tatva) Position Table
        </strong>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(148,163,184,0.35)' }}>
              <th style={{ padding: '5px' }}>Graha</th>
              <th style={{ padding: '5px' }}>D1 Sign &amp; DMS</th>
              <th style={{ padding: '5px' }}>Nakshatra (Pada)</th>
              <th style={{ padding: '5px' }}>House</th>
              <th style={{ padding: '5px' }}>Dignity</th>
              <th style={{ padding: '5px' }}>D9 (Navamsa)</th>
              <th style={{ padding: '5px' }}>Tatva</th>
            </tr>
          </thead>
          <tbody>
            {report.d9Placements.map((p) => (
              <tr key={p.bodyId} style={{ borderBottom: '1px solid rgba(148,163,184,0.16)' }}>
                <td style={{ padding: '5px', fontWeight: 700 }}>
                  {p.bodyId} {p.isRetrograde ? '(R)' : ''}
                </td>
                <td style={{ padding: '5px' }}>{p.d1SignName} {p.d1Dms}</td>
                <td style={{ padding: '5px' }}>{p.nakshatraName} ({p.pada})</td>
                <td style={{ padding: '5px' }}>H{p.d1House}</td>
                <td style={{ padding: '5px' }}>{p.dignity}</td>
                <td style={{ padding: '5px', fontWeight: 600 }}>{p.d9SignName}</td>
                <td style={{ padding: '5px' }}>{p.elementTatva}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
