import React, { useMemo, useState } from 'react';
import { calculateChart } from '../../astro/calculator';
import {
  computeBadhakaMarakaActivation,
  computeKhara64th22ndForecaster,
  computeKotaChakraEarlyWarning,
  computeSarvatobhadraVedhaPredictor,
  computeSodhyaPindaAgeTriggers,
} from '../../astro/predictions/classicalChakraDoshaPredictors';
import {
  computeEclipseImpactForecaster,
  computeNadiTransitOverNatalTimeline,
  computeShadbalaWeightedDashaYield,
  computeSookshmaPranaMicroTiming,
  computeTripleLockDashaPredictor,
} from '../../astro/predictions/enterpriseTimingPredictors';
import {
  computeArudhaVsLagnaGapPredictor,
  computeD60KarmicForecaster,
  computeUpapadaPostMarriagePredictor,
} from '../../astro/predictions/jaiminiArudhaKarmicPredictors';
import {
  computeB2BCoFounderSynastry,
  computeCombinedSolarLunarDossier,
  computeCompetitiveExamVisaScorer,
  computeGeoRelocationDelta,
  computeLitigationLoanDebtPredictor,
  computePanchapakshiHourlyPredictor,
  computeParentChildSiblingDynamics,
  computePropertyVehicleSpecifics,
  computePsychologicalBurnoutPredictor,
} from '../../astro/predictions/lifeDomainProPredictors';
import type { BirthInput, CalcSettings, ChartData } from '../../astro/types';
import { DEFAULT_SETTINGS } from '../../data/cities';
import { formatDateDmy } from '../../astro/time';
import { useLanguage } from '../../i18n/LanguageContext';

interface Enterprise22PredictorsViewProps {
  chart: ChartData;
  profiles?: BirthInput[];
  settings?: CalcSettings;
}

const RELOCATION_CITIES = [
  { name: 'London, UK', lat: 51.5074, lon: -0.1278 },
  { name: 'New York, USA', lat: 40.7128, lon: -74.006 },
  { name: 'Dubai, UAE', lat: 25.2048, lon: 55.2708 },
  { name: 'Singapore', lat: 1.3521, lon: 103.8198 },
  { name: 'Bengaluru, India', lat: 12.9716, lon: 77.5946 },
  { name: 'Mumbai, India', lat: 19.076, lon: 72.8777 },
];

export const Enterprise22PredictorsView: React.FC<Enterprise22PredictorsViewProps> = ({
  chart,
  profiles = [],
  settings,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [group, setGroup] = useState<'timing' | 'chakras' | 'jaimini' | 'domains'>('timing');
  const [cityIdx, setCityIdx] = useState<number>(0);

  const secondChart = useMemo(() => {
    const other = profiles.find((p) => p.id !== chart.input.id);
    return other ? calculateChart(other, settings || DEFAULT_SETTINGS) : chart;
  }, [profiles, chart, settings]);

  // Group A (1-5)
  const tripleLock = useMemo(() => computeTripleLockDashaPredictor(chart), [chart]);
  const microTiming = useMemo(() => computeSookshmaPranaMicroTiming(chart), [chart]);
  const nadiHits = useMemo(() => computeNadiTransitOverNatalTimeline(chart), [chart]);
  const eclipseHits = useMemo(() => computeEclipseImpactForecaster(chart), [chart]);
  const dashaYield = useMemo(() => computeShadbalaWeightedDashaYield(chart), [chart]);

  // Group B (6-10)
  const sbcHits = useMemo(() => computeSarvatobhadraVedhaPredictor(chart), [chart]);
  const kotaWarning = useMemo(() => computeKotaChakraEarlyWarning(chart), [chart]);
  const sodhyaTriggers = useMemo(() => computeSodhyaPindaAgeTriggers(chart), [chart]);
  const kharaReport = useMemo(() => computeKhara64th22ndForecaster(chart), [chart]);
  const badhakaReport = useMemo(() => computeBadhakaMarakaActivation(chart), [chart]);

  // Group C (11-13)
  const alGap = useMemo(() => computeArudhaVsLagnaGapPredictor(chart), [chart]);
  const ulReport = useMemo(() => computeUpapadaPostMarriagePredictor(chart), [chart]);
  const d60Karmic = useMemo(() => computeD60KarmicForecaster(chart), [chart]);

  // Group D (14-22)
  const pakshiSlots = useMemo(() => computePanchapakshiHourlyPredictor(chart), [chart]);
  const b2bSynastry = useMemo(() => computeB2BCoFounderSynastry(chart, secondChart), [chart, secondChart]);
  const familyDyn = useMemo(() => computeParentChildSiblingDynamics(chart, secondChart), [chart, secondChart]);
  const propertySpec = useMemo(() => computePropertyVehicleSpecifics(chart), [chart]);
  const litigationDebt = useMemo(() => computeLitigationLoanDebtPredictor(chart), [chart]);
  const examWindows = useMemo(() => computeCompetitiveExamVisaScorer(chart), [chart]);
  const solarLunar = useMemo(() => computeCombinedSolarLunarDossier(chart, new Date().getFullYear()), [chart]);
  const targetCity = RELOCATION_CITIES[cityIdx] ?? RELOCATION_CITIES[0];
  const relocation = useMemo(
    () => computeGeoRelocationDelta(chart, targetCity.lat, targetCity.lon, targetCity.name),
    [chart, targetCity],
  );
  const burnout = useMemo(() => computePsychologicalBurnoutPredictor(chart), [chart]);

  return (
    <div className="view-stack av-mobile-safe" style={{ gap: '14px' }}>
      <section className="card" style={{ borderLeft: '4px solid var(--accent)', padding: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>
              {isHi ? 'एंटरप्राइज़ 22-मॉड्यूल भविष्यवाणी केंद्र' : 'Enterprise 22-Module Predictive Suite'}
            </h2>
            <p className="muted" style={{ margin: '4px 0 0', fontSize: '12px' }}>
              {isHi
                ? 'त्रि-दशा लॉक, सूक्ष्म-प्राण, नाड़ी गोचर, ग्रहण प्रभाव, षड्बल यील्ड, SBC वेध, कोटा चक्र, D-60, पंचपक्षी, B2B, प्रवास व बर्नआउट चेतावनी।'
                : 'Triple-Lock Dasha, Micro-Timing, Nadi Transits, Eclipses, Dasha Yield, SBC Vedha, Kota Chakra, D-60, Panchapakshi, B2B, Relocation & Burnout Warning.'}
            </p>
          </div>
          <span className="badge badge-accent mono">{chart.input.name} · {chart.ascendant.signName}</span>
        </div>

        <div className="av-mobile-tab-bar" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '12px' }}>
          {([
            ['timing', isHi ? '1–5. दशा व गोचर सूक्ष्म' : '1–5. Timing & Eclipses'],
            ['chakras', isHi ? '6–10. चक्र व दोष' : '6–10. Chakras & Doshas'],
            ['jaimini', isHi ? '11–13. आरूढ़ व D-60' : '11–13. Arudha & D-60'],
            ['domains', isHi ? '14–22. व्यापार, परीक्षा व प्रवास' : '14–22. B2B, Exams & City'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setGroup(id)}
              className={`btn btn-sm ${group === id ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontWeight: 700 }}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {group === 'timing' && (
        <div style={{ display: 'grid', gap: '12px' }}>
          <section className="card">
            <h3 style={{ margin: '0 0 8px' }}>1. Multi-Dasha Triple-Lock Predictor</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '8px' }}>
              {tripleLock.map((t) => (
                <div key={t.domain} className="card" style={{ padding: '10px', fontSize: '12.5px' }}>
                  <strong>{isHi ? t.domainHi : t.domain}</strong> · <span className="badge badge-accent">{t.confidencePct}%</span>
                  <div className="muted" style={{ marginTop: '4px' }}>{isHi ? t.verdictHi : t.verdictEn}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h3 style={{ margin: '0 0 8px' }}>2. Sookshma & Prana Micro-Timing (Next 14 Days)</h3>
            <div className="table-scroll-wrap">
              <table className="data-table">
                <thead><tr><th>Date</th><th>Sookshma / Prana</th><th>Kakshya</th><th>Tier</th></tr></thead>
                <tbody>
                  {microTiming.map((m) => (
                    <tr key={m.dateIso}>
                      <td className="mono">{formatDateDmy(m.dateIso)}</td>
                      <td>{m.sookshmaLord} / {m.pranaLord}</td>
                      <td>{m.kakshyaLord}</td>
                      <td><strong>{m.tier}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <h3 style={{ margin: '0 0 8px' }}>3. Nadi Transit-over-Natal Hits & 4. Eclipse Impact (5 Years)</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '10px', fontSize: '12.5px' }}>
              <div>
                <strong>Nadi Transit Hits:</strong>
                <ul style={{ margin: '6px 0 0', paddingLeft: '18px' }}>
                  {nadiHits.slice(0, 6).map((h, i) => <li key={i}>{formatDateDmy(h.dateIso)}: {isHi ? h.eventHi : h.eventEn}</li>)}
                </ul>
              </div>
              <div>
                <strong>Eclipse Sensitive Hits:</strong>
                <ul style={{ margin: '6px 0 0', paddingLeft: '18px' }}>
                  {eclipseHits.slice(0, 6).map((e, i) => <li key={i}>{formatDateDmy(e.dateIso)}: {isHi ? e.impactHi : e.impactEn}</li>)}
                </ul>
              </div>
            </div>
          </section>

          <section className="card">
            <h3 style={{ margin: '0 0 8px' }}>5. Shadbala-Weighted Dasha Manifestation Yield %</h3>
            <div className="table-scroll-wrap">
              <table className="data-table">
                <thead><tr><th>Lord</th><th>Shadbala</th><th>Ishta / Kashta</th><th>Yield %</th><th>Verdict</th></tr></thead>
                <tbody>
                  {dashaYield.map((y) => (
                    <tr key={y.lord}>
                      <td><strong>{y.lord}</strong></td>
                      <td className="mono">{y.shadbalaRatio}×</td>
                      <td className="mono">{y.ishtaPhala} / {y.kashtaPhala}</td>
                      <td><strong>{y.manifestationYieldPct}%</strong></td>
                      <td style={{ fontSize: '12px' }}>{isHi ? y.verdictHi : y.verdictEn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {group === 'chakras' && (
        <div style={{ display: 'grid', gap: '12px' }}>
          <section className="card" style={{ display: 'grid', gap: '8px' }}>
            <h3 style={{ margin: 0 }}>6. Sarvatobhadra Vedha & 7. Kota Chakra Fortress</h3>
            <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--accent-soft)', fontSize: '12.5px' }}>
              <strong>{isHi ? kotaWarning.statusHi : kotaWarning.status}:</strong> {isHi ? kotaWarning.noteHi : kotaWarning.noteEn}
            </div>
            {sbcHits.length === 0 ? (
              <div className="muted" style={{ fontSize: '12.5px' }}>No direct SBC Vedha on Janma/Karma Nakshatra today.</div>
            ) : (
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px' }}>
                {sbcHits.map((s, i) => <li key={i}>{isHi ? s.noteHi : s.noteEn}</li>)}
              </ul>
            )}
          </section>

          <section className="card" style={{ display: 'grid', gap: '8px' }}>
            <h3 style={{ margin: 0 }}>8. Sodhya Pinda Age Triggers, 9. 64th Navamsha/22nd Drekkana & 10. Badhaka</h3>
            <div style={{ fontSize: '12.5px' }}>
              <div><strong>64th Navamsha / 22nd Drekkana:</strong> {isHi ? kharaReport.noteHi : kharaReport.noteEn}</div>
              <div style={{ marginTop: '6px' }}><strong>Badhaka / Maraka:</strong> {isHi ? badhakaReport.noteHi : badhakaReport.noteEn}</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '8px' }}>
              {sodhyaTriggers.map((sp) => (
                <div key={sp.planet} className="card" style={{ padding: '8px 10px', fontSize: '12px' }}>
                  <strong>{sp.planet}</strong> (Pinda {sp.shodhyaPinda})
                  <div className="muted">Ages: {sp.triggeredAges.join(', ')}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {group === 'jaimini' && (
        <div style={{ display: 'grid', gap: '12px' }}>
          <section className="card" style={{ display: 'grid', gap: '8px' }}>
            <h3 style={{ margin: 0 }}>11. Arudha Lagna vs Lagna & 12. Upapada Post-Marriage</h3>
            <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--bg-subtle)', fontSize: '12.5px' }}>
              <strong>AL ({alGap.alSignName}):</strong> {isHi ? alGap.gapVerdictHi : alGap.gapVerdictEn}
            </div>
            <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--bg-subtle)', fontSize: '12.5px' }}>
              <strong>UL ({ulReport.ulSignName}) · Harmony {ulReport.harmonyScore}/100:</strong> {isHi ? ulReport.inLawDynamicsHi : ulReport.inLawDynamicsEn}
            </div>
          </section>

          <section className="card">
            <h3 style={{ margin: '0 0 8px' }}>13. D-60 Shashtiamsa Karmic Windfall vs Test</h3>
            <div className="table-scroll-wrap">
              <table className="data-table">
                <thead><tr><th>Planet</th><th>D-60 Deity</th><th>Nature</th><th>Forecast</th></tr></thead>
                <tbody>
                  {d60Karmic.map((d) => (
                    <tr key={d.planet}>
                      <td><strong>{d.planet}</strong></td>
                      <td>{d.d60Deity}</td>
                      <td>{d.nature}</td>
                      <td style={{ fontSize: '12px' }}>{isHi ? d.forecastHi : d.forecastEn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {group === 'domains' && (
        <div style={{ display: 'grid', gap: '12px' }}>
          <section className="card">
            <h3 style={{ margin: '0 0 8px' }}>14. Panchapakshi Hourly Peak Windows Today</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '8px' }}>
              {pakshiSlots.map((p) => (
                <div key={p.hourLabel} className="card" style={{ padding: '8px 10px', fontSize: '12px' }}>
                  <strong className="mono">{p.hourLabel}</strong> · {p.bird}
                  <div><strong>{p.state}</strong> ({p.score}%)</div>
                </div>
              ))}
            </div>
          </section>

          <section className="card" style={{ display: 'grid', gap: '8px', fontSize: '12.5px' }}>
            <h3 style={{ margin: 0 }}>15. B2B Co-Founder · 16. Family D-12/D-3 · 17. Property · 18. Litigation</h3>
            <div><strong>B2B Co-Founder ({b2bSynastry.overallScore}/100):</strong> {isHi ? b2bSynastry.roleDivisionHi : b2bSynastry.roleDivisionEn}</div>
            <div><strong>Parent/Child/Sibling ({familyDyn.compatibilityScore}/100):</strong> {isHi ? familyDyn.summaryHi : familyDyn.d12LineageNoteEn}</div>
            <div><strong>Property/Vehicle:</strong> {isHi ? propertySpec.bestDirectionHi : propertySpec.bestDirectionEn} · {propertySpec.assetTypeEn} · Years: {propertySpec.auspiciousYears.join(', ')}</div>
            <div><strong>Litigation/Debt ({litigationDebt.courtVictoryScore}/100):</strong> {isHi ? litigationDebt.debtClearanceVerdictHi : litigationDebt.debtClearanceVerdictEn}</div>
          </section>

          <section className="card" style={{ display: 'grid', gap: '8px', fontSize: '12.5px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <h3 style={{ margin: 0 }}>19. Exam/Visa · 20. Solar+Lunar · 21. Geo-Relocation · 22. Burnout</h3>
              <select className="input" style={{ width: 'auto' }} value={cityIdx} onChange={(e) => setCityIdx(Number(e.target.value))}>
                {RELOCATION_CITIES.map((c, idx) => <option key={c.name} value={idx}>{c.name}</option>)}
              </select>
            </div>
            <div><strong>20. Year-Ahead Solar+Lunar:</strong> {isHi ? solarLunar.executiveSummaryHi : solarLunar.executiveSummaryEn}</div>
            <div><strong>21. Relocation ({relocation.targetCity}):</strong> {isHi ? relocation.verdictHi : relocation.verdictEn}</div>
            <div><strong>22. Burnout Early Warning ({isHi ? burnout.riskLevelHi : burnout.riskLevel}):</strong> {isHi ? burnout.groundingRoutineHi : burnout.groundingRoutineEn}</div>
            <div><strong>19. Top Exam/Visa Dates:</strong> {examWindows.slice(0, 5).map((e) => `${formatDateDmy(e.dateIso)} (${e.score}%)`).join(' · ')}</div>
          </section>
        </div>
      )}
    </div>
  );
};
