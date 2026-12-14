import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Calendar,
  Compass,
  Heart,
  Plane,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  computeHyperPersonalizedForecast,
  computeTargetedKarmaRemedies,
} from '../../astro/predictions/premiumActionForecast';
import {
  computeCareerNicheReport,
  computeForeignSettlementReport,
  computeWealthAndPropertyReport,
} from '../../astro/predictions/premiumCareerWealthForeign';
import {
  compute24MonthEventCalendar,
  computeLifeTrajectoryCurve,
} from '../../astro/predictions/premiumLifeTrajectory';
import { computeRelationshipArchetypeAndSync } from '../../astro/predictions/premiumRelationshipSync';
import type { ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';

export type PremiumPredictiveTab =
  | 'trajectory'
  | 'action-forecast'
  | 'career-niches'
  | 'wealth-property'
  | 'foreign-settlement'
  | 'relationship-sync'
  | 'calendar-24m'
  | 'karma-remedies';

interface PremiumPredictiveSuiteViewProps {
  chart: ChartData;
  partnerChart?: ChartData;
}

export const PremiumPredictiveSuiteView: React.FC<PremiumPredictiveSuiteViewProps> = ({
  chart,
  partnerChart,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [tab, setTab] = useState<PremiumPredictiveTab>('trajectory');

  const trajectory = useMemo(() => computeLifeTrajectoryCurve(chart, 85), [chart]);
  const actionForecasts = useMemo(() => computeHyperPersonalizedForecast(chart), [chart]);
  const careerReport = useMemo(() => computeCareerNicheReport(chart), [chart]);
  const wealthReport = useMemo(() => computeWealthAndPropertyReport(chart), [chart]);
  const foreignReport = useMemo(() => computeForeignSettlementReport(chart), [chart]);
  const relReport = useMemo(() => computeRelationshipArchetypeAndSync(chart, partnerChart), [chart, partnerChart]);
  const calendar24m = useMemo(() => compute24MonthEventCalendar(chart), [chart]);
  const remedies = useMemo(() => computeTargetedKarmaRemedies(chart), [chart]);

  const tabs: Array<{ id: PremiumPredictiveTab; labelEn: string; labelHi: string; icon: React.ReactNode }> = [
    { id: 'trajectory', labelEn: '1. Age 0–85 Life Curve', labelHi: '1. आयु 0–85 जीवन ग्राफ', icon: <TrendingUp size={14} /> },
    { id: 'action-forecast', labelEn: '2. Daily/Wk/Mo Action', labelHi: '2. दैनिक/साप्ताहिक/मासिक', icon: <Sparkles size={14} /> },
    { id: 'career-niches', labelEn: '3. 20+ Career Niches', labelHi: '3. 20+ करियर क्षेत्र', icon: <Briefcase size={14} /> },
    { id: 'wealth-property', labelEn: '4. Wealth & Property', labelHi: '4. धन व संपत्ति काल', icon: <Compass size={14} /> },
    { id: 'foreign-settlement', labelEn: '5. Foreign & Visa', labelHi: '5. विदेश व वीज़ा', icon: <Plane size={14} /> },
    { id: 'relationship-sync', labelEn: '6. Relationship & Sync', labelHi: '6. दांपत्य व सिंक', icon: <Heart size={14} /> },
    { id: 'calendar-24m', labelEn: '7. 24-Mo Event Calendar', labelHi: '7. 24-माह घटना चक्र', icon: <Calendar size={14} /> },
    { id: 'karma-remedies', labelEn: '8. Karma & Remedies', labelHi: '8. कर्म व उपाय', icon: <ShieldAlert size={14} /> },
  ];

  // SVG poly-line builder for Age 0..85 Life Curve
  const buildPolyline = (key: 'career' | 'wealth' | 'relationships' | 'health' | 'peace') =>
    trajectory.points
      .map((pt, idx) => {
        const x = 35 + (idx / 85) * 645;
        const y = 195 - ((pt[key] - 20) / 80) * 170;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <div className="view-stack" style={{ gap: '16px' }}>
      <section className="card" style={{ borderLeft: '4px solid var(--accent)', padding: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800 }}>
              {isHi ? 'प्रीमियम भविष्यवाणी सूट (8 उन्नत फलित मॉड्यूल)' : 'Premium Predictive Suite (8 VIP Forecast Modules)'}
            </h2>
            <p className="muted" style={{ margin: '4px 0 0', fontSize: '12.5px' }}>
              {isHi
                ? 'आयु 0–85 जीवन ग्राफ, दैनिक-मासिक कार्य योजना, 20+ करियर क्षेत्र, संपत्ति/विदेश समय, दांपत्य सिंक, 24-माह कैलेंडर व त्वरित कर्म उपाय।'
                : 'Age 0–85 Life Trajectory Graph, Personalized Daily/Weekly/Monthly Action, 20+ Career Niches, Property/Foreign Timing, Couple Dasha Sync, 24-Mo Calendar & Targeted Remedies.'}
            </p>
          </div>
          <span className="badge badge-accent mono">{chart.input.name} · {chart.ascendant.signName}</span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '12px' }}>
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`btn btn-sm ${tab === t.id ? 'btn-primary' : 'btn-outline'}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 700 }}
            >
              {t.icon}
              <span>{isHi ? t.labelHi : t.labelEn}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 1. AGE 0-85 LIFE TRAJECTORY CURVE */}
      {tab === 'trajectory' && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <h3 style={{ margin: 0 }}>{isHi ? 'आयु 0–85 पंच-आयामी जीवन ग्राफ' : 'Age 0–85 5-Domain Life Trajectory Curve'}</h3>
          <div style={{ overflowX: 'auto' }}>
            <svg viewBox="0 0 700 225" style={{ width: '100%', minWidth: '520px', height: 'auto', background: 'var(--bg-subtle)', borderRadius: '8px', border: '1px solid var(--border)' }}>
              <line x1="35" y1="25" x2="35" y2="195" stroke="var(--border)" />
              <line x1="35" y1="195" x2="680" y2="195" stroke="var(--border)" />
              {[0, 20, 40, 60, 80].map((a) => {
                const x = 35 + (a / 85) * 645;
                return (
                  <g key={a}>
                    <line x1={x} y1="25" x2={x} y2="195" stroke="var(--border)" strokeDasharray="2 4" />
                    <text x={x} y="212" fontSize="10" fill="var(--text-muted)" textAnchor="middle">Age {a}</text>
                  </g>
                );
              })}
              <polyline fill="none" stroke="#b45309" strokeWidth="2.2" points={buildPolyline('career')} />
              <polyline fill="none" stroke="#15803d" strokeWidth="2" points={buildPolyline('wealth')} />
              <polyline fill="none" stroke="#db2777" strokeWidth="1.8" points={buildPolyline('relationships')} />
              <polyline fill="none" stroke="#2563eb" strokeWidth="1.8" points={buildPolyline('health')} />
              <polyline fill="none" stroke="#7c3aed" strokeWidth="1.6" strokeDasharray="4 2" points={buildPolyline('peace')} />
            </svg>
          </div>
          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '12px' }}>
            <span style={{ color: '#b45309', fontWeight: 700 }}>● Career</span>
            <span style={{ color: '#15803d', fontWeight: 700 }}>● Wealth</span>
            <span style={{ color: '#db2777', fontWeight: 700 }}>● Relationships</span>
            <span style={{ color: '#2563eb', fontWeight: 700 }}>● Health</span>
            <span style={{ color: '#7c3aed', fontWeight: 700 }}>┈ Peace</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
            <div className="card" style={{ padding: '10px' }}>
              <strong>{isHi ? 'शीर्ष 5 स्वर्णिम वर्ष' : 'Top 5 Peak Golden Years'}</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: '18px', fontSize: '12.5px' }}>
                {trajectory.peakYears.map((y) => (
                  <li key={y.age}>Age {y.age} ({y.year}) · {y.dashaLabel} · Score <strong>{y.composite}/100</strong></li>
                ))}
              </ul>
            </div>
            <div className="card" style={{ padding: '10px' }}>
              <strong>{isHi ? 'सावधानी व धैर्य के 5 वर्ष' : '5 Caution & Consolidation Years'}</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: '18px', fontSize: '12.5px' }}>
                {trajectory.cautionYears.map((y) => (
                  <li key={y.age}>Age {y.age} ({y.year}) · {y.dashaLabel} · Score <strong>{y.composite}/100</strong>{y.sadeSatiActive ? ' (Sade Sati)' : ''}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* 2. HYPER-PERSONALIZED DAILY/WEEKLY/MONTHLY ACTION */}
      {tab === 'action-forecast' && (
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '12px' }}>
          {actionForecasts.map((f) => (
            <div key={f.horizon} className="card" style={{ display: 'grid', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{isHi ? f.labelHi : f.labelEn}</strong>
                <span className="badge badge-accent mono">{f.overallScore}/100</span>
              </div>
              <div className="muted" style={{ fontSize: '12px' }}>
                {f.tarabalaName} · Moon H{f.chandrabalaHouse} · BAV {f.kakshyaBindu}/8 · {f.activeDasha}
              </div>
              <div>
                <strong style={{ color: 'var(--good, #15803d)', fontSize: '12px' }}>{isHi ? 'क्या करें (Do):' : 'Do:'}</strong>
                <ul style={{ margin: '4px 0 0', paddingLeft: '18px', fontSize: '12.5px' }}>
                  {(isHi ? f.doListHi : f.doListEn).map((x, i) => <li key={i}>{x}</li>)}
                </ul>
              </div>
              <div>
                <strong style={{ color: 'var(--bad, #b91c1c)', fontSize: '12px' }}>{isHi ? 'क्या टालें (Avoid):' : 'Avoid:'}</strong>
                <ul style={{ margin: '4px 0 0', paddingLeft: '18px', fontSize: '12.5px' }}>
                  {(isHi ? f.avoidListHi : f.avoidListEn).map((x, i) => <li key={i}>{x}</li>)}
                </ul>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 3. 20+ CAREER NICHES */}
      {tab === 'career-niches' && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <h3 style={{ margin: 0 }}>{isHi ? '20+ करियर क्षेत्र एवं नौकरी बनाम व्यापार निर्णय' : '20+ Career & Business Niches + Job vs. Business'}</h3>
          <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--accent-soft)', fontWeight: 700 }}>
            {isHi ? careerReport.jobVsBusinessHi : careerReport.jobVsBusiness} · 10th Lord: {careerReport.tenthLord} · AmK: {careerReport.amatyakaraka} · D-10 Lagna: {careerReport.d10LagnaSign}
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr><th>#</th><th>Career Niche</th><th>Fit</th><th>Astrological Drivers</th></tr>
              </thead>
              <tbody>
                {careerReport.allNiches.map((n, idx) => (
                  <tr key={n.id}>
                    <td className="mono">{idx + 1}</td>
                    <td><strong>{isHi ? n.titleHi : n.titleEn}</strong></td>
                    <td className="mono"><strong>{n.fitScore}%</strong></td>
                    <td className="muted" style={{ fontSize: '12px' }}>{n.drivers.join(' · ') || 'Baseline chart support'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 4. WEALTH, TRADING RISK & PROPERTY TIMING */}
      {tab === 'wealth-property' && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <h3 style={{ margin: 0 }}>{isHi ? 'धन, शेयर जोखिम एवं 10-वर्षीय संपत्ति क्रय काल' : 'Wealth Style, Trading Risk & 10-Year Property Windows'}</h3>
          <div className="muted" style={{ fontSize: '13px' }}>{isHi ? wealthReport.wealthStyleHi : wealthReport.wealthStyleEn}</div>
          <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--bg-subtle)', fontWeight: 700 }}>
            {isHi ? wealthReport.tradingRiskHi : wealthReport.tradingRiskLevel} · D-2 Score: {wealthReport.d2Score}/100 · D-4 Property Score: {wealthReport.d4PropertyScore}/100
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px' }}>
            {wealthReport.propertyWindows10Yr.map((w) => (
              <div key={w.year} className="card" style={{ padding: '10px', fontSize: '12.5px' }}>
                <strong>{w.year}</strong> · <span className="badge badge-accent">{w.score}/100</span>
                <div className="mono" style={{ marginTop: '4px' }}>{w.dasha}</div>
                <div className="muted">{w.noteEn}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. FOREIGN SETTLEMENT & VISA */}
      {tab === 'foreign-settlement' && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <h3 style={{ margin: 0 }}>{isHi ? 'विदेश यात्रा, वीज़ा एवं स्थायी प्रवास भविष्यवाणी' : 'Foreign Settlement, Visa & Relocation Predictor'}</h3>
          <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--accent-soft)', fontWeight: 700 }}>
            {isHi ? foreignReport.settlementLikelihoodHi : foreignReport.settlementLikelihood} ({foreignReport.score}/100) · Chara Signs: {foreignReport.charaSignRatioPct}%
          </div>
          <div className="muted" style={{ fontSize: '13px' }}>{isHi ? foreignReport.likelyDirectionHi : foreignReport.likelyDirectionEn}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px' }}>
            {foreignReport.visaBreakthroughWindows.map((w) => (
              <div key={w.year} className="card" style={{ padding: '10px', fontSize: '12.5px' }}>
                <strong>{w.year}</strong> · <span className="mono">{w.dasha}</span>
                <div className="muted">{w.reasonEn}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. RELATIONSHIP ARCHETYPE & COUPLE SYNC */}
      {tab === 'relationship-sync' && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <h3 style={{ margin: 0 }}>{isHi ? 'जीवनसाथी स्वरूप, मिलन संदर्भ एवं दशा-सिंक' : 'Relationship Archetype, Timing & Couple Dasha Sync'}</h3>
          <div className="card" style={{ padding: '10px', background: 'var(--bg-subtle)' }}>
            <div><strong>{isHi ? relReport.partnerArchetypeHi : relReport.partnerArchetypeEn}</strong></div>
            <div className="muted" style={{ marginTop: '4px', fontSize: '12.5px' }}>
              Upapada (UL): {relReport.upapadaSign} · {isHi ? relReport.meetingContextHi : relReport.meetingContextEn}
            </div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead><tr><th>Year</th><th>Native Dasha</th><th>Partner Dasha</th><th>Harmony</th><th>Forecast</th></tr></thead>
              <tbody>
                {relReport.synastryTimeline.map((row) => (
                  <tr key={row.year}>
                    <td className="mono">{row.year}</td>
                    <td className="mono">{row.nativeDasha}</td>
                    <td className="mono">{row.partnerDasha}</td>
                    <td><strong>{row.harmonyScore}/100</strong></td>
                    <td style={{ fontSize: '12px' }}>{row.noteEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 7. 24-MONTH PRATYANTARDASHA & ECLIPSE CALENDAR */}
      {tab === 'calendar-24m' && (
        <section className="card" style={{ display: 'grid', gap: '10px' }}>
          <h3 style={{ margin: 0 }}>{isHi ? 'आगामी 24-माह प्रत्यंतरदशा एवं ग्रहण घटना कैलेंडर' : '24-Month Pratyantardasha & Eclipse Event Probability Calendar'}</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr><th>Month</th><th>Dasha (MD→AD→PD)</th><th>Career</th><th>Wealth</th><th>Love</th><th>Health</th><th>Driver & Eclipses</th></tr>
              </thead>
              <tbody>
                {calendar24m.map((m) => (
                  <tr key={m.monthIso}>
                    <td className="mono">{m.monthIso}</td>
                    <td className="mono">{m.pdLabel}</td>
                    <td className="mono">{m.career}</td>
                    <td className="mono">{m.wealth}</td>
                    <td className="mono">{m.love}</td>
                    <td className="mono">{m.health}</td>
                    <td style={{ fontSize: '12px' }}>{isHi ? m.driverHi : m.driverEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 8. TARGETED KARMA & REMEDY URGENCY */}
      {tab === 'karma-remedies' && (
        <section style={{ display: 'grid', gap: '10px' }}>
          {remedies.map((r, i) => (
            <div key={`${r.planet}-${i}`} className="card" style={{ display: 'grid', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                <strong>{r.planet} ({r.charityDay})</strong>
                <span className={`badge ${r.urgency.startsWith('High') ? 'badge-accent' : 'badge-neutral'}`}>{r.urgency}</span>
              </div>
              <div className="muted" style={{ fontSize: '12.5px' }}>{isHi ? r.rootCauseHi : r.rootCauseEn}</div>
              <div style={{ fontSize: '13px' }}><strong>{isHi ? 'उपाय:' : 'Action:'}</strong> {isHi ? r.remedyHi : r.remedyEn}</div>
              <div className="mono" style={{ fontSize: '12px', color: 'var(--accent)' }}>{r.mantra}</div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};
