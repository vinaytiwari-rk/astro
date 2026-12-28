import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Copy,
  Heart,
  Printer,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  computeHolisticRemediesV2,
  type PlanetDiagnosis,
  type RemedyBucket,
  type RemedyProblemFocus,
} from '../../astro/holisticRemediesV2';
import { evaluateHolisticTherapies } from '../../astro/holisticTherapiesCatalog';
import type { CalcSettings, ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet } from '../../i18n/translations';
import { triggerAppPrint } from '../../utils/printHelper';

interface HolisticRemediesViewProps {
  chart: ChartData;
  settings: CalcSettings;
  onNavigate?: (view: string) => void;
  onOpenBooklet?: () => void;
}

type ViewTab = 'priority' | 'stotras' | 'traditions' | 'buckets' | 'colors_habits' | 'optional_modern' | 'print_plan';

const PROBLEM_OPTIONS: Array<{ id: RemedyProblemFocus; en: string; hi: string }> = [
  { id: 'dasha_gochar', en: 'Active Dasha & Gochar', hi: 'सक्रिय दशा व गोचर' },
  { id: 'finance_wealth', en: 'Finance & Debt Relief', hi: 'धन व ऋण मुक्ति' },
  { id: 'career_job', en: 'Career & Stability', hi: 'करियर व स्थिरता' },
  { id: 'marriage_harmony', en: 'Marriage & Harmony', hi: 'विवाह व सामंजस्य' },
  { id: 'health_stress', en: 'Stress & Sleep (Non-Medical)', hi: 'तनाव व निद्रा (गैर-चिकित्सीय)' },
  { id: 'education_focus', en: 'Education & Focus', hi: 'शिक्षा व एकाग्रता' },
  { id: 'court_obstacles', en: 'Obstacles & Disputes', hi: 'बाधा व विवाद राहत' },
  { id: 'spiritual_peace', en: 'Spiritual Peace', hi: 'आध्यात्मिक शांति' },
];

export const HolisticRemediesView: React.FC<HolisticRemediesViewProps> = ({ chart }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [tab, setTab] = useState<ViewTab>('priority');
  const [focus, setFocus] = useState<RemedyProblemFocus>('dasha_gochar');
  const [nowRefMs] = useState<number>(() => Date.now());
  const [japaCounts, setJapaCounts] = useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [streakDays, setStreakDays] = useState<Record<string, number[]>>(() => {
    try {
      const raw = localStorage.getItem(`av_remedy_tracker_${chart.input.id}`);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const toggleDay = (planet: string, dayIdx: number) => {
    setStreakDays((prev) => {
      const cur = prev[planet] ?? [];
      const next = cur.includes(dayIdx) ? cur.filter((d) => d !== dayIdx) : [...cur, dayIdx];
      const updated = { ...prev, [planet]: next };
      try {
        localStorage.setItem(`av_remedy_tracker_${chart.input.id}`, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const report = useMemo(
    () => computeHolisticRemediesV2(chart, focus, nowRefMs),
    [chart, focus, nowRefMs],
  );

  const modernTherapies = useMemo(() => {
    try {
      return evaluateHolisticTherapies(chart);
    } catch {
      return null;
    }
  }, [chart]);

  const bucketMeta = (bucket: RemedyBucket) => {
    if (bucket === 'strengthen') {
      return {
        label: isHi ? 'बल वृद्धि (Strengthen)' : 'Strengthen',
        cls: 'jm-badge-pos',
      };
    }
    if (bucket === 'never_boost') {
      return {
        label: isHi ? 'वर्जित (Never Boost)' : 'Never Boost',
        cls: 'jm-badge-neg',
      };
    }
    return {
      label: isHi ? 'शांति व दान (Pacify)' : 'Pacify / Shanti',
      cls: 'jm-badge-neu',
    };
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const renderPlanetCard = (p: PlanetDiagnosis) => {
    const bm = bucketMeta(p.bucket);
    return (
      <article
        key={p.planet}
        style={{
          border: '1px solid var(--border, #e5d6bd)',
          borderLeft: `4px solid ${p.bucket === 'strengthen' ? '#059669' : p.bucket === 'never_boost' ? '#b91c1c' : '#8a3b12'}`,
          borderRadius: 12,
          padding: 14,
          background: 'var(--bg-elevated, #fffdf8)',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <div>
            <strong style={{ fontSize: 16 }}>{trPlanet(p.planet, lang)}</strong>{' '}
            <span className="muted small-text mono">
              H{p.natalHouse} · {p.dignity}
              {p.shadbalaRatio !== null ? ` · SB ${p.shadbalaRatio.toFixed(2)}x` : ''}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span className={`jm-badge ${bm.cls}`}>{bm.label}</span>
            <span className="jm-badge jm-badge-neu">
              {p.elementRemedyMode.element}: {isHi ? p.elementRemedyMode.modalityHi : p.elementRemedyMode.modalityEn}
            </span>
            <span className="jm-badge jm-badge-neu">{p.sourceTag}</span>
          </div>
        </div>

        <div className="muted" style={{ fontSize: 12.5, lineHeight: 1.45 }}>
          <strong>{isHi ? 'क्यों:' : 'Why:'}</strong>{' '}
          {(isHi ? p.reasonsHi : p.reasonsEn).join(' · ')}
        </div>

        {p.sixFactorAffliction.afflictionCount > 0 && (
          <div style={{ fontSize: 11.5, color: '#7c2d12', background: 'rgba(124, 45, 18, 0.06)', padding: '6px 9px', borderRadius: 7, border: '1px solid rgba(124, 45, 18, 0.16)' }}>
            <strong>{isHi ? `6-सूत्री पीड़ा परीक्षण (${p.sixFactorAffliction.afflictionCount}/6):` : `6-Factor Affliction Check (${p.sixFactorAffliction.afflictionCount}/6):`}</strong>{' '}
            {(isHi ? p.sixFactorAffliction.summaryHi : p.sixFactorAffliction.summaryEn).join(' · ')}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 8, fontSize: 12.5 }}>
          <div style={{ padding: 9, borderRadius: 8, background: 'var(--bg-subtle, #f7efe2)' }}>
            <strong>{isHi ? '2-मिनट दैनिक:' : '2-Min Daily:'}</strong>{' '}
            {isHi ? p.twoMinDailyHi : p.twoMinDailyEn}
          </div>
          <div style={{ padding: 9, borderRadius: 8, background: 'var(--bg-subtle, #f7efe2)' }}>
            <strong>{isHi ? 'साप्ताहिक सेवा/दान:' : 'Weekly Seva / Charity:'}</strong>{' '}
            {isHi ? p.weeklySevaHi : p.weeklySevaEn}
          </div>
        </div>

        <div style={{ fontSize: 12.5, lineHeight: 1.45 }}>
          <strong>{isHi ? 'व्यावहारिक कर्म नियम:' : 'Behavioral Vow:'}</strong>{' '}
          {isHi ? p.behavioralVowHi : p.behavioralVowEn}
        </div>

        {/* Exact Start & End Duration Timing */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 8,
            padding: '8px 10px',
            borderRadius: 8,
            background: 'rgba(138, 59, 18, 0.07)',
            border: '1px solid rgba(138, 59, 18, 0.2)',
            fontSize: 12,
          }}
        >
          <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
            <Calendar size={13} style={{ color: '#8a3b12', flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>{isHi ? 'कब शुरू करें:' : 'When to Start:'}</strong>{' '}
              {isHi ? p.startTimingHi : p.startTimingEn}
            </span>
          </div>
          <div>
            <strong>{isHi ? 'कब तक करें:' : 'Duration:'}</strong>{' '}
            {isHi ? p.durationHi : p.durationEn}
          </div>
        </div>

        {/* Layer 2: Rule-Triggered Lok Parampara / Lal Kitab (ONLY when triggered!) */}
        {p.lokParamparaEn && (
          <div style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #dec9ae', background: '#fffaf0', fontSize: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, marginBottom: 2 }}>
              <strong>{isHi ? 'लोक परंपरा / लाल किताब उपाय:' : 'Lok Parampara / Household:'}</strong>
              <span className="jm-badge jm-badge-neu">Lal Kitab / Lok Parampara</span>
            </div>
            <div>{isHi ? p.lokParamparaHi : p.lokParamparaEn}</div>
            <div className="muted" style={{ fontSize: 11.5, marginTop: 2 }}>
              <em>{isHi ? p.lokParamparaProofHi : p.lokParamparaProofEn}</em>
            </div>
          </div>
        )}

        {/* Layer 3: Shakun Shastra Mindfulness Cue */}
        <div style={{ padding: '8px 10px', borderRadius: 8, border: '1px dashed #c4a484', fontSize: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, marginBottom: 2 }}>
            <strong>{isHi ? 'शकुन शास्त्र सजगता संकेत:' : 'Shakun Shastra Cue:'}</strong>
            <span className="jm-badge jm-badge-neu">Folklore</span>
          </div>
          <span className="muted">{isHi ? p.shakunCueHi : p.shakunCueEn}</span>
        </div>

        {/* Layer 4: Evidence-Based Scientific / Psychological Technique */}
        <div style={{ padding: '9px 10px', borderRadius: 8, border: '1px solid rgba(5, 150, 105, 0.35)', background: 'rgba(5, 150, 105, 0.06)', fontSize: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, marginBottom: 2 }}>
            <strong>{isHi ? p.scienceToolTitleHi : p.scienceToolTitleEn}</strong>
            <span className="jm-badge jm-badge-pos">{isHi ? 'वैज्ञानिक प्रमाण' : 'Evidence-Based'}</span>
          </div>
          <div>{isHi ? p.scienceToolActionHi : p.scienceToolActionEn}</div>
          <div className="muted" style={{ fontSize: 11, marginTop: 3 }}>
            {isHi ? 'स्रोत:' : 'Source:'} {p.scienceCitation}
          </div>
        </div>

        {/* 7-Day Micro-Experiment Tracker */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, fontSize: 11.5 }}>
          <span className="muted"><strong>{isHi ? '7-दिवसीय अभ्यास ट्रैकर:' : '7-Day Tracker:'}</strong></span>
          <div style={{ display: 'flex', gap: 4 }}>
            {[1, 2, 3, 4, 5, 6, 7].map((d) => {
              const done = (streakDays[p.planet] ?? []).includes(d);
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDay(p.planet, d)}
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 6,
                    border: `1px solid ${done ? '#059669' : '#dec9ae'}`,
                    background: done ? '#059669' : '#fffdf9',
                    color: done ? '#fff' : '#4a2511',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {done ? '✓' : d}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, paddingTop: 6, borderTop: '1px solid var(--border, #efe3cf)', fontSize: 12 }}>
          <span>
            <strong>{isHi ? 'वैकल्पिक जड़:' : 'Optional Root:'}</strong>{' '}
            {isHi ? p.optionalRootHi : p.optionalRootEn}
          </span>
          <span className="mono">{isHi ? p.mantraDevanagari : p.mantraTranslit} ({p.mantraCount}x)</span>
        </div>
        <div className="muted" style={{ fontSize: 11.5 }}>
          <strong>{p.lalKitabRef.citation}:</strong>{' '}
          {isHi ? p.lalKitabRef.guidanceHi : p.lalKitabRef.guidanceEn}
        </div>
      </article>
    );
  };

  return (
    <div className="oj-page-container">
      {/* Top Hero Diagnosis Card */}
      <div
        style={{
          background: 'linear-gradient(135deg, #4a2511 0%, #7c2d12 58%, #8a3b12 100%)',
          color: '#FFF7ED',
          borderRadius: 16,
          padding: 20,
          marginBottom: 14,
          boxShadow: '0 8px 22px rgba(74, 37, 17, 0.22)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', opacity: 0.9 }}>
              {isHi ? '3-स्तरीय शास्त्रीय उपाय प्रणाली · बल वृद्धि / शांति / वर्जित' : '3-Bucket Classical Remedy Engine · Strengthen / Pacify / Never Boost'}
            </div>
            <h1 style={{ margin: '6px 0 6px', fontSize: 24, color: '#FFF7ED' }}>
              {isHi ? 'सटीक वैदिक उपाय एवं व्यावहारिक परिहार' : 'Chart-Driven Vedic Remedies & Practical Upaya'}
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: 'rgba(255, 247, 237, 0.9)', maxWidth: 680, lineHeight: 1.5 }}>
              {isHi
                ? 'हर ग्रह के लिए रत्न या जड़ नहीं — वास्तविक दशा, गोचर और भाव स्वामित्व के आधार पर केवल प्राथमिकता वाले 2–3 ग्रहों के व्यावहारिक, किफायती और शास्त्रीय उपाय।'
                : 'No generic 9-root spam — strictly prioritized remedies for the top 2–3 active Dasha, Gochar, and problem-house lords with clear source tags.'}
            </p>
          </div>
          <button
            type="button"
            className="oj-action-btn secondary"
            onClick={() => triggerAppPrint(`AV Astro Vibe - Remedy Plan (${chart.input.name})`)}
            style={{ background: '#FFF7ED', color: '#4a2511', border: 'none' }}
          >
            <Printer size={14} /> {isHi ? '1-पेज प्रिंट' : 'Print 1-Page Plan'}
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10, marginTop: 14 }}>
          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontSize: 11, opacity: 0.85 }}>{isHi ? 'सक्रिय दशा श्रृंखला' : 'Active Dasha Chain'}</div>
            <div style={{ fontWeight: 700, fontSize: 14, marginTop: 2 }}>
              {trPlanet(report.activeMd, lang)} → {trPlanet(report.activeAd, lang)}
              {report.activePd ? ` → ${trPlanet(report.activePd, lang)}` : ''}
            </div>
            <div style={{ fontSize: 11.5, opacity: 0.9 }}>
              {isHi ? 'MD–AD अक्ष:' : 'MD–AD Axis:'} {report.mdAdAxis}
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontSize: 11, opacity: 0.85 }}>{isHi ? 'शनि गोचर / साढ़े साती' : 'Saturn Gochar / Sade Sati'}</div>
            <div style={{ fontWeight: 700, fontSize: 13, marginTop: 2 }}>
              {isHi ? report.sadeSatiStatusHi : report.sadeSatiStatusEn}
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontSize: 11, opacity: 0.85 }}>{isHi ? 'इष्ट देव (जैमिनी D9)' : 'Ishta Devata (Jaimini D9)'}</div>
            <div style={{ fontWeight: 700, fontSize: 13, marginTop: 2 }}>
              {isHi ? report.ishtaDevata.deityHi : report.ishtaDevata.deityEn}
            </div>
          </div>
        </div>
      </div>

      {/* Medical / Safety Disclaimer */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 8,
          padding: '10px 12px',
          borderRadius: 10,
          background: 'rgba(138, 59, 18, 0.08)',
          border: '1px solid rgba(138, 59, 18, 0.25)',
          fontSize: 12.5,
          marginBottom: 12,
        }}
      >
        <AlertTriangle size={16} style={{ color: '#8a3b12', flexShrink: 0, marginTop: 2 }} />
        <span>
          {isHi
            ? 'अस्वीकरण: ये पारंपरिक ज्योतिषीय एवं सांस्कृतिक उपाय हैं — किसी भी रोग, मानसिक स्वास्थ्य समस्या या आपात स्थिति में चिकित्सा/डॉक्टरी सलाह का विकल्प नहीं हैं।'
            : 'Disclaimer: These are traditional astrological and cultural practices — never a substitute for licensed medical, psychological, or legal advice.'}
        </span>
      </div>

      {/* Dynamic Lal Kitab "DO NOT DONATE" Cautions */}
      {report.noDonateWarnings.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            padding: '10px 12px',
            borderRadius: 10,
            background: 'rgba(185, 28, 28, 0.07)',
            border: '1px solid rgba(185, 28, 28, 0.3)',
            fontSize: 12.5,
            marginBottom: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#991b1b', fontWeight: 700 }}>
            <ShieldAlert size={15} />
            <span>
              {isHi
                ? 'क्या दान न करें — आपकी कुंडली की पारंपरिक सावधानियाँ'
                : 'DO NOT DONATE — Chart-Specific Traditional Cautions'}
            </span>
          </div>
          {report.noDonateWarnings.map((w) => (
            <div key={w.id} style={{ lineHeight: 1.45 }}>
              <strong>{isHi ? w.triggerLabelHi : w.triggerLabelEn}:</strong>{' '}
              {isHi ? w.warningHi : w.warningEn}{' '}
              <span className="muted small-text">({w.sourceTag})</span>
            </div>
          ))}
        </div>
      )}

      {/* Problem Focus Selector */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 12 }}>
        <strong style={{ fontSize: 13 }}>{isHi ? 'मुख्य समस्या चुनें:' : 'Select Problem Focus:'}</strong>
        <select
          className="select-compact"
          value={focus}
          onChange={(e) => setFocus(e.target.value as RemedyProblemFocus)}
          style={{ minWidth: 240 }}
        >
          {PROBLEM_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {isHi ? opt.hi : opt.en}
            </option>
          ))}
        </select>
        <span className="muted small-text mono">
          {isHi ? 'लक्षित भाव:' : 'Focus Houses:'} {report.focusHouses.map((h) => `H${h}`).join(', ')}
        </span>
      </div>

      {/* Navigation Tabs */}
      <div className="jm-tabs-nav" role="tablist">
        <button type="button" className={`jm-tab-btn ${tab === 'priority' ? 'jm-tab-active' : ''}`} onClick={() => setTab('priority')}>
          <Sparkles size={14} /> {isHi ? 'प्राथमिक 3 उपाय' : 'Priority Top 3'}
        </button>
        <button type="button" className={`jm-tab-btn ${tab === 'stotras' ? 'jm-tab-active' : ''}`} onClick={() => setTab('stotras')}>
          <Heart size={14} /> {isHi ? 'स्तोत्र व मैनुअल जप' : 'Stotras & Japa Tally'}
        </button>
        <button type="button" className={`jm-tab-btn ${tab === 'traditions' ? 'jm-tab-active' : ''}`} onClick={() => setTab('traditions')}>
          <Sparkles size={14} /> {isHi ? 'रुद्राक्ष · माला · यंत्र · देव' : 'Rudraksha · Mala · Yantra'}
        </button>
        <button type="button" className={`jm-tab-btn ${tab === 'buckets' ? 'jm-tab-active' : ''}`} onClick={() => setTab('buckets')}>
          <ShieldAlert size={14} /> {isHi ? 'सभी 9 ग्रह (3-श्रेणी)' : 'All 9 Planets (3-Bucket)'}
        </button>
        <button type="button" className={`jm-tab-btn ${tab === 'colors_habits' ? 'jm-tab-active' : ''}`} onClick={() => setTab('colors_habits')}>
          <CheckCircle2 size={14} /> {isHi ? 'रंग व सरल उपाय' : 'Colors & Practical Habits'}
        </button>
        <button type="button" className={`jm-tab-btn ${tab === 'optional_modern' ? 'jm-tab-active' : ''}`} onClick={() => setTab('optional_modern')}>
          {isHi ? 'वैकल्पिक आधुनिक (Non-Vedic)' : 'Optional Modern Practices'}
        </button>
        <button type="button" className={`jm-tab-btn ${tab === 'print_plan' ? 'jm-tab-active' : ''}`} onClick={() => setTab('print_plan')}>
          <Printer size={14} /> {isHi ? '1-पेज सारांश' : '1-Page Summary'}
        </button>
      </div>

      <div className="jm-tab-content">
        {tab === 'priority' && (
          <div className="jm-section">
            <h2 className="jm-section-title">
              {isHi
                ? `${report.problemLabelHi} — प्राथमिकता वाले शीर्ष 3 ग्रह`
                : `${report.problemLabelEn} — Top 3 Priority Planets`}
            </h2>
            <p className="jm-section-desc">
              {isHi
                ? 'वास्तविक दशा, गोचर, षड्बल और भाव स्वामित्व के आधार पर चुने गए केवल 3 ग्रह।'
                : 'Dynamically ranked strictly from your active Dasha chain, live transits, Shadbala, and focus house lords.'}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {report.priorityPlanets.map(renderPlanetCard)}
            </div>
          </div>
        )}

        {tab === 'stotras' && (
          <div className="jm-section">
            <h2 className="jm-section-title">
              {isHi ? 'प्रामाणिक स्तोत्र एवं मैनुअल जप काउंटर' : 'Classical Stotras & Manual Japa Counter'}
            </h2>
            <p className="jm-section-desc">
              {isHi
                ? 'कोई रोबोटिक/नकली ऑडियो नहीं — स्पष्ट पाठ, अनुवाद और मैनुअल जप गणना (+1 / रीसेट)।'
                : 'No robotic synthetic audio — clean verse text, meaning, copy button, and simple manual japa tally.'}
            </p>

            {/* Ishta Devata Highlight */}
            <div
              style={{
                border: '1px solid var(--border, #e5d6bd)',
                borderLeft: '4px solid #8a3b12',
                borderRadius: 12,
                padding: 14,
                background: 'var(--bg-subtle, #f7efe2)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                <strong>{isHi ? 'इष्ट देव साधना:' : 'Ishta Devata:'} {isHi ? report.ishtaDevata.deityHi : report.ishtaDevata.deityEn}</strong>
                <span className="jm-badge jm-badge-pos">{report.ishtaDevata.sourceTag}</span>
              </div>
              <div className="muted small-text" style={{ marginTop: 4 }}>
                {isHi ? report.ishtaDevata.reasonHi : report.ishtaDevata.reasonEn}
              </div>
              <div style={{ marginTop: 6, fontWeight: 700, fontSize: 15 }}>
                {isHi ? report.ishtaDevata.mantraDevanagari : `${report.ishtaDevata.mantraTranslit} (${report.ishtaDevata.mantraDevanagari})`}
              </div>
            </div>

            {report.stotras.map((s) => {
              const count = japaCounts[s.id] ?? 0;
              return (
                <article
                  key={s.id}
                  style={{
                    border: '1px solid var(--border, #e5d6bd)',
                    borderRadius: 12,
                    padding: 14,
                    background: 'var(--bg-elevated, #fffdf8)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                    <div>
                      <strong style={{ fontSize: 15 }}>{isHi ? s.nameHi : s.nameEn}</strong>
                      <div className="muted small-text">
                        {isHi ? s.deityHi : s.deityEn} · {isHi ? s.timingHi : s.timingEn}
                      </div>
                    </div>
                    <span className="jm-badge jm-badge-neu">{s.sourceTag}</span>
                  </div>

                  <div style={{ fontSize: 15, fontWeight: 600, padding: '8px 10px', borderRadius: 8, background: 'var(--bg-subtle, #f7efe2)' }}>
                    {s.sanskritVerse}
                  </div>
                  {!isHi && <div className="muted" style={{ fontSize: 12.5, fontStyle: 'italic' }}>{s.translit}</div>}
                  <div style={{ fontSize: 13 }}>{isHi ? s.meaningHi : s.meaningEn}</div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, paddingTop: 6, borderTop: '1px solid var(--border, #efe3cf)' }}>
                    <span className="mono small-text">
                      {isHi ? `सुझावित जप: ${s.recommendedCount}` : `Recommended: ${s.recommendedCount}x`} ·{' '}
                      <strong>{isHi ? `आपका जप: ${count} / ${s.recommendedCount}` : `Your Tally: ${count} / ${s.recommendedCount}`}</strong>
                    </span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="oj-action-btn primary"
                        onClick={() => setJapaCounts((prev) => ({ ...prev, [s.id]: (prev[s.id] ?? 0) + 1 }))}
                      >
                        +1 {isHi ? 'जप' : 'Count'}
                      </button>
                      <button
                        type="button"
                        className="oj-action-btn secondary"
                        onClick={() => setJapaCounts((prev) => ({ ...prev, [s.id]: 0 }))}
                      >
                        <RotateCcw size={13} />
                      </button>
                      <button
                        type="button"
                        className="oj-action-btn secondary"
                        onClick={() => handleCopy(s.id, s.sanskritVerse)}
                      >
                        <Copy size={13} /> {copiedId === s.id ? (isHi ? 'कॉपी!' : 'Copied!') : (isHi ? 'कॉपी' : 'Copy')}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {tab === 'traditions' && (
          <div className="jm-section">
            <h2 className="jm-section-title">
              {isHi
                ? 'रुद्राक्ष, माला, यंत्र, व्रत एवं शास्त्रीय देव परंपरा'
                : 'Rudraksha, Mala, Yantra, Vrata & Deity Traditions'}
            </h2>
            <p className="jm-section-desc">
              {isHi ? report.mandalaRule.hi : report.mandalaRule.en}
            </p>

            {/* Gemstone Compatibility Rule Box */}
            <div
              style={{
                padding: 12,
                borderRadius: 10,
                border: '1px solid rgba(138, 59, 18, 0.25)',
                background: 'rgba(138, 59, 18, 0.06)',
                fontSize: 12.5,
                lineHeight: 1.5,
              }}
            >
              <strong>{isHi ? 'रत्न संगतता एवं सुरक्षा नियम (Gemstone Compatibility):' : 'Gemstone Compatibility & Renewal Rule:'}</strong>
              <div style={{ marginTop: 4 }}>
                <strong>{isHi ? report.gemstoneCompatibility.groupA.labelHi : report.gemstoneCompatibility.groupA.labelEn}:</strong>{' '}
                {isHi ? report.gemstoneCompatibility.groupA.stonesHi : report.gemstoneCompatibility.groupA.stonesEn}
              </div>
              <div>
                <strong>{isHi ? report.gemstoneCompatibility.groupB.labelHi : report.gemstoneCompatibility.groupB.labelEn}:</strong>{' '}
                {isHi ? report.gemstoneCompatibility.groupB.stonesHi : report.gemstoneCompatibility.groupB.stonesEn}
              </div>
              <div className="muted" style={{ marginTop: 4 }}>
                {isHi ? report.gemstoneCompatibility.noteHi : report.gemstoneCompatibility.noteEn}
              </div>
            </div>

            {/* Rudraksha / Mala / Yantra / Vrata Table */}
            <h3 className="jm-section-title" style={{ marginTop: 8 }}>
              {isHi ? 'नवग्रह रुद्राक्ष, माला, यंत्र एवं व्रत मार्गदर्शिका' : 'Navagraha Rudraksha, Mala, Yantra & Vrata Guide'}
            </h3>
            <div className="jm-table-wrap">
              <table className="jm-table">
                <thead>
                  <tr>
                    <th>{isHi ? 'ग्रह' : 'Planet'}</th>
                    <th>{isHi ? 'रुद्राक्ष' : 'Rudraksha'}</th>
                    <th>{isHi ? 'माला' : 'Mala'}</th>
                    <th>{isHi ? 'यंत्र' : 'Yantra'}</th>
                    <th>{isHi ? 'व्रत व संख्या' : 'Vrata & Count'}</th>
                    <th>{isHi ? 'जप संख्या' : 'Japa Count'}</th>
                  </tr>
                </thead>
                <tbody>
                  {report.allDiagnoses.map((d) => (
                    <tr key={d.planet}>
                      <td><strong>{trPlanet(d.planet, lang)}</strong></td>
                      <td className="small-cell">{isHi ? d.rudraksha.nameHi : d.rudraksha.nameEn}</td>
                      <td className="small-cell">{isHi ? d.malaYantra.malaHi : d.malaYantra.malaEn}</td>
                      <td className="small-cell">{isHi ? d.malaYantra.yantraHi : d.malaYantra.yantraEn}</td>
                      <td className="small-cell">{isHi ? `${d.vrataGuide.dayHi} (${d.vrataGuide.fastCountHi})` : `${d.vrataGuide.dayEn} (${d.vrataGuide.fastCountEn})`}</td>
                      <td className="mono small-cell">{d.malaYantra.traditionalJapaCount.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* BPHS / Jaimini / Lal Kitab Deity & Avatar Table */}
            <h3 className="jm-section-title" style={{ marginTop: 8 }}>
              {isHi ? 'विष्णु अवतार एवं देव तुलना (BPHS · जैमिनी · लाल किताब)' : 'Deity & Avatar Traditions (BPHS · Jaimini · Lal Kitab)'}
            </h3>
            <div className="jm-table-wrap">
              <table className="jm-table">
                <thead>
                  <tr>
                    <th>{isHi ? 'ग्रह' : 'Planet'}</th>
                    <th>{isHi ? 'विष्णु अवतार' : 'Vishnu Avatar'}</th>
                    <th>{isHi ? 'पाराशर (BPHS)' : 'BPHS Tradition'}</th>
                    <th>{isHi ? 'जैमिनी परंपरा' : 'Jaimini Tradition'}</th>
                    <th>{isHi ? 'लाल किताब परंपरा' : 'Lal Kitab Tradition'}</th>
                  </tr>
                </thead>
                <tbody>
                  {report.allDiagnoses.map((d) => (
                    <tr key={d.planet}>
                      <td><strong>{trPlanet(d.planet, lang)}</strong></td>
                      <td className="small-cell">{isHi ? d.deityTraditions.vishnuAvatarHi : d.deityTraditions.vishnuAvatarEn}</td>
                      <td className="small-cell">{isHi ? d.deityTraditions.bphsDeityHi : d.deityTraditions.bphsDeityEn}</td>
                      <td className="small-cell">{isHi ? d.deityTraditions.jaiminiDeityHi : d.deityTraditions.jaiminiDeityEn}</td>
                      <td className="small-cell">{isHi ? d.deityTraditions.lalKitabDeityHi : d.deityTraditions.lalKitabDeityEn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'buckets' && (
          <div className="jm-section">
            <h2 className="jm-section-title">{isHi ? 'सभी 9 ग्रहों का 3-श्रेणी वर्गीकरण' : 'All 9 Planets — Strengthen / Pacify / Never Boost'}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {report.allDiagnoses.map(renderPlanetCard)}
            </div>
          </div>
        )}

        {tab === 'colors_habits' && (
          <div className="jm-section">
            <h2 className="jm-section-title">{isHi ? 'विरोध-मुक्त रंग चिकित्सा (Conflict-Free Colors)' : 'Conflict-Free Color Guidance'}</h2>
            {report.colors.conflictNoteEn && (
              <div className="jm-rd-rule">
                <AlertTriangle size={15} />
                <span>{isHi ? report.colors.conflictNoteHi : report.colors.conflictNoteEn}</span>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
              <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border, #e5d6bd)', background: 'var(--bg-subtle, #f7efe2)' }}>
                <strong>{isHi ? 'शुभ / अनुकूल रंग' : 'Favorable Colors'}</strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                  {report.colors.favorable.length === 0 ? (
                    <span className="muted small-text">{isHi ? 'केवल हल्के न्यूट्रल रंग अनुकूल हैं।' : 'Neutral earthy tones are safest.'}</span>
                  ) : report.colors.favorable.map((c) => (
                    <div key={c.planet} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                      <span style={{ width: 16, height: 16, borderRadius: '50%', background: c.hex, border: '1px solid #4a2511', flexShrink: 0 }} />
                      <span>{isHi ? c.nameHi : c.nameEn} ({trPlanet(c.planet, lang)})</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border, #e5d6bd)', background: 'var(--bg-subtle, #f7efe2)' }}>
                <strong>{isHi ? 'अधिक उपयोग से बचें (मारक/बाधक)' : 'Use Sparingly (Maraka / Badhaka)'}</strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                  {report.colors.avoid.length === 0 ? (
                    <span className="muted small-text">{isHi ? 'कोई कड़ा वर्जित रंग नहीं।' : 'No strict avoidance flags.'}</span>
                  ) : report.colors.avoid.map((c) => (
                    <div key={c.planet} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                      <span style={{ width: 16, height: 16, borderRadius: '50%', background: c.hex, border: '1px solid #4a2511', flexShrink: 0 }} />
                      <span>{isHi ? c.nameHi : c.nameEn} ({trPlanet(c.planet, lang)})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <h3 className="jm-section-title" style={{ marginTop: 8 }}>
              {isHi ? 'शून्य-खर्च व्यावहारिक उपाय (लाल किताब / लोक परंपरा)' : 'Zero-Cost Practical Habits (Lal Kitab / Folklore)'}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
              {report.kitchenHabits.map((h) => (
                <div key={h.titleEn} style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border, #e5d6bd)', background: 'var(--bg-elevated, #fffdf8)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, marginBottom: 4 }}>
                    <strong>{isHi ? h.titleHi : h.titleEn}</strong>
                    <span className="jm-badge jm-badge-neu">{h.sourceTag}</span>
                  </div>
                  <div style={{ fontSize: 12.5, lineHeight: 1.5 }}>{isHi ? h.stepHi : h.stepEn}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'optional_modern' && (
          <div className="jm-section">
            <h2 className="jm-section-title">
              {isHi ? 'वैकल्पिक आधुनिक पद्धतियाँ (Non-Vedic Complementary)' : 'Optional Modern Complementary Practices (Non-Vedic)'}
            </h2>
            <p className="jm-section-desc">
              {isHi
                ? 'रेकी, एक्यूप्रेशर, अरोमाथेरेपी, क्रिस्टल और फेंग शुई — ये आधुनिक सहायक पद्धतियाँ हैं, पारंपरिक वैदिक ज्योतिष नहीं।'
                : 'Reiki, acupressure, aromatherapy, crystals, and Feng Shui — clearly separated as optional modern practices rather than classical Vedic Jyotish.'}
            </p>
            {modernTherapies && modernTherapies.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 10 }}>
                {modernTherapies.map((m) => (
                  <div key={m.id} className="jm-rd-rule" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                    <strong>{isHi ? m.titleHi : m.titleEn}</strong>
                    <span className="jm-badge jm-badge-neu">{m.planetFocus}</span>
                    <span>{isHi ? m.guidanceHi : m.guidanceEn}</span>
                    <span className="muted small-text">{isHi ? m.practiceHi : m.practiceEn}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'print_plan' && (
          <div className="jm-section">
            <h2 className="jm-section-title">
              {isHi ? `${chart.input.name} — 1-पेज व्यक्तिगत उपाय योजना` : `${chart.input.name} — 1-Page Personal Remedy Plan`}
            </h2>
            <div className="jm-table-wrap">
              <table className="jm-table">
                <thead>
                  <tr>
                    <th>{isHi ? 'ग्रह' : 'Planet'}</th>
                    <th>{isHi ? 'श्रेणी' : 'Bucket'}</th>
                    <th>{isHi ? '2-मिनट दैनिक' : '2-Min Daily'}</th>
                    <th>{isHi ? 'साप्ताहिक दान/सेवा' : 'Weekly Seva'}</th>
                    <th>{isHi ? 'कर्म नियम' : 'Behavioral Vow'}</th>
                  </tr>
                </thead>
                <tbody>
                  {report.priorityPlanets.map((p) => (
                    <tr key={p.planet}>
                      <td><strong>{trPlanet(p.planet, lang)}</strong></td>
                      <td><span className={`jm-badge ${bucketMeta(p.bucket).cls}`}>{bucketMeta(p.bucket).label}</span></td>
                      <td className="small-cell">{isHi ? p.twoMinDailyHi : p.twoMinDailyEn}</td>
                      <td className="small-cell">{isHi ? p.weeklySevaHi : p.weeklySevaEn}</td>
                      <td className="small-cell">{isHi ? p.behavioralVowHi : p.behavioralVowEn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
