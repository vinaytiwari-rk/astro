import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  ChevronDown,
  ChevronRight,
  Copy,
  Heart,
  Printer,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  computeHolisticRemediesV2,
  type PlanetDiagnosis,
  type RemedyBucket,
  type RemedyProblemFocus,
} from '../../astro/holisticRemediesV2';
import { DHATU_STONE_ROOT_BY_PLANET } from '../../astro/classicalRemediesCatalog';
import { getLalKitab1952Ref } from '../../astro/lalKitab1952Index';
import { getConstructiveChanneling, computeSuperDynamicRemedies } from '../../astro/superDynamicRemedies';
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

type ViewTab = 'prescription' | 'chart_therapy' | 'stotras' | 'details' | 'reference' | 'library';

type LibraryCategory =
  | 'All'
  | 'daan_vrata'
  | 'mantra_deity'
  | 'metal_stone_root'
  | 'rudraksha_mala_yantra'
  | 'lal_kitab'
  | 'channeling'
  | 'folklore_shakun'
  | 'dosha_sav_bav'
  | 'therapy';

const PROBLEM_OPTIONS: Array<{ id: RemedyProblemFocus; en: string; hi: string }> = [
  { id: 'dasha_gochar', en: 'Active Dasha & Gochar (Overall)', hi: 'सक्रिय दशा व गोचर (समग्र)' },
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

  const [tab, setTab] = useState<ViewTab>('prescription');
  const [focus, setFocus] = useState<RemedyProblemFocus>('dasha_gochar');
  const [nowRefMs] = useState<number>(() => Date.now());
  const [japaCounts, setJapaCounts] = useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedSecondary, setExpandedSecondary] = useState<string | null>(null);
  const [showAllNine, setShowAllNine] = useState(false);
  const [libQuery, setLibQuery] = useState('');
  const [libPlanet, setLibPlanet] = useState<string>('All');
  const [libCat, setLibCat] = useState<LibraryCategory>('All');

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

  const superReport = useMemo(
    () => (tab === 'chart_therapy' || tab === 'library' ? computeSuperDynamicRemedies(chart, nowRefMs) : null),
    [chart, tab, nowRefMs],
  );

  const libraryEntries = useMemo(() => {
    if (tab !== 'library') return [];
    const items: Array<{
      id: string;
      planet: string;
      house: number | null;
      cat: Exclude<LibraryCategory, 'All'>;
      titleEn: string;
      titleHi: string;
      bodyEn: string;
      bodyHi: string;
      badge: string;
    }> = [];

    for (const d of report.allDiagnoses) {
      const dsr = DHATU_STONE_ROOT_BY_PLANET[d.planet];
      const cc = getConstructiveChanneling(d.planet, d.natalHouse, d.ownedHouses);
      items.push({
        id: `daan-${d.planet}`,
        planet: d.planet,
        house: d.natalHouse,
        cat: 'daan_vrata',
        titleEn: `${d.planet} — Daan & Vrata (${d.vrataGuide.dayEn})`,
        titleHi: `${trPlanet(d.planet, 'hi')} — दान व व्रत (${d.vrataGuide.dayHi})`,
        bodyEn: `${d.vrataGuide.fastCountEn}. Donate: ${d.vrataGuide.charityItemsEn}. Weekly: ${d.weeklySevaEn}`,
        bodyHi: `${d.vrataGuide.fastCountHi}। दान: ${d.vrataGuide.charityItemsHi}। साप्ताहिक: ${d.weeklySevaHi}`,
        badge: 'Daan / Vrata',
      });
      items.push({
        id: `mantra-${d.planet}`,
        planet: d.planet,
        house: d.natalHouse,
        cat: 'mantra_deity',
        titleEn: `${d.planet} — Mantra & Deity Traditions`,
        titleHi: `${trPlanet(d.planet, 'hi')} — मंत्र एवं देव परंपरा`,
        bodyEn: `${d.mantraTranslit} (${d.malaYantra.traditionalJapaCount.toLocaleString()}x). Avatar: ${d.deityTraditions.vishnuAvatarEn} · BPHS: ${d.deityTraditions.bphsDeityEn} · Jaimini: ${d.deityTraditions.jaiminiDeityEn} · Lal Kitab: ${d.deityTraditions.lalKitabDeityEn}.`,
        bodyHi: `${d.mantraDevanagari} (${d.malaYantra.traditionalJapaCount.toLocaleString()} जप)। अवतार: ${d.deityTraditions.vishnuAvatarHi} · BPHS: ${d.deityTraditions.bphsDeityHi} · जैमिनी: ${d.deityTraditions.jaiminiDeityHi} · लाल किताब: ${d.deityTraditions.lalKitabDeityHi}।`,
        badge: 'Mantra / Deity',
      });
      items.push({
        id: `dsr-${d.planet}`,
        planet: d.planet,
        house: d.natalHouse,
        cat: 'metal_stone_root',
        titleEn: `${d.planet} — Metal, Stone & Root (${d.bucket})`,
        titleHi: `${trPlanet(d.planet, 'hi')} — धातु, रत्न व जड़ (${d.bucket})`,
        bodyEn: `Metal: ${dsr.metalEn} | Stone: ${dsr.stoneEn} / ${dsr.uparatnaEn} | ${dsr.fingerEn} | Root (external only): ${dsr.rootEn} (${dsr.threadColorEn}).`,
        bodyHi: `धातु: ${dsr.metalHi} | रत्न: ${dsr.stoneHi} / ${dsr.uparatnaHi} | ${dsr.fingerHi} | जड़ (केवल बाहरी): ${dsr.rootHi} (${dsr.threadColorHi})।`,
        badge: d.bucket === 'strengthen' ? 'Strengthen' : 'Ref Only (Do Not Boost)',
      });
      items.push({
        id: `rmy-${d.planet}`,
        planet: d.planet,
        house: d.natalHouse,
        cat: 'rudraksha_mala_yantra',
        titleEn: `${d.planet} — Rudraksha, Mala & Yantra`,
        titleHi: `${trPlanet(d.planet, 'hi')} — रुद्राक्ष, माला व यंत्र`,
        bodyEn: `${d.rudraksha.nameEn} (${d.rudraksha.purposeEn}) · Mala: ${d.malaYantra.malaEn} · Yantra: ${d.malaYantra.yantraEn}.`,
        bodyHi: `${d.rudraksha.nameHi} (${d.rudraksha.purposeHi}) · माला: ${d.malaYantra.malaHi} · यंत्र: ${d.malaYantra.yantraHi}।`,
        badge: 'Rudraksha / Yantra',
      });
      items.push({
        id: `lk-${d.planet}-natal`,
        planet: d.planet,
        house: d.natalHouse,
        cat: 'lal_kitab',
        titleEn: `${d.planet} in H${d.natalHouse} — ${d.lalKitabRef.citation}`,
        titleHi: `${trPlanet(d.planet, 'hi')} भाव ${d.natalHouse} — ${d.lalKitabRef.citation}`,
        bodyEn: d.lalKitabRef.guidanceEn,
        bodyHi: d.lalKitabRef.guidanceHi,
        badge: d.lalKitabRef.isPakkaGhar ? 'Pakka Ghar' : 'Lal Kitab (1952)',
      });
      for (let h = 1; h <= 12; h += 1) {
        if (h === d.natalHouse) continue;
        const ref = getLalKitab1952Ref(d.planet, h);
        items.push({
          id: `lk-${d.planet}-h${h}`,
          planet: d.planet,
          house: h,
          cat: 'lal_kitab',
          titleEn: `${d.planet} in H${h} — ${ref.citation}`,
          titleHi: `${trPlanet(d.planet, 'hi')} भाव ${h} — ${ref.citation}`,
          bodyEn: ref.guidanceEn,
          bodyHi: ref.guidanceHi,
          badge: ref.isPakkaGhar ? 'Pakka Ghar' : 'Ref (Other House)',
        });
      }
      items.push({
        id: `cc-${d.planet}`,
        planet: d.planet,
        house: d.natalHouse,
        cat: 'channeling',
        titleEn: `${d.planet} in H${d.natalHouse} — Constructive Channeling`,
        titleHi: `${trPlanet(d.planet, 'hi')} भाव ${d.natalHouse} — सकारात्मक रूपांतरण`,
        bodyEn: `${cc.actionEn} (${cc.reasonEn})`,
        bodyHi: `${cc.actionHi} (${cc.reasonHi})`,
        badge: cc.isDusthanaChanneling ? 'Dusthana Redirection' : 'Channeling',
      });
      items.push({
        id: `folk-${d.planet}`,
        planet: d.planet,
        house: d.natalHouse,
        cat: 'folklore_shakun',
        titleEn: `${d.planet} — Lok Parampara & Shakun Cue`,
        titleHi: `${trPlanet(d.planet, 'hi')} — लोक परंपरा व शकुन संकेत`,
        bodyEn: `${d.lokParamparaEn ?? d.twoMinDailyEn} | ${d.shakunCueEn}`,
        bodyHi: `${d.lokParamparaHi ?? d.twoMinDailyHi} | ${d.shakunCueHi}`,
        badge: 'Folklore / Cue',
      });
    }

    if (superReport) {
      for (const dr of superReport.activeDoshaRemedies) {
        items.push({
          id: `dosha-${dr.id}`,
          planet: 'All',
          house: null,
          cat: 'dosha_sav_bav',
          titleEn: `${dr.nameEn} (${dr.severity})`,
          titleHi: `${dr.nameHi} (${dr.severityHi})`,
          bodyEn: `${dr.remedyEn}${dr.isCancelled ? ` Note: ${dr.cancellationNoteEn}` : ''}`,
          bodyHi: `${dr.remedyHi}${dr.isCancelled ? ` नोट: ${dr.cancellationNoteHi}` : ''}`,
          badge: dr.isCancelled ? 'Dosha Cancelled' : 'Active Dosha',
        });
      }
      for (const hm of superReport.houseMatrix) {
        items.push({
          id: `sav-h${hm.house}`,
          planet: hm.lord,
          house: hm.house,
          cat: 'dosha_sav_bav',
          titleEn: `H${hm.house} (${hm.signName}) — SAV ${hm.savBindus} (${hm.savBand})`,
          titleHi: `भाव ${hm.house} (${hm.signName}) — SAV ${hm.savBindus}`,
          bodyEn: hm.actionEn,
          bodyHi: hm.actionHi,
          badge: `SAV ${hm.savBindus}`,
        });
      }
      for (const th of superReport.medicalPlan.therapyRecommendations) {
        items.push({
          id: `th-${th.modality}`,
          planet: 'All',
          house: null,
          cat: 'therapy',
          titleEn: th.titleEn,
          titleHi: th.titleHi,
          bodyEn: `${th.whenToUseEn} Action: ${th.practicalStepEn}`,
          bodyHi: `${th.whenToUseHi} अभ्यास: ${th.practicalStepHi}`,
          badge: th.modality,
        });
      }
    }

    const q = libQuery.trim().toLowerCase();
    return items.filter((it) => {
      if (libPlanet !== 'All' && it.planet !== libPlanet && it.planet !== 'All') return false;
      if (libCat !== 'All' && it.cat !== libCat) return false;
      if (!q) return true;
      return (
        it.titleEn.toLowerCase().includes(q) ||
        it.titleHi.toLowerCase().includes(q) ||
        it.bodyEn.toLowerCase().includes(q) ||
        it.bodyHi.toLowerCase().includes(q) ||
        it.badge.toLowerCase().includes(q)
      );
    });
  }, [tab, report, superReport, libQuery, libPlanet, libCat]);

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
        label: isHi ? 'बल वृद्धि' : 'Strengthen',
        cls: 'jm-badge-pos',
      };
    }
    if (bucket === 'never_boost') {
      return {
        label: isHi ? 'रत्न/जड़ वर्जित' : 'Never Boost',
        cls: 'jm-badge-neg',
      };
    }
    return {
      label: isHi ? 'शांति व दान' : 'Pacify / Shanti',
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

  const primaryPlanet = report.priorityPlanets[0];
  const secondaryPlanets = report.priorityPlanets.slice(1);

  const renderTracker = (planet: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
      <span className="muted" style={{ fontSize: 12 }}>
        {isHi ? '7-दिन चेक-इन:' : '7-day check-in:'}
      </span>
      <div style={{ display: 'flex', gap: 4 }}>
        {[1, 2, 3, 4, 5, 6, 7].map((d) => {
          const done = (streakDays[planet] ?? []).includes(d);
          return (
            <button
              key={d}
              type="button"
              onClick={() => toggleDay(planet, d)}
              aria-label={`Day ${d}`}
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
  );

  const renderDetailedPlanetCard = (p: PlanetDiagnosis) => {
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
          <div>
            <strong>{isHi ? 'कब शुरू करें:' : 'When to Start:'}</strong>{' '}
            {isHi ? p.startTimingHi : p.startTimingEn}
          </div>
          <div>
            <strong>{isHi ? 'कब तक करें:' : 'Duration:'}</strong>{' '}
            {isHi ? p.durationHi : p.durationEn}
          </div>
        </div>

        {p.lokParamparaEn && (
          <div style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #dec9ae', background: '#fffaf0', fontSize: 12 }}>
            <strong>{isHi ? 'लोक परंपरा / लाल किताब:' : 'Lok Parampara / Lal Kitab:'}</strong>{' '}
            {isHi ? p.lokParamparaHi : p.lokParamparaEn}
            <div className="muted" style={{ fontSize: 11.5, marginTop: 2 }}>
              <em>{isHi ? p.lokParamparaProofHi : p.lokParamparaProofEn}</em>
            </div>
          </div>
        )}

        <div style={{ padding: '8px 10px', borderRadius: 8, border: '1px dashed #c4a484', fontSize: 12 }}>
          <strong>{isHi ? 'शकुन सजगता संकेत:' : 'Shakun Cue:'}</strong>{' '}
          <span className="muted">{isHi ? p.shakunCueHi : p.shakunCueEn}</span>
        </div>

        <div style={{ padding: '9px 10px', borderRadius: 8, border: '1px solid rgba(5, 150, 105, 0.35)', background: 'rgba(5, 150, 105, 0.06)', fontSize: 12 }}>
          <strong>{isHi ? 'सकारात्मक रूपांतरण (Constructive Channeling):' : 'Constructive Channeling:'}</strong>{' '}
          {isHi ? p.constructiveChanneling.actionHi : p.constructiveChanneling.actionEn}
          <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>
            {isHi ? p.constructiveChanneling.reasonHi : p.constructiveChanneling.reasonEn}
          </div>
        </div>

        <div style={{ padding: '9px 10px', borderRadius: 8, border: '1px solid rgba(5, 150, 105, 0.35)', background: 'rgba(5, 150, 105, 0.06)', fontSize: 12 }}>
          <strong>{isHi ? p.scienceToolTitleHi : p.scienceToolTitleEn}:</strong>{' '}
          {isHi ? p.scienceToolActionHi : p.scienceToolActionEn}
          <div className="muted" style={{ fontSize: 11, marginTop: 3 }}>
            {isHi ? 'स्रोत:' : 'Source:'} {p.scienceCitation}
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
      {/* Compact Hero Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #4a2511 0%, #7c2d12 58%, #8a3b12 100%)',
          color: '#FFF7ED',
          borderRadius: 16,
          padding: '18px 20px',
          marginBottom: 14,
          boxShadow: '0 8px 22px rgba(74, 37, 17, 0.2)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ margin: '0 0 4px', fontSize: 22, color: '#FFF7ED' }}>
              {isHi ? 'आपका व्यक्तिगत उपाय सुझाव' : 'Your Personal Remedy Prescription'}
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: 'rgba(255, 247, 237, 0.9)' }}>
              {isHi
                ? 'भ्रम नहीं — एक समय में केवल 1 मुख्य, सरल और व्यावहारिक उपाय।'
                : 'No overwhelm — one clear, practical remedy to follow right now.'}
            </p>
          </div>
          <button
            type="button"
            className="oj-action-btn secondary"
            onClick={() => triggerAppPrint(`AV Astro Vibe - Remedy Plan (${chart.input.name})`)}
            style={{ background: '#FFF7ED', color: '#4a2511', border: 'none' }}
          >
            <Printer size={14} /> {isHi ? 'प्रिंट' : 'Print'}
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10, marginTop: 12 }}>
          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 10, padding: '8px 12px', fontSize: 12.5 }}>
            <div style={{ fontSize: 11, opacity: 0.85 }}>{isHi ? 'सक्रिय दशा' : 'Active Dasha'}</div>
            <div style={{ fontWeight: 700, marginTop: 2 }}>
              {trPlanet(report.activeMd, lang)} → {trPlanet(report.activeAd, lang)}
              {report.activePd ? ` → ${trPlanet(report.activePd, lang)}` : ''}
            </div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 10, padding: '8px 12px', fontSize: 12.5 }}>
            <div style={{ fontSize: 11, opacity: 0.85 }}>{isHi ? 'शनि गोचर' : 'Saturn Transit'}</div>
            <div style={{ fontWeight: 700, marginTop: 2 }}>
              {isHi ? report.sadeSatiStatusHi : report.sadeSatiStatusEn}
            </div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 10, padding: '8px 12px', fontSize: 12.5 }}>
            <div style={{ fontSize: 11, opacity: 0.85 }}>{isHi ? 'इष्ट देव (D9)' : 'Ishta Devata (D9)'}</div>
            <div style={{ fontWeight: 700, marginTop: 2 }}>
              {isHi ? report.ishtaDevata.deityHi : report.ishtaDevata.deityEn}
            </div>
          </div>
        </div>
      </div>

      {/* Problem Focus Selector */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 14 }}>
        <strong style={{ fontSize: 13.5 }}>{isHi ? 'आपको किस विषय के लिए उपाय चाहिए?' : 'What do you need guidance for?'}</strong>
        <select
          className="select-compact"
          value={focus}
          onChange={(e) => setFocus(e.target.value as RemedyProblemFocus)}
          style={{ minWidth: 250 }}
        >
          {PROBLEM_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {isHi ? opt.hi : opt.en}
            </option>
          ))}
        </select>
      </div>

      {/* Clean 4-Tab Bar */}
      <div className="jm-tabs-nav" role="tablist">
        <button type="button" className={`jm-tab-btn ${tab === 'prescription' ? 'jm-tab-active' : ''}`} onClick={() => setTab('prescription')}>
          <Sparkles size={14} /> {isHi ? 'आपका मुख्य उपाय' : 'Your Prescription'}
        </button>
        <button type="button" className={`jm-tab-btn ${tab === 'chart_therapy' ? 'jm-tab-active' : ''}`} onClick={() => setTab('chart_therapy')}>
          <Heart size={14} /> {isHi ? '5-स्तरीय दशा व थेरेपी' : 'Dasha · Health & Therapy'}
        </button>
        <button type="button" className={`jm-tab-btn ${tab === 'stotras' ? 'jm-tab-active' : ''}`} onClick={() => setTab('stotras')}>
          <Heart size={14} /> {isHi ? 'स्तोत्र व जप' : 'Stotras & Japa'}
        </button>
        <button type="button" className={`jm-tab-btn ${tab === 'details' ? 'jm-tab-active' : ''}`} onClick={() => setTab('details')}>
          <ShieldAlert size={14} /> {isHi ? 'विस्तृत कारण व 9 ग्रह' : 'Why & All 9 Planets'}
        </button>
        <button type="button" className={`jm-tab-btn ${tab === 'reference' ? 'jm-tab-active' : ''}`} onClick={() => setTab('reference')}>
          {isHi ? 'संदर्भ (रुद्राक्ष · माला · रंग)' : 'Reference Guide'}
        </button>
        <button type="button" className={`jm-tab-btn ${tab === 'library' ? 'jm-tab-active' : ''}`} onClick={() => setTab('library')}>
          <Search size={14} /> {isHi ? 'पूरा डेटाबेस (Search)' : 'Full Library'}
        </button>
      </div>

      <div className="jm-tab-content">
        {/* TAB 1: CALM, SIMPLE, AUTHORITATIVE ASTROLOGER'S PRESCRIPTION */}
        {tab === 'prescription' && primaryPlanet && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Main Single Prescription Card */}
            <article
              style={{
                border: '1.5px solid #8a3b12',
                borderRadius: 14,
                padding: 20,
                background: 'var(--bg-elevated, #fffdf8)',
                boxShadow: '0 4px 16px rgba(138, 59, 18, 0.08)',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#8a3b12' }}>
                    {isHi ? 'अभी केवल यही 1 मुख्य उपाय करें' : 'Focus On This 1 Remedy Right Now'}
                  </div>
                  <h2 style={{ margin: '4px 0 4px', fontSize: 22 }}>
                    {trPlanet(primaryPlanet.planet, lang)}{' '}
                    <span style={{ fontSize: 15, fontWeight: 500 }} className="muted">
                      — {bucketMeta(primaryPlanet.bucket).label}
                    </span>
                  </h2>
                  <div className="muted" style={{ fontSize: 13 }}>
                    {(isHi ? primaryPlanet.reasonsHi : primaryPlanet.reasonsEn).slice(0, 2).join(' · ')}
                  </div>
                </div>
                <span className={`jm-badge ${bucketMeta(primaryPlanet.bucket).cls}`}>
                  {bucketMeta(primaryPlanet.bucket).label}
                </span>
              </div>

              {/* 3 Simple Steps */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <div style={{ padding: 14, borderRadius: 10, background: 'var(--bg-subtle, #f7efe2)' }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#8a3b12', marginBottom: 4 }}>
                    {isHi ? '1. रोज़ (केवल 2 मिनट)' : '1. Daily (Just 2 min)'}
                  </div>
                  <div style={{ fontSize: 13.5, lineHeight: 1.5 }}>
                    {isHi ? primaryPlanet.twoMinDailyHi : primaryPlanet.twoMinDailyEn}
                  </div>
                </div>

                <div style={{ padding: 14, borderRadius: 10, background: 'var(--bg-subtle, #f7efe2)' }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#8a3b12', marginBottom: 4 }}>
                    {isHi ? '2. सप्ताह में 1 बार' : '2. Once a Week'}
                  </div>
                  <div style={{ fontSize: 13.5, lineHeight: 1.5 }}>
                    {isHi ? primaryPlanet.weeklySevaHi : primaryPlanet.weeklySevaEn}
                  </div>
                </div>

                <div style={{ padding: 14, borderRadius: 10, background: 'var(--bg-subtle, #f7efe2)' }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#8a3b12', marginBottom: 4 }}>
                    {isHi ? '3. व्यवहार में सावधानी' : '3. One Daily Habit'}
                  </div>
                  <div style={{ fontSize: 13.5, lineHeight: 1.5 }}>
                    {isHi ? primaryPlanet.behavioralVowHi : primaryPlanet.behavioralVowEn}
                  </div>
                </div>
              </div>

              {/* Clear Start & Duration Row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  flexWrap: 'wrap',
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'rgba(138, 59, 18, 0.06)',
                  fontSize: 13,
                }}
              >
                <Calendar size={15} style={{ color: '#8a3b12', flexShrink: 0 }} />
                <span>
                  <strong>{isHi ? 'कब से:' : 'Start:'}</strong>{' '}
                  {isHi ? primaryPlanet.startTimingHi : primaryPlanet.startTimingEn}{' '}
                  <strong>{isHi ? 'कब तक:' : 'Until:'}</strong>{' '}
                  {isHi ? primaryPlanet.durationHi : primaryPlanet.durationEn}
                </span>
              </div>

              {/* Constructive Channeling (सकारात्मक रूपांतरण) — Single crisp line */}
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1px solid rgba(5, 150, 105, 0.3)',
                  background: 'rgba(5, 150, 105, 0.06)',
                  fontSize: 13,
                  lineHeight: 1.5,
                }}
              >
                <strong style={{ color: '#065f46' }}>
                  {isHi ? 'सकारात्मक रूपांतरण (Constructive Channeling): ' : 'Constructive Channeling: '}
                </strong>
                {isHi ? primaryPlanet.constructiveChanneling.actionHi : primaryPlanet.constructiveChanneling.actionEn}
                <div className="muted" style={{ fontSize: 11.5, marginTop: 2 }}>
                  {isHi ? primaryPlanet.constructiveChanneling.reasonHi : primaryPlanet.constructiveChanneling.reasonEn}
                </div>
              </div>

              {/* Compact Dhatu / Stone / Root + Lal Kitab Tradition Row */}
              {(() => {
                const dsr = DHATU_STONE_ROOT_BY_PLANET[primaryPlanet.planet];
                const canBoost = primaryPlanet.bucket === 'strengthen';
                return (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, fontSize: 12.5 }}>
                    <div style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid var(--border, #e5d6bd)', background: '#fffaf0', lineHeight: 1.5 }}>
                      <strong>{isHi ? 'धातु · रत्न · जड़:' : 'Metal · Stone · Root:'}</strong>{' '}
                      {canBoost ? (
                        <>
                          <div>{isHi ? `धातु: ${dsr.metalHi}` : `Metal: ${dsr.metalEn}`}</div>
                          <div>{isHi ? `रत्न/उपरत्न: ${dsr.stoneHi} / ${dsr.uparatnaHi}` : `Stone: ${dsr.stoneEn} / ${dsr.uparatnaEn}`}</div>
                          <div>{isHi ? `जड़: ${dsr.rootHi} (${dsr.threadColorHi})` : `Root: ${dsr.rootEn} (${dsr.threadColorEn})`}</div>
                        </>
                      ) : (
                        <div className="muted" style={{ marginTop: 2 }}>
                          {isHi
                            ? `${primaryPlanet.planet} के लिए रत्न/जड़ से बल बढ़ाना वर्जित है — दान, सेवा व मंत्र ही सुरक्षित हैं। (धातु संदर्भ: ${dsr.metalHi})`
                            : `Wearing boosting stones/roots is not advised for ${primaryPlanet.planet} here — use charity, seva & mantra instead. (Metal ref: ${dsr.metalEn})`}
                        </div>
                      )}
                    </div>
                    <div style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid var(--border, #e5d6bd)', background: '#fffaf0', lineHeight: 1.5 }}>
                      <strong>{primaryPlanet.lalKitabRef.citation}:</strong>
                      <div style={{ marginTop: 2 }}>
                        {isHi ? primaryPlanet.lalKitabRef.guidanceHi : primaryPlanet.lalKitabRef.guidanceEn}
                      </div>
                      {primaryPlanet.lokParamparaEn && (
                        <div className="muted" style={{ marginTop: 4, fontSize: 12 }}>
                          {isHi ? primaryPlanet.lokParamparaHi : primaryPlanet.lokParamparaEn}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Mantra + Tracker */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 10, borderTop: '1px solid var(--border, #efe3cf)' }}>
                <div style={{ fontSize: 14 }}>
                  <span className="muted" style={{ fontSize: 12 }}>{isHi ? 'सरल मंत्र:' : 'Simple Mantra:'}</span>{' '}
                  <strong>{isHi ? primaryPlanet.mantraDevanagari : primaryPlanet.mantraTranslit}</strong>{' '}
                  <span className="muted mono small-text">({primaryPlanet.mantraCount}x)</span>
                </div>
                {renderTracker(primaryPlanet.planet)}
              </div>
            </article>

            {/* Chart-Specific "Do NOT Donate" Caution — Single Crisp Box if triggered */}
            {report.noDonateWarnings.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: 'rgba(185, 28, 28, 0.06)',
                  border: '1px solid rgba(185, 28, 28, 0.25)',
                  fontSize: 13,
                  lineHeight: 1.5,
                }}
              >
                <AlertTriangle size={16} style={{ color: '#991b1b', flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong style={{ color: '#991b1b' }}>{isHi ? 'यह न करें: ' : 'Important Caution: '}</strong>
                  {report.noDonateWarnings.map((w) => (
                    <span key={w.id}>
                      <strong>{isHi ? w.triggerLabelHi : w.triggerLabelEn}</strong> — {isHi ? w.warningHi : w.warningEn}{' '}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Optional Secondary Planets (Collapsed by default so screen stays calm!) */}
            {secondaryPlanets.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="muted" style={{ fontSize: 12.5, fontWeight: 600 }}>
                  {isHi
                    ? 'अतिरिक्त सहयोग (वैकल्पिक — ऊपर वाला उपाय 7 दिन करने के बाद ही देखें):'
                    : 'Optional Supporting Remedies (only if you want more after 7 days):'}
                </div>
                {secondaryPlanets.map((p) => {
                  const isOpen = expandedSecondary === p.planet;
                  return (
                    <div
                      key={p.planet}
                      style={{
                        border: '1px solid var(--border, #e5d6bd)',
                        borderRadius: 10,
                        background: 'var(--bg-elevated, #fffdf8)',
                        overflow: 'hidden',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedSecondary(isOpen ? null : p.planet)}
                        style={{
                          width: '100%',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '10px 14px',
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          textAlign: 'left',
                          fontSize: 13.5,
                          color: 'inherit',
                        }}
                      >
                        <span>
                          <strong>{trPlanet(p.planet, lang)}</strong>{' '}
                          <span className="muted">— {isHi ? p.weeklySevaHi : p.weeklySevaEn}</span>
                        </span>
                        {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </button>
                      {isOpen && (
                        <div style={{ padding: '0 14px 12px', fontSize: 12.5, display: 'flex', flexDirection: 'column', gap: 6, borderTop: '1px solid var(--border, #efe3cf)' }}>
                          <div style={{ paddingTop: 8 }}>
                            <strong>{isHi ? 'रोज़ (2 मिनट):' : 'Daily (2 min):'}</strong> {isHi ? p.twoMinDailyHi : p.twoMinDailyEn}
                          </div>
                          <div>
                            <strong>{isHi ? 'मंत्र:' : 'Mantra:'}</strong> {isHi ? p.mantraDevanagari : p.mantraTranslit} ({p.mantraCount}x)
                          </div>
                          <div>
                            <strong>{isHi ? 'कब से:' : 'Start:'}</strong> {isHi ? p.startTimingHi : p.startTimingEn}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Calm Safety Note + Links to Deep Tabs */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 6 }}>
              <span className="muted" style={{ fontSize: 11.5 }}>
                {isHi
                  ? 'अस्वीकरण: ये पारंपरिक ज्योतिषीय उपाय हैं — चिकित्सा या कानूनी सलाह का विकल्प नहीं।'
                  : 'Note: Traditional astrological guidance — not a substitute for medical or legal advice.'}
              </span>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="oj-action-btn secondary" onClick={() => setTab('details')}>
                  {isHi ? 'विस्तृत कारण देखें' : 'See Full Reasoning'}
                </button>
                <button type="button" className="oj-action-btn secondary" onClick={() => setTab('reference')}>
                  {isHi ? 'रुद्राक्ष · माला · रंग' : 'Rudraksha · Mala · Colors'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SUPER-DYNAMIC 5-LEVEL DASHA, GOCHAR, SIGNIFICATORS & MEDICAL + THERAPY */}
        {tab === 'chart_therapy' && superReport && (
          <div className="jm-section">
            {/* 5-Level Dasha Chain */}
            <h2 className="jm-section-title" style={{ marginTop: 0 }}>
              {isHi ? '5-स्तरीय विंशोत्तरी दशा (MD → AD → PD → SD → PRD)' : '5-Level Vimshottari Dasha (MD → AD → PD → SD → PRD)'}
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>
              {superReport.dashaFiveLevels.map((d) => (
                <div key={d.level} style={{ padding: 10, borderRadius: 10, border: '1px solid var(--border, #e5d6bd)', background: 'var(--bg-subtle, #f7efe2)', fontSize: 12.5 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#8a3b12' }}>{d.level} · {isHi ? d.roleHi : d.roleEn}</div>
                  <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>{trPlanet(d.lord, lang)}</div>
                  <div className="muted mono small-text">{isHi ? 'तक:' : 'Ends:'} {d.endDateLocal}</div>
                </div>
              ))}
            </div>

            {/* Active Gochar Overlay */}
            <h3 className="jm-section-title" style={{ marginTop: 10 }}>
              {isHi ? 'सक्रिय गोचर प्रभाव (शनि, गुरु, राहु, केतु)' : 'Active Gochar Overlay (Saturn, Jupiter, Rahu, Ketu)'}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 8 }}>
              {superReport.gocharImpacts.map((g) => (
                <div key={g.planet} style={{ padding: 10, borderRadius: 10, border: '1px solid var(--border, #e5d6bd)', background: 'var(--bg-elevated, #fffdf8)', fontSize: 12.5 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{trPlanet(g.planet, lang)} ({g.transitSignName})</strong>
                    <span className={`jm-badge ${g.tone === 'supportive' ? 'jm-badge-pos' : g.tone === 'challenging' ? 'jm-badge-neg' : 'jm-badge-neu'}`}>
                      {g.tone}
                    </span>
                  </div>
                  <div className="muted" style={{ marginTop: 4 }}>{isHi ? g.noteHi : g.noteEn}</div>
                </div>
              ))}
            </div>

            {/* Medical Astrology + Ayurveda + Yoga + Mantra/Tantra + Therapy */}
            <h3 className="jm-section-title" style={{ marginTop: 10 }}>
              {isHi
                ? `मेडिकल ज्योतिष (प्रधान दोष: ${superReport.medicalPlan.dominantDosha}) — आयुर्वेद, योग, मंत्र/तंत्र व थेरेपी`
                : `Medical Astrology (Dominant: ${superReport.medicalPlan.dominantDosha}) — Ayurveda, Yoga, Mantra/Tantra & Therapy`}
            </h3>
            <div style={{ fontSize: 12, padding: '8px 10px', borderRadius: 8, background: 'rgba(138, 59, 18, 0.07)', border: '1px solid rgba(138, 59, 18, 0.2)' }}>
              {isHi
                ? 'महत्वपूर्ण: ये केवल पारंपरिक संवेदनशीलता संकेत हैं — कोई चिकित्सा निदान नहीं। स्वास्थ्य समस्या में लाइसेंस प्राप्त डॉक्टर से परामर्श लें।'
                : 'Note: Traditional constitutional tendencies only — never a medical diagnosis. Consult a licensed physician for any health concern.'}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
              <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border, #e5d6bd)', background: 'var(--bg-subtle, #f7efe2)', fontSize: 12.5 }}>
                <strong>{isHi ? 'आयुर्वेद दिनचर्या (गैर-चिकित्सीय)' : 'Ayurveda Lifestyle'}</strong>
                <div style={{ marginTop: 4 }}>{isHi ? superReport.medicalPlan.ayurvedaLifestyleHi : superReport.medicalPlan.ayurvedaLifestyleEn}</div>
              </div>
              <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border, #e5d6bd)', background: 'var(--bg-subtle, #f7efe2)', fontSize: 12.5 }}>
                <strong>{isHi ? 'योग व प्राणायाम' : 'Yoga & Pranayama'}</strong>
                <div style={{ marginTop: 4 }}>{isHi ? superReport.medicalPlan.yogaPranayamaHi : superReport.medicalPlan.yogaPranayamaEn}</div>
              </div>
              <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border, #e5d6bd)', background: 'var(--bg-subtle, #f7efe2)', fontSize: 12.5 }}>
                <strong>{isHi ? 'मंत्र व प्रतीकात्मक तंत्र' : 'Mantra & Symbolic Tantra'}</strong>
                <div style={{ marginTop: 4 }}>{isHi ? superReport.medicalPlan.mantraTantraHi : superReport.medicalPlan.mantraTantraEn}</div>
              </div>
            </div>

            {/* Scientific Evidence-Based Therapy Modalities (ZERO writer names!) */}
            <h3 className="jm-section-title" style={{ marginTop: 10 }}>
              {isHi ? 'वैज्ञानिक थेरेपी सुझाव (Evidence-Based Therapy)' : 'Evidence-Based Therapy Modalities'}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
              {superReport.medicalPlan.therapyRecommendations.map((t) => (
                <div key={t.modality} style={{ padding: 12, borderRadius: 10, border: '1px solid rgba(5, 150, 105, 0.35)', background: 'rgba(5, 150, 105, 0.06)', fontSize: 12.5 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4 }}>
                    <strong>{isHi ? t.titleHi : t.titleEn}</strong>
                    <span className="jm-badge jm-badge-pos">{t.modality}</span>
                  </div>
                  <div className="muted" style={{ marginTop: 4 }}>{isHi ? t.whenToUseHi : t.whenToUseEn}</div>
                  <div style={{ marginTop: 4 }}><strong>{isHi ? 'सरल अभ्यास:' : 'Action:'}</strong> {isHi ? t.practicalStepHi : t.practicalStepEn}</div>
                </div>
              ))}
            </div>

            {/* Top Constitutional Vulnerability Zones */}
            {superReport.medicalPlan.topVulnerabilities.length > 0 && (
              <div className="jm-table-wrap">
                <table className="jm-table">
                  <thead>
                    <tr>
                      <th>{isHi ? 'भाव / राशि' : 'House / Sign'}</th>
                      <th>{isHi ? 'संवेदनशील अंग क्षेत्र' : 'Traditional Body Focus'}</th>
                      <th>{isHi ? 'स्तर' : 'Level'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {superReport.medicalPlan.topVulnerabilities.map((v) => (
                      <tr key={v.houseNumber}>
                        <td className="mono">H{v.houseNumber} · {v.signName}</td>
                        <td className="small-cell">{isHi ? v.bodyPartsHi : v.bodyPartsEn}</td>
                        <td><span className="jm-badge jm-badge-neu">{v.severity}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Rashi & Nakshatra Significators */}
            <h3 className="jm-section-title" style={{ marginTop: 10 }}>
              {isHi ? 'राशि व नक्षत्र कारक (Lagna · Moon · Sun · AK)' : 'Rashi & Nakshatra Significators'}
            </h3>
            <div className="jm-table-wrap">
              <table className="jm-table">
                <thead>
                  <tr>
                    <th>{isHi ? 'बिंदु' : 'Point'}</th>
                    <th>{isHi ? 'नक्षत्र / राशि' : 'Nakshatra / Sign'}</th>
                    <th>{isHi ? 'स्वामी (बल)' : 'Lord (Strength)'}</th>
                    <th>{isHi ? 'देवता / तत्व' : 'Deity / Element'}</th>
                    <th>{isHi ? 'दिशा' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody>
                  {superReport.rashiProfile.map((r) => (
                    <tr key={r.roleEn}>
                      <td><strong>{isHi ? r.roleHi : r.roleEn}</strong></td>
                      <td className="small-cell">{r.signName} ({r.element})</td>
                      <td className="small-cell">{trPlanet(r.lord, lang)}</td>
                      <td className="small-cell">{isHi ? r.modalityHi : r.modalityEn}</td>
                      <td className="small-cell">{isHi ? 'राशि-तत्व अनुसार उपाय चुनें' : 'Align remedy to sign element'}</td>
                    </tr>
                  ))}
                  {superReport.nakshatraProfile.map((n) => (
                    <tr key={n.roleEn}>
                      <td><strong>{isHi ? n.roleHi : n.roleEn}</strong></td>
                      <td className="small-cell">{n.nakshatraName} ({n.gana} · {n.nadi})</td>
                      <td className="small-cell">{trPlanet(n.lord, lang)} ({n.lordStrength})</td>
                      <td className="small-cell">{n.deity}</td>
                      <td className="small-cell">{isHi ? n.actionHi : n.actionEn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Active Classical Doshas & Remedies */}
            {superReport.activeDoshaRemedies.length > 0 && (
              <>
                <h3 className="jm-section-title" style={{ marginTop: 10 }}>
                  {isHi ? 'सक्रिय शास्त्रीय दोष व उपाय (भंग जाँच सहित)' : 'Active Classical Doshas & Remedies (With Cancellation Check)'}
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
                  {superReport.activeDoshaRemedies.map((dr) => (
                    <div key={dr.id} style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border, #e5d6bd)', background: 'var(--bg-elevated, #fffdf8)', fontSize: 12.5, lineHeight: 1.5 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, marginBottom: 4 }}>
                        <strong>{isHi ? dr.nameHi : dr.nameEn}</strong>
                        <span className={`jm-badge ${dr.isCancelled ? 'jm-badge-pos' : 'jm-badge-neg'}`}>
                          {isHi ? dr.severityHi : dr.severity}
                        </span>
                      </div>
                      <div className="muted">{isHi ? dr.remedyHi : dr.remedyEn}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* All 12 Houses — SAV + Shadbala Strong vs Weak Protocol */}
            <h3 className="jm-section-title" style={{ marginTop: 10 }}>
              {isHi ? 'सभी 12 भावों के कारक (SAV + षड्बल नियम)' : 'All 12 Houses — SAV + Shadbala Protocol'}
            </h3>
            <div className="jm-table-wrap">
              <table className="jm-table">
                <thead>
                  <tr>
                    <th>{isHi ? 'भाव' : 'House'}</th>
                    <th>{isHi ? 'विषय' : 'Life Area'}</th>
                    <th>{isHi ? 'स्वामी / स्थिति' : 'Lord / Placed'}</th>
                    <th className="mono">SAV</th>
                    <th>{isHi ? 'बल' : 'Strength'}</th>
                    <th>{isHi ? 'क्या करें' : 'What To Do'}</th>
                  </tr>
                </thead>
                <tbody>
                  {superReport.houseMatrix.map((h) => (
                    <tr key={h.house}>
                      <td className="mono"><strong>H{h.house}</strong> ({h.signName})</td>
                      <td className="small-cell">{isHi ? h.areaHi : h.areaEn}</td>
                      <td className="small-cell">{trPlanet(h.lord, lang)} → H{h.lordPlacedHouse}</td>
                      <td className="mono small-cell"><strong>{h.savBindus}</strong></td>
                      <td>
                        <span className={`jm-badge ${h.strengthBand === 'Strong' ? 'jm-badge-pos' : h.strengthBand === 'Weak' ? 'jm-badge-neg' : 'jm-badge-neu'}`}>
                          {h.strengthBand}
                        </span>
                      </td>
                      <td className="small-cell">{isHi ? h.actionHi : h.actionEn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: STOTRAS & MANUAL JAPA */}
        {tab === 'stotras' && (
          <div className="jm-section">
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
                <strong>
                  {isHi ? 'इष्ट देव:' : 'Ishta Devata:'} {isHi ? report.ishtaDevata.deityHi : report.ishtaDevata.deityEn}
                </strong>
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
                      {isHi ? `सुझावित: ${s.recommendedCount}` : `Recommended: ${s.recommendedCount}x`} ·{' '}
                      <strong>{isHi ? `जप: ${count} / ${s.recommendedCount}` : `Tally: ${count} / ${s.recommendedCount}`}</strong>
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

        {/* TAB 3: FULL REASONING, 6-FACTOR CHECK, SCIENCE, ALL 9 PLANETS */}
        {tab === 'details' && (
          <div className="jm-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <h2 className="jm-section-title" style={{ margin: 0 }}>
                {showAllNine
                  ? (isHi ? 'सभी 9 ग्रहों का विश्लेषण' : 'All 9 Planets Analysis')
                  : (isHi ? 'शीर्ष 3 प्राथमिकता ग्रहों का विस्तृत आधार' : 'Top 3 Priority Planets — Full Reasoning')}
              </h2>
              <button type="button" className="oj-action-btn secondary" onClick={() => setShowAllNine((v) => !v)}>
                {showAllNine
                  ? (isHi ? 'केवल शीर्ष 3 दिखाएँ' : 'Show Top 3 Only')
                  : (isHi ? 'सभी 9 ग्रह दिखाएँ' : 'Show All 9 Planets')}
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(showAllNine ? report.allDiagnoses : report.priorityPlanets).map(renderDetailedPlanetCard)}
            </div>
          </div>
        )}

        {/* TAB 4: REFERENCE GUIDE (Rudraksha, Mala, Yantra, Deities, Gemstones, Colors, Modern) */}
        {tab === 'reference' && (
          <div className="jm-section">
            <p className="jm-section-desc" style={{ marginTop: 0 }}>
              {isHi ? report.mandalaRule.hi : report.mandalaRule.en}
            </p>

            {/* Gemstone Compatibility */}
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
              <strong>{isHi ? 'रत्न संगतता नियम:' : 'Gemstone Compatibility Rule:'}</strong>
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

            {/* Navagraha Dhatu, Ratna & Jad (External Only) Table */}
            <h3 className="jm-section-title" style={{ marginTop: 8 }}>
              {isHi ? 'नवग्रह धातु, रत्न (Stone), उपरत्न एवं जड़ (बाहरी धारण)' : 'Navagraha Metal (Dhatu), Stone (Ratna), Uparatna & Root (External Only)'}
            </h3>
            <div className="jm-table-wrap">
              <table className="jm-table">
                <thead>
                  <tr>
                    <th>{isHi ? 'ग्रह' : 'Planet'}</th>
                    <th>{isHi ? 'धातु' : 'Metal'}</th>
                    <th>{isHi ? 'रत्न / उपरत्न' : 'Stone / Uparatna'}</th>
                    <th>{isHi ? 'उंगली व दिन' : 'Finger & Day'}</th>
                    <th>{isHi ? 'जड़ (बाहरी)' : 'Root (External)'}</th>
                  </tr>
                </thead>
                <tbody>
                  {report.allDiagnoses.map((d) => {
                    const dsr = DHATU_STONE_ROOT_BY_PLANET[d.planet];
                    return (
                      <tr key={d.planet}>
                        <td><strong>{trPlanet(d.planet, lang)}</strong></td>
                        <td className="small-cell">{isHi ? dsr.metalHi : dsr.metalEn}</td>
                        <td className="small-cell">{isHi ? `${dsr.stoneHi} / ${dsr.uparatnaHi}` : `${dsr.stoneEn} / ${dsr.uparatnaEn}`}</td>
                        <td className="small-cell">{isHi ? dsr.fingerHi : dsr.fingerEn}</td>
                        <td className="small-cell">{isHi ? `${dsr.rootHi} (${dsr.threadColorHi})` : `${dsr.rootEn} (${dsr.threadColorEn})`}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Rudraksha / Mala / Yantra / Vrata Table */}
            <h3 className="jm-section-title" style={{ marginTop: 8 }}>
              {isHi ? 'नवग्रह रुद्राक्ष, माला, यंत्र एवं व्रत' : 'Navagraha Rudraksha, Mala, Yantra & Vrata'}
            </h3>
            <div className="jm-table-wrap">
              <table className="jm-table">
                <thead>
                  <tr>
                    <th>{isHi ? 'ग्रह' : 'Planet'}</th>
                    <th>{isHi ? 'रुद्राक्ष' : 'Rudraksha'}</th>
                    <th>{isHi ? 'माला' : 'Mala'}</th>
                    <th>{isHi ? 'यंत्र' : 'Yantra'}</th>
                    <th>{isHi ? 'व्रत' : 'Vrata'}</th>
                    <th>{isHi ? 'जप' : 'Japa'}</th>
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

            {/* Deities Table */}
            <h3 className="jm-section-title" style={{ marginTop: 8 }}>
              {isHi ? 'विष्णु अवतार एवं देव तुलना (BPHS · जैमिनी · लाल किताब)' : 'Deity & Avatar Traditions (BPHS · Jaimini · Lal Kitab)'}
            </h3>
            <div className="jm-table-wrap">
              <table className="jm-table">
                <thead>
                  <tr>
                    <th>{isHi ? 'ग्रह' : 'Planet'}</th>
                    <th>{isHi ? 'विष्णु अवतार' : 'Vishnu Avatar'}</th>
                    <th>{isHi ? 'पाराशर (BPHS)' : 'BPHS'}</th>
                    <th>{isHi ? 'जैमिनी' : 'Jaimini'}</th>
                    <th>{isHi ? 'लाल किताब' : 'Lal Kitab'}</th>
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

            {/* Colors */}
            <h3 className="jm-section-title" style={{ marginTop: 8 }}>
              {isHi ? 'विरोध-मुक्त रंग मार्गदर्शन' : 'Conflict-Free Colors'}
            </h3>
            {report.colors.conflictNoteEn && (
              <div className="jm-rd-rule">
                <AlertTriangle size={15} />
                <span>{isHi ? report.colors.conflictNoteHi : report.colors.conflictNoteEn}</span>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
              <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border, #e5d6bd)', background: 'var(--bg-subtle, #f7efe2)' }}>
                <strong>{isHi ? 'अनुकूल रंग' : 'Favorable'}</strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                  {report.colors.favorable.length === 0 ? (
                    <span className="muted small-text">{isHi ? 'हल्के न्यूट्रल रंग अनुकूल हैं।' : 'Neutral earthy tones are safest.'}</span>
                  ) : report.colors.favorable.map((c) => (
                    <div key={c.planet} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                      <span style={{ width: 14, height: 14, borderRadius: '50%', background: c.hex, border: '1px solid #4a2511' }} />
                      <span>{isHi ? c.nameHi : c.nameEn} ({trPlanet(c.planet, lang)})</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border, #e5d6bd)', background: 'var(--bg-subtle, #f7efe2)' }}>
                <strong>{isHi ? 'अधिक उपयोग से बचें' : 'Use Sparingly'}</strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                  {report.colors.avoid.length === 0 ? (
                    <span className="muted small-text">{isHi ? 'कोई कड़ा वर्जित रंग नहीं।' : 'No strict avoidance flags.'}</span>
                  ) : report.colors.avoid.map((c) => (
                    <div key={c.planet} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                      <span style={{ width: 14, height: 14, borderRadius: '50%', background: c.hex, border: '1px solid #4a2511' }} />
                      <span>{isHi ? c.nameHi : c.nameEn} ({trPlanet(c.planet, lang)})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Optional Modern Practices */}
            {modernTherapies && modernTherapies.length > 0 && (
              <>
                <h3 className="jm-section-title" style={{ marginTop: 8 }}>
                  {isHi ? 'वैकल्पिक आधुनिक पद्धतियाँ (Non-Vedic)' : 'Optional Modern Practices (Non-Vedic)'}
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
                  {modernTherapies.map((m) => (
                    <div key={m.id} className="jm-rd-rule" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                      <strong>{isHi ? m.titleHi : m.titleEn}</strong>
                      <span className="muted small-text">{isHi ? m.practiceHi : m.practiceEn}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 6: FULL SEARCHABLE REMEDY LIBRARY (Power Users) */}
        {tab === 'library' && (
          <div className="jm-section">
            <h2 className="jm-section-title" style={{ marginTop: 0 }}>
              {isHi
                ? 'संपूर्ण उपाय डेटाबेस (खोज व फ़िल्टर)'
                : 'Full Remedy Database Explorer (Search & Filter)'}
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 12 }}>
              <input
                type="text"
                placeholder={isHi ? 'खोजें (उदा. रक्तदान, रुद्राक्ष, नीलम, H8...)' : 'Search (e.g. blood, rudraksha, H8, CBT...)'}
                value={libQuery}
                onChange={(e) => setLibQuery(e.target.value)}
                style={{ minWidth: 240, flex: '1 1 240px', padding: '8px 12px', borderRadius: 10, border: '1px solid #dec9ae', background: '#fffdf9' }}
              />
              <select className="select-compact" value={libPlanet} onChange={(e) => setLibPlanet(e.target.value)}>
                <option value="All">{isHi ? 'सभी 9 ग्रह' : 'All 9 Planets'}</option>
                {report.allDiagnoses.map((d) => (
                  <option key={d.planet} value={d.planet}>{trPlanet(d.planet, lang)}</option>
                ))}
              </select>
              <select className="select-compact" value={libCat} onChange={(e) => setLibCat(e.target.value as LibraryCategory)}>
                <option value="All">{isHi ? 'सभी श्रेणियाँ' : 'All Categories'}</option>
                <option value="daan_vrata">{isHi ? 'दान व व्रत' : 'Daan & Vrata'}</option>
                <option value="mantra_deity">{isHi ? 'मंत्र व देव' : 'Mantra & Deity'}</option>
                <option value="metal_stone_root">{isHi ? 'धातु · रत्न · जड़' : 'Metal · Stone · Root'}</option>
                <option value="rudraksha_mala_yantra">{isHi ? 'रुद्राक्ष · माला · यंत्र' : 'Rudraksha · Mala · Yantra'}</option>
                <option value="lal_kitab">{isHi ? 'लाल किताब (108 भाव संदर्भ)' : 'Lal Kitab (108 House Refs)'}</option>
                <option value="channeling">{isHi ? 'सकारात्मक रूपांतरण' : 'Constructive Channeling'}</option>
                <option value="folklore_shakun">{isHi ? 'लोक परंपरा व शकुन' : 'Lok Parampara & Shakun'}</option>
                <option value="dosha_sav_bav">{isHi ? 'सक्रिय दोष व SAV/BAV' : 'Active Doshas & SAV/BAV'}</option>
                <option value="therapy">{isHi ? 'वैज्ञानिक थेरेपी' : 'Clinical Therapy'}</option>
              </select>
            </div>
            <div className="muted small-text" style={{ marginBottom: 10 }}>
              {isHi ? `कुल ${libraryEntries.length} उपाय प्रविष्टियाँ मिलीं` : `Showing ${libraryEntries.length} entries`}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 10, maxHeight: 620, overflowY: 'auto', paddingRight: 4 }}>
              {libraryEntries.slice(0, 180).map((it) => (
                <div key={it.id} style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border, #e5d6bd)', background: 'var(--bg-elevated, #fffdf8)', fontSize: 12.5, lineHeight: 1.5 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6, marginBottom: 4 }}>
                    <strong>{isHi ? it.titleHi : it.titleEn}</strong>
                    <span className="jm-badge jm-badge-neu" style={{ flexShrink: 0 }}>{it.badge}</span>
                  </div>
                  <div className="muted">{isHi ? it.bodyHi : it.bodyEn}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
