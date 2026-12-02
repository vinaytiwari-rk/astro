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
  Zap,
  Users,
  UserCheck,
  Handshake,
  PawPrint,
  KeyRound,
  Brain,
  Printer,
  RotateCcw,
  Search,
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

export const PrashnaNatalOracleWorksheet: React.FC<PrashnaNatalOracleWorksheetProps> = ({
  chart,
  settings,
  lang,
}) => {
  const isHi = lang === 'hi';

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

  const [userQuery, setUserQuery] = useState<string>(() =>
    isHi ? DIAGNOSTIC_DOMAINS[0].sampleQuestions[0].hi : DIAGNOSTIC_DOMAINS[0].sampleQuestions[0].en
  );
  const [copiedMantra, setCopiedMantra] = useState(false);
  const [showTelemetryDrawer, setShowTelemetryDrawer] = useState(false);

  // Target Date for Dasha & Gochar Analysis (DD-MM-YYYY input backed by ISO)
  const [targetDateIso, setTargetDateIso] = useState<string>(() => getLocalTodayIso(chart.input.timezone));

  const [chartStyle, setChartStyle] = useState<ChartStyle>(settings.chartStyle || 'north');
  const [selectedVargaId, setSelectedVargaId] = useState<DivisionalChartId>(currentDomain.vargaId);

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

  const currentResult: NatalIntegratedDiagnosisResult = useMemo(
    () =>
      evaluateNatalIntegratedOracle(
        chart,
        selectedDomainId,
        userQuery,
        targetDateIso,
        gocharaChart
      ),
    [chart, selectedDomainId, userQuery, targetDateIso, gocharaChart]
  );

  const handleDomainChange = (newDomainId: DiagnosticDomainId) => {
    setSelectedDomainId(newDomainId);
    const domainObj = DIAGNOSTIC_DOMAINS.find((d) => d.id === newDomainId) || DIAGNOSTIC_DOMAINS[0];
    setSelectedVargaId(domainObj.vargaId);
    setUserQuery(isHi ? domainObj.sampleQuestions[0].hi : domainObj.sampleQuestions[0].en);
  };

  const handleCopyMantra = (mantraText: string) => {
    if (!navigator?.clipboard) return;
    navigator.clipboard.writeText(mantraText).then(() => {
      setCopiedMantra(true);
      setTimeout(() => setCopiedMantra(false), 2500);
    });
  };

  const verdictClass = useMemo(() => {
    switch (currentResult.alignment.band) {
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
  }, [currentResult.alignment.band]);

  const moonBody = chart.planets.find((p) => p.id === 'Moon');
  const moonSignIndex = moonBody?.signIndex ?? chart.ascendant.signIndex;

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

      {/* Birth-Time Accuracy Caution Notice */}
      {currentResult.natalSynthesis.birthTimeSensitivity.level !== 'low' && (
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
            padding: '10px 14px',
            borderRadius: '10px',
            background:
              currentResult.natalSynthesis.birthTimeSensitivity.level === 'high'
                ? 'rgba(220, 38, 38, 0.08)'
                : 'rgba(217, 119, 6, 0.08)',
            border:
              currentResult.natalSynthesis.birthTimeSensitivity.level === 'high'
                ? '1px solid rgba(220, 38, 38, 0.28)'
                : '1px solid rgba(217, 119, 6, 0.28)',
            fontSize: '12.5px',
            color: 'var(--text)',
          }}
        >
          <AlertTriangle
            size={17}
            style={{
              color: currentResult.natalSynthesis.birthTimeSensitivity.level === 'high' ? '#dc2626' : '#d97706',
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
                ? currentResult.natalSynthesis.birthTimeSensitivity.noticeHi
                : currentResult.natalSynthesis.birthTimeSensitivity.noticeEn}
            </span>
          </div>
        </div>
      )}

      {/* Step 1: Life Domain Selection */}
      <div className="av-oracle-section">
        <div className="av-oracle-section-head">
          <span className="av-step-badge">1</span>
          <div>
            <h3 className="av-oracle-step-title">
              {isHi ? 'जीवन क्षेत्र चुनें (23 शास्त्रीय विषय)' : 'Step 1: Select Life Analysis Domain (23 Domains)'}
            </h3>
            <p className="av-oracle-step-desc">
              {isHi
                ? 'जन्म कुंडली, संबंधित वर्ग कुंडली, षड्बल, दशा व गोचर का समेकित विश्लेषण करने हेतु विषय चुनें:'
                : 'Select a life domain to synthesize D1, divisional charts, Shadbala, functional lordship, Yogas, Dasha, and Gochar:'}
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

      {/* Step 2: Focus Question */}
      <div className="av-oracle-section">
        <div className="av-oracle-section-head">
          <span className="av-step-badge">2</span>
          <div>
            <h3 className="av-oracle-step-title">
              {isHi ? 'विचारणीय विषय या जिज्ञासा दर्ज करें' : 'Step 2: Focus Question & Live Synthesis'}
            </h3>
            <p className="av-oracle-step-desc">
              {isHi
                ? 'विशिष्ट जिज्ञासा लिखें या नीचे दिए गए प्रश्नों में से चुनें — विश्लेषण तुरंत जन्म कुंडली से अपडेट होगा:'
                : 'Enter a life question or choose a prompt below — analysis updates dynamically from the native’s chart:'}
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
              placeholder={isHi ? 'जैसे: जन्म कुंडली में करियर और पदोन्नति के योग कैसे हैं?' : 'e.g. What does the birth chart show for career progression?'}
            />
          </div>

          <div className="av-suggested-pills-wrap">
            <span className="av-suggested-label">
              <HelpCircle size={13} />
              {isHi ? 'सुझाए गए विषय:' : 'Suggested Topics:'}
            </span>
            <div className="av-suggested-pills">
              {currentDomain.sampleQuestions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="av-pill-btn"
                  onClick={() => setUserQuery(isHi ? q.hi : q.en)}
                >
                  {isHi ? q.hi : q.en}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Step 3: Natal Integrated Synthesis & Evidence */}
      <div className="av-oracle-section">
        <div className="av-oracle-section-head">
          <span className="av-step-badge">3</span>
          <div>
            <h3 className="av-oracle-step-title">
              {isHi ? 'समेकित जन्म कुंडली फलित व तार्किक प्रमाण' : 'Step 3: Natal Chart Integrated Diagnosis & Timing'}
            </h3>
            <p className="av-oracle-step-desc">
              {isHi
                ? `D1 लग्न + ${currentDomain.vargaId} + D9 नवांश + षड्बल + कार्यात्मक प्रकृति + विंशोत्तरी (MD/AD/PD) + ${currentResult.targetDateDmy} गोचर`
                : `Synthesizing D1 + ${currentDomain.vargaId} + D9 + Shadbala + Functional Nature + Vimshottari (MD/AD/PD) + Gochar (${currentResult.targetDateDmy})`}
            </p>
          </div>
        </div>

        {/* Verdict Banner */}
        <div className="av-verdict-card">
          <div className="av-verdict-top">
            <div className="av-verdict-left">
              <span className={`av-verdict-badge ${verdictClass}`}>
                {isHi ? currentResult.alignment.bandHi : currentResult.alignment.bandEn}
              </span>
              <span className="av-sav-badge">
                {isHi
                  ? `सहायक: ${currentResult.supportingFactorsHi.length} · सावधानी: ${currentResult.obstructionFactorsHi.length}`
                  : `Supporting: ${currentResult.supportingFactorsEn.length} · Caution: ${currentResult.obstructionFactorsEn.length}`}
              </span>
            </div>

            <div className="av-timing-window-callout">
              <Clock size={18} className="av-timing-icon" />
              <div>
                <div className="av-timing-title">
                  {isHi ? `सक्रिय दशा एवं गोचर स्थिति (${currentResult.targetDateDmy}):` : `Active Dasha & Gochar Window (${currentResult.targetDateDmy}):`}
                </div>
                <div className="av-timing-value">
                  {isHi ? currentResult.estimatedTimingHi : currentResult.estimatedTimingEn}
                </div>
              </div>
            </div>
          </div>

          <p className="av-verdict-summary">
            {isHi ? currentResult.executiveSummaryHi : currentResult.executiveSummaryEn}
          </p>
        </div>

        {/* Core Mathematical Evidence Deck */}
        <div className="av-dynamic-evidence-deck">
          <div className="av-evidence-card av-card-affliction">
            <div className="av-ev-card-head">
              <ShieldAlert size={16} className="av-icon-danger" />
              <strong>{isHi ? 'प्रमुख विचारणीय ग्रह व कारण' : 'Primary Focus Graha'}</strong>
              <span className="av-afflicted-badge">{currentResult.primaryFocusGraha.nameHi}</span>
            </div>
            <p className="av-ev-card-text">
              {isHi ? currentResult.primaryFocusGraha.reasonHi : currentResult.primaryFocusGraha.reasonEn}
            </p>
          </div>

          <div className="av-evidence-card">
            <div className="av-ev-card-head">
              <Layers size={16} />
              <strong>{isHi ? `भाव ${currentDomain.primaryHouse} स्थिति व दृष्टि` : `H${currentDomain.primaryHouse} Occupants & Drishti`}</strong>
              <span className="av-sav-badge">SAV: {currentResult.ashtakavargaBindus} · Shadbala: {currentResult.shadbalaRupas}R</span>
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
                    <span className="av-subtle-empty">{isHi ? 'रिक्त भाव' : 'Vacant House'}</span>
                  )}
                </div>
              </div>

              <div>
                <span className="av-ev-sublabel">{isHi ? 'पड़ने वाली दृष्टियां:' : 'Aspects Cast:'}</span>
                <div className="av-ev-chips-wrap">
                  {currentResult.houseAspects.length > 0 ? (
                    currentResult.houseAspects.map((a, i) => (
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

          {currentResult.beejaKshetraInfo && (
            <div className="av-evidence-card av-card-sphuta">
              <div className="av-ev-card-head">
                <Compass size={16} />
                <strong>{currentResult.beejaKshetraInfo.sphutaName}</strong>
                <span className={`av-fertility-badge ${currentResult.beejaKshetraInfo.isFertile ? 'is-fertile' : 'is-blemished'}`}>
                  {currentResult.beejaKshetraInfo.isFertile ? (isHi ? 'अनुकूल' : 'Supportive') : isHi ? 'संवेदनशील' : 'Sensitive'}
                </span>
              </div>
              <p className="av-ev-card-text">
                {isHi ? currentResult.beejaKshetraInfo.verdictHi : currentResult.beejaKshetraInfo.verdictEn}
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
            { tEn: '1. D1 Foundation', tHi: '1. D1 लग्न व भाव आधार', en: currentResult.natalSynthesis.d1FoundationEn, hi: currentResult.natalSynthesis.d1FoundationHi },
            { tEn: '2. Divisional Alignment (D9 & Varga)', tHi: '2. नवांश (D9) व विषय वर्ग', en: `${currentResult.natalSynthesis.vargaD9En} ${currentResult.natalSynthesis.domainVargaEn}`, hi: `${currentResult.natalSynthesis.vargaD9Hi} ${currentResult.natalSynthesis.domainVargaHi}` },
            { tEn: '3. Shadbala & Ashtakavarga Strength', tHi: '3. षड्बल, विंशोपक व SAV बल', en: currentResult.natalSynthesis.strengthSummaryEn, hi: currentResult.natalSynthesis.strengthSummaryHi },
            { tEn: '4. Functional Lordship Role', tHi: '4. लग्नानुसार कारक-मारक प्रकृति', en: currentResult.natalSynthesis.functionalRoleEn, hi: currentResult.natalSynthesis.functionalRoleHi },
            { tEn: '5. House Lord & Dispositor Chain', tHi: '5. भावेश, नक्षत्र व डिस्पॉजिटर शृंखला', en: `${currentResult.natalSynthesis.houseLordAnalysisEn} ${currentResult.natalSynthesis.nakshatraDispositorEn}`, hi: `${currentResult.natalSynthesis.houseLordAnalysisHi} ${currentResult.natalSynthesis.nakshatraDispositorHi}` },
            { tEn: '6. Yuti, Drishti & Active Yogas', tHi: '6. युति, दृष्टि व सक्रिय योग', en: `${currentResult.natalSynthesis.yutiSummaryEn} · ${currentResult.natalSynthesis.yogasDoshasEn}`, hi: `${currentResult.natalSynthesis.yutiSummaryHi} · ${currentResult.natalSynthesis.yogasDoshasHi}` },
            { tEn: '7. Vimshottari MD / AD / PD & Axis', tHi: '7. विंशोत्तरी (MD/AD/PD) व दशा संबंध', en: `${HINDI_PLANETS[currentResult.timingReport.activeMahadasha] ? currentResult.timingReport.activeMahadasha : ''}: ${currentResult.timingReport.mdSpanDmy} | AD ${currentResult.timingReport.activeAntardasha} (${currentResult.timingReport.adSpanDmy}) | PD ${currentResult.timingReport.activePratyantardasha} (${currentResult.timingReport.pdSpanDmy}) · ${currentResult.timingReport.mutualAxisLabelEn}`, hi: `महादशा ${HINDI_PLANETS[currentResult.timingReport.activeMahadasha as keyof typeof HINDI_PLANETS] || currentResult.timingReport.activeMahadasha} (${currentResult.timingReport.mdSpanDmy}) | अंतर्दशा (${currentResult.timingReport.adSpanDmy}) | प्रत्यंतर (${currentResult.timingReport.pdSpanDmy}) · ${currentResult.timingReport.mutualAxisLabelHi}` },
            { tEn: '8. Gochara Transits & Conflict Synthesis', tHi: '8. गोचर फल एवं विरोधाभास समन्वय', en: `${currentResult.timingReport.jupiterTransitNoteEn} ${currentResult.timingReport.saturnTransitNoteEn} ${currentResult.natalSynthesis.conflictResolutionEn}`, hi: `${currentResult.timingReport.jupiterTransitNoteHi} ${currentResult.timingReport.saturnTransitNoteHi} ${currentResult.natalSynthesis.conflictResolutionHi}` },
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
            {isHi ? currentResult.rootCauseAnalysisHi : currentResult.rootCauseAnalysisEn}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
            <div className="av-obstruction-list">
              {(isHi ? currentResult.supportingFactorsHi : currentResult.supportingFactorsEn).map((factor, i) => (
                <div key={i} className="av-obstruction-item" style={{ borderLeft: '3px solid #16a34a' }}>
                  <CheckCircle2 size={14} style={{ color: '#16a34a', flexShrink: 0 }} />
                  <span>{factor}</span>
                </div>
              ))}
            </div>
            <div className="av-obstruction-list">
              {(isHi ? currentResult.obstructionFactorsHi : currentResult.obstructionFactorsEn).map((factor, i) => (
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
                ? `संतुलन व वैदिक उपाय (${currentResult.primaryFocusGraha.nameHi} हेतु)`
                : `Authentic Vedic Remedies (${currentResult.primaryFocusGraha.id})`}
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
                  onClick={() => handleCopyMantra(isHi ? currentResult.remedies.mantraHi : currentResult.remedies.mantraEn)}
                >
                  {copiedMantra ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                  <span>{copiedMantra ? (isHi ? 'कॉपी हो गया' : 'Copied') : isHi ? 'कॉपी' : 'Copy'}</span>
                </button>
              </div>
              <p className="av-remedy-text">{isHi ? currentResult.remedies.mantraHi : currentResult.remedies.mantraEn}</p>
            </div>

            <div className="av-remedy-card">
              <div className="av-remedy-card-head">
                <Coins size={16} />
                <strong>{isHi ? 'रत्न परामर्श सावधानी' : 'Gemstone Guidance'}</strong>
              </div>
              <p className="av-remedy-text">{isHi ? currentResult.remedies.gemstoneHi : currentResult.remedies.gemstoneEn}</p>
            </div>

            <div className="av-remedy-card">
              <div className="av-remedy-card-head">
                <Compass size={16} />
                <strong>{isHi ? 'रुद्राक्ष' : 'Rudraksha'}</strong>
              </div>
              <p className="av-remedy-text">{isHi ? currentResult.remedies.rudrakshaHi : currentResult.remedies.rudrakshaEn}</p>
            </div>

            <div className="av-remedy-card">
              <div className="av-remedy-card-head">
                <Layers size={16} />
                <strong>{isHi ? 'यंत्र व दिशा' : 'Yantra Placement'}</strong>
              </div>
              <p className="av-remedy-text">{isHi ? currentResult.remedies.yantraHi : currentResult.remedies.yantraEn}</p>
            </div>

            <div className="av-remedy-card">
              <div className="av-remedy-card-head">
                <Award size={16} />
                <strong>{isHi ? 'दान व सेवा' : 'Charity (Daana)'}</strong>
              </div>
              <p className="av-remedy-text">{isHi ? currentResult.remedies.charityHi : currentResult.remedies.charityEn}</p>
            </div>

            <div className="av-remedy-card">
              <div className="av-remedy-card-head">
                <Calendar size={16} />
                <strong>{isHi ? 'व्रत व नियम' : 'Observance & Recitation'}</strong>
              </div>
              <p className="av-remedy-text">{isHi ? currentResult.remedies.observanceHi : currentResult.remedies.observanceEn}</p>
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

      {/* Step 4: 4-Chart Pure Natal & Gochar Console */}
      <div className="av-oracle-section">
        <div className="av-oracle-section-head" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="av-step-badge">4</span>
            <div>
              <h3 className="av-oracle-step-title">
                {isHi ? 'एकीकृत 4-चक्र जन्म एवं गोचर दर्शन' : 'Step 4: Integrated 4-Chart Natal & Gochar View'}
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
                2. {selectedVargaId} · {DIVISIONAL_META.find((m) => m.id === selectedVargaId)?.name || selectedVargaId}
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
              <span className="av-pill-sub">{currentResult.targetDateDmy}</span>
            </div>
            <div className="av-pane-chart-wrap">
              <VedicChartSvg
                title={isHi ? 'गोचर स्थिति' : 'Gochar Transits'}
                subtitle={`${trSign(gocharaChart.ascendant.signIndex, lang)} (${currentResult.targetDateDmy})`}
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
    </div>
  );
};
