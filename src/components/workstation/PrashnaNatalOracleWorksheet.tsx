import React, { useMemo, useState } from 'react';
import {
  Baby,
  Heart,
  HeartCrack,
  Briefcase,
  TrendingUp,
  Coins,
  Award,
  Scale,
  Activity,
  Stethoscope,
  GraduationCap,
  Home,
  CreditCard,
  Plane,
  Clock,
  Sparkles,
  Copy,
  Check,
  AlertTriangle,
  ShieldAlert,
  Compass,
  Flame,
  User,
  Calendar,
  Layers,
  HelpCircle,
  Terminal,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Play,
  Users,
  UserCheck,
  Handshake,
  PawPrint,
  KeyRound,
  Brain,
  Printer,
  RotateCcw,
  Search,
  Target,
  GitCompare,
} from 'lucide-react';
import { calculateChart } from '../../astro/calculator';
import { DIVISIONAL_META, HINDI_PLANETS } from '../../astro/constants';
import {
  DIAGNOSTIC_DOMAINS,
  DIAGNOSTIC_CATEGORIES,
  evaluateNatalIntegratedOracle,
  type DiagnosticDomainId,
  type DiagnosticDomainCategory,
  type DomainMeta,
  type NatalIntegratedDiagnosisResult,
} from '../../astro/predictions/prashnaNatalOracleEngine';
import type { BirthInput, CalcSettings, ChartData, ChartStyle, DivisionalChartId } from '../../astro/types';
import { formatDateDmy, getLocalTodayIso } from '../../astro/time';
import { trPlanetShort, trSign, type AppLanguage } from '../../i18n/translations';
import { triggerAppPrint } from '../../utils/printHelper';
import { DateDmyInput } from '../DateDmyInput';
import { VedicChartSvg, type ChartBadgeItem } from '../VedicChartSvg';
import { buildVargaBadges } from './AvChartPaneWidget';

interface PrashnaNatalOracleWorksheetProps {
  chart: ChartData;
  profiles?: BirthInput[];
  settings: CalcSettings;
  lang: AppLanguage;
  onAddAndLoadProfile?: (input: BirthInput) => void;
  onSelectProfile?: (profile: BirthInput) => void;
}

function renderDomainIcon(iconName: string) {
  const size = 20;
  switch (iconName) {
    case 'Baby':
      return <Baby size={size} />;
    case 'HeartHandshake':
      return <Heart size={size} />;
    case 'HeartCrack':
      return <HeartCrack size={size} />;
    case 'Users':
      return <Users size={size} />;
    case 'UserCheck':
      return <UserCheck size={size} />;
    case 'Briefcase':
      return <Briefcase size={size} />;
    case 'Building':
      return <TrendingUp size={size} />;
    case 'Handshake':
      return <Handshake size={size} />;
    case 'Coins':
      return <Coins size={size} />;
    case 'Award':
      return <Award size={size} />;
    case 'Scale':
      return <Scale size={size} />;
    case 'Activity':
      return <Activity size={size} />;
    case 'Stethoscope':
      return <Stethoscope size={size} />;
    case 'Brain':
      return <Brain size={size} />;
    case 'PawPrint':
      return <PawPrint size={size} />;
    case 'KeyRound':
      return <KeyRound size={size} />;
    case 'Compass':
      return <Compass size={size} />;
    case 'ShieldAlert':
      return <ShieldAlert size={size} />;
    case 'GraduationCap':
      return <GraduationCap size={size} />;
    case 'Home':
      return <Home size={size} />;
    case 'CreditCard':
      return <CreditCard size={size} />;
    case 'Plane':
      return <Plane size={size} />;
    case 'Flame':
      return <Flame size={size} />;
    default:
      return <Sparkles size={size} />;
  }
}

function buildChartBadges(chartData: ChartData, lang: AppLanguage, showDegrees = false): ChartBadgeItem[] {
  const items: ChartBadgeItem[] = [
    {
      id: 'Asc',
      label: showDegrees
        ? `${trPlanetShort('Asc', lang)} ${Math.floor(chartData.ascendant.degreeInSign)}°`
        : trPlanetShort('Asc', lang),
      signIndex: chartData.ascendant.signIndex,
      isLagna: true,
    },
  ];

  for (const p of chartData.planets) {
    items.push({
      id: p.id,
      label: showDegrees
        ? `${trPlanetShort(p.id, lang)} ${Math.floor(p.degreeInSign)}°`
        : trPlanetShort(p.id, lang),
      signIndex: p.signIndex,
      isRetrograde: p.isRetrograde,
      isCombust: p.isCombust,
      isVargottama: p.isVargottama,
      dignity: p.dignity,
    });
  }
  return items;
}

interface ExecutedOracleParams {
  chartKey: string;
  domainId: DiagnosticDomainId;
  question: string;
  targetDateIso: string;
  autoDetectDomain: boolean;
}

export const PrashnaNatalOracleWorksheet: React.FC<PrashnaNatalOracleWorksheetProps> = ({
  chart,
  settings,
  lang,
}) => {
  const isHi = lang === 'hi';

  const [selectedDomainId, setSelectedDomainId] = useState<DiagnosticDomainId>('childbirth');
  const [selectedCategory, setSelectedCategory] = useState<'all' | DiagnosticDomainCategory>('all');
  const [domainSearchQuery, setDomainSearchQuery] = useState('');
  const [autoDetectDomain, setAutoDetectDomain] = useState(true);

  const currentDomain: DomainMeta = useMemo(
    () => DIAGNOSTIC_DOMAINS.find((d) => d.id === selectedDomainId) || DIAGNOSTIC_DOMAINS[0],
    [selectedDomainId]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: DIAGNOSTIC_DOMAINS.length };
    for (const d of DIAGNOSTIC_DOMAINS) {
      counts[d.category] = (counts[d.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredDomains = useMemo(() => {
    return DIAGNOSTIC_DOMAINS.filter((dom) => {
      if (selectedCategory !== 'all' && dom.category !== selectedCategory) {
        return false;
      }
      if (!domainSearchQuery.trim()) return true;
      const q = domainSearchQuery.toLowerCase().trim();
      return (
        dom.labelEn.toLowerCase().includes(q) ||
        dom.labelHi.toLowerCase().includes(q) ||
        dom.shortDescEn.toLowerCase().includes(q) ||
        dom.shortDescHi.toLowerCase().includes(q) ||
        `h${dom.primaryHouse}`.includes(q) ||
        `भाव ${dom.primaryHouse}`.includes(q) ||
        dom.vargaId.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, domainSearchQuery]);

  const [userQuery, setUserQuery] = useState<string>('');
  const [targetDateIso, setTargetDateIso] = useState<string>(() => getLocalTodayIso(chart.input.timezone));
  const [executedParams, setExecutedParams] = useState<ExecutedOracleParams | null>(null);

  const [copiedMantra, setCopiedMantra] = useState(false);
  const [showTelemetryDrawer, setShowTelemetryDrawer] = useState(false);
  const [chartStyle, setChartStyle] = useState<ChartStyle>(settings.chartStyle || 'north');
  const [selectedVargaId, setSelectedVargaId] = useState<DivisionalChartId>(currentDomain.vargaId);

  const currentChartKey = `${chart.input.id}|${chart.input.date}|${chart.input.time}|${chart.input.latitude}|${chart.input.longitude}`;

  const gocharaChart = useMemo(() => {
    const transitInput: BirthInput = {
      id: 'natal-oracle-gochara',
      name: 'Gochar Transit',
      date: targetDateIso,
      time: '12:00:00',
      city: chart.input.city,
      latitude: chart.input.latitude,
      longitude: chart.input.longitude,
      timezone: chart.input.timezone || 'Asia/Kolkata',
      utcOffsetMinutes: chart.input.utcOffsetMinutes ?? 330,
    };
    try {
      return calculateChart(transitInput, settings);
    } catch {
      return chart;
    }
  }, [chart, settings, targetDateIso]);

  const executedResult: NatalIntegratedDiagnosisResult | null = useMemo(() => {
    if (!executedParams) return null;
    const transitForExec =
      executedParams.targetDateIso === targetDateIso
        ? gocharaChart
        : undefined;
    return evaluateNatalIntegratedOracle(
      chart,
      executedParams.domainId,
      executedParams.question,
      executedParams.targetDateIso,
      transitForExec,
      { autoDetectDomain: executedParams.autoDetectDomain }
    );
  }, [chart, executedParams, gocharaChart, targetDateIso]);

  const isDirtySinceExecution = Boolean(
    executedParams &&
      (executedParams.question !== userQuery ||
        executedParams.targetDateIso !== targetDateIso ||
        executedParams.chartKey !== currentChartKey ||
        executedParams.domainId !== selectedDomainId)
  );

  const handleExecuteAnalysis = (
    overrideDomainId?: DiagnosticDomainId,
    overrideQuestion?: string,
    overrideAutoDetect?: boolean
  ) => {
    const dId = overrideDomainId ?? selectedDomainId;
    const qText = (overrideQuestion ?? userQuery).trim();
    const fallbackDomain = DIAGNOSTIC_DOMAINS.find((d) => d.id === dId) || DIAGNOSTIC_DOMAINS[0];
    const effectiveQuestion =
      qText || (isHi ? fallbackDomain.sampleQuestions[0].hi : fallbackDomain.sampleQuestions[0].en);

    if (!qText) {
      setUserQuery(effectiveQuestion);
    }

    const useAutoDetect = overrideAutoDetect ?? autoDetectDomain;
    const previewResult = evaluateNatalIntegratedOracle(
      chart,
      dId,
      effectiveQuestion,
      targetDateIso,
      gocharaChart,
      { autoDetectDomain: useAutoDetect }
    );

    setSelectedDomainId(previewResult.domain.id);
    setSelectedVargaId(previewResult.domain.vargaId);
    setExecutedParams({
      chartKey: currentChartKey,
      domainId: previewResult.domain.id,
      question: effectiveQuestion,
      targetDateIso,
      autoDetectDomain: useAutoDetect,
    });
  };

  const handleDomainChange = (newDomainId: DiagnosticDomainId) => {
    setSelectedDomainId(newDomainId);
    const domainObj = DIAGNOSTIC_DOMAINS.find((d) => d.id === newDomainId) || DIAGNOSTIC_DOMAINS[0];
    setSelectedVargaId(domainObj.vargaId);
    if (!userQuery.trim()) {
      setUserQuery(isHi ? domainObj.sampleQuestions[0].hi : domainObj.sampleQuestions[0].en);
    }
  };

  const handleSelectSuggestedPrompt = (promptText: string) => {
    setUserQuery(promptText);
    handleExecuteAnalysis(selectedDomainId, promptText, false);
  };

  const handleCopyMantra = (mantraText: string) => {
    if (!navigator?.clipboard) return;
    navigator.clipboard.writeText(mantraText).then(() => {
      setCopiedMantra(true);
      setTimeout(() => setCopiedMantra(false), 2500);
    });
  };

  const verdictClass = useMemo(() => {
    if (!executedResult) return 'av-badge-info';
    switch (executedResult.alignment.band) {
      case 'Strong Alignment':
        return 'av-badge-success';
      case 'Favorable Potential':
        return 'av-badge-info';
      case 'Mixed / Conditional':
        return 'av-badge-warning';
      case 'Challenging / Patience Needed':
      default:
        return 'av-badge-danger';
    }
  }, [executedResult]);

  const moonBody = chart.planets.find((p) => p.id === 'Moon');
  const moonSignIndex = moonBody?.signIndex ?? chart.ascendant.signIndex;
  const activeDomainForCharts = executedResult?.domain ?? currentDomain;

  return (
    <div className="av-ws-stack av-oracle-container">
      {/* Top Banner: Native Birth Data & Target Gochar Date */}
      <div className="av-oracle-header-strip">
        <div className="av-oracle-profile-info">
          <div className="av-oracle-tag">
            <User size={14} />
            <span>{isHi ? 'जन्म कुंडली विश्लेषण:' : 'Natal Chart Oracle:'}</span>
          </div>
          <strong>{chart.input.name}</strong>
          <span className="av-oracle-subtext">
            {formatDateDmy(chart.input.date)} · {chart.input.time} ({chart.input.city}) ·{' '}
            {isHi ? 'लग्न:' : 'Asc:'} {trSign(chart.ascendant.signIndex, lang)} ({chart.ascendant.dms}) ·{' '}
            {isHi ? 'राशि:' : 'Moon:'} {trSign(moonSignIndex, lang)}
          </span>
        </div>

        <div className="av-oracle-prashna-controls">
          <div className="av-oracle-tag">
            <Calendar size={14} />
            <span>{isHi ? 'दशा-गोचर तिथि (DD-MM-YYYY):' : 'Transit Date (DD-MM-YYYY):'}</span>
          </div>
          <DateDmyInput
            compact
            value={targetDateIso}
            onChange={setTargetDateIso}
            ariaLabel={isHi ? 'दशा और गोचर तिथि' : 'Dasha and Transit Target Date'}
          />
          <button
            type="button"
            className="av-btn-compact av-btn-sync"
            onClick={() => setTargetDateIso(getLocalTodayIso(chart.input.timezone))}
            title={isHi ? 'आज की तिथि चुनें' : 'Set to today'}
          >
            <RotateCcw size={12} />
            <span>{isHi ? 'आज' : 'Today'}</span>
          </button>
          <button
            type="button"
            className="av-btn-compact"
            onClick={() => triggerAppPrint(`${chart.input.name} - Natal Integrated Oracle`)}
            title={isHi ? 'रिपोर्ट प्रिंट करें' : 'Print Oracle Report'}
          >
            <Printer size={12} />
            <span>{isHi ? 'प्रिंट' : 'Print'}</span>
          </button>
        </div>
      </div>

      {/* Step 1: Life Domain Selection */}
      <div className="av-oracle-section">
        <div className="av-oracle-section-head">
          <span className="av-step-badge">1</span>
          <div>
            <h3 className="av-oracle-step-title">
              {isHi
                ? 'चरण 1: जीवन क्षेत्र चुनें (अथवा प्रश्न से स्वतः पहचानने दें)'
                : 'Step 1: Select Life Domain (Or Let Execution Auto-Identify from Question)'}
            </h3>
            <p className="av-oracle-step-desc">
              {isHi
                ? 'सीधे प्रश्न लिखकर Execute दबाने पर सॉफ्टवेयर स्वतः उचित क्षेत्र व सूक्ष्म विषय पहचान लेगा, या नीचे से स्वयं चुनें:'
                : 'Pick a domain manually below, or write any custom question in Step 2 and let Execute identify the life domain, sub-topic, and relevant houses automatically:'}
            </p>
          </div>
        </div>

        <div className="av-category-filter-strip">
          <div className="av-category-pills">
            <button
              type="button"
              className={`av-cat-pill ${selectedCategory === 'all' ? 'is-active' : ''}`}
              onClick={() => setSelectedCategory('all')}
            >
              <span>{isHi ? 'सभी विषय' : 'All Domains'}</span>
              <span className="av-cat-pill-count">{categoryCounts.all}</span>
            </button>
            {DIAGNOSTIC_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`av-cat-pill ${selectedCategory === cat.id ? 'is-active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                <span>{isHi ? cat.labelHi : cat.labelEn}</span>
                <span className="av-cat-pill-count">{categoryCounts[cat.id] || 0}</span>
              </button>
            ))}
          </div>

          <div className="av-domain-search-wrap">
            <Search size={13} className="av-domain-search-icon" />
            <input
              type="text"
              className="av-domain-search-input"
              value={domainSearchQuery}
              onChange={(e) => setDomainSearchQuery(e.target.value)}
              placeholder={isHi ? 'खोजें (जैसे: विवाह, नौकरी, स्वास्थ्य, H7)...' : 'Filter domains (e.g. job, marriage, H7)...'}
            />
            {domainSearchQuery && (
              <button
                type="button"
                className="av-domain-search-clear"
                onClick={() => setDomainSearchQuery('')}
                title={isHi ? 'खोज हटाएं' : 'Clear filter'}
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="av-domain-grid">
          {filteredDomains.map((dom) => {
            const isSelected = dom.id === selectedDomainId;
            return (
              <button
                key={dom.id}
                type="button"
                className={`av-domain-card ${isSelected ? 'is-selected' : ''}`}
                onClick={() => handleDomainChange(dom.id)}
                title={isHi ? dom.shortDescHi : dom.shortDescEn}
              >
                <div className="av-domain-card-icon">{renderDomainIcon(dom.iconName)}</div>
                <div className="av-domain-card-body">
                  <div className="av-domain-card-title">{isHi ? dom.labelHi : dom.labelEn}</div>
                  <div className="av-domain-card-meta">
                    <span className="av-house-pill">{isHi ? `भाव ${dom.primaryHouse}` : `H${dom.primaryHouse}`}</span>
                    <span className="av-varga-pill">{dom.vargaId}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Enter Question & Execute */}
      <div className="av-oracle-section">
        <div className="av-oracle-section-head" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <span className="av-step-badge">2</span>
            <div>
              <h3 className="av-oracle-step-title">
                {isHi
                  ? 'चरण 2: अपना विशिष्ट प्रश्न दर्ज करें व विश्लेषण चलाएं (Execute)'
                  : 'Step 2: Enter Your Specific Question & Execute Analysis'}
              </h3>
              <p className="av-oracle-step-desc">
                {isHi
                  ? 'अपनी जिज्ञासा हिंदी, अंग्रेज़ी या हिंग्लिश में लिखें और "Execute Analysis" दबाएं — इंजन प्रश्न का आशय समझकर सूक्ष्म कुंडली रिपोर्ट बनाएगा:'
                  : 'Ask in English, Hindi, or Hinglish and click "Execute Analysis" — the engine identifies question intent, houses, planets, and builds a micro-analysis report:'}
              </p>
            </div>
          </div>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--text)',
              cursor: 'pointer',
              padding: '5px 10px',
              borderRadius: '999px',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
            }}
          >
            <input
              type="checkbox"
              checked={autoDetectDomain}
              onChange={(e) => setAutoDetectDomain(e.target.checked)}
            />
            <span>{isHi ? 'प्रश्न से विषय स्वतः पहचानें' : 'Auto-identify domain from question'}</span>
          </label>
        </div>

        <div className="av-query-box">
          <div className="av-query-input-wrap" style={{ flexWrap: 'wrap' }}>
            <input
              type="text"
              className="av-query-input"
              style={{ minWidth: '240px' }}
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleExecuteAnalysis();
                }
              }}
              placeholder={
                isHi
                  ? 'जैसे: सरकारी नौकरी या विदेश यात्रा के योग कब हैं? या प्रेम बनाम अरेंज विवाह?'
                  : 'e.g. When will I get a government job abroad? or Job vs Business? or Why is marriage delayed?'
              }
            />
            <button
              type="button"
              className="av-btn-execute"
              onClick={() => handleExecuteAnalysis()}
            >
              <Play size={15} />
              <span>{isHi ? 'विश्लेषण चलाएं (Execute)' : 'Execute Analysis'}</span>
            </button>
          </div>

          {isDirtySinceExecution && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '12px',
                color: '#7c2d12',
                background: 'rgba(245, 158, 11, 0.12)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                padding: '7px 11px',
                borderRadius: '8px',
                fontWeight: 600,
              }}
            >
              <AlertTriangle size={14} />
              <span>
                {isHi
                  ? 'प्रश्न, विषय या तिथि में परिवर्तन हुआ है — नया सूक्ष्म परिणाम देखने के लिए "विश्लेषण चलाएं (Execute)" दबाएं।'
                  : 'Question, domain, or transit date changed — click "Execute Analysis" to generate the updated micro-analysis report.'}
              </span>
            </div>
          )}

          <div className="av-suggested-pills-wrap">
            <span className="av-suggested-label">
              <HelpCircle size={13} />
              {isHi ? 'त्वरित उदाहरण प्रश्न (क्लिक करके चलाएं):' : 'Sample Prompts (Click to Execute):'}
            </span>
            <div className="av-suggested-pills">
              {currentDomain.sampleQuestions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="av-pill-btn"
                  onClick={() => handleSelectSuggestedPrompt(isHi ? q.hi : q.en)}
                >
                  {isHi ? q.hi : q.en}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Pre-Execution Prompt State OR Full Results */}
      {!executedResult ? (
        <div
          className="av-oracle-section"
          style={{
            textAlign: 'center',
            padding: '28px 20px',
            borderStyle: 'dashed',
            borderColor: 'var(--pl-accent-gold, #7a3412)',
            background: 'var(--bg-subtle)',
          }}
        >
          <div style={{ display: 'inline-flex', padding: '10px', borderRadius: '50%', background: 'rgba(197, 155, 39, 0.15)', marginBottom: '10px' }}>
            <Target size={24} style={{ color: '#7c2d12' }} />
          </div>
          <h3 className="av-oracle-step-title" style={{ marginBottom: '6px' }}>
            {isHi ? 'सूक्ष्म विश्लेषण हेतु तैयार' : 'Ready to Analyze Your Question'}
          </h3>
          <p className="av-oracle-step-desc" style={{ maxWidth: '640px', margin: '0 auto 14px' }}>
            {isHi
              ? 'चरण 2 में अपना वास्तविक प्रश्न लिखें (या ऊपर उदाहरण चुनें) और "विश्लेषण चलाएं (Execute)" दबाएं। सॉफ्टवेयर प्रश्न की प्रकृति पहचानकर जन्म कुंडली के भाव, ग्रह बल, अष्टकवर्ग, षड्बल, नवांश, वर्ग व दशा का सूक्ष्म परिणाम प्रस्तुत करेगा।'
              : 'Enter your specific question in Step 2 (e.g. timing, delay reason, job vs business, love marriage, foreign settlement) and click "Execute Analysis" to identify question intent and generate Result 1 (Micro-Analysis) and Result 2 (4-Chart View).'}
          </p>
          <button
            type="button"
            className="av-btn-execute"
            onClick={() => handleExecuteAnalysis()}
          >
            <Play size={15} />
            <span>{isHi ? 'विश्लेषण चलाएं (Execute Analysis)' : 'Execute Analysis'}</span>
          </button>
        </div>
      ) : (
        <>
          {/* Birth-Time Accuracy Caution Notice */}
          {executedResult.natalSynthesis.birthTimeSensitivity.level !== 'low' && (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                padding: '10px 14px',
                borderRadius: '10px',
                background:
                  executedResult.natalSynthesis.birthTimeSensitivity.level === 'high'
                    ? 'rgba(220, 38, 38, 0.08)'
                    : 'rgba(217, 119, 6, 0.08)',
                border:
                  executedResult.natalSynthesis.birthTimeSensitivity.level === 'high'
                    ? '1px solid rgba(220, 38, 38, 0.28)'
                    : '1px solid rgba(217, 119, 6, 0.28)',
                fontSize: '12.5px',
                color: 'var(--text)',
              }}
            >
              <AlertTriangle
                size={17}
                style={{
                  color: executedResult.natalSynthesis.birthTimeSensitivity.level === 'high' ? '#dc2626' : '#9a3412',
                  flexShrink: 0,
                  marginTop: '2px',
                }}
              />
              <div>
                <strong style={{ display: 'block', marginBottom: '2px' }}>
                  {isHi ? 'जन्म-समय संवेदनशीलता सूचना:' : 'Birth-Time Accuracy Notice:'}
                </strong>
                <span>
                  {isHi
                    ? executedResult.natalSynthesis.birthTimeSensitivity.noticeHi
                    : executedResult.natalSynthesis.birthTimeSensitivity.noticeEn}
                </span>
              </div>
            </div>
          )}

          {/* RESULT 1: Micro-Analysis Report & Question Diagnosis */}
          <div className="av-oracle-section">
            <div className="av-oracle-section-head">
              <span
                className="av-step-badge"
                style={{ background: 'linear-gradient(135deg, #059669, #047857)', width: 'auto', padding: '0 10px', borderRadius: '999px', fontSize: '12px' }}
              >
                {isHi ? 'परिणाम 1' : 'Result 1'}
              </span>
              <div>
                <h3 className="av-oracle-step-title">
                  {isHi
                    ? 'परिणाम 1: प्रश्न निदान एवं सूक्ष्म जन्म कुंडली विश्लेषण रिपोर्ट'
                    : 'Result 1: Question Understanding & Micro-Analysis Report'}
                </h3>
                <p className="av-oracle-step-desc">
                  {isHi
                    ? `D1 लग्न${executedResult.domain.vargaId !== 'D9' ? ` + ${executedResult.domain.vargaId}` : ''} + D9 + षड्बल + अष्टकवर्ग + कर्तरी + अवस्था + विंशोत्तरी (MD/AD/PD) + ${executedResult.targetDateDmy} गोचर`
                    : `Synthesizing D1${executedResult.domain.vargaId !== 'D9' ? ` + ${executedResult.domain.vargaId}` : ''} + D9 + Shadbala + Ashtakavarga + Avastha + Kartari + Vimshottari (MD/AD/PD) + Gochar (${executedResult.targetDateDmy})`}
                </p>
              </div>
            </div>

            {/* FINAL CONCLUSION — Plain-Language Verdict Box (Always First!) */}
            {(() => {
              const fv = executedResult.finalVerdict;
              const borderCol = fv.tone === 'favorable' ? '#059669' : fv.tone === 'challenging' ? '#b91c1c' : '#8a3b12';
              const bgCol = fv.tone === 'favorable' ? 'rgba(5, 150, 105, 0.08)' : fv.tone === 'challenging' ? 'rgba(185, 28, 28, 0.07)' : 'rgba(138, 59, 18, 0.07)';
              return (
                <div
                  style={{
                    padding: '16px 18px',
                    borderRadius: '12px',
                    background: bgCol,
                    border: `1.5px solid ${borderCol}`,
                    marginBottom: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: borderCol }}>
                      {isHi ? 'अंतिम निष्कर्ष (Final Conclusion)' : 'Final Conclusion'}
                    </span>
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: '999px',
                        background: borderCol,
                        color: '#FFF7ED',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      {isHi ? fv.verdictLabelHi : fv.verdictLabelEn}
                    </span>
                  </div>

                  <div style={{ fontSize: '15.5px', fontWeight: 700, lineHeight: 1.48, color: 'var(--text)' }}>
                    {isHi ? fv.headlineHi : fv.headlineEn}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px', fontSize: '12.6px', lineHeight: 1.5 }}>
                    <div style={{ padding: '9px 11px', borderRadius: '8px', background: 'var(--bg-card, #ffffff)', border: '1px solid var(--border)' }}>
                      <strong style={{ color: '#8a3b12' }}>{isHi ? 'सही समय (कब):' : 'Timing (When):'}</strong>{' '}
                      {isHi ? fv.whenHi : fv.whenEn}
                    </div>
                    <div style={{ padding: '9px 11px', borderRadius: '8px', background: 'var(--bg-card, #ffffff)', border: '1px solid var(--border)' }}>
                      <strong style={{ color: '#8a3b12' }}>{isHi ? 'मुख्य कारण (क्यों):' : 'Main Reason (Why):'}</strong>{' '}
                      {isHi ? fv.whyHi : fv.whyEn}
                    </div>
                    <div style={{ padding: '9px 11px', borderRadius: '8px', background: 'var(--bg-card, #ffffff)', border: '1px solid var(--border)' }}>
                      <strong style={{ color: '#8a3b12' }}>{isHi ? 'क्या करें (अगला कदम):' : 'Recommended Action:'}</strong>{' '}
                      {isHi ? fv.nextStepHi : fv.nextStepEn}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Question Intent Understanding Card */}
            <div
              style={{
                padding: '12px 14px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, rgba(197, 155, 39, 0.12), rgba(16, 185, 129, 0.08))',
                border: '1px solid rgba(197, 155, 39, 0.35)',
                marginBottom: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontWeight: 800, fontSize: '13px', color: 'var(--text)' }}>
                  <Target size={16} style={{ color: '#7c2d12' }} />
                  <span>{isHi ? 'पहचाना गया प्रश्न आशय (Detected Question Intent):' : 'Detected Question Intent:'}</span>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <span className="av-house-pill">
                    {isHi ? executedResult.questionIntent.questionTypeLabelHi : executedResult.questionIntent.questionTypeLabelEn}
                  </span>
                  <span className="av-varga-pill">
                    {isHi ? executedResult.domain.labelHi : executedResult.domain.labelEn}
                    {executedResult.questionIntent.wasDomainAutoSwitched
                      ? isHi
                        ? ' (स्वतः पहचाना गया)'
                        : ' (Auto-Identified)'
                      : ''}
                  </span>
                  {executedResult.questionIntent.mentionedYear && (
                    <span className="av-house-pill">
                      {isHi ? `लक्षित वर्ष: ${executedResult.questionIntent.mentionedYear}` : `Year Focus: ${executedResult.questionIntent.mentionedYear}`}
                    </span>
                  )}
                </div>
              </div>

              <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                {isHi
                  ? executedResult.questionIntent.understandingSummaryHi
                  : executedResult.questionIntent.understandingSummaryEn}
              </div>

              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  background: 'var(--bg-card, #ffffff)',
                  border: '1px solid var(--border)',
                  fontSize: '13.2px',
                  fontWeight: 600,
                  lineHeight: 1.55,
                  color: 'var(--text)',
                }}
              >
                <span style={{ color: '#059669', fontWeight: 800, marginRight: '6px' }}>
                  {isHi ? 'प्रत्यक्ष उत्तर:' : 'Direct Reading:'}
                </span>
                {isHi ? executedResult.directAnswerHi : executedResult.directAnswerEn}
              </div>

              {executedResult.microReport.questionSpecificFindingsEn.length > 0 && (
                <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  {(isHi
                    ? executedResult.microReport.questionSpecificFindingsHi
                    : executedResult.microReport.questionSpecificFindingsEn
                  ).map((line, i) => (
                    <div key={i} style={{ fontSize: '12.2px', color: 'var(--text)', display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                      <Sparkles size={13} style={{ color: '#9a3412', flexShrink: 0, marginTop: '3px' }} />
                      <span>{line}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Comparative Branch Analysis (when "X vs Y" question asked) */}
            {executedResult.microReport.comparison && (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: '10px',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border)',
                  marginBottom: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontWeight: 800, fontSize: '13.5px', marginBottom: '10px', color: 'var(--text)' }}>
                  <GitCompare size={16} style={{ color: 'var(--accent)' }} />
                  <span>{isHi ? executedResult.microReport.comparison.titleHi : executedResult.microReport.comparison.titleEn}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '10px', marginBottom: '8px' }}>
                  {[executedResult.microReport.comparison.optionA, executedResult.microReport.comparison.optionB].map((opt, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'var(--bg-card, #ffffff)',
                        border: '1px solid var(--border)',
                        fontSize: '12.2px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <strong>{isHi ? opt.labelHi : opt.labelEn}</strong>
                        <span className="av-house-pill">
                          {isHi ? `बल: ${opt.strengthSignals}` : `Signals: ${opt.strengthSignals}`}
                        </span>
                      </div>
                      {(isHi ? opt.evidenceHi : opt.evidenceEn).map((ev, eIdx) => (
                        <div key={eIdx} style={{ color: 'var(--text-muted)', lineHeight: 1.45 }}>{ev}</div>
                      ))}
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#047857' }}>
                  {isHi ? executedResult.microReport.comparison.verdictHi : executedResult.microReport.comparison.verdictEn}
                </div>
              </div>
            )}

            {/* Verdict Banner */}
            <div className="av-verdict-card">
              <div className="av-verdict-top">
                <div className="av-verdict-left">
                  <span className={`av-verdict-badge ${verdictClass}`}>
                    {isHi ? executedResult.alignment.bandHi : executedResult.alignment.bandEn}
                  </span>
                  <span className="av-sav-badge">
                    {isHi
                      ? `सहायक: ${executedResult.supportingFactorsHi.length} · सावधानी: ${executedResult.obstructionFactorsHi.length}`
                      : `Supporting: ${executedResult.supportingFactorsEn.length} · Caution: ${executedResult.obstructionFactorsEn.length}`}
                  </span>
                </div>

                <div className="av-timing-window-callout">
                  <Clock size={18} className="av-timing-icon" />
                  <div>
                    <div className="av-timing-title">
                      {isHi ? `सक्रिय दशा एवं गोचर स्थिति (${executedResult.targetDateDmy}):` : `Active Dasha & Gochar Window (${executedResult.targetDateDmy}):`}
                    </div>
                    <div className="av-timing-value">
                      {isHi ? executedResult.estimatedTimingHi : executedResult.estimatedTimingEn}
                    </div>
                  </div>
                </div>
              </div>

              <p className="av-verdict-summary">
                {isHi ? executedResult.executiveSummaryHi : executedResult.executiveSummaryEn}
              </p>
            </div>

            {/* Upcoming & Active Dasha Windows for This Question */}
            {executedResult.microReport.upcomingDashaWindows.length > 0 && (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: '10px',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border)',
                  marginTop: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontWeight: 800, fontSize: '13.2px', marginBottom: '8px' }}>
                  <Clock size={15} style={{ color: 'var(--accent)' }} />
                  <span>
                    {isHi
                      ? 'प्रश्न से संबंधित प्रमुख सक्रिय व आगामी दशा अवधियां (DD-MM-YYYY):'
                      : 'Question-Aligned Active & Upcoming Dasha Windows (DD-MM-YYYY):'}
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '8px' }}>
                  {executedResult.microReport.upcomingDashaWindows.map((w, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '8px',
                        background: w.isActive ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-card, #ffffff)',
                        border: w.isActive ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--border)',
                        fontSize: '12px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                        <strong>
                          {isHi
                            ? `${HINDI_PLANETS[w.mdLord] || w.mdLord} / ${HINDI_PLANETS[w.adLord] || w.adLord}`
                            : `${w.mdLord} / ${w.adLord}`}
                        </strong>
                        <span className="av-sav-badge">{w.isActive ? (isHi ? 'वर्तमान' : 'Active') : `Score +${w.alignmentScore}`}</span>
                      </div>
                      <div style={{ fontWeight: 700, color: 'var(--accent)', marginBottom: '2px' }}>{w.spanDmy}</div>
                      <div style={{ color: 'var(--text-muted)' }}>{isHi ? w.reasonHi : w.reasonEn}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Micro House-by-House Audit Grid */}
            <div style={{ marginTop: '12px' }}>
              <div style={{ fontSize: '13.2px', fontWeight: 800, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Layers size={15} style={{ color: 'var(--accent)' }} />
                <span>{isHi ? 'सूक्ष्म भाव-वार परीक्षण (Micro House-by-House Audit):' : 'Micro House-by-House Audit:'}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
                {executedResult.microReport.houseAudits.map((ha) => (
                  <div
                    key={ha.houseNumber}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '8px',
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border)',
                      fontSize: '12px',
                      lineHeight: 1.48,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <strong>
                        {isHi ? `भाव ${ha.houseNumber} · ${ha.signHi}` : `H${ha.houseNumber} · ${ha.signName}`}
                      </strong>
                      <span className="av-sav-badge">SAV {ha.savBindus}</span>
                    </div>
                    <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>
                      {isHi
                        ? `भावेश: ${ha.lordNameHi} (भाव ${ha.lordHouse}, ${ha.lordDignity}) · ${ha.kartariHi}`
                        : `Lord: ${ha.lordId} (H${ha.lordHouse}, ${ha.lordDignity}) · ${ha.kartariEn}`}
                    </div>
                    <div style={{ marginBottom: '3px' }}>
                      <strong style={{ fontSize: '11.5px' }}>{isHi ? 'स्थित ग्रह: ' : 'Occupants: '}</strong>
                      {ha.occupants.length > 0
                        ? ha.occupants
                            .map(
                              (o) =>
                                `${isHi ? o.nameHi : o.id} ${o.deg}° (${o.nakshatra} P${o.pada}, ${o.dignity}${
                                  o.flags.length ? ` · ${o.flags.join('/')}` : ''
                                })`
                            )
                            .join('; ')
                        : isHi
                          ? 'रिक्त'
                          : 'Vacant'}
                    </div>
                    <div>
                      <strong style={{ fontSize: '11.5px' }}>{isHi ? 'दृष्टियां: ' : 'Drishti: '}</strong>
                      {ha.aspectsOnHouse.length > 0
                        ? ha.aspectsOnHouse.map((a) => `${isHi ? a.nameHi : a.id} (H${a.fromHouse})`).join(', ')
                        : isHi
                          ? 'प्रत्यक्ष दृष्टि नहीं'
                          : 'None'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Micro Graha-by-Graha Functional & Strength Audit */}
            <div style={{ marginTop: '12px' }}>
              <div style={{ fontSize: '13.2px', fontWeight: 800, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={15} style={{ color: 'var(--accent)' }} />
                <span>{isHi ? 'सूक्ष्म ग्रह-वार बल, अवस्था व नवांश परीक्षण (Micro Graha Audit):' : 'Micro Graha-by-Graha Strength, Avastha & Varga Audit:'}</span>
              </div>
              <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.8px', minWidth: '680px' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                      <th style={{ padding: '7px 9px' }}>{isHi ? 'ग्रह व भूमिका' : 'Graha & Role'}</th>
                      <th style={{ padding: '7px 9px' }}>{isHi ? 'राशि, भाव व अंश' : 'D1 Sign / House / Deg'}</th>
                      <th style={{ padding: '7px 9px' }}>{isHi ? 'नक्षत्र व अवस्था' : 'Nakshatra & Avastha'}</th>
                      <th style={{ padding: '7px 9px' }}>{isHi ? 'षड्बल व विंशोपक' : 'Shadbala & Vims.'}</th>
                      <th style={{ padding: '7px 9px' }}>{isHi ? 'D9, वर्ग व युति' : 'D9 / Varga / Yuti'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {executedResult.microReport.grahaAudits.map((g) => (
                      <tr key={g.id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '7px 9px', verticalAlign: 'top' }}>
                          <strong>{isHi ? g.nameHi : g.id}</strong>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{isHi ? g.roleTagHi : g.roleTagEn}</div>
                          <div style={{ fontSize: '10.8px', color: 'var(--accent)' }}>{isHi ? g.functionalRoleHi : g.functionalRoleEn}</div>
                        </td>
                        <td style={{ padding: '7px 9px', verticalAlign: 'top' }}>
                          <div>
                            H{g.d1House} · {isHi ? g.d1SignHi : g.d1SignName} ({g.degree}°)
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {g.dignity}
                            {g.flags.length ? ` · ${g.flags.join(', ')}` : ''}
                          </div>
                        </td>
                        <td style={{ padding: '7px 9px', verticalAlign: 'top' }}>
                          <div>{g.nakshatra} (P{g.pada})</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{isHi ? g.avasthaHi : g.avasthaEn}</div>
                        </td>
                        <td style={{ padding: '7px 9px', verticalAlign: 'top' }}>
                          <div>
                            {g.shadbalaRupas !== null ? `${g.shadbalaRupas}R (${g.shadbalaRatio}x)` : isHi ? 'छाया ग्रह' : 'Nodal'}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {g.vimshopaka !== null ? `Vimsh: ${g.vimshopaka}/20` : ''}
                          </div>
                        </td>
                        <td style={{ padding: '7px 9px', verticalAlign: 'top' }}>
                          <div>
                            D9: {g.d9SignName} ({g.d9Dignity}){executedResult.domain.vargaId !== 'D9' ? ` · ${executedResult.domain.vargaId}: ${g.domainVargaSignName}` : ''}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {isHi
                              ? g.tightYutiNotesHi[0] || `मूल स्वामी: ${HINDI_PLANETS[g.rootDispositor]}`
                              : g.tightYutiNotesEn[0] || `Root dispositor: ${g.rootDispositor}`}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Core Evidence Cards */}
            <div className="av-dynamic-evidence-deck" style={{ marginTop: '12px' }}>
              <div className="av-evidence-card av-card-affliction">
                <div className="av-ev-card-head">
                  <ShieldAlert size={16} className="av-icon-danger" />
                  <strong>{isHi ? 'प्रमुख विचारणीय ग्रह व कारण' : 'Primary Focus Graha'}</strong>
                  <span className="av-afflicted-badge">{executedResult.primaryFocusGraha.nameHi}</span>
                </div>
                <p className="av-ev-card-text">
                  {isHi ? executedResult.primaryFocusGraha.reasonHi : executedResult.primaryFocusGraha.reasonEn}
                </p>
              </div>

              <div className="av-evidence-card">
                <div className="av-ev-card-head">
                  <Layers size={16} />
                  <strong>{isHi ? `भाव ${executedResult.domain.primaryHouse} स्थिति व दृष्टि` : `H${executedResult.domain.primaryHouse} Occupants & Drishti`}</strong>
                  <span className="av-sav-badge">SAV: {executedResult.ashtakavargaBindus} · Shadbala: {executedResult.shadbalaRupas}R</span>
                </div>
                <div className="av-ev-details-grid">
                  <div>
                    <span className="av-ev-sublabel">{isHi ? 'स्थित ग्रह:' : 'Occupants:'}</span>
                    <div className="av-ev-chips-wrap">
                      {executedResult.houseOccupants.length > 0 ? (
                        executedResult.houseOccupants.map((o) => (
                          <span key={o.id} className="av-graha-chip">
                            {o.nameHi} ({o.degree.toFixed(1)}°, {o.dignity})
                          </span>
                        ))
                      ) : (
                        <span className="av-subtle-empty">{isHi ? 'रिक्त भाव' : 'Vacant House'}</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="av-ev-sublabel">{isHi ? 'पड़ने वाली दृष्टियां:' : 'Aspects Cast:'}</span>
                    <div className="av-ev-chips-wrap">
                      {executedResult.houseAspects.length > 0 ? (
                        executedResult.houseAspects.map((a, i) => (
                          <span key={i} className={`av-graha-chip ${a.isMalefic ? 'is-malefic' : 'is-benefic'}`}>
                            {a.nameHi} ({isHi ? `भाव ${a.fromHouse}` : `H${a.fromHouse}`})
                          </span>
                        ))
                      ) : (
                        <span className="av-subtle-empty">{isHi ? 'कोई प्रत्यक्ष दृष्टि नहीं' : 'No Direct Aspects'}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {executedResult.beejaKshetraInfo && (
                <div className="av-evidence-card av-card-sphuta">
                  <div className="av-ev-card-head">
                    <Compass size={16} />
                    <strong>{executedResult.beejaKshetraInfo.sphutaName}</strong>
                    <span className={`av-fertility-badge ${executedResult.beejaKshetraInfo.isFertile ? 'is-fertile' : 'is-blemished'}`}>
                      {executedResult.beejaKshetraInfo.isFertile ? (isHi ? 'अनुकूल' : 'Supportive') : isHi ? 'संवेदनशील' : 'Sensitive'}
                    </span>
                  </div>
                  <p className="av-ev-card-text">
                    {isHi ? executedResult.beejaKshetraInfo.verdictHi : executedResult.beejaKshetraInfo.verdictEn}
                  </p>
                </div>
              )}
            </div>

            {/* 14-Pillar Classical Synthesis Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                gap: '10px',
                marginTop: '12px',
              }}
            >
              {[
                { tEn: '1. D1 Foundation', tHi: '1. D1 लग्न व भाव आधार', en: executedResult.natalSynthesis.d1FoundationEn, hi: executedResult.natalSynthesis.d1FoundationHi },
                { tEn: '2. Divisional Alignment (D9 & Varga)', tHi: '2. नवांश (D9) व विषय वर्ग', en: `${executedResult.natalSynthesis.vargaD9En} ${executedResult.natalSynthesis.domainVargaEn}`, hi: `${executedResult.natalSynthesis.vargaD9Hi} ${executedResult.natalSynthesis.domainVargaHi}` },
                { tEn: '3. Shadbala & Ashtakavarga Strength', tHi: '3. षड्बल, विंशोपक व SAV बल', en: executedResult.natalSynthesis.strengthSummaryEn, hi: executedResult.natalSynthesis.strengthSummaryHi },
                { tEn: '4. Functional Lordship Role', tHi: '4. लग्नानुसार कारक-मारक प्रकृति', en: executedResult.natalSynthesis.functionalRoleEn, hi: executedResult.natalSynthesis.functionalRoleHi },
                { tEn: '5. House Lord & Dispositor Chain', tHi: '5. भावेश, नक्षत्र व डिस्पॉजिटर शृंखला', en: `${executedResult.natalSynthesis.houseLordAnalysisEn} ${executedResult.natalSynthesis.nakshatraDispositorEn}`, hi: `${executedResult.natalSynthesis.houseLordAnalysisHi} ${executedResult.natalSynthesis.nakshatraDispositorHi}` },
                { tEn: '6. Yuti, Drishti & Active Yogas', tHi: '6. युति, दृष्टि व सक्रिय योग', en: `${executedResult.natalSynthesis.yutiSummaryEn} · ${executedResult.natalSynthesis.yogasDoshasEn}`, hi: `${executedResult.natalSynthesis.yutiSummaryHi} · ${executedResult.natalSynthesis.yogasDoshasHi}` },
                { tEn: '7. Vimshottari MD / AD / PD & Axis', tHi: '7. विंशोत्तरी (MD/AD/PD) व दशा संबंध', en: `${executedResult.timingReport.activeMahadasha}: ${executedResult.timingReport.mdSpanDmy} | AD ${executedResult.timingReport.activeAntardasha} (${executedResult.timingReport.adSpanDmy}) | PD ${executedResult.timingReport.activePratyantardasha} (${executedResult.timingReport.pdSpanDmy}) · ${executedResult.timingReport.mutualAxisLabelEn}`, hi: `महादशा ${HINDI_PLANETS[executedResult.timingReport.activeMahadasha as keyof typeof HINDI_PLANETS] || executedResult.timingReport.activeMahadasha} (${executedResult.timingReport.mdSpanDmy}) | अंतर्दशा (${executedResult.timingReport.adSpanDmy}) | प्रत्यंतर (${executedResult.timingReport.pdSpanDmy}) · ${executedResult.timingReport.mutualAxisLabelHi}` },
                { tEn: '8. Gochara Transits & Conflict Synthesis', tHi: '8. गोचर फल एवं विरोधाभास समन्वय', en: `${executedResult.timingReport.jupiterTransitNoteEn} ${executedResult.timingReport.saturnTransitNoteEn} ${executedResult.natalSynthesis.conflictResolutionEn}`, hi: `${executedResult.timingReport.jupiterTransitNoteHi} ${executedResult.timingReport.saturnTransitNoteHi} ${executedResult.natalSynthesis.conflictResolutionHi}` },
              ].map((card, i) => (
                <div
                  key={i}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                    fontSize: '12.2px',
                    lineHeight: 1.5,
                  }}
                >
                  <strong style={{ display: 'block', marginBottom: '4px', color: 'var(--accent)' }}>
                    {isHi ? card.tHi : card.tEn}
                  </strong>
                  <span style={{ color: 'var(--text)' }}>{isHi ? card.hi : card.en}</span>
                </div>
              ))}
            </div>

            {/* Supporting vs Caution Factors Breakdown */}
            <div className="av-root-cause-box" style={{ marginTop: '12px' }}>
              <div className="av-box-head">
                <CheckCircle2 size={18} style={{ color: '#059669' }} />
                <h4 className="av-box-title">
                  {isHi ? 'सहायक बनाम सावधानी कारक (Supporting vs Caution Evidence)' : 'Supporting vs Caution Signals'}
                </h4>
              </div>
              <p className="av-box-text">
                {isHi ? executedResult.rootCauseAnalysisHi : executedResult.rootCauseAnalysisEn}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
                <div className="av-obstruction-list">
                  {(isHi ? executedResult.supportingFactorsHi : executedResult.supportingFactorsEn).map((factor, i) => (
                    <div key={i} className="av-obstruction-item" style={{ borderLeft: '3px solid #16a34a' }}>
                      <CheckCircle2 size={14} style={{ color: '#16a34a', flexShrink: 0 }} />
                      <span>{factor}</span>
                    </div>
                  ))}
                </div>
                <div className="av-obstruction-list">
                  {(isHi ? executedResult.obstructionFactorsHi : executedResult.obstructionFactorsEn).map((factor, i) => (
                    <div key={i} className="av-obstruction-item">
                      <AlertTriangle size={14} className="av-icon-warning" />
                      <span>{factor}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Authentic Vedic Remedies */}
            <div className="av-remedies-container">
              <div className="av-remedies-head">
                <Flame size={18} className="av-icon-flame" />
                <h4 className="av-box-title">
                  {isHi
                    ? `संतुलन व वैदिक उपाय (${executedResult.primaryFocusGraha.nameHi} हेतु)`
                    : `Authentic Vedic Remedies (${executedResult.primaryFocusGraha.id})`}
                </h4>
              </div>

              <div className="av-remedies-grid">
                <div className="av-remedy-card">
                  <div className="av-remedy-card-head">
                    <Sparkles size={16} />
                    <strong>{isHi ? 'वैदिक मंत्र' : 'Vedic Mantra'}</strong>
                    <button
                      type="button"
                      className="av-btn-copy-mantra"
                      onClick={() => handleCopyMantra(isHi ? executedResult.remedies.mantraHi : executedResult.remedies.mantraEn)}
                    >
                      {copiedMantra ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                      <span>{copiedMantra ? (isHi ? 'कॉपी हो गया' : 'Copied') : isHi ? 'कॉपी' : 'Copy'}</span>
                    </button>
                  </div>
                  <p className="av-remedy-text">{isHi ? executedResult.remedies.mantraHi : executedResult.remedies.mantraEn}</p>
                </div>

                <div className="av-remedy-card">
                  <div className="av-remedy-card-head">
                    <Coins size={16} />
                    <strong>{isHi ? 'रत्न परामर्श सावधानी' : 'Gemstone Guidance'}</strong>
                  </div>
                  <p className="av-remedy-text">{isHi ? executedResult.remedies.gemstoneHi : executedResult.remedies.gemstoneEn}</p>
                </div>

                <div className="av-remedy-card">
                  <div className="av-remedy-card-head">
                    <Compass size={16} />
                    <strong>{isHi ? 'रुद्राक्ष' : 'Rudraksha'}</strong>
                  </div>
                  <p className="av-remedy-text">{isHi ? executedResult.remedies.rudrakshaHi : executedResult.remedies.rudrakshaEn}</p>
                </div>

                <div className="av-remedy-card">
                  <div className="av-remedy-card-head">
                    <Layers size={16} />
                    <strong>{isHi ? 'यंत्र व दिशा' : 'Yantra Placement'}</strong>
                  </div>
                  <p className="av-remedy-text">{isHi ? executedResult.remedies.yantraHi : executedResult.remedies.yantraEn}</p>
                </div>

                <div className="av-remedy-card">
                  <div className="av-remedy-card-head">
                    <Award size={16} />
                    <strong>{isHi ? 'दान व सेवा' : 'Charity (Daana)'}</strong>
                  </div>
                  <p className="av-remedy-text">{isHi ? executedResult.remedies.charityHi : executedResult.remedies.charityEn}</p>
                </div>

                <div className="av-remedy-card">
                  <div className="av-remedy-card-head">
                    <Calendar size={16} />
                    <strong>{isHi ? 'व्रत व नियम' : 'Observance & Recitation'}</strong>
                  </div>
                  <p className="av-remedy-text">{isHi ? executedResult.remedies.observanceHi : executedResult.remedies.observanceEn}</p>
                </div>
              </div>
            </div>

            {/* Auditable Reasoning Log */}
            <div className="av-telemetry-section">
              <button
                type="button"
                className="av-telemetry-toggle-btn"
                onClick={() => setShowTelemetryDrawer((prev) => !prev)}
              >
                <div className="av-telemetry-btn-left">
                  <Terminal size={15} />
                  <span>{isHi ? 'ज्योतिषीय प्रमाण व गणना विवरण (Evidence Trail)' : 'Calculation Evidence & Synthesis Trail'}</span>
                </div>
                {showTelemetryDrawer ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {showTelemetryDrawer && (
                <div className="av-telemetry-drawer-content">
                  {executedResult.diagnosticAuditTrail.map((logLine, idx) => (
                    <div key={idx} className="av-telemetry-log-item">
                      <span className="av-log-dot">›</span>
                      <code>{logLine}</code>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RESULT 2: 4-Chart Pure Natal & Gochar Console */}
          <div className="av-oracle-section">
            <div className="av-oracle-section-head" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  className="av-step-badge"
                  style={{ background: 'linear-gradient(135deg, #059669, #047857)', width: 'auto', padding: '0 10px', borderRadius: '999px', fontSize: '12px' }}
                >
                  {isHi ? 'परिणाम 2' : 'Result 2'}
                </span>
                <div>
                  <h3 className="av-oracle-step-title">
                    {isHi ? 'परिणाम 2: एकीकृत 4-चक्र जन्म एवं गोचर दर्शन' : 'Result 2: Integrated 4-Chart Natal & Gochar View'}
                  </h3>
                  <p className="av-oracle-step-desc">
                    {isHi
                      ? 'D-1 लग्न, प्रासंगिक वर्ग कुंडली, चंद्र लग्न एवं चयनित तिथि का गोचर एक ही स्क्रीन पर:'
                      : 'D-1 Natal Lagna, Domain Varga, Chandra Lagna (Moon Chart), and Target-Date Gochar side-by-side:'}
                  </p>
                </div>
              </div>

              <div className="av-chart-controls-strip">
                <label className="av-control-label">
                  <span>{isHi ? 'शैली:' : 'Style:'}</span>
                  <select
                    aria-label="Chart Style"
                    className="av-select-xs"
                    value={chartStyle}
                    onChange={(e) => setChartStyle(e.target.value as ChartStyle)}
                  >
                    <option value="north">{isHi ? 'उत्तर भारतीय' : 'North Indian'}</option>
                    <option value="south">{isHi ? 'दक्षिण भारतीय' : 'South Indian'}</option>
                    <option value="east">{isHi ? 'पूर्वी भारतीय' : 'East Indian'}</option>
                  </select>
                </label>

                <label className="av-control-label">
                  <span>{isHi ? 'वर्ग चक्र:' : 'Varga:'}</span>
                  <select
                    aria-label="Divisional Varga"
                    className="av-select-xs"
                    value={selectedVargaId}
                    onChange={(e) => setSelectedVargaId(e.target.value as DivisionalChartId)}
                  >
                    {DIVISIONAL_META.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.id} · {m.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="av-4chart-grid">
              <div className="av-pane-card av-oracle-chart-card">
                <div className="av-pane-header">
                  <div className="av-pane-title">1. {isHi ? 'जन्म कुंडली (D-1 लग्न)' : 'D-1 Natal Lagna'}</div>
                  <span className="av-pill-sub">{formatDateDmy(chart.input.date)}</span>
                </div>
                <div className="av-pane-chart-wrap">
                  <VedicChartSvg
                    title={chart.input.name}
                    subtitle={`${trSign(chart.ascendant.signIndex, lang)} ${chart.ascendant.dms}`}
                    style={chartStyle}
                    lagnaSignIndex={chart.ascendant.signIndex}
                    items={buildChartBadges(chart, lang, true)}
                    centerLabel="D-1 NATAL"
                    compact
                  />
                </div>
              </div>

              <div className="av-pane-card av-oracle-chart-card">
                <div className="av-pane-header">
                  <div className="av-pane-title">
                    2. {selectedVargaId} · {DIVISIONAL_META.find((m) => m.id === selectedVargaId)?.name || activeDomainForCharts.vargaId}
                  </div>
                  <span className="av-pill-sub">{isHi ? 'विषय वर्ग चक्र' : 'Domain Varga'}</span>
                </div>
                <div className="av-pane-chart-wrap">
                  <VedicChartSvg
                    title={`${selectedVargaId} · ${chart.input.name}`}
                    subtitle={DIVISIONAL_META.find((m) => m.id === selectedVargaId)?.signification}
                    style={chartStyle}
                    lagnaSignIndex={chart.divisionalCharts[selectedVargaId]?.lagnaSignIndex ?? 0}
                    items={buildVargaBadges(chart, selectedVargaId, lang, true)}
                    centerLabel={selectedVargaId}
                    compact
                  />
                </div>
              </div>

              <div className="av-pane-card av-oracle-chart-card">
                <div className="av-pane-header">
                  <div className="av-pane-title">3. {isHi ? 'चंद्र कुंडली (Chandra Lagna)' : 'Chandra Lagna (Moon Chart)'}</div>
                  <span className="av-pill-sub">{trSign(moonSignIndex, lang)}</span>
                </div>
                <div className="av-pane-chart-wrap">
                  <VedicChartSvg
                    title={isHi ? 'चंद्र लग्न चक्र' : 'Chandra Lagna'}
                    subtitle={`${trSign(moonSignIndex, lang)} ${moonBody?.dms || ''}`}
                    style={chartStyle}
                    lagnaSignIndex={moonSignIndex}
                    items={buildChartBadges(chart, lang, true)}
                    centerLabel="CHANDRA"
                    compact
                  />
                </div>
              </div>

              <div className="av-pane-card av-oracle-chart-card">
                <div className="av-pane-header">
                  <div className="av-pane-title">4. {isHi ? 'गोचर चक्र (Gochara)' : 'Gochara Transit Chart'}</div>
                  <span className="av-pill-sub">{executedResult.targetDateDmy}</span>
                </div>
                <div className="av-pane-chart-wrap">
                  <VedicChartSvg
                    title={isHi ? 'गोचर स्थिति' : 'Gochar Transits'}
                    subtitle={`${trSign(gocharaChart.ascendant.signIndex, lang)} (${executedResult.targetDateDmy})`}
                    style={chartStyle}
                    lagnaSignIndex={chart.ascendant.signIndex}
                    items={buildChartBadges(gocharaChart, lang, true)}
                    centerLabel="GOCHARA"
                    compact
                  />
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
