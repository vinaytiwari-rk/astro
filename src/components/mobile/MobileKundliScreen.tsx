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
import { formatDateDmy, formatDateTimeDmyAmPm } from '../../astro/time';
import type { BirthInput, CalcSettings, ChartData, ChartStyle, DivisionalChartId, PlanetId, SevenPlanetId } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet, trPlanetShort, trSign } from '../../i18n/translations';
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
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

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
  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);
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

  const tabs: Array<{ id: KundliTab; labelEn: string; labelHi: string; icon: React.ReactNode }> = [
    { id: 'charts', labelEn: 'Charts', labelHi: 'कुंडलियां', icon: <Compass size={14} /> },
    { id: 'planets', labelEn: 'Planets', labelHi: 'ग्रह स्थिति', icon: <Sparkles size={14} /> },
    { id: 'basics', labelEn: 'Basics', labelHi: 'पंचांग व अवकहड़ा', icon: <Sun size={14} /> },
    { id: 'strengths', labelEn: 'Strength', labelHi: 'षड्बल व SAV', icon: <Activity size={14} /> },
    { id: 'doshas', labelEn: 'Dosha & Gochar', labelHi: 'दोष व गोचर', icon: <ShieldAlert size={14} /> },
  ];

  return (
    <div className="mob-kundli-root">
      {/* Compact Native Header Strip */}
      <div className="mob-kundli-top-card">
        <div className="mob-kundli-top-meta">
          <div className="mob-kundli-title-row">
            <h2>{activeInput.name}</h2>
            <span className="mob-ayanamsha-badge">{chart.settings.ayanamsa}</span>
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
            aria-label={isHi ? 'जन्म विवरण बदलें' : 'Edit'}
          >
            <Edit3 size={15} />
          </button>
          <button
            type="button"
            className="mob-mini-action-btn is-gold"
            onClick={onOpenBooklet}
            aria-label={isHi ? 'PDF पत्रिका' : 'PDF Report'}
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
              <span>{isHi ? tab.labelHi : tab.labelEn}</span>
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
                  {st === 'north' ? (isHi ? 'उत्तर' : 'North') : st === 'south' ? (isHi ? 'दक्षिण' : 'South') : (isHi ? 'पूर्व' : 'East')}
                </button>
              ))}
            </div>
            <span className="mob-chart-lagna-tag">
              {isHi ? 'लग्न:' : 'Asc:'} <strong>{trSign(chart.ascendant.signIndex, lang)}</strong> ({chart.ascendant.shortDms})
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
                  ? (isHi ? 'जन्म लग्न कुंडली (D-1)' : 'Lagna Kundli (D-1)')
                  : `${selectedVarga} — ${selectedMeta?.name ?? selectedVarga}`}
              </strong>
              <span className="mob-chart-desc-chip">{trSign(activeDivChart.lagnaSignIndex, lang)}</span>
            </div>
            <div className="mob-svg-box">
              <VedicChartSvg
                title={`${selectedVarga} — ${selectedMeta?.name ?? selectedVarga}`}
                style={settings.chartStyle}
                lagnaSignIndex={selectedVarga === 'D1' ? chart.ascendant.signIndex : activeDivChart.lagnaSignIndex}
                items={activeVargaBadges}
                centerLabel={selectedVarga}
              />
            </div>
            {selectedMeta?.signification && (
              <p className="mob-chart-caption">{selectedMeta.signification}</p>
            )}
          </div>

          {/* Always show Navamsha (D-9) below when D-1 is active */}
          {selectedVarga === 'D1' && (
            <div className="mob-chart-card">
              <div className="mob-chart-card-head">
                <strong>{isHi ? 'नवमांश कुंडली (D-9)' : 'Navamsha Chart (D-9)'}</strong>
                <span className="mob-chart-desc-chip">{trSign(d9Chart.lagnaSignIndex, lang)}</span>
              </div>
              <div className="mob-svg-box">
                <VedicChartSvg
                  title="Navamsha (D-9)"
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
                <strong>{isHi ? 'लग्न (Ascendant)' : 'Ascendant (Lagna)'}</strong>
                <span className="mob-pcard-house">H1</span>
              </div>
              <span className="mob-pcard-sign">{trSign(chart.ascendant.signIndex, lang)}</span>
            </div>
            <div className="mob-pcard-grid">
              <div>
                <span>{isHi ? 'अंश:' : 'Deg:'}</span>{' '}
                <strong>{chart.ascendant.dms}</strong>
              </div>
              <div>
                <span>{isHi ? 'नक्षत्र:' : 'Star:'}</span>{' '}
                <strong>{chart.ascendant.nakshatraName} (P{chart.ascendant.pada})</strong>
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
                    <span>{isHi ? 'अंश:' : 'Deg:'}</span>{' '}
                    <strong className="mono">{p.dms}</strong>
                  </div>
                  <div>
                    <span>{isHi ? 'नक्षत्र:' : 'Nakshatra:'}</span>{' '}
                    <strong>{p.nakshatraName} P{p.pada}</strong>
                  </div>
                  <div>
                    <span>{isHi ? 'अवस्था:' : 'Dignity:'}</span>{' '}
                    <strong style={{ color: isDigStrong ? '#059669' : isDigWeak ? '#dc2626' : undefined }}>
                      {p.dignity}
                    </strong>
                  </div>
                  <div>
                    <span>{isHi ? 'चलित:' : 'Chalit:'}</span>{' '}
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
                <strong>{isHi ? 'ग्रह संबंध विश्लेषण' : 'Planetary Relationship Explorer'}</strong>
                <small>{isHi ? 'युति, दृष्टि, राशि स्वामी और वर्ग कुंडली तुलना' : 'Conjunctions, aspects, dispositors and divisional comparison'}</small>
              </span>
              <span>{relationshipExplorerOpen ? '−' : '+'}</span>
            </button>

            {relationshipExplorerOpen && (
              <div className="mob-relationship-explorer-body">
                <label className="mob-relationship-select-label" htmlFor="mob-relationship-planet">
                  {isHi ? 'ग्रह चुनें' : 'Select planet'}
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
                  <small>{isHi ? 'राशि स्वामी:' : 'Sign lord:'} {trPlanet(relationshipPlanet.signLord, lang)} · {isHi ? 'नक्षत्र स्वामी:' : 'Nakshatra lord:'} {trPlanet(relationshipPlanet.nakshatraLord, lang)}</small>
                </div>

                <div className="mob-relationship-section">
                  <h4><Users size={14} /> {isHi ? 'समान राशि और भाव' : 'Same Sign & House'}</h4>
                  <div className="mob-relationship-pair">
                    <span>{isHi ? 'एक ही राशि' : 'Same sign'}</span>
                    <strong>{relationshipSameSign.length ? relationshipSameSign.map((planet) => trPlanet(planet.id, lang)).join(', ') : '—'}</strong>
                  </div>
                  <div className="mob-relationship-pair">
                    <span>{isHi ? 'एक ही भाव' : 'Same house'}</span>
                    <strong>{relationshipSameHouse.length ? relationshipSameHouse.map((planet) => trPlanet(planet.id, lang)).join(', ') : '—'}</strong>
                  </div>
                  {relationshipSameSign.map((planet) => (
                    <div className="mob-relationship-pair" key={planet.id}>
                      <span>{trPlanet(planet.id, lang)} · {isHi ? 'अंशांतर' : 'Degree separation'}</span>
                      <strong>{Math.min(Math.abs(relationshipPlanet.longitude - planet.longitude) % 360, 360 - (Math.abs(relationshipPlanet.longitude - planet.longitude) % 360)).toFixed(2)}°</strong>
                    </div>
                  ))}
                </div>

                <div className="mob-relationship-section">
                  <h4><Eye size={14} /> {isHi ? 'दृष्टि विश्लेषण' : 'Aspect Analysis'}</h4>
                  <div className="mob-relationship-pair"><span>{isHi ? 'इस ग्रह से' : 'Cast by this planet'}</span><strong>{relationshipAspectsOut.length}</strong></div>
                  {relationshipAspectsOut.map((aspect, index) => (
                    <div className="mob-relationship-pair" key={`out-${aspect.to}-${index}`}>
                      <span>{trPlanet(aspect.to, lang)} · {aspect.type}</span><strong>{aspect.strengthPercent.toFixed(1)}% · {aspect.orbDeg.toFixed(2)}°</strong>
                    </div>
                  ))}
                  <div className="mob-relationship-pair"><span>{isHi ? 'इस ग्रह पर' : 'Received by this planet'}</span><strong>{relationshipAspectsIn.length}</strong></div>
                  {relationshipAspectsIn.map((aspect, index) => (
                    <div className="mob-relationship-pair" key={`in-${aspect.from}-${index}`}>
                      <span>{trPlanet(aspect.from, lang)} · {aspect.type}</span><strong>{aspect.strengthPercent.toFixed(1)}% · {aspect.orbDeg.toFixed(2)}°</strong>
                    </div>
                  ))}
                  {!relationshipAspectsOut.length && !relationshipAspectsIn.length && <small>{isHi ? 'दृष्टि डेटा उपलब्ध नहीं है।' : 'No aspect data available.'}</small>}
                </div>

                <div className="mob-relationship-section">
                  <h4><GitBranch size={14} /> {isHi ? 'राशि स्वामी की श्रृंखला' : 'Dispositor Chain'}</h4>
                  <div className="mob-relationship-chain">
                    <strong>{trPlanet(relationshipPlanet.id, lang)}</strong>
                    {relationshipDispositorChain.map((planetId, index) => (
                      <React.Fragment key={`${planetId}-${index}`}><ArrowDownRight size={13} /><strong>{trPlanet(planetId, lang)}</strong></React.Fragment>
                    ))}
                  </div>
                </div>

                <div className="mob-relationship-section">
                  <h4><Layers size={14} /> {isHi ? 'वर्ग कुंडली तुलना' : 'Divisional Chart Comparison'}</h4>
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
                    <h4><Users size={14} /> {isHi ? 'नैसर्गिक ग्रह मैत्री' : 'Natural Planetary Friendship'}</h4>
                    {(['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as SevenPlanetId[])
                      .filter((planetId) => planetId !== relationshipPlanet.id)
                      .map((planetId) => (
                        <div className="mob-relationship-pair" key={planetId}>
                          <span>{trPlanet(planetId, lang)}</span>
                          <strong>{chart.maitriMatrix[relationshipPlanet.id as SevenPlanetId]?.[planetId] ?? '—'}</strong>
                        </div>
                      ))}
                  </div>
                )}
                <p className="mob-relationship-note">
                  {isHi
                    ? 'यह सुविधा मौजूदा कुंडली गणना से प्राप्त डेटा को व्यवस्थित करती है। यह किसी ग्रह की नई गणना या फलादेश नियम लागू नहीं करती।'
                    : 'This explorer organizes values already present in the calculated chart. It does not alter astronomical calculations or prediction rules.'}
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
              <h3>{isHi ? 'जन्मकालीन पंचांग' : 'Birth Panchang'}</h3>
            </div>
            <div className="mob-kv-grid">
              <div className="mob-kv-item">
                <span>{isHi ? 'तिथि' : 'Tithi'}</span>
                <strong>{chart.panchang.tithi.name} ({chart.panchang.tithi.paksha})</strong>
              </div>
              <div className="mob-kv-item">
                <span>{isHi ? 'वार' : 'Day'}</span>
                <strong>{chart.panchang.vara.name}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{isHi ? 'नक्षत्र' : 'Nakshatra'}</span>
                <strong>{moon.nakshatraName} (P{moon.pada})</strong>
              </div>
              <div className="mob-kv-item">
                <span>{isHi ? 'योग / करण' : 'Yoga / Karana'}</span>
                <strong>{chart.panchang.yoga.name} · {chart.panchang.karana.name}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{isHi ? 'सूर्योदय' : 'Sunrise'}</span>
                <strong>{chart.panchang.sunriseLocal || '06:12:00'}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{isHi ? 'सूर्यास्त' : 'Sunset'}</span>
                <strong>{chart.panchang.sunsetLocal || '18:24:00'}</strong>
              </div>
            </div>
          </div>

          {/* Avakahada Chakra */}
          <div className="mob-section-card">
            <div className="mob-section-head">
              <h3>{isHi ? 'अवकहड़ा चक्र' : 'Avakahada Chakra'}</h3>
            </div>
            <div className="mob-kv-grid">
              <div className="mob-kv-item">
                <span>{isHi ? 'वर्ण / वश्य' : 'Varna / Vashya'}</span>
                <strong>{avakahada.varna} · {avakahada.vashya}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{isHi ? 'गण / योनि' : 'Gana / Yoni'}</span>
                <strong>{avakahada.gana} · {avakahada.yoni}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{isHi ? 'नाड़ी / तत्व' : 'Nadi / Tatva'}</span>
                <strong>{avakahada.nadi} · {isHi ? avakahada.tatvaHi : avakahada.tatvaEn}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{isHi ? 'नामाक्षर' : 'Name Syllable'}</span>
                <strong>{isHi ? avakahada.nameSyllableHi : avakahada.nameSyllableEn}</strong>
              </div>
              <div className="mob-kv-item is-wide">
                <span>{isHi ? 'दशा शेष' : 'Balance of Dasha at Birth'}</span>
                <strong>{isHi ? avakahada.dashaBalanceHi : avakahada.dashaBalanceEn}</strong>
              </div>
            </div>
          </div>

          {/* Ishta Devata & Lucky Gem */}
          <div className="mob-section-card">
            <div className="mob-section-head">
              <h3>{isHi ? 'इष्ट देव एवं भाग्य रत्न' : 'Ishta Devata & Lucky Gem'}</h3>
            </div>
            <div className="mob-highlight-box">
              <div className="mob-hl-label">{isHi ? 'मुख्य इष्ट देवता' : 'Ishta Devata'}</div>
              <strong className="mob-hl-val">
                {isHi ? ishtaReport.ishtaDevataNameHi : ishtaReport.ishtaDevataNameEn}
              </strong>
              <div className="mob-hl-mantra">{ishtaReport.sacredMantra}</div>
            </div>
            <div className="mob-kv-grid" style={{ marginTop: '10px' }}>
              <div className="mob-kv-item">
                <span>{isHi ? 'जीवन रत्न' : 'Life Gemstone'}</span>
                <strong>{isHi ? gemstones.lifeStone.stoneHi : gemstones.lifeStone.stoneEn}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{isHi ? 'शुभ रुद्राक्ष' : 'Rudraksha'}</span>
                <strong>{gemstones.primaryRudraksha.mukhi} Mukhi</strong>
              </div>
              <div className="mob-kv-item">
                <span>{isHi ? 'सूर्य राशि' : 'Sun Sign'}</span>
                <strong>{sun.signName}</strong>
              </div>
              <div className="mob-kv-item">
                <span>{isHi ? 'घात वार / तिथि' : 'Ghata Day / Tithi'}</span>
                <strong>{ghatak.varaEn} / {ghatak.tithiEn}</strong>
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
              <h3>{isHi ? 'षड्बल (Shadbala Rupas)' : 'Shadbala Planet Strength'}</h3>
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
                        {sb.totalRupas.toFixed(2)} / {sb.requiredRupas.toFixed(1)} · {isStrong ? (isHi ? 'बलवान' : 'Strong') : (isHi ? 'मध्यम' : 'Avg')}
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
              <h3>{isHi ? 'सर्वाष्टकवर्ग (SAV 337)' : 'Sarvashtakavarga (SAV 337)'}</h3>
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
              <h3>{isHi ? 'प्रमुख दोष विश्लेषण' : 'Key Dosha Analysis'}</h3>
            </div>

            <div className={`mob-dosha-box ${mangal.status !== 'Clear' ? 'is-alert' : 'is-safe'}`}>
              <div className="mob-dosha-title">
                <strong>{isHi ? 'मंगल दोष' : 'Mangal Dosha'}</strong>
                <span>{mangal.status === 'Clear' ? (isHi ? 'मुक्त' : 'Clear') : mangal.status}</span>
              </div>
              <p>{mangal.trigger}</p>
            </div>

            <div className={`mob-dosha-box ${kaalSarp.status !== 'Clear' ? 'is-alert' : 'is-safe'}`} style={{ marginTop: '10px' }}>
              <div className="mob-dosha-title">
                <strong>{isHi ? 'कालसर्प दोष' : 'Kaal Sarp Dosha'}</strong>
                <span>{kaalSarp.status === 'Clear' ? (isHi ? 'मुक्त' : 'Clear') : kaalSarp.status}</span>
              </div>
              <p>{kaalSarp.trigger}</p>
            </div>
          </div>

          {/* Major Transits */}
          <div className="mob-section-card">
            <div className="mob-section-head">
              <h3>{isHi ? 'चंद्र से प्रमुख गोचर' : 'Major Transits from Moon'}</h3>
            </div>
            <div className="mob-transit-stack">
              {majorTransits.map((tr) => (
                <div key={tr.planet} className="mob-transit-item">
                  <div className="mob-transit-head">
                    <strong>{trPlanet(tr.planet as any, lang)}</strong>
                    <span>H{tr.houseFromMoon} · {tr.transitSign}</span>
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
              <span>{isHi ? 'दशा चक्र' : 'Full Dasha'}</span>
            </button>
            <button type="button" className="mob-cta-primary" onClick={() => onNavigate('predictions', 'parashara_interpretations')}>
              <Award size={15} />
              <span>{isHi ? 'फलादेश पढ़ें' : 'Predictions'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Report Card CTA */}
      <div className="mob-bottom-cta-strip">
        <button type="button" className="mob-cta-primary" style={{ width: '100%' }} onClick={onOpenBooklet}>
          <Layers size={16} />
          <span>{isHi ? 'संपूर्ण जन्म पत्रिका PDF डाउनलोड करें' : 'Open Complete Birth Report (PDF)'}</span>
        </button>
      </div>
    </div>
  );
};
