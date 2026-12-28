import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Clock,
  Compass,
  Database,
  Flame,
  Search,
  Sparkles,
  Swords,
} from 'lucide-react';
import { computeAdvancedChakrasAndYuddha } from '../../astro/advancedChakrasAndYuddha';
import type { CelebrityCategory } from '../../astro/celebrityTwins';
import {
  runCelebrityChartQuery,
  type ChartQueryResult,
  type ChartQueryRule,
  type ChartQueryRuleType,
} from '../../astro/chartQueryEngine';
import { evaluateConditionalDashas } from '../../astro/conditionalDashas';
import { NINE_GRAHAS, SIGNS } from '../../astro/constants';
import { computeJaiminiProSuite } from '../../astro/jaiminiProSuite';
import { computeKpRulingPlanetsTrigger } from '../../astro/kpRulingPlanetsTrigger';
import { computeTithiPravesha, type TithiPraveshaMode } from '../../astro/tithiPravesha';
import { formatDateDmy } from '../../astro/time';
import type { ChartData, NineGrahaId } from '../../astro/types';
import { computeVimshopakaAndVaisheshika } from '../../astro/vimshopakaVaisheshika';
import { useLanguage } from '../../i18n/LanguageContext';
import { ProResearchLabPanel } from './ProResearchLabPanel';

export type ProEnterpriseTab =
  | 'tithi-pravesha'
  | 'conditional-dashas'
  | 'jaimini-pro'
  | 'vimshopaka'
  | 'chart-query'
  | 'kp-rp-trigger'
  | 'chakras-yuddha';

interface ProJyotishEnterpriseViewProps {
  chart: ChartData;
  initialTab?: ProEnterpriseTab;
}

export const ProJyotishEnterpriseView: React.FC<ProJyotishEnterpriseViewProps> = ({
  chart,
  initialTab = 'tithi-pravesha',
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [suiteGroup, setSuiteGroup] = useState<'core' | 'research'>('core');
  const [activeTab, setActiveTab] = useState<ProEnterpriseTab>(initialTab);

  // Tab 1: Tithi Pravesha state (lazy per-tab)
  const [nowRefMs] = useState<number>(() => Date.now());
  const currentYear = new Date(nowRefMs).getFullYear();
  const [tpYear, setTpYear] = useState<number>(currentYear);
  const [tpMonth, setTpMonth] = useState<number>(new Date(nowRefMs).getMonth() + 1);
  const [tpMode, setTpMode] = useState<TithiPraveshaMode>('annual');

  const tpReport = useMemo(
    () => (suiteGroup === 'core' && activeTab === 'tithi-pravesha' ? computeTithiPravesha(chart, tpYear, tpMode, tpMonth) : null),
    [chart, tpYear, tpMode, tpMonth, suiteGroup, activeTab],
  );

  // Tab 2: Conditional Dashas (lazy per-tab)
  const conditionalDashas = useMemo(
    () => (suiteGroup === 'core' && activeTab === 'conditional-dashas' ? evaluateConditionalDashas(chart) : null),
    [chart, suiteGroup, activeTab],
  );

  // Tab 3: Jaimini Pro Suite (lazy per-tab)
  const jaiminiSuite = useMemo(
    () => (suiteGroup === 'core' && activeTab === 'jaimini-pro' ? computeJaiminiProSuite(chart) : null),
    [chart, suiteGroup, activeTab],
  );
  const [jaiminiDashaTab, setJaiminiDashaTab] = useState<'moola' | 'sudasa' | 'drig' | 'sthira' | 'shoola'>('moola');

  // Tab 4: Vimshopaka & Ishta/Kashta (lazy per-tab)
  const vimshopakaRows = useMemo(
    () => (suiteGroup === 'core' && activeTab === 'vimshopaka' ? computeVimshopakaAndVaisheshika(chart) : null),
    [chart, suiteGroup, activeTab],
  );

  // Tab 5: 10k+ Chart Query
  const [queryLogic, setQueryLogic] = useState<'AND' | 'OR'>('AND');
  const [rules, setRules] = useState<ChartQueryRule[]>([
    { type: 'planetInHouse', planet: 'Venus', house: 10 },
  ]);
  const [queryLoading, setQueryLoading] = useState(false);
  const [queryResult, setQueryResult] = useState<ChartQueryResult | null>(null);

  const handleRunQuery = async () => {
    setQueryLoading(true);
    try {
      const res = await runCelebrityChartQuery(rules, queryLogic, 40);
      setQueryResult(res);
    } finally {
      setQueryLoading(false);
    }
  };

  // Tab 6: KP RP Trigger Finder (lazy per-tab)
  const [rpScanDays, setRpScanDays] = useState<number>(14);
  const [rpExcludeRetro, setRpExcludeRetro] = useState<boolean>(true);
  const rpReport = useMemo(
    () =>
      suiteGroup === 'core' && activeTab === 'kp-rp-trigger'
        ? computeKpRulingPlanetsTrigger(chart, nowRefMs, rpScanDays, rpExcludeRetro)
        : null,
    [chart, nowRefMs, rpScanDays, rpExcludeRetro, suiteGroup, activeTab],
  );

  // Tab 7: Advanced Chakras & Graha Yuddha (lazy per-tab)
  const chakrasReport = useMemo(
    () => (suiteGroup === 'core' && activeTab === 'chakras-yuddha' ? computeAdvancedChakrasAndYuddha(chart) : null),
    [chart, suiteGroup, activeTab],
  );

  const tabs: Array<{ id: ProEnterpriseTab; labelEn: string; labelHi: string; icon: React.ReactNode }> = [
    { id: 'tithi-pravesha', labelEn: '1. Tithi Pravesha', labelHi: '1. तिथि प्रवेश', icon: <Sparkles size={14} /> },
    { id: 'conditional-dashas', labelEn: '2. Conditional Dashas (8)', labelHi: '2. सशर्त दशाएं (8)', icon: <Clock size={14} /> },
    { id: 'jaimini-pro', labelEn: '3. Jaimini Pro', labelHi: '3. जैमिनी प्रो', icon: <Compass size={14} /> },
    { id: 'vimshopaka', labelEn: '4. Vimshopaka & Ishta', labelHi: '4. विंशोपक व इष्टबल', icon: <Award size={14} /> },
    { id: 'chart-query', labelEn: '5. 10,646+ Chart Query', labelHi: '5. 10,646+ कुंडली खोज', icon: <Database size={14} /> },
    { id: 'kp-rp-trigger', labelEn: '6. KP RP Trigger Finder', labelHi: '6. KP RP समय खोज', icon: <Activity size={14} /> },
    { id: 'chakras-yuddha', labelEn: '7. Chakras & Graha Yuddha', labelHi: '7. चक्र व ग्रह युद्ध', icon: <Swords size={14} /> },
  ];

  return (
    <div className="view-stack" style={{ gap: '16px' }}>
      <section className="card" style={{ borderLeft: '4px solid var(--accent)', padding: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800 }}>
              {isHi ? 'प्रो एंटरप्राइज़ ज्योतिष सूट (7 उन्नत प्रणालियाँ)' : 'Pro Enterprise Jyotish Suite (7 Specialized Systems)'}
            </h2>
            <p className="muted" style={{ margin: '4px 0 0', fontSize: '12.5px' }}>
              {isHi
                ? 'तिथि प्रवेश, 8 सशर्त पाराशरी दशाएं, जैमिनी आयुर्दाय/मूल दशा, विंशोपक-वैशेषिकांश, 10,646+ कुंडली शोध, KP RP ट्रिगर व ग्रह युद्ध।'
                : 'Tithi Pravesha, 8 Conditional Parashari Dashas, Jaimini Moola/Sudasa/Shoola, Vimshopaka-Vaisheshikamsa, 10,646+ Chart Query, KP RP Trigger Finder & Graha Yuddha.'}
            </p>
          </div>
          <span className="badge badge-accent mono">{chart.input.name} · {chart.ascendant.signName}</span>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${suiteGroup === 'core' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setSuiteGroup('core')}
          >
            {isHi ? 'कोर एंटरप्राइज़ (1–7)' : 'Core Enterprise (1–7)'}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${suiteGroup === 'research' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setSuiteGroup('research')}
          >
            {isHi ? 'अल्ट्रा-प्रो रिसर्च लैब (8–17)' : 'Ultra-Pro Research Lab (8–17)'}
          </button>
        </div>

        {suiteGroup === 'core' && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`btn btn-sm ${activeTab === t.id ? 'btn-primary' : 'btn-outline'}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 700 }}
              >
                {t.icon}
                <span>{isHi ? t.labelHi : t.labelEn}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {suiteGroup === 'research' && <ProResearchLabPanel chart={chart} />}

      {/* TAB 1: TITHI PRAVESHA */}
      {suiteGroup === 'core' && activeTab === 'tithi-pravesha' && tpReport && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <h3 style={{ margin: 0 }}>{isHi ? 'तिथि प्रवेश (चंद्र-सूर्य कोणीय वापसी)' : 'Tithi Pravesha (Lunar-Solar Return)'}</h3>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <select className="input" style={{ width: 'auto' }} value={tpMode} onChange={(e) => setTpMode(e.target.value as TithiPraveshaMode)}>
                <option value="annual">{isHi ? 'वार्षिक (Annual)' : 'Annual'}</option>
                <option value="monthly">{isHi ? 'मासिक (Monthly)' : 'Monthly'}</option>
                <option value="daily">{isHi ? 'दैनिक (Daily)' : 'Daily'}</option>
              </select>
              <input
                type="number"
                className="input"
                style={{ width: '90px' }}
                value={tpYear}
                onChange={(e) => setTpYear(Number(e.target.value) || currentYear)}
              />
              {tpMode !== 'annual' && (
                <input
                  type="number"
                  min={1}
                  max={12}
                  className="input"
                  style={{ width: '70px' }}
                  value={tpMonth}
                  onChange={(e) => setTpMonth(Math.min(12, Math.max(1, Number(e.target.value) || 1)))}
                />
              )}
            </div>
          </div>

          <div className="muted" style={{ fontSize: '13px', padding: '10px', background: 'var(--bg-subtle)', borderRadius: '8px' }}>
            {isHi ? tpReport.summaryHi : tpReport.summaryEn}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '8px' }}>
            <div className="card" style={{ padding: '10px' }}>
              <div className="muted" style={{ fontSize: '11px' }}>{isHi ? 'प्रवेश तिथि-समय' : 'Exact Return Time'}</div>
              <strong className="mono">{tpReport.praveshaLocalDate} {tpReport.praveshaLocalTime}</strong>
            </div>
            <div className="card" style={{ padding: '10px' }}>
              <div className="muted" style={{ fontSize: '11px' }}>{isHi ? 'प्रवेश लग्न' : 'TP Lagna'}</div>
              <strong>{tpReport.tpLagnaSign} ({tpReport.tpLagnaLord})</strong>
            </div>
            <div className="card" style={{ padding: '10px' }}>
              <div className="muted" style={{ fontSize: '11px' }}>{isHi ? 'वारेश (Vaara Lord)' : 'Vaara Lord'}</div>
              <strong>{tpReport.vaaraLord}</strong>
            </div>
            <div className="card" style={{ padding: '10px' }}>
              <div className="muted" style={{ fontSize: '11px' }}>{isHi ? 'होरेश (Hora Lord)' : 'Hora Lord'}</div>
              <strong style={{ color: 'var(--accent)' }}>{tpReport.horaLord}</strong>
            </div>
          </div>

          <h4 style={{ margin: '6px 0 0' }}>{isHi ? 'तिथि अष्टोत्तरी दशा (संपीड़ित)' : 'Compressed Tithi Ashtottari Dasha'}</h4>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{isHi ? 'दशा स्वामी' : 'Lord'}</th>
                  <th>{isHi ? 'आरंभ' : 'Start'}</th>
                  <th>{isHi ? 'समाप्ति' : 'End'}</th>
                  <th>{isHi ? 'दिन' : 'Days'}</th>
                  <th>{isHi ? 'प्रवेश भाव' : 'TP House'}</th>
                  <th>{isHi ? 'स्थिति' : 'Dignity'}</th>
                </tr>
              </thead>
              <tbody>
                {tpReport.tithiAshtottariDasha.map((d, i) => (
                  <tr key={`${d.lord}-${i}`}>
                    <td><strong>{d.lord}</strong></td>
                    <td className="mono">{formatDateDmy(d.startIso)}</td>
                    <td className="mono">{formatDateDmy(d.endIso)}</td>
                    <td className="mono">{d.days}</td>
                    <td>H{d.houseFromTpLagna}</td>
                    <td>{d.dignity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 2: 8 CONDITIONAL PARASHARI DASHAS */}
      {suiteGroup === 'core' && activeTab === 'conditional-dashas' && conditionalDashas && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <h3 style={{ margin: 0 }}>{isHi ? '8 शास्त्रीय सशर्त पाराशरी नक्षत्र दशाएं' : '8 Conditional Parashari Nakshatra Dashas (BPHS)'}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '10px' }}>
            {conditionalDashas.map((sys) => (
              <div
                key={sys.id}
                className="card"
                style={{
                  padding: '12px',
                  border: sys.isApplicable ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                  background: sys.isApplicable ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <strong>{isHi ? sys.nameHi : sys.nameEn}</strong>
                  <span className={`badge ${sys.isApplicable ? 'badge-accent' : 'badge-neutral'}`}>
                    {sys.isApplicable ? (isHi ? 'लागू ✓' : 'Applicable ✓') : (isHi ? 'वैकल्पिक' : 'Optional')}
                  </span>
                </div>
                <p className="muted" style={{ fontSize: '12px', margin: '6px 0' }}>
                  {isHi ? sys.conditionHi : sys.conditionEn}
                </p>
                {sys.currentMahadasha && (
                  <div style={{ fontSize: '12.5px', fontWeight: 700 }}>
                    {isHi ? 'वर्तमान महादशा:' : 'Active Mahadasha:'} {sys.currentMahadasha.lord} ({formatDateDmy(sys.currentMahadasha.startIso)} → {formatDateDmy(sys.currentMahadasha.endIso)})
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: JAIMINI PRO SUITE */}
      {suiteGroup === 'core' && activeTab === 'jaimini-pro' && jaiminiSuite && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <h3 style={{ margin: 0 }}>{isHi ? 'जैमिनी आयुर्दाय, मूल दशा, सुदशा एवं अर्गला मैट्रिक्स' : 'Jaimini Pro: Brahma/Rudra/Maheshwara, Moola/Sudasa/Shoola & Argala'}</h3>
          <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--bg-subtle)', fontSize: '13px' }}>
            {isHi ? jaiminiSuite.trinity.explanationHi : jaiminiSuite.trinity.explanationEn}
          </div>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {([
              ['moola', 'Moola Dasha'],
              ['sudasa', 'Sudasa (Wealth)'],
              ['drig', 'Drig Dasha'],
              ['sthira', 'Sthira Dasha'],
              ['shoola', 'Niryana Shoola'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`btn btn-sm ${jaiminiDashaTab === id ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setJaiminiDashaTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{jaiminiDashaTab === 'moola' ? 'Planet' : 'Sign'}</th>
                  <th>Years</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>{jaiminiDashaTab === 'moola' ? 'House' : 'Note'}</th>
                </tr>
              </thead>
              <tbody>
                {jaiminiDashaTab === 'moola'
                  ? jaiminiSuite.moolaDasha.map((m, i) => (
                      <tr key={`${m.lord}-${i}`}>
                        <td><strong>{m.lord}</strong></td>
                        <td className="mono">{m.years}</td>
                        <td className="mono">{formatDateDmy(m.startIso)}</td>
                        <td className="mono">{formatDateDmy(m.endIso)}</td>
                        <td>H{m.house}</td>
                      </tr>
                    ))
                  : (jaiminiDashaTab === 'sudasa'
                      ? jaiminiSuite.sudasa
                      : jaiminiDashaTab === 'drig'
                        ? jaiminiSuite.drigDasha
                        : jaiminiDashaTab === 'sthira'
                          ? jaiminiSuite.sthiraDasha
                          : jaiminiSuite.niryanaShoolaDasha
                    ).map((r, i) => (
                      <tr key={`${r.signName}-${i}`}>
                        <td><strong>{r.signName}</strong></td>
                        <td className="mono">{r.years}</td>
                        <td className="mono">{formatDateDmy(r.startIso)}</td>
                        <td className="mono">{formatDateDmy(r.endIso)}</td>
                        <td>{r.note}</td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          <h4 style={{ margin: '6px 0 0' }}>{isHi ? 'D1 / D9 / D10 अर्गला एवं विरोधार्गला मैट्रिक्स' : 'D1 / D9 / D10 Argala & Virodhargala Matrix'}</h4>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Varga</th>
                  <th>House</th>
                  <th>Argala (2/4/11)</th>
                  <th>Virodhargala (12/10/3)</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {jaiminiSuite.argalaMatrix.map((row, idx) => (
                  <tr key={`${row.varga}-${row.house}-${idx}`}>
                    <td><strong>{row.varga}</strong></td>
                    <td>H{row.house}</td>
                    <td>{row.primaryArgalaPlanets.join(', ') || '—'}</td>
                    <td>{row.virodhargalaPlanets.join(', ') || '—'}</td>
                    <td>{row.netStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 4: VIMSHOPAKA, VAISHESHIKAMSA & ISHTA/KASHTA */}
      {suiteGroup === 'core' && activeTab === 'vimshopaka' && vimshopakaRows && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <h3 style={{ margin: 0 }}>{isHi ? 'विंशोपक बल, वैशेषिकांश एवं इष्ट/कष्ट फल' : 'Vimshopaka Bala (out of 20), Vaisheshikamsa & Ishta/Kashta Phala'}</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Planet</th>
                  <th>Shadvarga (6)</th>
                  <th>Saptavarga (7)</th>
                  <th>Dasavarga (10)</th>
                  <th>Shodashavarga (16)</th>
                  <th>Vaisheshikamsa</th>
                  <th>Ishta</th>
                  <th>Kashta</th>
                  <th>Verdict</th>
                </tr>
              </thead>
              <tbody>
                {vimshopakaRows.map((row) => (
                  <tr key={row.planet}>
                    <td><strong>{row.planet}</strong></td>
                    <td className="mono">{row.shadvargaScore}</td>
                    <td className="mono">{row.saptavargaScore}</td>
                    <td className="mono">{row.dasavargaScore}</td>
                    <td className="mono"><strong>{row.shodashavargaScore}</strong></td>
                    <td>{row.vaisheshikamsaTitle}</td>
                    <td className="mono" style={{ color: 'var(--good, #15803d)' }}>{row.ishtaPhala}</td>
                    <td className="mono" style={{ color: 'var(--bad, #b91c1c)' }}>{row.kashtaPhala}</td>
                    <td style={{ fontSize: '12px' }}>{isHi ? row.netEaseVerdictHi : row.netEaseVerdictEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 5: 10,646+ CHART PATTERN QUERY */}
      {suiteGroup === 'core' && activeTab === 'chart-query' && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <h3 style={{ margin: 0 }}>{isHi ? '10,646+ कुंडली पैटर्न व सांख्यिकीय शोध इंजन' : '10,646+ Chart Pattern & Statistical Lift Query Engine'}</h3>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <select className="input" style={{ width: 'auto' }} value={queryLogic} onChange={(e) => setQueryLogic(e.target.value as 'AND' | 'OR')}>
                <option value="AND">Match ALL (AND)</option>
                <option value="OR">Match ANY (OR)</option>
              </select>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setRules((prev) => [...prev, { type: 'ascSign', signIndex: 0 }])}
              >
                + Add Rule
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleRunQuery} disabled={queryLoading}>
                <Search size={13} /> {queryLoading ? 'Scanning 10k+...' : 'Run Query'}
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gap: '8px' }}>
            {rules.map((r, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', padding: '8px', background: 'var(--bg-subtle)', borderRadius: '8px' }}>
                <select
                  className="input"
                  style={{ width: 'auto' }}
                  value={r.type}
                  onChange={(e) => {
                    const t = e.target.value as ChartQueryRuleType;
                    setRules((prev) => prev.map((it, i) => (i === idx ? { type: t, signIndex: 0, planet: 'Jupiter', house: 1, text: 'Raja', category: 'leadership' } : it)));
                  }}
                >
                  <option value="planetInHouse">Planet in House</option>
                  <option value="ascSign">Ascendant Sign</option>
                  <option value="moonSign">Moon Sign</option>
                  <option value="sunSign">Sun Sign</option>
                  <option value="yogaIncludes">Yoga Contains</option>
                  <option value="categoryEquals">Category</option>
                </select>

                {r.type === 'planetInHouse' && (
                  <>
                    <select className="input" style={{ width: 'auto' }} value={r.planet ?? 'Venus'} onChange={(e) => setRules((prev) => prev.map((it, i) => (i === idx ? { ...it, planet: e.target.value as NineGrahaId } : it)))}>
                      {NINE_GRAHAS.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                    <select className="input" style={{ width: 'auto' }} value={r.house ?? 10} onChange={(e) => setRules((prev) => prev.map((it, i) => (i === idx ? { ...it, house: Number(e.target.value) } : it)))}>
                      {Array.from({ length: 12 }, (_, h) => h + 1).map((h) => <option key={h} value={h}>House {h}</option>)}
                    </select>
                  </>
                )}

                {(r.type === 'ascSign' || r.type === 'moonSign' || r.type === 'sunSign') && (
                  <select className="input" style={{ width: 'auto' }} value={r.signIndex ?? 0} onChange={(e) => setRules((prev) => prev.map((it, i) => (i === idx ? { ...it, signIndex: Number(e.target.value) } : it)))}>
                    {SIGNS.map((s) => <option key={s.index} value={s.index}>{s.name}</option>)}
                  </select>
                )}

                {r.type === 'yogaIncludes' && (
                  <input className="input" style={{ width: '200px' }} value={r.text ?? ''} placeholder="e.g. Gaja Kesari, Raja" onChange={(e) => setRules((prev) => prev.map((it, i) => (i === idx ? { ...it, text: e.target.value } : it)))} />
                )}

                {r.type === 'categoryEquals' && (
                  <select className="input" style={{ width: 'auto' }} value={r.category ?? 'leadership'} onChange={(e) => setRules((prev) => prev.map((it, i) => (i === idx ? { ...it, category: e.target.value as CelebrityCategory } : it)))}>
                    <option value="leadership">Leadership</option>
                    <option value="science_tech">Science & Tech</option>
                    <option value="spiritual">Spiritual</option>
                    <option value="business_wealth">Business & Wealth</option>
                    <option value="art_culture">Art & Culture</option>
                    <option value="sports_legend">Sports</option>
                  </select>
                )}

                {rules.length > 1 && (
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setRules((prev) => prev.filter((_, i) => i !== idx))}>
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          {queryResult && (
            <div style={{ display: 'grid', gap: '10px' }}>
              <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--accent-soft)', fontWeight: 700 }}>
                Scanned {queryResult.totalSearched.toLocaleString()} charts · Matched {queryResult.matchCount.toLocaleString()} ({queryResult.matchPct}%)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '8px' }}>
                {queryResult.categoryBreakdown.map((cb) => (
                  <div key={cb.category} className="card" style={{ padding: '8px 10px', fontSize: '12px' }}>
                    <div style={{ fontWeight: 700 }}>{cb.category}</div>
                    <div>{cb.matchedInCategory} / {cb.totalInCategory} · Lift: <strong>{cb.lift}×</strong></div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px' }}>
                {queryResult.matches.slice(0, 12).map((m) => (
                  <div key={m.id} className="card" style={{ padding: '10px', fontSize: '12px' }}>
                    <strong>{m.nameEn}</strong> ({m.roddenRating})
                    <div className="muted">{m.birthDate} · {m.birthPlace}</div>
                    <div>Asc: {SIGNS[m.ascSignIndex]?.name} · Moon: {SIGNS[m.moonSignIndex]?.name}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 6: KP RULING PLANETS HOUR-BY-HOUR TRIGGER FINDER */}
      {suiteGroup === 'core' && activeTab === 'kp-rp-trigger' && rpReport && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <h3 style={{ margin: 0 }}>{isHi ? 'KP रूलिंग ग्रह (RP) घंटा-दर-घंटा समय खोजक' : 'KP Ruling Planets (RP) Hour-by-Hour Trigger Finder'}</h3>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12.5px' }}>
                <input type="checkbox" checked={rpExcludeRetro} onChange={(e) => setRpExcludeRetro(e.target.checked)} />
                {isHi ? 'वक्री ग्रह हटाएं' : 'Exclude Retrograde'}
              </label>
              <select className="input" style={{ width: 'auto' }} value={rpScanDays} onChange={(e) => setRpScanDays(Number(e.target.value))}>
                <option value={7}>7 Days</option>
                <option value={14}>14 Days</option>
                <option value={30}>30 Days</option>
              </select>
            </div>
          </div>

          <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--bg-subtle)', fontSize: '13px' }}>
            {isHi ? rpReport.summaryHi : rpReport.summaryEn}
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Moon Sign (Lord)</th>
                  <th>Nakshatra (Star Lord)</th>
                  <th>Sub Lord</th>
                  <th>Match Tier</th>
                </tr>
              </thead>
              <tbody>
                {rpReport.windows.map((w, i) => (
                  <tr key={`${w.startUtcIso}-${i}`}>
                    <td className="mono">{w.localDate}</td>
                    <td className="mono">{w.localTime}</td>
                    <td>{w.moonSign} ({w.moonSignLord})</td>
                    <td>{w.moonNakshatra} ({w.moonStarLord})</td>
                    <td><strong>{w.moonSubLord}</strong></td>
                    <td><span className="badge badge-accent">{w.matchedTier}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 7: ADVANCED CHAKRAS & GRAHA YUDDHA */}
      {suiteGroup === 'core' && activeTab === 'chakras-yuddha' && chakrasReport && (
        <section className="card" style={{ display: 'grid', gap: '14px' }}>
          <h3 style={{ margin: 0 }}>{isHi ? 'त्रिपताकी, कालानल चक्र, त्रिस्फुट व ग्रह युद्ध' : 'Tripataki, Chandra/Surya Kalanala Chakras, Sphutas & Graha Yuddha'}</h3>

          <div className="card" style={{ padding: '12px', background: 'var(--bg-subtle)' }}>
            <h4 style={{ margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Flame size={15} color="var(--accent)" />
              {isHi ? 'ग्रह युद्ध (Planetary War < 1°)' : 'Astronomical Graha Yuddha (Planetary War < 1°)'}
            </h4>
            {chakrasReport.grahaYuddha.length === 0 ? (
              <p className="muted" style={{ margin: 0, fontSize: '13px' }}>
                {isHi ? 'इस कुंडली में कोई दो तारा-ग्रह 1° के भीतर ग्रह युद्ध में नहीं हैं।' : 'No Tara Graha pairs are within 1.0° longitude in this chart.'}
              </p>
            ) : (
              <ul style={{ margin: 0, paddingLeft: '18px' }}>
                {chakrasReport.grahaYuddha.map((gy, idx) => (
                  <li key={idx}>{isHi ? gy.balaTransferNoteHi : gy.balaTransferNoteEn}</li>
                ))}
              </ul>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
            {chakrasReport.sphutas.map((sp) => (
              <div key={sp.nameEn} className="card" style={{ padding: '10px' }}>
                <strong>{isHi ? sp.nameHi : sp.nameEn}</strong>
                <div className="mono">{sp.signName} {sp.degreeInSign}° ({sp.nakshatraName})</div>
                <div className="muted" style={{ fontSize: '11.5px' }}>{sp.formulaEn}</div>
              </div>
            ))}
          </div>

          <h4 style={{ margin: 0 }}>{isHi ? 'त्रिपताकी चक्र (4 दिशा वेध)' : 'Tripataki Chakra (4-Direction Vedha)'}</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' }}>
            {chakrasReport.tripataki.map((t) => (
              <div key={t.direction} className="card" style={{ padding: '10px', fontSize: '12px' }}>
                <strong>{t.direction}</strong> · <span className="muted">{t.vedhaStatus}</span>
                <div>Signs: {t.signs.join(', ')}</div>
                <div>Planets: {t.occupants.join(', ') || '—'}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
            <div className="card" style={{ padding: '10px', fontSize: '12px' }}>
              <strong>{isHi ? 'चंद्र-कालानल चक्र' : 'Chandra-Kalanala Chakra'}</strong>
              {chakrasReport.chandraKalanala.map((pr) => (
                <div key={pr.prong} style={{ marginTop: '4px' }}>
                  <strong>{pr.prong}:</strong> {pr.status} ({pr.planetsPresent.join(', ') || 'Clear'})
                </div>
              ))}
            </div>
            <div className="card" style={{ padding: '10px', fontSize: '12px' }}>
              <strong>{isHi ? 'सूर्य-कालानल चक्र' : 'Surya-Kalanala Chakra'}</strong>
              {chakrasReport.suryaKalanala.map((pr) => (
                <div key={pr.prong} style={{ marginTop: '4px' }}>
                  <strong>{pr.prong}:</strong> {pr.status} ({pr.planetsPresent.join(', ') || 'Clear'})
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
