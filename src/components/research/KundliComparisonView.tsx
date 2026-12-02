import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, GitCompare, Layers } from 'lucide-react';
import { calculateChart } from '../../astro/calculator';
import { angularDiffDeg, formatDateDmy, formatEpochMsToLocalIso } from '../../astro/time';
import type { BirthInput, CalcSettings, ChartData, DivisionalChartId } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet, trPlanetShort, trSign, trTerm } from '../../i18n/translations';
import { VedicChartSvg, type ChartBadgeItem } from '../VedicChartSvg';
import { ResearchNavTabs } from './ResearchNavTabs';

interface KundliComparisonViewProps {
  chart: ChartData;
  activeInput: BirthInput;
  profiles: BirthInput[];
  settings: CalcSettings;
  onNavigate: (view: string, sub?: string) => void;
}

const COMPARE_VARGAS: DivisionalChartId[] = ['D1', 'D9', 'D10', 'D7', 'D12', 'D60'];

function vargaBadgesFor(c: ChartData, vargaId: DivisionalChartId, lang: string): ChartBadgeItem[] {
  if (vargaId === 'D1') {
    return [
      { id: 'Asc', label: trPlanetShort('Asc', lang), signIndex: c.ascendant.signIndex, isLagna: true },
      ...c.planets.map((p) => ({
        id: p.id,
        label: trPlanetShort(p.id, lang),
        signIndex: p.signIndex,
        isRetrograde: p.isRetrograde,
        dignity: p.dignity,
      })),
    ];
  }
  const div = c.divisionalCharts[vargaId];
  return div.placements.map((pl) => ({
    id: pl.id,
    label: trPlanetShort(pl.id, lang),
    signIndex: pl.signIndex,
    isLagna: pl.id === 'Asc',
    isRetrograde: pl.isRetrograde,
    dignity: pl.dignity,
  }));
}

export const KundliComparisonView: React.FC<KundliComparisonViewProps> = ({
  chart,
  activeInput,
  profiles,
  settings,
  onNavigate,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [chartAId, setChartAId] = useState<string>(activeInput.id);
  const [chartBId, setChartBId] = useState<string>(() => {
    const other = profiles.find((p) => p.id !== activeInput.id);
    return other ? other.id : activeInput.id;
  });
  const [vargaId, setVargaId] = useState<DivisionalChartId>('D1');

  const inputA = useMemo(
    () => profiles.find((p) => p.id === chartAId) ?? activeInput,
    [profiles, chartAId, activeInput]
  );
  const inputB = useMemo(
    () => profiles.find((p) => p.id === chartBId) ?? activeInput,
    [profiles, chartBId, activeInput]
  );

  const chartA = useMemo(
    () => (inputA.id === activeInput.id ? chart : calculateChart(inputA, settings)),
    [inputA, activeInput.id, chart, settings]
  );
  const chartB = useMemo(
    () => (inputB.id === activeInput.id ? chart : calculateChart(inputB, settings)),
    [inputB, activeInput.id, chart, settings]
  );

  const lagnaA = vargaId === 'D1' ? chartA.ascendant.signIndex : chartA.divisionalCharts[vargaId].lagnaSignIndex;
  const lagnaB = vargaId === 'D1' ? chartB.ascendant.signIndex : chartB.divisionalCharts[vargaId].lagnaSignIndex;

  const nowMs = Date.now();
  const dashaA = useMemo(() => {
    const md = chartA.vimshottari.find((p) => nowMs >= p.startMs && nowMs <= p.endMs) ?? chartA.vimshottari[0];
    const ad = md?.children?.find((p) => nowMs >= p.startMs && nowMs <= p.endMs) ?? md?.children?.[0];
    return { md, ad };
  }, [chartA.vimshottari, nowMs]);

  const dashaB = useMemo(() => {
    const md = chartB.vimshottari.find((p) => nowMs >= p.startMs && nowMs <= p.endMs) ?? chartB.vimshottari[0];
    const ad = md?.children?.find((p) => nowMs >= p.startMs && nowMs <= p.endMs) ?? md?.children?.[0];
    return { md, ad };
  }, [chartB.vimshottari, nowMs]);

  const savSumA = chartA.ashtakavarga.sarva.reduce((s, n) => s + n, 0);
  const savSumB = chartB.ashtakavarga.sarva.reduce((s, n) => s + n, 0);

  return (
    <div className="oj-page-container" style={{ width: '100%', maxWidth: '100%', padding: '16px', boxSizing: 'border-box' }}>
      <div className="oj-page-header-card">
        <div className="oj-header-badge-row">
          <span className="oj-badge-pill">
            <GitCompare size={14} />
            <span>{isHi ? 'कुंडली तुलना स्टूडियो' : 'Kundli Comparison Studio'}</span>
          </span>
        </div>
        <h1 className="oj-page-title">
          {isHi
            ? 'द्वि-कुंडली ग्रह, वर्ग, भाव व दशा तुलना (General Chart Comparison)'
            : 'Side-by-Side Kundli, Varga, House Overlay & Dasha Comparison'}
        </h1>
        <p className="oj-page-subtitle">
          {isHi
            ? 'किसी भी दो कुंडलियों (व्यक्ति, साझेदार, संतान या तुलनात्मक क्षण) के लग्न, नवांश, ग्रह अंशांतर, परस्पर भाव प्रभाव एवं चल रही दशाओं की स्पष्ट तुलना करें।'
            : 'Compare any two charts across D1/D9/D10/D60, cross-chart house overlays, angular planetary separation, Shadbala strength, and active Vimshottari Dashas.'}
        </p>

        <ResearchNavTabs
          activeView="kundli-comparison"
          onNavigate={onNavigate}
          printTitle={`AV Astro Vibe - Kundli Comparison (${chartA.input.name} vs ${chartB.input.name})`}
        />
      </div>

      {/* Chart Selectors + Varga Picker */}
      <div className="oj-card" style={{ marginBottom: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px', alignItems: 'end' }}>
          <label className="field">
            <span>{isHi ? 'कुंडली A चुनें' : 'Select Chart A'}</span>
            <select className="text-input" value={inputA.id} onChange={(e) => setChartAId(e.target.value)}>
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({formatDateDmy(p.date)})
                </option>
              ))}
            </select>
          </label>

          <div style={{ display: 'flex', justifyContent: 'center', paddingBottom: '6px' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setChartAId(inputB.id);
                setChartBId(inputA.id);
              }}
            >
              <ArrowLeftRight size={14} />
              <span>{isHi ? 'A ⇄ B बदलें' : 'Swap A ⇄ B'}</span>
            </button>
          </div>

          <label className="field">
            <span>{isHi ? 'कुंडली B चुनें' : 'Select Chart B'}</span>
            <select className="text-input" value={inputB.id} onChange={(e) => setChartBId(e.target.value)}>
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({formatDateDmy(p.date)})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '12px', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <Layers size={14} /> {isHi ? 'वर्ग कुंडली:' : 'Divisional Chart:'}
          </span>
          {COMPARE_VARGAS.map((v) => (
            <button
              key={v}
              type="button"
              className={`oj-varga-btn ${vargaId === v ? 'is-active' : ''}`}
              onClick={() => setVargaId(v)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Dual Charts */}
      <div className="dual-chart-grid" style={{ marginBottom: '16px' }}>
        <VedicChartSvg
          title={`${chartA.input.name} (${vargaId}) — ${trSign(lagnaA, lang)}`}
          style={settings.chartStyle}
          lagnaSignIndex={lagnaA}
          items={vargaBadgesFor(chartA, vargaId, lang)}
          centerLabel={`${vargaId} · A`}
        />
        <VedicChartSvg
          title={`${chartB.input.name} (${vargaId}) — ${trSign(lagnaB, lang)}`}
          style={settings.chartStyle}
          lagnaSignIndex={lagnaB}
          items={vargaBadgesFor(chartB, vargaId, lang)}
          centerLabel={`${vargaId} · B`}
        />
      </div>

      {/* Active Dasha + SAV Quick Summary */}
      <div className="oj-two-col-grid" style={{ marginBottom: '16px' }}>
        <div className="oj-card">
          <h3 style={{ margin: '0 0 8px' }}>{chartA.input.name} · {isHi ? 'वर्तमान दशा व बल' : 'Dasha & SAV'}</h3>
          <p style={{ margin: '0 0 4px', fontSize: '13px' }}>
            <strong>MD/AD:</strong> {trPlanet(dashaA.md?.lord || 'Sun', lang)} / {trPlanet(dashaA.ad?.lord || 'Sun', lang)}
            {dashaA.ad && (
              <span style={{ color: 'var(--text-muted)', marginLeft: '6px' }}>
                ({formatDateDmy(formatEpochMsToLocalIso(dashaA.ad.endMs, chartA.offsetMinutesUsed))})
              </span>
            )}
          </p>
          <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--text-muted)' }}>
            {isHi ? 'लग्न:' : 'Lagna:'} <strong>{trSign(chartA.ascendant.signIndex, lang)}</strong> · SAV Total: <strong>{savSumA}</strong>
          </p>
        </div>

        <div className="oj-card">
          <h3 style={{ margin: '0 0 8px' }}>{chartB.input.name} · {isHi ? 'वर्तमान दशा व बल' : 'Dasha & SAV'}</h3>
          <p style={{ margin: '0 0 4px', fontSize: '13px' }}>
            <strong>MD/AD:</strong> {trPlanet(dashaB.md?.lord || 'Sun', lang)} / {trPlanet(dashaB.ad?.lord || 'Sun', lang)}
            {dashaB.ad && (
              <span style={{ color: 'var(--text-muted)', marginLeft: '6px' }}>
                ({formatDateDmy(formatEpochMsToLocalIso(dashaB.ad.endMs, chartB.offsetMinutesUsed))})
              </span>
            )}
          </p>
          <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--text-muted)' }}>
            {isHi ? 'लग्न:' : 'Lagna:'} <strong>{trSign(chartB.ascendant.signIndex, lang)}</strong> · SAV Total: <strong>{savSumB}</strong>
          </p>
        </div>
      </div>

      {/* Planetary Side-by-Side Comparison Table */}
      <div className="oj-card">
        <h3 style={{ margin: '0 0 10px' }}>
          {isHi ? 'ग्रहीय तुलना व परस्पर भाव प्रभाव (D1)' : 'Planetary Position & Cross-House Overlay Comparison (D1)'}
        </h3>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>{isHi ? 'ग्रह' : 'Planet'}</th>
                <th>{chartA.input.name} ({isHi ? 'राशि / भाव' : 'Sign / House'})</th>
                <th>{chartB.input.name} ({isHi ? 'राशि / भाव' : 'Sign / House'})</th>
                <th>{isHi ? 'A ग्रह B के किस भाव में' : 'A Planet in B House'}</th>
                <th>{isHi ? 'अंशांतर (Δ)' : 'Angular Δ'}</th>
              </tr>
            </thead>
            <tbody>
              {chartA.planets.map((pA) => {
                const pB = chartB.planets.find((p) => p.id === pA.id);
                if (!pB) return null;
                const houseInB = ((pA.signIndex - chartB.ascendant.signIndex + 12) % 12) + 1;
                const sep = angularDiffDeg(pA.longitude, pB.longitude);
                return (
                  <tr key={pA.id}>
                    <td><strong>{trPlanet(pA.id, lang)}</strong></td>
                    <td>
                      {trSign(pA.signIndex, lang)} {pA.shortDms} · H{pA.houseNumber} ({trTerm(pA.dignity, lang)})
                    </td>
                    <td>
                      {trSign(pB.signIndex, lang)} {pB.shortDms} · H{pB.houseNumber} ({trTerm(pB.dignity, lang)})
                    </td>
                    <td><strong>H{houseInB}</strong></td>
                    <td className="mono">{sep.toFixed(2)}°</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
