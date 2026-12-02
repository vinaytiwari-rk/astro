import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  Award,
  Clock,
  Compass,
  Download,
  Edit3,
  Eye,
  GitBranch,
  Layers,
  ShieldAlert,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import { computeAvakahadaChakra, computeBhavaChalitPlacements, computeGhatakChakra } from '../../astro/avakahadaChalit';
import { DIVISIONAL_META, SIGNS } from '../../astro/constants';
import { computeKundaliDoshas } from '../../astro/predictions/familyDoshas';
import { computeDeepGochar } from '../../astro/predictions/gocharDeep';
import { computeIshtaDevata } from '../../astro/predictions/specializedVedicEngines';
import { computeGemstoneAndRudraksha } from '../../astro/rashifalBabyRudraksha';
import { formatDateDmy, formatDateTimeDmyAmPm, getLocalTodayIso } from '../../astro/time';
import type { BirthInput, CalcSettings, ChartData, ChartStyle, DivisionalChartId, PlanetId, SevenPlanetId } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet, trPlanetShort, trSign, trTerm, trVarga } from '../../i18n/translations';
import { VedicChartSvg, type ChartBadgeItem } from '../VedicChartSvg';

interface MobileKundliScreenProps {
  chart: ChartData;
  activeInput: BirthInput;
  settings: CalcSettings;
  onChangeChartStyle: (style: ChartStyle) => void;
  onOpenEditor: () => void;
  onOpenBooklet: () => void;
  onNavigate: (view: string, sub?: string) => void;
}

type KundliTab = 'charts' | 'planets' | 'basics' | 'strengths' | 'doshas';

const VARGAS_LIST: DivisionalChartId[] = [
  'D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12',
  'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60',
];

export const MobileKundliScreen: React.FC<MobileKundliScreenProps> = ({
  chart,
  activeInput,
  settings,
  onChangeChartStyle,
  onOpenEditor,
  onOpenBooklet,
  onNavigate,
}) => {
  const { lang, t } = useLanguage();
  const isHi = lang === 'hi';
  const mk = t.mobileKundli;

  const [activeTab, setActiveTab] = useState<KundliTab>('charts');
  const [selectedVarga, setSelectedVarga] = useState<DivisionalChartId>('D1');
  const [relationshipExplorerOpen, setRelationshipExplorerOpen] = useState(false);
  const [relationshipPlanetId, setRelationshipPlanetId] = useState<PlanetId>('Sun');

  const sun = useMemo(() => chart.planets.find((p) => p.id === 'Sun') || chart.ascendant, [chart]);
  const moon = useMemo(() => chart.planets.find((p) => p.id === 'Moon') || chart.ascendant, [chart]);

  const avakahada = useMemo(() => computeAvakahadaChakra(chart), [chart]);
  const ghatak = useMemo(() => computeGhatakChakra(avakahada.moonSignIndex), [avakahada.moonSignIndex]);
  const chalit = useMemo(() => computeBhavaChalitPlacements(chart), [chart]);
  const doshas = useMemo(() => computeKundaliDoshas(chart), [chart]);
  const ishtaReport = useMemo(() => computeIshtaDevata(chart), [chart]);
  const todayIso = useMemo(() => getLocalTodayIso(activeInput.timezone), [activeInput.timezone]);
  const gochar = useMemo(() => computeDeepGochar(chart, todayIso), [chart, todayIso]);
  const gemstones = useMemo(() => computeGemstoneAndRudraksha(chart), [chart]);

  const activeDivChart = chart.divisionalCharts[selectedVarga];
  const activeVargaBadges: ChartBadgeItem[] = useMemo(() => {
    if (selectedVarga === 'D1') {
      return [
        {
          id: 'Asc',
          label: trPlanetShort('Asc', lang),
          signIndex: chart.ascendant.signIndex,
          houseNumber: 1,
          isLagna: true,
          isVargottama: chart.ascendant.isVargottama,
        },
        ...chart.planets.map((p) => ({
          id: p.id,
          label: trPlanetShort(p.id, lang),
          signIndex: p.signIndex,
          houseNumber: p.houseNumber,
          isRetrograde: p.isRetrograde,
          isCombust: p.isCombust,
          isVargottama: p.isVargottama,
          dignity: p.dignity,
        })),
      ];
    }
    return activeDivChart.placements.map((pl) => ({
      id: pl.id,
      label: trPlanetShort(pl.id, lang),
      signIndex: pl.signIndex,
      isLagna: pl.id === 'Asc',
      isRetrograde: pl.isRetrograde,
      dignity: pl.dignity,
    }));
  }, [selectedVarga, chart, activeDivChart, lang]);

  const d9Chart = chart.divisionalCharts.D9;
  const d9Badges: ChartBadgeItem[] = useMemo(() => {
    return d9Chart.placements.map((pl) => ({
      id: pl.id,
      label: trPlanetShort(pl.id, lang),
      signIndex: pl.signIndex,
      isLagna: pl.id === 'Asc',
      isRetrograde: pl.isRetrograde,
      dignity: pl.dignity,
    }));
  }, [d9Chart, lang]);

  const selectedMeta = DIVISIONAL_META.find((m) => m.id === selectedVarga);
  const mangal = useMemo(() => doshas.doshas.find((d) => d.name.includes('Manglik')) ?? doshas.doshas[0], [doshas]);
  const kaalSarp = useMemo(() => doshas.doshas.find((d) => d.name.includes('Kala Sarpa')) ?? doshas.doshas[1], [doshas]);

  const relationshipPlanet = chart.planets.find((planet) => planet.id === relationshipPlanetId) ?? chart.planets[0];
  const relationshipAspectsOut = chart.aspects.filter((aspect) => aspect.from === relationshipPlanet.id);
  const relationshipAspectsIn = chart.aspects.filter((aspect) => aspect.to === relationshipPlanet.id);
  const relationshipSameSign = chart.planets.filter((planet) =>
    planet.id !== relationshipPlanet.id && planet.signIndex === relationshipPlanet.signIndex
  );
  const relationshipSameHouse = chart.planets.filter((planet) =>
    planet.id !== relationshipPlanet.id && planet.houseNumber === relationshipPlanet.houseNumber
  );
  const relationshipDispositorChain = useMemo(() => {
    const chain: PlanetId[] = [];
    const visited = new Set<string>([relationshipPlanet.id]);
    let current = relationshipPlanet;
    for (let step = 0; step < 9; step += 1) {
      const lord = current.signLord;
      if (!lord || visited.has(lord)) break;
      chain.push(lord);
      visited.add(lord);
      const next = chart.planets.find((planet) => planet.id === lord);
      if (!next) break;
      current = next;
    }
    return chain;
  }, [chart.planets, relationshipPlanet]);

  const majorTransits = useMemo(
    () => gochar.items.filter((it) => ['Saturn', 'Jupiter', 'Rahu', 'Ketu'].includes(it.planet)),
    [gochar]
  );

  const tabs: Array<{ id: KundliTab; label: string; icon: React.ReactNode }> = [
    { id: 'charts', label: mk.tabs.charts, icon: <Compass size={14} /> },
    { id: 'planets', label: mk.tabs.planets, icon: <Sparkles size={14} /> },
    { id: 'basics', label: mk.tabs.basics, icon: <Sun size={14} /> },
    { id: 'strengths', label: mk.tabs.strengths, icon: <Activity size={14} /> },
    { id: 'doshas', label: mk.tabs.doshas, icon: <ShieldAlert size={14} /> },
  ];

  const vargaInfo = selectedMeta
    ? trVarga(selectedVarga, selectedMeta.name, selectedMeta.signification, lang)
    : { name: selectedVarga, sig: '' };

  return (
    <div className="mob-kundli-root">
      {/* Compact Native Header Strip */}
      <div className="mob-kundli-top-card">
        <div className="mob-kundli-top-meta">
          <div className="mob-kundli-title-row">
            <h2>{activeInput.name}</h2>
            <span className="mob-ayanamsha-badge">{t.ayanamsaLabels[chart.settings.ayanamsa] ?? chart.settings.ayanamsa}</span>
          </div>
          <div className="mob-kundli-sub">
            {formatDateTimeDmyAmPm(activeInput.date, activeInput.time)} · {activeInput.city}
          </div>
        </div>
        <div className="mob-kundli-top-actions">
          <button
            type="button"
            className="mob-mini-action-btn"
            onClick={onOpenEditor}
            aria-label={mk.editAria}
          >
            <Edit3 size={15} />
          </button>
          <button
            type="button"
            className="mob-mini-action-btn is-gold"
            onClick={onOpenBooklet}
            aria-label={mk.pdfAria}
          >
            <Download size={15} />
          </button>
        </div>
      </div>

      {/* Sticky Segmented Tabs */}
      <div className="mob-seg-tabs-rail" role="tablist">
        {tabs.map((tab) => {
          const isAct = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isAct}
              className={`mob-seg-tab ${isAct ? 'is-active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: CHARTS (D1-D60) */}
      {activeTab === 'charts' && (
        <div className="mob-tab-pane">
          {/* Style Switcher + Divisional Picker */}
          <div className="mob-chart-controls-bar">
            <div className="mob-style-pills">
              {(['north', 'south', 'east'] as ChartStyle[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`mob-pill-sm ${settings.chartStyle === st ? 'is-active' : ''}`}
                  onClick={() => onChangeChartStyle(st)}
                >
                  {mk.styleShort[st]}
                </button>
              ))}
            </div>
            <span className="mob-chart-lagna-tag">
              {mk.ascShort} <strong>{trSign(chart.ascendant.signIndex, lang)}</strong> ({chart.ascendant.shortDms})
            </span>
          </div>

          {/* Horizontal Varga Selector */}
          <div className="mob-varga-rail">
            {VARGAS_LIST.map((vId) => (
              <button
                key={vId}
                type="button"
                className={`mob-varga-chip ${selectedVarga === vId ? 'is-active' : ''}`}
                onClick={() => setSelectedVarga(vId)}
              >
                {vId}
              </button>
            ))}
          </div>

          {/* Main Active SVG Chart */}
          <div className="mob-chart-card">
            <div className="mob-chart-card-head">
              <strong>
                {selectedVarga === 'D1'
                  ? mk.lagnaKundliD1
                  : `${selectedVarga} — ${vargaInfo.name}`}
              </strong>
              <span className="mob-chart-desc-chip">{trSign(activeDivChart.lagnaSignIndex, lang)}</span>
            </div>
            <div className="mob-svg-box">
              <VedicChartSvg
                title={`${selectedVarga} — ${vargaInfo.name}`}
                style={settings.chartStyle}
                lagnaSignIndex={selectedVarga === 'D1' ? chart.ascendant.signIndex : activeDivChart.lagnaSignIndex}
                items={activeVargaBadges}
                centerLabel={selectedVarga}
              />
            </div>
            {vargaInfo.sig && (
              <p className="mob-chart-caption">{vargaInfo.sig}</p>
            )}
          </div>

          {/* Always show Navamsha (D-9) below when D-1 is active */}
          {selectedVarga === 'D1' && (
            <div className="mob-chart-card">
              <div className="mob-chart-card-head">
                <strong>{mk.navamshaD9}</strong>
                <span className="mob-chart-desc-chip">{trSign(d9Chart.lagnaSignIndex, lang)}</span>
              </div>
              <div className="mob-svg-box">
                <VedicChartSvg
                  title={mk.navamshaD9}
                  style={settings.chartStyle}
                  lagnaSignIndex={d9Chart.lagnaSignIndex}
                  items={d9Badges}
                  centerLabel="D9"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PLANETS CARD DECK */}
      {activeTab === 'planets' && (
        <div className="mob-tab-pane">
          {/* Ascendant Card */}
          <div className="mob-planet-card is-lagna">
            <div className="mob-pcard-top">
              <div className="mob-pcard-name">
                <strong>{mk.ascendantTitle}</strong>
                <span className="mob-pcard-house">H1</span>
              </div>
              <span className="mob-pcard-sign">{trSign(chart.ascendant.signIndex, lang)}</span>
            </div>
            <div className="mob-pcard-grid">
              <div>
                <span>{mk.degLabel}</span>{' '}
                <strong>{chart.ascendant.dms}</strong>
              </div>
              <div>
                <span>{mk.starLabel}</span>{' '}
                <strong>{trTerm(chart.ascendant.nakshatraName, lang)} (P{chart.ascendant.pada})</strong>
              </div>
            </div>
          </div>

          {/* 9 Planets */}
          {chart.planets.map((p) => {
            const chalitItem = chalit.placements.find((c) => c.id === p.id);
            const isDigStrong = p.dignity === 'Exalted' || p.dignity === 'Moolatrikona' || p.dignity === 'Own Sign';
            const isDigWeak = p.dignity === 'Debilitated';
            return (
              <div key={p.id} className="mob-planet-card">
                <div className="mob-pcard-top">
                  <div className="mob-pcard-name">
                    <strong>{trPlanet(p.id, lang)}</strong>
                    <span className="mob-pcard-house">H{p.houseNumber}</span>
                    {p.isRetrograde && <span className="mob-flag is-retro">R</span>}
                    {p.isCombust && <span className="mob-flag is-combust">C</span>}
                    {p.isVargottama && <span className="mob-flag is-vargottama">Vg</span>}
                  </div>
                  <span className="mob-pcard-sign">{trSign(p.signIndex, lang)}</span>
                </div>

                <div className="mob-pcard-grid">
                  <div>
                    <span>{mk.degLabel}</span>{' '}
                    <strong className="mono">{p.dms}</strong>
                  </div>
                  <div>
                    <span>{mk.nakshatraLabel}</span>{' '}
                    <strong>{trTerm(p.nakshatraName, lang)} P{p.pada}</strong>
                  </div>
                  <div>
                    <span>{mk.dignityLabel}</span>{' '}
                    <strong style={{ color: isDigStrong ? '#059669' : isDigWeak ? '#dc2626' : undefined }}>
                      {trTerm(p.dignity, lang)}
                    </strong>
                  </div>
                  <div>
                    <span>{mk.chalitLabel}</span>{' '}
                    <strong>
                      {chalitItem && chalitItem.shifted
                        ? `H${chalitItem.rasiHouse} → H${chalitItem.chalitHouse}`
                        : `H${p.houseNumber}`}
                    </strong>
                  </div>
                </div>
              </div>
            );
          })}

          <section className="mob-relationship-explorer">
            <button
              type="button"
              className="mob-relationship-explorer-toggle"
              aria-expanded={relationshipExplorerOpen}
              onClick={() => setRelationshipExplorerOpen((open) => !open)}
            >
              <span>
                <strong>{mk.relExplorerTitle}</strong>
                <small>{mk.relExplorerSub}</small>
              </span>
              <span>{relationshipExplorerOpen ? '−' : '+'}</span>
            </button>

            {relationshipExplorerOpen && (
              <div className="mob-relationship-explorer-body">
                <label className="mob-relationship-select-label" htmlFor="mob-relationship-planet">
                  {mk.selectPlanet}
                </label>
                <select
                  id="mob-relationship-planet"
                  value={relationshipPlanet.id}
                  onChange={(event) => setRelationshipPlanetId(event.target.value as PlanetId)}
                  className="mob-relationship-select"
                >
                  {chart.planets.map((planet) => (
                    <option key={planet.id} value={planet.id}>{trPlanet(planet.id, lang)}</option>
                  ))}
                </select>

                <div className="mob-relationship-summary">
                  <strong>{trPlanet(relationshipPlanet.id, lang)}</strong>
                  <span>{trSign(relationshipPlanet.signIndex, lang)} · {relationshipPlanet.dms} · H{relationshipPlanet.houseNumber}</span>
                  <small>{mk.signLord} {trPlanet(relationshipPlanet.signLord, lang)} · {mk.nakshatraLord} {trPlanet(relationshipPlanet.nakshatraLord, lang)}</small>
                </div>

                <div className="mob-relationship-section">
                  <h4><Users size={14} /> {mk.sameSignHouse}</h4>
                  <div className="mob-relationship-pair">
                    <span>{mk.sameSign}</span>
                    <strong>{relationshipSameSign.length ? relationshipSameSign.map((planet) => trPlanet(planet.id, lang)).join(', ') : '—'}</strong>
                  </div>
                  <div className="mob-relationship-pair">
                    <span>{mk.sameHouse}</span>
                    <strong>{relationshipSameHouse.length ? relationshipSameHouse.map((planet) => trPlanet(planet.id, lang)).join(', ') : '—'}</strong>
                  </div>
                  {relationshipSameSign.map((planet) => (
                    <div className="mob-relationship-pair" key={planet.id}>
                      <span>{trPlanet(planet.id, lang)} · {mk.degSep}</span>
                      <strong>{Math.min(Math.abs(relationshipPlanet.longitude - planet.longitude) % 360, 360 - (Math.abs(relationshipPlanet.longitude - planet.longitude) % 360)).toFixed(2)}°</strong>
                    </div>
                  ))}
                </div>

                <div className="mob-relationship-section">
                  <h4><Eye size={14} /> {mk.aspectAnalysis}</h4>
                  <div className="mob-relationship-pair"><span>{mk.castByPlanet}</span><strong>{relationshipAspectsOut.length}</strong></div>
                  {relationshipAspectsOut.map((aspect, index) => (
                    <div className="mob-relationship-pair" key={`out-${aspect.to}-${index}`}>
                      <span>{trPlanet(aspect.to, lang)} · {aspect.type}</span><strong>{aspect.strengthPercent.toFixed(1)}% · {aspect.orbDeg.toFixed(2)}°</strong>
                    </div>
                  ))}
                  <div className="mob-relationship-pair"><span>{mk.receivedByPlanet}</span><strong>{relationshipAspectsIn.length}</strong></div>
                  {relationshipAspectsIn.map((aspect, index) => (
                    <div className="mob-relationship-pair" key={`in-${aspect.from}-${index}`}>
                      <span>{trPlanet(aspect.from, lang)} · {aspect.type}</span><strong>{aspect.strengthPercent.toFixed(1)}% · {aspect.orbDeg.toFixed(2)}°</strong>
                    </div>
                  ))}
                  {!relationshipAspectsOut.length && !relationshipAspectsIn.length && <small>{mk.noAspectData}</small>}
                </div>

                <div className="mob-relationship-section">
                  <h4><GitBranch size={14} /> {mk.dispositorChain}</h4>
                  <div className="mob-relationship-chain">
                    <strong>{trPlanet(relationshipPlanet.id, lang)}</strong>
                    {relationshipDispositorChain.map((planetId, index) => (
                      <React.Fragment key={`${planetId}-${index}`}><ArrowDownRight size={13} /><strong>{trPlanet(planetId, lang)}</strong></React.Fragment>
                    ))}
                  </div>
                </div>

                <div className="mob-relationship-section">
                  <h4><Layers size={14} /> {mk.divComparison}</h4>
                  <div className="mob-relationship-vargas">
                    {(['D1', 'D9', 'D10', 'D7', 'D12', 'D60'] as const).map((vargaId) => {
                      const placement = vargaId === 'D1'
                        ? relationshipPlanet
                        : chart.divisionalCharts[vargaId]?.placements.find((item) => item.id === relationshipPlanet.id);
                      return (
                        <div key={vargaId}>
                          <strong>{vargaId}</strong>
                          <span>{placement ? trSign(placement.signIndex, lang) : '—'}</span>
                          <small>{placement ? `H${vargaId === 'D1' ? relationshipPlanet.houseNumber : ('houseFromVargaLagna' in placement ? placement.houseFromVargaLagna : '—')}` : '—'}</small>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {(['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as SevenPlanetId[]).includes(relationshipPlanet.id as SevenPlanetId) && (
                  <div className="mob-relationship-section">
                    <h4><Users size={14} /> {mk.naturalFriendship}</h4>
                    {(['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as SevenPlanetId[])
                      .filter((planetId) => planetId !== relationshipPlanet.id)
                      .map((planetId) => (
                        <div className="mob-relationship-pair" key={planetId}>
                          <span>{trPlanet(planetId, lang)}</span>
                          <strong>{trTerm(chart.maitriMatrix[relationshipPlanet.id as SevenPlanetId]?.[planetId] ?? '—', lang)}</strong>
                        </div>
                      ))}
                  </div>
                )}
                <p className="mob-relationship-note">
                  {mk.relNote}
                </p>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: BASICS (PANCHANG, AVAKAHADA, ISHTA, GEMSTONE) */}
      {activeTab === 'basics' && (
        <div className="mob-tab-pane">
          {/* Birth Panchang */}
          <div className="mob-section-card">
            <div className="mob-section-head">
              <h3>{mk.birthPanchang}</h3>
            </div>
            <div className="mob-kv-grid">
              <div className="mob-kv-item">
                <span>{t.basics.tithi}</span>
                <strong>{trTerm(chart.panchang.tithi.name, lang)} ({trTerm(chart.panchang.tithi.paksha, lang)})</strong>
              </div>
              <div className="mob-kv-item">
                <span>{t.basics.vara}</span>
                <strong>{trTerm(chart.panchang.vara.name, lang)}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{t.common.nakshatra}</span>
                <strong>{trTerm(moon.nakshatraName, lang)} (P{moon.pada})</strong>
              </div>
              <div className="mob-kv-item">
                <span>{t.basics.yoga} / {t.basics.karana}</span>
                <strong>{trTerm(chart.panchang.yoga.name, lang)} · {trTerm(chart.panchang.karana.name, lang)}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{mk.sunrise}</span>
                <strong>{chart.panchang.sunriseLocal || '06:12:00'}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{mk.sunset}</span>
                <strong>{chart.panchang.sunsetLocal || '18:24:00'}</strong>
              </div>
            </div>
          </div>

          {/* Avakahada Chakra */}
          <div className="mob-section-card">
            <div className="mob-section-head">
              <h3>{mk.avakahadaChakra}</h3>
            </div>
            <div className="mob-kv-grid">
              <div className="mob-kv-item">
                <span>{mk.varnaVashya}</span>
                <strong>{trTerm(avakahada.varna, lang)} · {trTerm(avakahada.vashya, lang)}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{mk.ganaYoni}</span>
                <strong>{trTerm(avakahada.gana, lang)} · {trTerm(avakahada.yoni, lang)}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{mk.nadiTatva}</span>
                <strong>{trTerm(avakahada.nadi, lang)} · {isHi ? avakahada.tatvaHi : avakahada.tatvaEn}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{mk.nameSyllable}</span>
                <strong>{isHi ? avakahada.nameSyllableHi : avakahada.nameSyllableEn}</strong>
              </div>
              <div className="mob-kv-item is-wide">
                <span>{mk.dashaBalance}</span>
                <strong>{isHi ? avakahada.dashaBalanceHi : avakahada.dashaBalanceEn}</strong>
              </div>
            </div>
          </div>

          {/* Ishta Devata & Lucky Gem */}
          <div className="mob-section-card">
            <div className="mob-section-head">
              <h3>{mk.ishtaTitle}</h3>
            </div>
            <div className="mob-highlight-box">
              <div className="mob-hl-label">{mk.primaryIshta}</div>
              <strong className="mob-hl-val">
                {isHi ? ishtaReport.ishtaDevataNameHi : ishtaReport.ishtaDevataNameEn}
              </strong>
              <div className="mob-hl-mantra">{ishtaReport.sacredMantra}</div>
            </div>
            <div className="mob-kv-grid" style={{ marginTop: '10px' }}>
              <div className="mob-kv-item">
                <span>{mk.lifeGem}</span>
                <strong>{isHi ? gemstones.lifeStone.stoneHi : gemstones.lifeStone.stoneEn}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{mk.rudraksha}</span>
                <strong>{gemstones.primaryRudraksha.mukhi} {mk.mukhiUnit}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{mk.sunSign}</span>
                <strong>{trSign(sun.signIndex, lang)}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{mk.ghataVarTithi}</span>
                <strong>{trTerm(ghatak.varaEn, lang)} / {trTerm(ghatak.tithiEn, lang)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: STRENGTHS (SHADBALA & ASHTAKAVARGA) */}
      {activeTab === 'strengths' && (
        <div className="mob-tab-pane">
          {/* Shadbala Visual Bars */}
          <div className="mob-section-card">
            <div className="mob-section-head">
              <h3>{mk.shadbalaTitle}</h3>
            </div>
            <div className="mob-shadbala-list">
              {chart.shadbala.map((sb) => {
                const isStrong = sb.totalRupas >= sb.requiredRupas;
                const pct = Math.min(100, Math.round((sb.totalRupas / 9) * 100));
                return (
                  <div key={sb.planet} className="mob-sb-row">
                    <div className="mob-sb-top">
                      <strong>{trPlanet(sb.planet, lang)}</strong>
                      <span className={`mob-sb-pill ${isStrong ? 'is-strong' : 'is-avg'}`}>
                        {sb.totalRupas.toFixed(2)} / {sb.requiredRupas.toFixed(1)} · {isStrong ? mk.strongLabel : mk.avgLabel}
                      </span>
                    </div>
                    <div className="mob-mini-track">
                      <div
                        className="mob-mini-fill"
                        style={{ width: `${pct}%`, backgroundColor: isStrong ? '#059669' : '#d97706' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SAV 337 Grid */}
          <div className="mob-section-card">
            <div className="mob-section-head">
              <h3>{mk.savTitle}</h3>
            </div>
            <div className="mob-sav-grid">
              {chart.ashtakavarga.sarva.map((pts, idx) => {
                const cls = pts >= 30 ? 'is-high' : pts < 25 ? 'is-low' : 'is-mid';
                return (
                  <div key={idx} className={`mob-sav-tile ${cls}`}>
                    <span className="mob-sav-sign">{trSign(idx, lang)}</span>
                    <strong className="mob-sav-pts">{pts}</strong>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: DOSHAS, VIMSHOTTARI & TRANSITS */}
      {activeTab === 'doshas' && (
        <div className="mob-tab-pane">
          {/* Mangal & Kaal Sarp */}
          <div className="mob-section-card">
            <div className="mob-section-head">
              <h3>{mk.doshaTitle}</h3>
            </div>

            <div className={`mob-dosha-box ${mangal.status !== 'Clear' ? 'is-alert' : 'is-safe'}`}>
              <div className="mob-dosha-title">
                <strong>{mk.mangalDosha}</strong>
                <span>{mangal.status === 'Clear' ? mk.clearStatus : trTerm(mangal.status, lang)}</span>
              </div>
              <p>{mangal.trigger}</p>
            </div>

            <div className={`mob-dosha-box ${kaalSarp.status !== 'Clear' ? 'is-alert' : 'is-safe'}`} style={{ marginTop: '10px' }}>
              <div className="mob-dosha-title">
                <strong>{mk.kaalSarpDosha}</strong>
                <span>{kaalSarp.status === 'Clear' ? mk.clearStatus : trTerm(kaalSarp.status, lang)}</span>
              </div>
              <p>{kaalSarp.trigger}</p>
            </div>
          </div>

          {/* Major Transits */}
          <div className="mob-section-card">
            <div className="mob-section-head">
              <h3>{mk.majorTransits}</h3>
            </div>
            <div className="mob-transit-stack">
              {majorTransits.map((tr) => (
                <div key={tr.planet} className="mob-transit-item">
                  <div className="mob-transit-head">
                    <strong>{trPlanet(tr.planet as any, lang)}</strong>
                    <span>H{tr.houseFromMoon} · {trTerm(tr.transitSign, lang)}</span>
                  </div>
                  <p>{tr.reading}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links to Deep Dasha & Remedies */}
          <div className="mob-two-btn-row">
            <button type="button" className="mob-cta-secondary" onClick={() => onNavigate('multi-dasha')}>
              <Clock size={15} />
              <span>{mk.fullDashaBtn}</span>
            </button>
            <button type="button" className="mob-cta-primary" onClick={() => onNavigate('predictions', 'parashara_interpretations')}>
              <Award size={15} />
              <span>{mk.predictionsBtn}</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Report Card CTA */}
      <div className="mob-bottom-cta-strip">
        <button type="button" className="mob-cta-primary" style={{ width: '100%' }} onClick={onOpenBooklet}>
          <Layers size={16} />
          <span>{mk.openFullPdfBtn}</span>
        </button>
      </div>
    </div>
  );
};
