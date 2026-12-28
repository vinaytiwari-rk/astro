import React, { useMemo, useState } from 'react';
import { computeAshtakavargaTransitHeatmap } from '../../astro/ashtakavargaHeatmap';
import type { CelebrityCategory } from '../../astro/celebrityTwins';
import { runChiSquareHypothesisTest, type ChiSquareResult } from '../../astro/chiSquareResearchEngine';
import { evaluateCustomJyotishFormula } from '../../astro/customFormulaCompiler';
import { computeKpSookshmaAndAspects } from '../../astro/kpSookshmaAndAspectTimeline';
import { solveMultiConstraintMuhurta } from '../../astro/muhurtaConstraintSolver';
import { computeNadiAmshaProfile } from '../../astro/nadiAmshaProfiler';
import { computeShadbalaDrilldown } from '../../astro/shadbalaDrilldown';
import { computeSkyDomeData } from '../../astro/skyDomeVisualizerEngine';
import { computeTajika16YogasAndMudda } from '../../astro/tajika16YogasAndMudda';
import type { ChartData, NineGrahaId } from '../../astro/types';
import { computeUnifiedPrashnaWorkbench } from '../../astro/unifiedPrashnaWorkbench';
import { formatDateDmy } from '../../astro/time';
import { useLanguage } from '../../i18n/LanguageContext';

export type UltraProTab =
  | 'chi-square'
  | 'shadbala-drill'
  | 'sav-heatmap'
  | 'nadi-d150'
  | 'kp-ssl'
  | 'tajika-16'
  | 'formula-compiler'
  | 'muhurta-solver'
  | 'prashna-workbench'
  | 'sky-dome';

export const ProResearchLabPanel: React.FC<{ chart: ChartData }> = ({ chart }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [tab, setTab] = useState<UltraProTab>('chi-square');

  // 1. Chi-Square state
  const [chiPlanet, setChiPlanet] = useState<NineGrahaId>('Mars');
  const [chiHouse, setChiHouse] = useState<number>(10);
  const [chiCategory, setChiCategory] = useState<CelebrityCategory>('leadership');
  const [chiLoading, setChiLoading] = useState(false);
  const [chiResult, setChiResult] = useState<ChiSquareResult | null>(null);

  const runChiSquare = async () => {
    setChiLoading(true);
    try {
      const res = await runChiSquareHypothesisTest(
        [{ type: 'planetInHouse', planet: chiPlanet, house: chiHouse }],
        'AND',
        chiCategory,
      );
      setChiResult(res);
    } finally {
      setChiLoading(false);
    }
  };

  // 2. Shadbala Drilldown + Slider (lazy per-tab)
  const [shadOffset, setShadOffset] = useState<number>(0);
  const shadReport = useMemo(
    () => (tab === 'shadbala-drill' ? computeShadbalaDrilldown(chart, shadOffset) : null),
    [chart, shadOffset, tab],
  );

  // 3. 365-Day SAV Kakshya Heatmap (lazy per-tab)
  const savHeatmap = useMemo(
    () => (tab === 'sav-heatmap' ? computeAshtakavargaTransitHeatmap(chart) : null),
    [chart, tab],
  );

  // 4. D-150 Nadi Amsha (lazy per-tab)
  const nadiProfile = useMemo(
    () => (tab === 'nadi-d150' ? computeNadiAmshaProfile(chart) : null),
    [chart, tab],
  );

  // 5. KP Sub-Sub-Lord & Aspects (lazy per-tab)
  const kpSsl = useMemo(
    () => (tab === 'kp-ssl' ? computeKpSookshmaAndAspects(chart) : null),
    [chart, tab],
  );

  // 6. Tajika 16 Yogas & Mudda (lazy per-tab)
  const [tajikaYear, setTajikaYear] = useState<number>(() => new Date().getFullYear());
  const tajikaReport = useMemo(
    () => (tab === 'tajika-16' ? computeTajika16YogasAndMudda(chart, tajikaYear) : null),
    [chart, tajikaYear, tab],
  );

  // 7. Custom Formula Compiler (lazy per-tab)
  const [formulaText, setFormulaText] = useState<string>('SAV[10] >= 28 AND NOT Combust(Jupiter)');
  const formulaResult = useMemo(
    () => (tab === 'formula-compiler' ? evaluateCustomJyotishFormula(chart, formulaText) : null),
    [chart, formulaText, tab],
  );

  // 8. 90-Day Muhurta Solver (lazy per-tab)
  const muhurtaWindows = useMemo(
    () => (tab === 'muhurta-solver' ? solveMultiConstraintMuhurta(chart) : null),
    [chart, tab],
  );

  // 9. Unified Prashna Workbench (lazy per-tab)
  const [kpNum, setKpNum] = useState<number>(108);
  const [nowRefMs] = useState<number>(() => Date.now());
  const prashnaReport = useMemo(
    () => (tab === 'prashna-workbench' ? computeUnifiedPrashnaWorkbench(chart, nowRefMs, kpNum) : null),
    [chart, kpNum, nowRefMs, tab],
  );

  // 10. Sky Dome (lazy per-tab)
  const skyDome = useMemo(
    () => (tab === 'sky-dome' ? computeSkyDomeData(chart) : null),
    [chart, tab],
  );

  const subTabs: Array<{ id: UltraProTab; labelEn: string; labelHi: string }> = [
    { id: 'chi-square', labelEn: '8. Chi-Square (χ²)', labelHi: '8. काई-स्क्वायर (χ²)' },
    { id: 'shadbala-drill', labelEn: '9. Shadbala 60-Sub', labelHi: '9. षड्बल 60-अंश' },
    { id: 'sav-heatmap', labelEn: '10. 365d Kakshya', labelHi: '10. 365द कक्ष्या' },
    { id: 'nadi-d150', labelEn: '11. D-150 Nadi', labelHi: '11. D-150 नाड़ी' },
    { id: 'kp-ssl', labelEn: '12. KP Sub-Sub', labelHi: '12. KP सूक्ष्म' },
    { id: 'tajika-16', labelEn: '13. Tajika 16 & Mudda', labelHi: '13. ताजिक 16 योग' },
    { id: 'formula-compiler', labelEn: '14. Formula Compiler', labelHi: '14. सूत्र कंपाइलर' },
    { id: 'muhurta-solver', labelEn: '15. 90d Muhurta Solver', labelHi: '15. 90द मुहूर्त' },
    { id: 'prashna-workbench', labelEn: '16. 4-System Prashna', labelHi: '16. 4-प्रणाली प्रश्न' },
    { id: 'sky-dome', labelEn: '17. 3D Sky Dome', labelHi: '17. खगोल दृश्य' },
  ];

  return (
    <div style={{ display: 'grid', gap: '14px' }}>
      <div className="card" style={{ padding: '12px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {subTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`btn btn-sm ${tab === t.id ? 'btn-primary' : 'btn-outline'}`}
            style={{ fontWeight: 700 }}
          >
            {isHi ? t.labelHi : t.labelEn}
          </button>
        ))}
      </div>

      {tab === 'chi-square' && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <h3 style={{ margin: 0 }}>Chi-Square ($\chi^2$) Statistical Hypothesis & Control-Group Engine</h3>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
              <select className="input" style={{ width: 'auto' }} value={chiPlanet} onChange={(e) => setChiPlanet(e.target.value as NineGrahaId)}>
                {['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'].map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              <select className="input" style={{ width: 'auto' }} value={chiHouse} onChange={(e) => setChiHouse(Number(e.target.value))}>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                  <option key={h} value={h}>House {h}</option>
                ))}
              </select>
              <select className="input" style={{ width: 'auto' }} value={chiCategory} onChange={(e) => setChiCategory(e.target.value as CelebrityCategory)}>
                <option value="leadership">Leadership</option>
                <option value="science_tech">Science & Tech</option>
                <option value="spiritual">Spiritual</option>
                <option value="business_wealth">Business & Wealth</option>
                <option value="art_culture">Art & Culture</option>
                <option value="sports_legend">Sports</option>
              </select>
              <button type="button" className="btn btn-primary btn-sm" onClick={runChiSquare} disabled={chiLoading}>
                {chiLoading ? 'Computing...' : 'Run χ² Test'}
              </button>
            </div>
          </div>
          {chiResult && (
            <div style={{ display: 'grid', gap: '8px' }}>
              <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--accent-soft)', fontWeight: 700 }}>
                {chiResult.significanceLabel} · χ² = {chiResult.chiSquareYates} · p = {chiResult.pValue} · Odds Ratio = {chiResult.oddsRatio} (95% CI: {chiResult.ci95Low}–{chiResult.ci95High})
              </div>
              <div className="muted" style={{ fontSize: '13px' }}>
                N = {chiResult.totalN.toLocaleString()} · Rate with rule: {chiResult.targetRateWithRulePct}% vs Control: {chiResult.targetRateWithoutRulePct}% · 2×2 [a={chiResult.contingency.a}, b={chiResult.contingency.b}, c={chiResult.contingency.c}, d={chiResult.contingency.d}]
              </div>
            </div>
          )}
        </section>
      )}

      {tab === 'shadbala-drill' && shadReport && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <h3 style={{ margin: 0 }}>Full Shadbala Sub-Component Drilldown (Time: {shadReport.shiftedTime})</h3>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px' }}>
              <span>Offset: {shadOffset >= 0 ? `+${shadOffset}` : shadOffset}m</span>
              <input type="range" min={-15} max={15} step={1} value={shadOffset} onChange={(e) => setShadOffset(Number(e.target.value))} />
            </label>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Planet</th>
                  <th>Uchcha</th>
                  <th>Saptavargaja</th>
                  <th>Kendradi</th>
                  <th>Natonnata</th>
                  <th>Paksha</th>
                  <th>Dig</th>
                  <th>Cheshta</th>
                  <th>Drik</th>
                  <th>Ratio</th>
                </tr>
              </thead>
              <tbody>
                {shadReport.planets.map((p) => (
                  <tr key={p.planet}>
                    <td><strong>{p.planet}</strong></td>
                    <td className="mono">{p.sthana.uchcha}</td>
                    <td className="mono">{p.sthana.saptavargaja}</td>
                    <td className="mono">{p.sthana.kendradi}</td>
                    <td className="mono">{p.kala.natonnata}</td>
                    <td className="mono">{p.kala.paksha}</td>
                    <td className="mono">{p.digBala}</td>
                    <td className="mono">{p.cheshtaBala}</td>
                    <td className="mono">{p.drikBala}</td>
                    <td className="mono"><strong>{p.ratio}×</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'sav-heatmap' && savHeatmap && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <h3 style={{ margin: 0 }}>365-Day Ashtakavarga Kakshya-Bindu Transit Heatmap</h3>
          <div style={{ padding: '8px 10px', borderRadius: '8px', background: 'var(--bg-subtle)', fontSize: '13px' }}>
            Golden Windows (5+ Bindus & Kakshya=1): <strong>{savHeatmap.goldenWindowsCount}</strong> · Caution (0–2 Bindus/Void): <strong>{savHeatmap.cautionWindowsCount}</strong>
          </div>
          <div style={{ overflowX: 'auto', maxHeight: '360px' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Planet</th>
                  <th>Sign</th>
                  <th>BAV Bindus</th>
                  <th>Kakshya Lord</th>
                  <th>Kakshya Bindu</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {savHeatmap.cells.slice(0, 48).map((c, idx) => (
                  <tr key={`${c.dateIso}-${c.planet}-${idx}`}>
                    <td className="mono">{formatDateDmy(c.dateIso)}</td>
                    <td><strong>{c.planet}</strong></td>
                    <td>{c.signName}</td>
                    <td className="mono">{c.bavBindus}/8</td>
                    <td>{c.kakshyaLord}</td>
                    <td>{c.hasKakshyaBindu ? '1 ✓' : '0 (Void)'}</td>
                    <td>{c.tier}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'nadi-d150' && nadiProfile && (
        <section className="card" style={{ display: 'grid', gap: '10px' }}>
          <h3 style={{ margin: 0 }}>D-150 (Nadi Amsha) 24-Second Precision Profiler</h3>
          <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--accent-soft)', fontWeight: 700 }}>
            {isHi ? nadiProfile.btrPrecisionNoteHi : nadiProfile.btrPrecisionNoteEn}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
            {[
              { label: 'Previous (-0.2°)', item: nadiProfile.previousNadi },
              { label: 'Current Lagna Nadi', item: nadiProfile.currentNadi },
              { label: 'Next (+0.2°)', item: nadiProfile.nextNadi },
            ].map((b) => (
              <div key={b.label} className="card" style={{ padding: '10px' }}>
                <div className="muted" style={{ fontSize: '11px' }}>{b.label}</div>
                <strong>{b.item.name}</strong> ({b.item.degreeRange})
                <div style={{ fontSize: '12px', marginTop: '4px' }}>{isHi ? b.item.themeHi : b.item.themeEn}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'kp-ssl' && kpSsl && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <h3 style={{ margin: 0 }}>KP Sub-Sub-Lord (Sookshma) & Exact Aspect-Orb Timeline</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Target</th>
                  <th>Sign (Lord)</th>
                  <th>Star Lord</th>
                  <th>Sub Lord</th>
                  <th>Sub-Sub Lord (SSL)</th>
                </tr>
              </thead>
              <tbody>
                {[...kpSsl.cusps.slice(0, 6), ...kpSsl.planets].map((row) => (
                  <tr key={row.target}>
                    <td><strong>{row.target}</strong></td>
                    <td>{row.sign} ({row.signLord})</td>
                    <td>{row.starLord}</td>
                    <td>{row.subLord}</td>
                    <td><strong>{row.subSubLord}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h4 style={{ margin: 0 }}>Upcoming Exact Aspect Hits (&lt; 1.0° orb)</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px' }}>
            {kpSsl.aspectHits.slice(0, 12).map((h, i) => (
              <div key={i} className="card" style={{ padding: '8px 10px', fontSize: '12px' }}>
                <strong>{h.transitPlanet} {h.aspectType} {h.natalTarget}</strong>
                <div className="mono muted">{h.dateTimeLocal} · orb {h.orbDeg}°</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'tajika-16' && tajikaReport && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0 }}>Tajika 16 Yogas & Mudda Pratyantardasha ({tajikaReport.year})</h3>
            <input type="number" className="input" style={{ width: '95px' }} value={tajikaYear} onChange={(e) => setTajikaYear(Number(e.target.value) || new Date().getFullYear())} />
          </div>
          <div className="muted">Muntha: <strong>{tajikaReport.munthaSign}</strong> · Varsheshwara: <strong>{tajikaReport.varsheshwara}</strong></div>
          <div style={{ display: 'grid', gap: '6px' }}>
            {tajikaReport.tajikaYogas.map((y, i) => (
              <div key={i} className="card" style={{ padding: '8px 10px', fontSize: '12.5px' }}>
                <strong>{y.yogaName}</strong> ({y.planets}) — {isHi ? y.meaningHi : y.meaningEn}
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'formula-compiler' && formulaResult && (
        <section className="card" style={{ display: 'grid', gap: '10px' }}>
          <h3 style={{ margin: 0 }}>Custom Jyotish Formula Compiler ("Write Your Own Yoga")</h3>
          <input className="input mono" value={formulaText} onChange={(e) => setFormulaText(e.target.value)} placeholder="e.g. SAV[10] >= 28 AND Lord(10).Strong AND NOT Combust(Jupiter)" />
          <div className="muted" style={{ fontSize: '12px' }}>
            Supported: <code>SAV[1..12]</code>, <code>BAV[Planet][1..12]</code>, <code>Lord(1..12).House|Strong|Combust</code>, <code>Planet.House</code>, <code>Combust|Retro|Exalted|Debilitated|Strong(Planet)</code>, <code>AND</code>, <code>OR</code>, <code>NOT</code>
          </div>
          <div style={{ padding: '10px', borderRadius: '8px', background: formulaResult.matched ? 'var(--good-soft, rgba(21,128,61,0.12))' : 'var(--bg-subtle)', fontWeight: 700 }}>
            {formulaResult.error ? `Syntax Error: ${formulaResult.error}` : `Formula Match: ${formulaResult.matched ? 'TRUE ✓' : 'FALSE ✗'}`}
          </div>
        </section>
      )}

      {tab === 'muhurta-solver' && muhurtaWindows && (
        <section className="card" style={{ display: 'grid', gap: '10px' }}>
          <h3 style={{ margin: 0 }}>90-Day Multi-Constraint Muhurta Solver</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Window</th>
                  <th>Score</th>
                  <th>Nakshatra</th>
                  <th>Constraints Matched</th>
                </tr>
              </thead>
              <tbody>
                {muhurtaWindows.map((w, i) => (
                  <tr key={`${w.dateIso}-${w.startTimeLocal}-${i}`}>
                    <td className="mono">{formatDateDmy(w.dateIso)}</td>
                    <td className="mono">{w.startTimeLocal}–{w.endTimeLocal}</td>
                    <td><strong>{w.score}/100</strong></td>
                    <td>{w.nakshatra}</td>
                    <td style={{ fontSize: '12px' }}>{w.reasons.join(' · ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'prashna-workbench' && prashnaReport && (
        <section className="card" style={{ display: 'grid', gap: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0 }}>4-System Unified Prashna Workbench</h3>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px' }}>
              KP # (1–249):
              <input type="number" min={1} max={249} className="input" style={{ width: '80px' }} value={kpNum} onChange={(e) => setKpNum(Math.min(249, Math.max(1, Number(e.target.value) || 1)))} />
            </label>
          </div>
          <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--accent-soft)', fontWeight: 700 }}>
            Consensus Score: {prashnaReport.consensusScore}/100 ({prashnaReport.consensusVerdict})
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '8px' }}>
            {prashnaReport.systems.map((s) => (
              <div key={s.system} className="card" style={{ padding: '10px' }}>
                <strong>{s.system}</strong> · <span className="badge badge-accent">{s.verdict} ({s.score})</span>
                <div className="muted" style={{ fontSize: '11.5px', marginTop: '4px' }}>{s.anchor}</div>
                <div style={{ fontSize: '12px', marginTop: '4px' }}>{isHi ? s.noteHi : s.noteEn}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'sky-dome' && skyDome && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <h3 style={{ margin: 0 }}>3D Horizon Sky Dome, Combustion & Eclipse Proximity</h3>
          <div className="muted" style={{ fontSize: '12.5px' }}>
            Nearest Solar Eclipse: <strong>{skyDome.nearestSolarEclipseIso}</strong> · Nearest Lunar Eclipse: <strong>{skyDome.nearestLunarEclipseIso}</strong> · Active Graha Yuddha: <strong>{skyDome.grahaYuddhaCount}</strong>
          </div>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
            <svg viewBox="0 0 240 240" style={{ width: '240px', height: '240px', background: 'var(--bg-subtle)', borderRadius: '50%', border: '1px solid var(--border)' }}>
              <circle cx="120" cy="120" r="110" fill="none" stroke="var(--border)" strokeDasharray="3 3" />
              <circle cx="120" cy="120" r="55" fill="none" stroke="var(--border)" strokeDasharray="2 4" />
              <line x1="10" y1="120" x2="230" y2="120" stroke="var(--border)" />
              <line x1="120" y1="10" x2="120" y2="230" stroke="var(--border)" />
              {skyDome.bodies.map((b) => {
                const r = ((90 - Math.max(-20, b.altitudeDeg)) / 110) * 95;
                const rad = ((b.azimuthDeg - 90) * Math.PI) / 180;
                const x = 120 + r * Math.cos(rad);
                const y = 120 + r * Math.sin(rad);
                return (
                  <g key={b.planet}>
                    <circle cx={x} cy={y} r={6} fill={b.aboveHorizon ? 'var(--accent)' : '#64748b'} />
                    <text x={x + 8} y={y + 3} fontSize="9" fill="var(--text)">{b.planet.slice(0, 2)}</text>
                  </g>
                );
              })}
            </svg>
            <div style={{ flex: 1, minWidth: '240px', overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr><th>Planet</th><th>Azimuth</th><th>Altitude</th><th>Sun Dist</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {skyDome.bodies.map((b) => (
                    <tr key={b.planet}>
                      <td><strong>{b.planet}</strong></td>
                      <td className="mono">{b.azimuthDeg}°</td>
                      <td className="mono">{b.altitudeDeg}°</td>
                      <td className="mono">{b.distFromSunDeg}°</td>
                      <td>{b.aboveHorizon ? 'Visible' : 'Below Horizon'}{b.isCombust ? ' · Combust' : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
