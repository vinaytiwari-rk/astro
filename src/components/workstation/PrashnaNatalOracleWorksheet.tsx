import React, { useMemo, useState, useEffect } from 'react';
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
  RotateCcw,
  ShieldAlert,
  Compass,
  Flame,
  User,
  Calendar,
  Layers,
  HelpCircle,
  Cpu,
  Terminal,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Zap,
  Users,
  UserCheck,
  Handshake,
  PawPrint,
  KeyRound,
  Brain,
  Filter,
  Search,
} from 'lucide-react';
import { calculateChart } from '../../astro/calculator';
import { DIVISIONAL_META, HINDI_PLANETS, HINDI_SIGNS, SIGNS } from '../../astro/constants';
import {
  DIAGNOSTIC_DOMAINS,
  DIAGNOSTIC_CATEGORIES,
  evaluatePrashnaNatalSynthesis,
  type DiagnosticDomainId,
  type DiagnosticDomainCategory,
  type DomainMeta,
  type DualChartDiagnosisResult,
} from '../../astro/predictions/prashnaNatalOracleEngine';
import type { BirthInput, CalcSettings, ChartData, ChartStyle, DivisionalChartId } from '../../astro/types';
import { getLocalTodayIso } from '../../astro/time';
import { trPlanetShort, trSign, type AppLanguage } from '../../i18n/translations';
import { VedicChartSvg, type ChartBadgeItem } from '../VedicChartSvg';
import { buildVargaBadges } from './AvChartPaneWidget';

interface PrashnaNatalOracleWorksheetProps {
  chart: ChartData;
  profiles: BirthInput[];
  settings: CalcSettings;
  lang: AppLanguage;
  onAddAndLoadProfile: (input: BirthInput) => void;
  onSelectProfile?: (profile: BirthInput) => void;
}

// Icon mapper for 23 diagnostic domains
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

export const PrashnaNatalOracleWorksheet: React.FC<PrashnaNatalOracleWorksheetProps> = ({
  chart,
  profiles,
  settings,
  lang,
  onAddAndLoadProfile,
  onSelectProfile,
}) => {
  const isHi = lang === 'hi';

  // 1. Active Domain State (defaults to Childbirth & Progeny)
  const [selectedDomainId, setSelectedDomainId] = useState<DiagnosticDomainId>('childbirth');
  const [selectedCategory, setSelectedCategory] = useState<'all' | DiagnosticDomainCategory>('all');
  const [domainSearchQuery, setDomainSearchQuery] = useState('');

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

  // 2. Query State
  const [userQuery, setUserQuery] = useState<string>(() => currentDomain.sampleQuestions[0].hi);
  const [copiedMantra, setCopiedMantra] = useState(false);
  const [showTelemetryDrawer, setShowTelemetryDrawer] = useState(false);

  // 3. Live Prashna Parameters (defaults to current system time and native's place)
  const [prashnaDate, setPrashnaDate] = useState<string>(() => getLocalTodayIso(chart.input.timezone));
  const [prashnaTime, setPrashnaTime] = useState<string>(() => {
    const d = new Date();
    return [
      String(d.getHours()).padStart(2, '0'),
      String(d.getMinutes()).padStart(2, '0'),
      String(d.getSeconds()).padStart(2, '0'),
    ].join(':');
  });
  const [prashnaPlace, setPrashnaPlace] = useState<string>(chart.input.city || 'New Delhi');
  const [prashnaLat, setPrashnaLat] = useState<number>(chart.input.latitude ?? 28.6139);
  const [prashnaLng, setPrashnaLng] = useState<number>(chart.input.longitude ?? 77.209);

  // 4. Chart Visualization Display Style
  const [chartStyle, setChartStyle] = useState<ChartStyle>(settings.chartStyle || 'north');
  const [selectedVargaId, setSelectedVargaId] = useState<DivisionalChartId>(currentDomain.vargaId);

  // 5. Dynamic Engine Processing Lifecycle States
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [processingStage, setProcessingStage] = useState<number>(4);
  const [executedResult, setExecutedResult] = useState<DualChartDiagnosisResult | null>(null);

  // Sync Prashna Time to "Now"
  const handleSyncToNow = () => {
    const d = new Date();
    setPrashnaDate(getLocalTodayIso(chart.input.timezone, d));
    setPrashnaTime(
      [
        String(d.getHours()).padStart(2, '0'),
        String(d.getMinutes()).padStart(2, '0'),
        String(d.getSeconds()).padStart(2, '0'),
      ].join(':')
    );
  };

  // 6. Compute Live Prashna Chart (Horary Chart)
  const prashnaChart = useMemo(() => {
    const prashnaInput: BirthInput = {
      id: 'live-prashna-chart',
      name: `Prashna: ${userQuery.slice(0, 30) || currentDomain.labelEn}`,
      date: prashnaDate,
      time: prashnaTime,
      city: prashnaPlace,
      latitude: prashnaLat,
      longitude: prashnaLng,
      timezone: chart.input.timezone || 'Asia/Kolkata',
      utcOffsetMinutes: chart.input.utcOffsetMinutes ?? 330,
    };
    try {
      return calculateChart(prashnaInput, settings);
    } catch (e) {
      console.error('Failed to compute prashna chart, falling back to natal:', e);
      return chart;
    }
  }, [prashnaDate, prashnaTime, prashnaPlace, prashnaLat, prashnaLng, userQuery, currentDomain, settings, chart]);

  // 7. Compute Live Gochara (Transit Chart)
  const gocharaChart = useMemo(() => {
    const now = new Date();
    const transitInput: BirthInput = {
      id: 'live-gochara-chart',
      name: 'Current Transit (Gochara)',
      date: getLocalTodayIso(chart.input.timezone, now),
      time: now.toTimeString().slice(0, 8),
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
  }, [chart, settings]);

  // Execute Dynamic Mathematical Synthesis with Real-Time Engine Ticker
  const runDiagnosticExecution = (overrideDomainId?: DiagnosticDomainId, overrideQuery?: string) => {
    const targetDomain = overrideDomainId || selectedDomainId;
    const targetQuery = overrideQuery !== undefined ? overrideQuery : userQuery;

    setIsAnalyzing(true);
    setProcessingStage(1);

    setTimeout(() => {
      setProcessingStage(2);
    }, 180);

    setTimeout(() => {
      setProcessingStage(3);
    }, 420);

    setTimeout(() => {
      setProcessingStage(4);
      const res = evaluatePrashnaNatalSynthesis(chart, prashnaChart, targetDomain, targetQuery);
      setExecutedResult(res);
      setIsAnalyzing(false);
    }, 680);
  };

  // Initial mount computation
  useEffect(() => {
    runDiagnosticExecution(selectedDomainId, userQuery);
  }, []);

  // When domain changes, update query and auto-execute
  const handleDomainChange = (newDomainId: DiagnosticDomainId) => {
    setSelectedDomainId(newDomainId);
    const domainObj = DIAGNOSTIC_DOMAINS.find((d) => d.id === newDomainId) || DIAGNOSTIC_DOMAINS[0];
    setSelectedVargaId(domainObj.vargaId);
    const initialQ = isHi ? domainObj.sampleQuestions[0].hi : domainObj.sampleQuestions[0].en;
    setUserQuery(initialQ);
    runDiagnosticExecution(newDomainId, initialQ);
  };

  const handleCopyMantra = (mantraText: string) => {
    if (!navigator?.clipboard) return;
    navigator.clipboard.writeText(mantraText).then(() => {
      setCopiedMantra(true);
      setTimeout(() => setCopiedMantra(false), 2500);
    });
  };

  const currentResult: DualChartDiagnosisResult = useMemo(() => {
    if (executedResult) return executedResult;
    return evaluatePrashnaNatalSynthesis(chart, prashnaChart, selectedDomainId, userQuery);
  }, [executedResult, chart, prashnaChart, selectedDomainId, userQuery]);

  // Verdict style mapping
  const verdictClass = useMemo(() => {
    switch (currentResult.verdictOutcome) {
      case 'Direct Success':
        return 'av-badge-success';
      case 'Favorable with Effort':
        return 'av-badge-info';
      case 'Delayed Fruition':
        return 'av-badge-warning';
      case 'Challenging / Obstacles':
      default:
        return 'av-badge-danger';
    }
  }, [currentResult.verdictOutcome]);

  return (
    <div className="av-ws-stack av-oracle-container">
      {/* Top Banner: Native Profile & Dual Engine Status */}
      <div className="av-oracle-header-strip">
        <div className="av-oracle-profile-info">
          <div className="av-oracle-tag">
            <User size={14} />
            <span>{isHi ? 'जातक जन्म विवरण:' : 'Active Native:'}</span>
          </div>
          <strong>{chart.input.name}</strong>
          <span className="av-oracle-subtext">
            {chart.input.date} {chart.input.time} ({chart.input.city}) · {isHi ? 'लग्न:' : 'Asc:'}{' '}
            {trSign(chart.ascendant.signIndex, lang)} ({chart.ascendant.dms}) · {isHi ? 'चंद्र:' : 'Moon:'}{' '}
            {trSign(chart.planets.find((p) => p.id === 'Moon')?.signIndex ?? 0, lang)}
          </span>
        </div>

        <div className="av-oracle-prashna-controls">
          <div className="av-oracle-tag">
            <Clock size={14} />
            <span>{isHi ? 'तात्कालिक प्रश्न काल:' : 'Prashna Moment:'}</span>
          </div>
          <input
            type="date"
            aria-label="Prashna Date"
            className="av-input-xs"
            value={prashnaDate}
            onChange={(e) => setPrashnaDate(e.target.value)}
          />
          <input
            type="time"
            step="1"
            aria-label="Prashna Time"
            className="av-input-xs"
            value={prashnaTime}
            onChange={(e) => setPrashnaTime(e.target.value)}
          />
          <button
            type="button"
            className="av-btn-compact av-btn-sync"
            onClick={handleSyncToNow}
            title={isHi ? 'वर्तमान समय सेट करें' : 'Set to current live moment'}
          >
            <RotateCcw size={12} />
            <span>{isHi ? 'अभी (Now)' : 'Now'}</span>
          </button>
        </div>
      </div>

      {/* Step 1: Problem Domain Classification (समस्या क्षेत्र वर्गीकरण) */}
      <div className="av-oracle-section">
        <div className="av-oracle-section-head">
          <span className="av-step-badge">1</span>
          <div>
            <h3 className="av-oracle-step-title">
              {isHi ? 'समस्या का क्षेत्र चुनें (Problem Domain Classification — 23 Classical Vedic Domains)' : 'Step 1: Select Problem Domain (23 Domains)'}
            </h3>
            <p className="av-oracle-step-desc">
              {isHi
                ? 'जिस विषय से संबंधित जातक का प्रश्न है, उस श्रेणी व भाव का चयन करें (माता-पिता, सहोदर, साझेदारी, पशु, चोरी, लापता व्यक्ति, भय-भ्रम, नज़र दोष आदि):'
                : 'Select the life area or subject category corresponding to the querent’s problem (parents, siblings, partnership, pets, theft, missing person, fear/anxiety, evil eye, etc.):'}
            </p>
          </div>
        </div>

        {/* Category Filter Pills & Quick Search */}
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
            {DIAGNOSTIC_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`av-cat-pill ${isActive ? 'is-active' : ''}`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  <span>{isHi ? cat.labelHi : cat.labelEn}</span>
                  <span className="av-cat-pill-count">{categoryCounts[cat.id] || 0}</span>
                </button>
              );
            })}
          </div>

          <div className="av-domain-search-wrap">
            <Search size={13} className="av-domain-search-icon" />
            <input
              type="text"
              className="av-domain-search-input"
              value={domainSearchQuery}
              onChange={(e) => setDomainSearchQuery(e.target.value)}
              placeholder={isHi ? 'खोजें (जैसे: माता, चोरी, भय, पशु, H7)...' : 'Filter domains (e.g. theft, parents, fear)...'}
            />
            {domainSearchQuery && (
              <button
                type="button"
                className="av-domain-search-clear"
                onClick={() => setDomainSearchQuery('')}
                title="Clear filter"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* 23 Problem Domain Grid */}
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

        {filteredDomains.length === 0 && (
          <div className="av-no-domains-alert">
            <AlertTriangle size={16} />
            <span>
              {isHi
                ? 'इस फ़िल्टर से कोई समस्या क्षेत्र मेल नहीं खाया। सभी 23 विषय देखने हेतु "सभी विषय" पर क्लिक करें।'
                : 'No problem domains matched your filter. Click "All Domains" to view all 23 available domains.'}
            </span>
            <button
              type="button"
              className="av-btn-link-xs"
              onClick={() => {
                setSelectedCategory('all');
                setDomainSearchQuery('');
              }}
            >
              {isHi ? 'फ़िल्टर हटाएं (Show All)' : 'Clear Filters'}
            </button>
          </div>
        )}
      </div>

      {/* Step 2: Query Entry & Dynamic Execution Trigger */}
      <div className="av-oracle-section">
        <div className="av-oracle-section-head">
          <span className="av-step-badge">2</span>
          <div>
            <h3 className="av-oracle-step-title">
              {isHi ? 'प्रश्न प्रविष्टि व समन्वित विश्लेषण (Astrologer Query Prompt & Analysis Engine)' : 'Step 2: Enter Query & Run Engine'}
            </h3>
            <p className="av-oracle-step-desc">
              {isHi
                ? 'विशिष्ट प्रश्न टाइप करें अथवा त्वरित शास्त्रीय प्रश्न चुनकर "समन्वित निदान करें" बटन दबाएं:'
                : 'Enter your natural language question or pick a suggested query, then click Execute Diagnosis:'}
            </p>
          </div>
        </div>

        <div className="av-query-box">
          <div className="av-query-input-wrap">
            <input
              type="text"
              className="av-query-input"
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              placeholder={isHi ? 'जैसे: इस जातक को पहली संतान कब होगी?' : 'e.g. When will the native have their first child?'}
              onKeyDown={(e) => {
                if (e.key === 'Enter') runDiagnosticExecution();
              }}
            />
            <button
              type="button"
              className="av-btn-execute"
              onClick={() => runDiagnosticExecution()}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? (
                <RotateCcw size={16} className="av-spin" />
              ) : (
                <Zap size={16} />
              )}
              <span>{isAnalyzing ? (isHi ? 'विश्लेषण जारी है...' : 'Analyzing Charts...') : (isHi ? '⚡ समन्वित निदान करें' : '⚡ Execute Diagnosis')}</span>
            </button>
          </div>

          <div className="av-suggested-pills-wrap">
            <span className="av-suggested-label">
              <HelpCircle size={13} />
              {isHi ? 'त्वरित प्रश्न:' : 'Suggested Questions:'}
            </span>
            <div className="av-suggested-pills">
              {currentDomain.sampleQuestions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="av-pill-btn"
                  onClick={() => {
                    const nextQ = isHi ? q.hi : q.en;
                    setUserQuery(nextQ);
                    runDiagnosticExecution(selectedDomainId, nextQ);
                  }}
                >
                  {isHi ? q.hi : q.en}
                </button>
              ))}
            </div>
          </div>

          {/* Active Mathematical Diagnostic Execution Telemetry Bar */}
          {isAnalyzing && (
            <div className="av-engine-processing-banner">
              <div className="av-engine-stage-indicator">
                <Cpu size={16} className="av-spin" />
                <span className="av-engine-stage-text">
                  {processingStage === 1 && (isHi ? 'चरण 1/4: प्रश्न तात्कालिक साधन: लग्न, लग्नेश, कार्येश एवं ताजिक दीप्तांश गणना...' : 'Stage 1/4: Horary Mechanics: Computing Lagnesha, Karyesha & Tajika Deeptamshas...')}
                  {processingStage === 2 && (isHi ? `चरण 2/4: जन्म कुंडली भाव परीक्षण: H${currentDomain.primaryHouse} ग्रह स्थिति, दृष्टि, अष्टकवर्ग एवं बीज/क्षेत्र स्फुट...` : `Stage 2/4: Natal Bhava Audit: Scanning H${currentDomain.primaryHouse} Occupants, Drishti, SAV Bindus & Sphutas...`)}
                  {processingStage === 3 && (isHi ? `चरण 3/4: वर्ग चक्र व दशा समन्वय: ${selectedVargaId} चक्र एवं विंशोत्तरी दशा चक्र विश्लेषण...` : `Stage 3/4: Harmonic Synthesis: Correlating ${selectedVargaId} Varga & Vimshottari Timeline...`)}
                  {processingStage === 4 && (isHi ? 'चरण 4/4: शास्त्रीय परिहार व फलित निर्माण: मुख्य पीड़ित ग्रह हेतु विशिष्ट वैदिक उपाय व समय निर्धारण...' : 'Stage 4/4: Remedial Formulation: Synthesizing Tailored Vedic Prescriptions & Timing Window...')}
                </span>
              </div>
              <div className="av-engine-progress-bar">
                <div
                  className="av-engine-progress-fill"
                  style={{ width: `${processingStage * 25}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Step 3: Synthesis Results Console (निदान व समाधान परिणाम) */}
      <div className="av-oracle-section">
        <div className="av-oracle-section-head">
          <span className="av-step-badge">3</span>
          <div>
            <h3 className="av-oracle-step-title">
              {isHi ? 'समन्वित फलित व वैदिक समाधान (Diagnosis & Remedial Resolutions)' : 'Step 3: Synthesis Verdict & Prescriptions'}
            </h3>
            <p className="av-oracle-step-desc">
              {isHi
                ? 'जन्म कुंडली + प्रश्न कुंडली + वर्ग चक्र + गोचर का एकीकृत तात्कालिक व तार्किक विश्लेषण:'
                : 'Unified deductive diagnosis combining Natal, Horary, Divisional Varga, and Planetary Transits:'}
            </p>
          </div>
        </div>

        {/* Executive Verdict Banner */}
        <div className="av-verdict-card">
          <div className="av-verdict-top">
            <div className="av-verdict-left">
              <span className={`av-verdict-badge ${verdictClass}`}>
                {isHi ? currentResult.verdictOutcomeHi : currentResult.verdictOutcome}
              </span>
              <div className="av-confidence-meter">
                <span className="av-confidence-label">{isHi ? 'समन्वय शुद्धता:' : 'Confidence:'}</span>
                <div className="av-confidence-bar-bg">
                  <div
                    className="av-confidence-bar-fill"
                    style={{ width: `${currentResult.confidenceScore}%` }}
                  />
                </div>
                <strong>{currentResult.confidenceScore}%</strong>
              </div>
            </div>

            <div className="av-timing-window-callout">
              <Clock size={18} className="av-timing-icon" />
              <div>
                <div className="av-timing-title">{isHi ? 'संभावित फल प्राप्ति काल (Timing Window):' : 'Fulfillment Timing Window:'}</div>
                <div className="av-timing-value">
                  {isHi ? currentResult.estimatedTimingHi : currentResult.estimatedTiming}
                </div>
              </div>
            </div>
          </div>

          <p className="av-verdict-summary">
            {isHi ? currentResult.executiveSummaryHi : currentResult.executiveSummaryEn}
          </p>
        </div>

        {/* Dynamic Astrological Evidence & Mathematical Deck */}
        <div className="av-dynamic-evidence-deck">
          {/* Card A: Primary Afflicted Graha */}
          <div className="av-evidence-card av-card-affliction">
            <div className="av-ev-card-head">
              <ShieldAlert size={16} className="av-icon-danger" />
              <strong>{isHi ? 'मुख्य बाधक ग्रह (Targeted Affliction)' : 'Primary Afflicted Graha'}</strong>
              <span className="av-afflicted-badge">{currentResult.primaryAfflictedGraha.nameHi}</span>
            </div>
            <p className="av-ev-card-text">
              {isHi ? currentResult.primaryAfflictedGraha.reasonHi : currentResult.primaryAfflictedGraha.reasonEn}
            </p>
          </div>

          {/* Card B: House Occupants & Drishti */}
          <div className="av-evidence-card">
            <div className="av-ev-card-head">
              <Layers size={16} />
              <strong>{isHi ? `भाव ${currentDomain.primaryHouse} स्थिति व दृष्टि` : `H${currentDomain.primaryHouse} Occupants & Aspects`}</strong>
              <span className="av-sav-badge">SAV: {currentResult.ashtakavargaBindus} bindus</span>
            </div>
            <div className="av-ev-details-grid">
              <div>
                <span className="av-ev-sublabel">{isHi ? 'स्थित ग्रह:' : 'Occupants:'}</span>
                <div className="av-ev-chips-wrap">
                  {currentResult.houseOccupants.length > 0 ? (
                    currentResult.houseOccupants.map((o) => (
                      <span key={o.id} className="av-graha-chip">
                        {o.nameHi} ({o.degree.toFixed(1)}°, {o.dignity})
                      </span>
                    ))
                  ) : (
                    <span className="av-subtle-empty">{isHi ? 'रिक्त भाव (कोई ग्रह नहीं)' : 'Vacant House'}</span>
                  )}
                </div>
              </div>

              <div>
                <span className="av-ev-sublabel">{isHi ? 'पड़ने वाली दृष्टियां:' : 'Aspects Cast:'}</span>
                <div className="av-ev-chips-wrap">
                  {currentResult.houseAspects.length > 0 ? (
                    currentResult.houseAspects.map((a, i) => (
                      <span key={i} className={`av-graha-chip ${a.isMalefic ? 'is-malefic' : 'is-benefic'}`}>
                        {a.nameHi} (भाव {a.fromHouse} से)
                      </span>
                    ))
                  ) : (
                    <span className="av-subtle-empty">{isHi ? 'कोई प्रत्यक्ष दृष्टि नहीं' : 'No Direct Aspects'}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Card C: Special Beeja / Kshetra Sphuta (for Progeny) */}
          {currentResult.beejaKshetraInfo && (
            <div className="av-evidence-card av-card-sphuta">
              <div className="av-ev-card-head">
                <Compass size={16} />
                <strong>{currentResult.beejaKshetraInfo.sphutaName}</strong>
                <span className={`av-fertility-badge ${currentResult.beejaKshetraInfo.isFertile ? 'is-fertile' : 'is-blemished'}`}>
                  {currentResult.beejaKshetraInfo.isFertile ? (isHi ? 'गर्भधारण समर्थ' : 'Fertile') : isHi ? 'संवेदनशील / दोष' : 'Afflicted'}
                </span>
              </div>
              <p className="av-ev-card-text">
                {isHi ? currentResult.beejaKshetraInfo.verdictHi : currentResult.beejaKshetraInfo.verdictEn}
              </p>
            </div>
          )}
        </div>

        {/* Root Cause & Obstacle Analysis Box */}
        <div className="av-root-cause-box">
          <div className="av-box-head">
            <AlertTriangle size={18} className="av-icon-danger" />
            <h4 className="av-box-title">
              {isHi ? 'तार्किक ज्योतिषीय कारण विश्लेषण (Deductive Root Cause Analysis)' : 'Astrological Root Cause & Obstacle Analysis'}
            </h4>
          </div>
          <p className="av-box-text">
            {isHi ? currentResult.rootCauseAnalysisHi : currentResult.rootCauseAnalysisEn}
          </p>

          <div className="av-obstruction-list">
            {(isHi ? currentResult.obstructionFactorsHi : currentResult.obstructionFactorsEn).map((factor, i) => (
              <div key={i} className="av-obstruction-item">
                <AlertTriangle size={14} className="av-icon-warning" />
                <span>{factor}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Vedic Remedial Prescriptions Grid (Targeted to the exact afflicted graha) */}
        <div className="av-remedies-container">
          <div className="av-remedies-head">
            <Flame size={18} className="av-icon-flame" />
            <h4 className="av-box-title">
              {isHi
                ? `लक्षित वैदिक उपाय व शांति विधान (${currentResult.primaryAfflictedGraha.nameHi} शांति हेतु)`
                : `Targeted Authentic Vedic Remedies (Pacifying ${currentResult.primaryAfflictedGraha.id})`}
            </h4>
          </div>

          <div className="av-remedies-grid">
            {/* 1. Mantra */}
            <div className="av-remedy-card">
              <div className="av-remedy-card-head">
                <Sparkles size={16} />
                <strong>{isHi ? 'विशिष्ट वैदिक मंत्र अनुष्ठान' : 'Vedic Mantra Japa'}</strong>
                <button
                  type="button"
                  className="av-btn-copy-mantra"
                  onClick={() =>
                    handleCopyMantra(
                      isHi ? currentResult.remedies.mantraHi : currentResult.remedies.mantraEn
                    )
                  }
                  title={isHi ? 'मंत्र कॉपी करें' : 'Copy Mantra'}
                >
                  {copiedMantra ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                  <span>{copiedMantra ? (isHi ? 'कॉपी हो गया' : 'Copied') : isHi ? 'कॉपी' : 'Copy'}</span>
                </button>
              </div>
              <p className="av-remedy-text">
                {isHi ? currentResult.remedies.mantraHi : currentResult.remedies.mantraEn}
              </p>
            </div>

            {/* 2. Gemstone */}
            <div className="av-remedy-card">
              <div className="av-remedy-card-head">
                <Coins size={16} />
                <strong>{isHi ? 'रत्न / धातु निर्धारण' : 'Prescribed Gemstone / Ring'}</strong>
              </div>
              <p className="av-remedy-text">
                {isHi ? currentResult.remedies.gemstoneHi : currentResult.remedies.gemstoneEn}
              </p>
            </div>

            {/* 3. Rudraksha */}
            <div className="av-remedy-card">
              <div className="av-remedy-card-head">
                <Compass size={16} />
                <strong>{isHi ? 'रुद्राक्ष कवच' : 'Sacred Rudraksha'}</strong>
              </div>
              <p className="av-remedy-text">
                {isHi ? currentResult.remedies.rudrakshaHi : currentResult.remedies.rudrakshaEn}
              </p>
            </div>

            {/* 4. Yantra */}
            <div className="av-remedy-card">
              <div className="av-remedy-card-head">
                <Layers size={16} />
                <strong>{isHi ? 'यंत्र स्थापना व दिशा' : 'Yantra Pratistha'}</strong>
              </div>
              <p className="av-remedy-text">
                {isHi ? currentResult.remedies.yantraHi : currentResult.remedies.yantraEn}
              </p>
            </div>

            {/* 5. Daana / Charity */}
            <div className="av-remedy-card">
              <div className="av-remedy-card-head">
                <Award size={16} />
                <strong>{isHi ? 'दान व सेवा संकल्प' : 'Daana (Sacred Charity)'}</strong>
              </div>
              <p className="av-remedy-text">
                {isHi ? currentResult.remedies.charityHi : currentResult.remedies.charityEn}
              </p>
            </div>

            {/* 6. Vrata & Observance */}
            <div className="av-remedy-card">
              <div className="av-remedy-card-head">
                <Calendar size={16} />
                <strong>{isHi ? 'व्रत, उपवास व स्तोत्र' : 'Vrata & Holy Recitation'}</strong>
              </div>
              <p className="av-remedy-text">
                {isHi ? currentResult.remedies.observanceHi : currentResult.remedies.observanceEn}
              </p>
            </div>
          </div>
        </div>

        {/* Expandable Live Computational Telemetry & Mathematical Audit Log */}
        <div className="av-telemetry-section">
          <button
            type="button"
            className="av-telemetry-toggle-btn"
            onClick={() => setShowTelemetryDrawer((prev) => !prev)}
          >
            <div className="av-telemetry-btn-left">
              <Terminal size={15} />
              <span>{isHi ? 'लाइव गणितीय गणना व प्रमाण लॉग (Diagnostic Mathematical Audit Trail)' : 'Live Computational Telemetry & Mathematical Audit Trail'}</span>
            </div>
            {showTelemetryDrawer ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showTelemetryDrawer && (
            <div className="av-telemetry-drawer-content">
              {currentResult.diagnosticAuditTrail.map((logLine, idx) => (
                <div key={idx} className="av-telemetry-log-item">
                  <span className="av-log-dot">›</span>
                  <code>{logLine}</code>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Step 4: 4-Chart Integrated Visual Console (एकीकृत 4-चक्र दर्शन) */}
      <div className="av-oracle-section">
        <div className="av-oracle-section-head" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="av-step-badge">4</span>
            <div>
              <h3 className="av-oracle-step-title">
                {isHi
                  ? 'एकीकृत 4-चक्र अवलोकन (4-Chart Integrated Visual Console)'
                  : 'Step 4: All-in-One 4-Chart Visual Console'}
              </h3>
              <p className="av-oracle-step-desc">
                {isHi
                  ? 'किसी अन्य पृष्ठ पर जाने की आवश्यकता नहीं — प्रश्न चक्र, जन्म कुंडली, प्रासंगिक वर्ग चक्र एवं गोचर एक ही स्थान पर:'
                  : 'Zero context switching: Horary, Natal, Domain Varga, and Live Transits rendered side-by-side:'}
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
          {/* Chart 1: Prashna Kundali (Horary D1) */}
          <div className="av-pane-card av-oracle-chart-card">
            <div className="av-pane-header">
              <div className="av-pane-title">
                1. {isHi ? 'प्रश्न कुंडली (तात्कालिक होरा)' : 'Prashna Kundali (Horary D1)'}
              </div>
              <span className="av-pill-sub">
                {prashnaDate} {prashnaTime}
              </span>
            </div>
            <div className="av-pane-chart-wrap">
              <VedicChartSvg
                title={isHi ? 'प्रश्न कुंडली' : 'Prashna Kundali'}
                subtitle={`${trSign(prashnaChart.ascendant.signIndex, lang)} ${prashnaChart.ascendant.dms}`}
                style={chartStyle}
                lagnaSignIndex={prashnaChart.ascendant.signIndex}
                items={buildChartBadges(prashnaChart, lang, true)}
                centerLabel="PRASHNA"
                compact
              />
            </div>
          </div>

          {/* Chart 2: Natal Kundali (Janma D1) */}
          <div className="av-pane-card av-oracle-chart-card">
            <div className="av-pane-header">
              <div className="av-pane-title">
                2. {isHi ? 'जातक जन्म कुंडली (D-1 लग्न)' : 'Natal Kundali (Janma D1)'}
              </div>
              <span className="av-pill-sub">{chart.input.name}</span>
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

          {/* Chart 3: Domain Divisional Varga Chart (e.g. D7, D10, D9, D6, D24, D4) */}
          <div className="av-pane-card av-oracle-chart-card">
            <div className="av-pane-header">
              <div className="av-pane-title">
                3. {selectedVargaId} ·{' '}
                {DIVISIONAL_META.find((m) => m.id === selectedVargaId)?.name || selectedVargaId}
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

          {/* Chart 4: Current Transit Chart (Gochara D1) */}
          <div className="av-pane-card av-oracle-chart-card">
            <div className="av-pane-header">
              <div className="av-pane-title">
                4. {isHi ? 'गोचर चक्र (वर्तमान ग्रह स्थिति)' : 'Gochara Chart (Live Transits)'}
              </div>
              <span className="av-pill-sub">{getLocalTodayIso(chart.input.timezone)}</span>
            </div>
            <div className="av-pane-chart-wrap">
              <VedicChartSvg
                title={isHi ? 'वर्तमान गोचर' : 'Current Transit'}
                subtitle={`${trSign(gocharaChart.ascendant.signIndex, lang)} ${gocharaChart.ascendant.dms}`}
                style={chartStyle}
                lagnaSignIndex={gocharaChart.ascendant.signIndex}
                items={buildChartBadges(gocharaChart, lang, true)}
                centerLabel="GOCHARA"
                compact
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
