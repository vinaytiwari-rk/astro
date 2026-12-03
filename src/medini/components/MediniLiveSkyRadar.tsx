import React, { useMemo, useState } from 'react';
import { Activity, Compass, RefreshCw, ShieldAlert, Zap } from 'lucide-react';
import { computeKoormaFullReport } from '../classical/koormaAndSudarshanaEngine';
import { computeLiveSkyRadar } from '../classical/liveSkyRadarEngine';
import type { MediniSettings } from '../types';

interface MediniLiveSkyRadarProps {
  settings: MediniSettings;
  isHi: boolean;
}

export const MediniLiveSkyRadar: React.FC<MediniLiveSkyRadarProps> = ({ settings, isHi }) => {
  const [tab, setTab] = useState<'watchtower' | 'volatility' | 'bio' | 'koorma'>('watchtower');
  const [scanTick, setScanTick] = useState<number>(() => Date.now());
  const [activeDir, setActiveDir] = useState<string>('center');

  const radar = useMemo(
    () =>
      computeLiveSkyRadar({
        utcMs: scanTick,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
      }),
    [scanTick, settings.ayanamsa, settings.nodeMode]
  );

  const koorma = useMemo(
    () =>
      computeKoormaFullReport({
        mode: 'varahamihira_static',
        year: new Date(scanTick).getUTCFullYear(),
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
        latitude: 28.6139,
        longitude: 77.209,
        timezone: 'Asia/Kolkata',
        offsetMinutes: 330,
        anchorLabelEn: 'New Delhi',
        customUtcMs: scanTick,
      }),
    [scanTick, settings.ayanamsa, settings.nodeMode]
  );

  const selectedZone = koorma.zones.find((z) => z.direction === activeDir) || koorma.zones[0];

  return (
    <section className="av-medini-workspace-card">
      <div className="av-medini-card-head">
        <div>
          <div className="av-medini-workspace-badge">
            <Activity size={13} />
            <span>{isHi ? 'लाइव आकाश रडार व ग्रह तनाव' : 'LIVE SKY RADAR & PLANETARY STRAIN'}</span>
          </div>
          <p className="av-medini-muted" style={{ margin: '6px 0 0', fontSize: 12 }}>
            {isHi
              ? `रीयल-टाइम ग्रह तनाव, मंगल-शनि कोण, मंगल पृथ्वी दूरी (AU) और कूर्म चक्र (${radar.computedAtIso.replace('T', ' ').slice(0, 16)} UTC)`
              : `Real-time planetary strain, Mars–Saturn angle, Mars AU distance & Koorma triggers (${radar.computedAtIso.replace('T', ' ').slice(0, 16)} UTC)`}
          </p>
        </div>

        <button
          type="button"
          className="av-medini-pill"
          onClick={() => setScanTick(Date.now())}
        >
          <RefreshCw size={12} />
          <span>{isHi ? 'ताज़ा स्कैन करें' : 'Refresh Planetary Scan'}</span>
        </button>
      </div>

      {/* 4 Radar Tabs */}
      <div className="av-medini-actions-row" style={{ marginTop: 8 }}>
        <button
          type="button"
          className={tab === 'watchtower' ? 'av-medini-btn-primary' : 'av-medini-pill'}
          onClick={() => setTab('watchtower')}
        >
          {isHi ? '1. लाइव आकाश रडार' : '1. Live Sky Watchtower'}
        </button>
        <button
          type="button"
          className={tab === 'volatility' ? 'av-medini-btn-primary' : 'av-medini-pill'}
          onClick={() => setTab('volatility')}
        >
          {isHi ? '2. शांति बनाम अस्थिरता' : '2. Volatility vs. Peace'}
        </button>
        <button
          type="button"
          className={tab === 'bio' ? 'av-medini-btn-primary' : 'av-medini-pill'}
          onClick={() => setTab('bio')}
        >
          {isHi ? '3. स्वास्थ्य व मंगल दूरी (AU)' : '3. Bio-Epidemic Triggers'}
        </button>
        <button
          type="button"
          className={tab === 'koorma' ? 'av-medini-btn-primary' : 'av-medini-pill'}
          onClick={() => setTab('koorma')}
        >
          <Compass size={13} />
          <span>{isHi ? '4. कूर्म चक्र (9 दिशाएँ)' : '4. Koorma Chakra (9 Zones)'}</span>
        </button>
      </div>

      {/* Tab 1: Live Sky Watchtower */}
      {tab === 'watchtower' && (
        <div style={{ marginTop: 10 }}>
          <div className="av-medini-kpi-grid">
            <div className="av-medini-kpi">
              <span>{isHi ? 'ग्रह तनाव स्कोर' : 'Planetary Strain Score'}</span>
              <strong>{radar.strainScore} / 100</strong>
              <small>{isHi ? radar.strainLevelHi : radar.strainLevel}</small>
            </div>
            <div className="av-medini-kpi">
              <span>{isHi ? 'मंगल–शनि कोणीय अंतर' : 'Mars–Saturn Aspect'}</span>
              <strong>{radar.marsSaturnSeparationDeg}°</strong>
              <small>{isHi ? radar.marsSaturnAspectHi : radar.marsSaturnAspectEn}</small>
            </div>
            <div className="av-medini-kpi">
              <span>{isHi ? 'तत्व स्थिति (मंगल / शनि)' : 'Elemental Dispositions'}</span>
              <strong>{radar.marsSign} / {radar.saturnSign}</strong>
              <small>Mars: {radar.marsElement} · Saturn: {radar.saturnElement}</small>
            </div>
            <div className="av-medini-kpi">
              <span>{isHi ? 'सूर्य–चंद्र ज्वारीय दबाव' : 'Lunisolar Syzygy Strain'}</span>
              <strong>{radar.sunMoonElongationDeg}°</strong>
              <small>{isHi ? radar.syzygyPhaseHi : radar.syzygyPhaseEn}</small>
            </div>
          </div>

          <div className="av-medini-info-box" style={{ marginTop: 10 }}>
            <strong>
              <Zap size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              {isHi
                ? `सक्रिय मेदिनी ट्रिगर्स (${radar.triggers.length})`
                : `Active Classical Mundane Triggers (${radar.triggers.length})`}
            </strong>
            {radar.triggers.length === 0 ? (
              <p className="av-medini-muted" style={{ margin: '6px 0 0' }}>
                {isHi ? 'आज कोई बड़ा क्रूर मेदिनी ट्रिगर सक्रिय नहीं है — शांत आकाश।' : 'No acute malefic mundane triggers active right now.'}
              </p>
            ) : (
              <ul style={{ margin: '6px 0 0 18px', padding: 0, fontSize: 12.5 }}>
                {radar.triggers.map((t, i) => (
                  <li key={i} style={{ marginBottom: 4 }}>
                    <strong>{isHi ? t.titleHi : t.titleEn}:</strong> {isHi ? t.detailHi : t.detailEn}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Volatility vs Peace */}
      {tab === 'volatility' && (
        <div className="av-medini-info-box" style={{ marginTop: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginBottom: 6 }}>
            <span>{isHi ? 'शनि–गुरु–मंगल अस्थिरता मीटर' : 'Saturn–Jupiter–Mars Triad Volatility Meter'}</span>
            <span>{radar.volatilityPct}% — {isHi ? radar.volatilityLabelHi : radar.volatilityLabelEn}</span>
          </div>
          <div style={{ width: '100%', height: 10, borderRadius: 999, background: 'rgba(148,163,184,0.22)', overflow: 'hidden' }}>
            <div
              style={{
                width: `${radar.volatilityPct}%`,
                height: '100%',
                background: radar.volatilityPct >= 60 ? '#dc2626' : radar.volatilityPct >= 30 ? '#d97706' : '#0f766e',
              }}
            />
          </div>
          <p style={{ margin: '8px 0 0', fontSize: 12.5 }}>
            {isHi
              ? 'कम अस्थिरता स्थिर कूटनीति, बाज़ार संतुलन और शांत जन-मन का संकेत देती है; 50% से ऊपर व्यापार, मौसम व सीमा संवेदनशीलता बढ़ती है।'
              : 'Lower volatility favors steady diplomacy and orderly markets; above 50% signals heightened policy, market, or weather turbulence.'}
          </p>
        </div>
      )}

      {/* Tab 3: Bio-Epidemic Triggers */}
      {tab === 'bio' && (
        <div className="av-medini-kpi-grid" style={{ marginTop: 10 }}>
          <div className="av-medini-kpi">
            <span>{isHi ? 'मंगल पृथ्वी दूरी (Perigee Watch)' : 'Mars Earth Distance (AU)'}</span>
            <strong>{radar.marsDistanceAu} AU</strong>
            <small>
              {radar.marsPerigeeAlert
                ? (isHi ? 'चेतावनी: ≤ 0.60 AU (अति निकट)' : 'ALERT: ≤ 0.60 AU (Close Perigee)')
                : (isHi ? 'सामान्य (सीमा ≤ 0.60 AU)' : 'Normal (Alert threshold ≤ 0.60 AU)')}
            </small>
          </div>
          <div className="av-medini-kpi">
            <span>{isHi ? 'गुरु–सूर्य अस्त कोण' : 'Jupiter–Sun Combustion'}</span>
            <strong>{radar.jupiterSunCombustionDeg}°</strong>
            <small>
              {radar.jupiterCombustAlert
                ? (isHi ? 'गुरु अस्त (≤ 11°)' : 'Combust Alert (≤ 11°)')
                : (isHi ? 'अस्त-मुक्त (सामान्य)' : 'Clear of Combustion (> 11°)')}
            </small>
          </div>
          <div className="av-medini-kpi">
            <span>{isHi ? 'गुरु–केतु कोणीय दूरी' : 'Jupiter–Ketu Separation'}</span>
            <strong>{radar.jupiterKetuDeg}°</strong>
            <small>{isHi ? 'BVB जैविक/स्वास्थ्य संवेदनशीलता' : 'BVB Bio-Health Vector Angle'}</small>
          </div>
        </div>
      )}

      {/* Tab 4: Kurma Chakra 9 Directions */}
      {tab === 'koorma' && (
        <div style={{ marginTop: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
            {koorma.zones.map((z) => (
              <button
                key={z.direction}
                type="button"
                className={z.direction === activeDir ? 'av-medini-btn-primary' : 'av-medini-pill'}
                style={{ fontSize: 11.5 }}
                onClick={() => setActiveDir(z.direction)}
              >
                {z.sanskritLabel} ({z.labelEn.split(' ')[0]})
              </button>
            ))}
          </div>
          {selectedZone && (
            <div className="av-medini-info-box">
              <div style={{ fontWeight: 800, fontSize: 13.5 }}>
                {selectedZone.sanskritLabel} — {isHi ? selectedZone.labelHi : selectedZone.labelEn}
              </div>
              <p style={{ margin: '6px 0 4px', fontSize: 12.5 }}>
                <strong>{isHi ? 'शासी 3-नक्षत्र:' : 'Governing 3-Star Triad:'}</strong> {selectedZone.nakshatraNames.join(' · ')}
              </p>
              <p style={{ margin: '0 0 4px', fontSize: 12.5 }}>
                <strong>{isHi ? 'प्रभावित क्षेत्र:' : 'Spatial Impact Regions:'}</strong> {isHi ? selectedZone.modernRegionsHi : selectedZone.modernRegionsEn}
              </p>
              <p style={{ margin: 0, fontSize: 12, color: selectedZone.stressScore >= 5 ? '#b91c1c' : '#0f766e' }}>
                <ShieldAlert size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                {isHi ? selectedZone.statusLabelHi : selectedZone.statusLabelEn}
                {selectedZone.occupyingPlanets.length > 0 ? ` (${selectedZone.occupyingPlanets.join(', ')})` : ''}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
