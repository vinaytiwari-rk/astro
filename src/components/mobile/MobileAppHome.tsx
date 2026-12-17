import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronRight,
  Clock,
  Compass,
  Edit3,
  FileText,
  Flame,
  Heart,
  Layers,
  MapPin,
  Plus,
  Share2,
  Sparkles,
  Sun,
  User,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { calculateChart } from '../../astro/calculator';
import { SIGNS } from '../../astro/constants';
import { computeDailyChoghadiyaAndGowri } from '../../astro/panchangExtra';
import { computeRashifalReport, type RashiForecastItem } from '../../astro/rashifalBabyRudraksha';
import { formatDateDmy, formatDateTimeDmyAmPm, formatEpochMsToLocalIso } from '../../astro/time';
import type { BirthInput, CalcSettings, ChartData } from '../../astro/types';
import type { CityEntry } from '../../data/cities';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet, trSign, trTerm } from '../../i18n/translations';
import { DateDmyInput } from '../DateDmyInput';
import { InlineCityAutocomplete } from '../InlineCityAutocomplete';
import { CartoonAstroIcon } from '../icons/CartoonAstroIcons';
import { DecorativeGradientBadge } from '../icons/DecorativeGradientBadge';
import { shareAvAstroVibe } from '../../utils/shareApp';
import { AstroSagePortalSections } from '../onlinejyotish/AstroSagePortalSections';

interface MobileAppHomeProps {
  chart: ChartData;
  activeInput: BirthInput;
  profiles: BirthInput[];
  settings: CalcSettings;
  onSelectProfile: (id: string) => void;
  onNavigate: (view: string, sub?: string) => void;
  onOpenEditor: () => void;
  onOpenBooklet: () => void;
  onApplyBirthInput: (input: BirthInput) => void;
  onCreateNewProfile?: (input: BirthInput) => void;
}

function getLocalIsoAndTime(d: Date): { date: string; time: string; minutes: number } {
  const pad = (n: number) => String(n).padStart(2, '0');
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
  const minutes = d.getHours() * 60 + d.getMinutes();
  return { date, time, minutes };
}

function parseHhMm(hhmm: string): number {
  const parts = hhmm.trim().split(':');
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return -1;
  return h * 60 + m;
}

export const MobileAppHome: React.FC<MobileAppHomeProps> = ({
  chart,
  activeInput,
  profiles,
  settings,
  onSelectProfile,
  onNavigate,
  onOpenEditor,
  onOpenBooklet,
  onApplyBirthInput,
  onCreateNewProfile,
}) => {
  const { lang, t } = useLanguage();
  const isHi = lang === 'hi';
  const mh = t.mobileHome;

  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [quickForm, setQuickForm] = useState<BirthInput>(() => ({
    ...activeInput,
    id: `kundli-${Date.now()}`,
    name: '',
  }));

  const openQuickNewSheet = () => {
    setQuickForm({
      ...activeInput,
      id: `kundli-${Date.now()}`,
      name: '',
    });
    setQuickAddOpen(true);
  };

  const handleQuickCitySelect = (entry: CityEntry) => {
    setQuickForm((prev) => ({
      ...prev,
      city: entry.city,
      country: entry.country,
      latitude: entry.lat,
      longitude: entry.lng,
      timezone: entry.timezone,
    }));
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalInput: BirthInput = {
      ...quickForm,
      name: quickForm.name.trim() || mh.newNative,
    };
    if (onCreateNewProfile) {
      onCreateNewProfile(finalInput);
    } else {
      onApplyBirthInput(finalInput);
    }
    setQuickAddOpen(false);
    onNavigate('vedic-horoscope');
  };

  // Live clock for Panchang & Dasha
  const [nowClock, setNowClock] = useState<Date>(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNowClock(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const currentMoment = useMemo(() => getLocalIsoAndTime(nowClock), [nowClock]);
  const nowMs = nowClock.getTime();

  const livePanchangInput: BirthInput = useMemo(
    () => ({
      id: 'mobile-live-panchang',
      name: 'Now',
      gender: 'other',
      date: currentMoment.date,
      time: currentMoment.time,
      timezone: activeInput.timezone || 'Asia/Kolkata',
      city: activeInput.city || 'New Delhi',
      country: activeInput.country || 'India',
      latitude: activeInput.latitude || 28.6139,
      longitude: activeInput.longitude || 77.209,
    }),
    [currentMoment.date, currentMoment.time, activeInput]
  );

  const livePanchangChart = useMemo(
    () => calculateChart(livePanchangInput, settings),
    [livePanchangInput, settings]
  );

  const choghadiyaToday = useMemo(
    () =>
      computeDailyChoghadiyaAndGowri(
        currentMoment.date,
        activeInput.latitude || 28.6139,
        activeInput.longitude || 77.209,
        livePanchangChart.offsetMinutesUsed
      ),
    [currentMoment.date, activeInput, livePanchangChart.offsetMinutesUsed]
  );

  const activeChoghadiya = useMemo(() => {
    const srMin = parseHhMm(choghadiyaToday.sunrise);
    const ssMin = parseHhMm(choghadiyaToday.sunset);
    const nowM = currentMoment.minutes;
    const isDay = srMin >= 0 && ssMin >= 0 ? nowM >= srMin && nowM < ssMin : nowM >= 360 && nowM < 1080;
    const slots = isDay ? choghadiyaToday.dayChoghadiya : choghadiyaToday.nightChoghadiya;
    const current = slots.find((s) => {
      const a = parseHhMm(s.startTime);
      const b = parseHhMm(s.endTime);
      return nowM >= a && nowM < b;
    });
    return current || slots[0];
  }, [choghadiyaToday, currentMoment.minutes]);

  // Moon & Active Dasha
  const moon = useMemo(() => chart.planets.find((p) => p.id === 'Moon') || chart.ascendant, [chart]);

  const activeDasha = useMemo(() => {
    const maha = chart.vimshottari.find((m) => nowMs >= m.startMs && nowMs <= m.endMs) || chart.vimshottari[0];
    const antar = maha?.children?.find((a) => nowMs >= a.startMs && nowMs <= a.endMs) || maha?.children?.[0];
    const praty = antar?.children?.find((p) => nowMs >= p.startMs && nowMs <= p.endMs) || antar?.children?.[0];
    const progress =
      maha && maha.endMs > maha.startMs
        ? Math.min(100, Math.max(0, ((nowMs - maha.startMs) / (maha.endMs - maha.startMs)) * 100))
        : 0;
    return { maha, antar, praty, progress };
  }, [chart.vimshottari, nowMs]);

  // Rashifal
  const rashifalReport: RashiForecastItem[] = useMemo(
    () => computeRashifalReport(chart, currentMoment.date),
    [chart, currentMoment.date]
  );
  const [selectedRashiIdx, setSelectedRashiIdx] = useState<number>(() => moon.signIndex ?? 0);
  useEffect(() => {
    setSelectedRashiIdx(moon.signIndex ?? 0);
  }, [moon.signIndex]);

  const activeRashi = rashifalReport[selectedRashiIdx] || rashifalReport[0];

  const appGridTools: Array<{
    id: string;
    view: string;
    sub?: string;
    label: string;
    icon: React.ReactNode;
    gradient: string;
    glow: string;
  }> = [
    {
      id: 'kundli',
      view: 'vedic-horoscope',
      label: mh.tools.kundli,
      icon: <CartoonAstroIcon name="kundli" size={38} />,
      gradient: 'linear-gradient(135deg, #fff7ed 0%, #fed7aa 55%, #fdba74 100%)',
      glow: 'rgba(234, 88, 12, 0.34)',
    },
    {
      id: 'muhurta',
      view: 'muhurta',
      sub: 'sanskaras',
      label: isHi ? 'मुहूर्त (४३+)' : 'Muhurat (43+)',
      icon: <CartoonAstroIcon name="dhol_shehnai" size={38} />,
      gradient: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 55%, #fbbf24 100%)',
      glow: 'rgba(245, 158, 11, 0.36)',
    },
    {
      id: 'dasha',
      view: 'multi-dasha',
      label: mh.tools.dasha,
      icon: <CartoonAstroIcon name="btr" size={38} />,
      gradient: 'linear-gradient(135deg, #fef9c3 0%, #fde047 55%, #f59e0b 100%)',
      glow: 'rgba(217, 119, 6, 0.34)',
    },
    {
      id: 'predictions',
      view: 'predictions',
      sub: 'parashara_interpretations',
      label: mh.tools.predictions,
      icon: <CartoonAstroIcon name="predictions" size={38} />,
      gradient: 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 55%, #c4b5fd 100%)',
      glow: 'rgba(124, 58, 237, 0.32)',
    },
    {
      id: 'milan',
      view: 'marriage-matching',
      label: mh.tools.milan,
      icon: <CartoonAstroIcon name="matching" size={38} />,
      gradient: 'linear-gradient(135deg, #ffe4e6 0%, #fecdd3 55%, #fda4af 100%)',
      glow: 'rgba(225, 29, 72, 0.32)',
    },
    {
      id: 'panchang',
      view: 'daily-panchanga',
      label: mh.tools.panchang,
      icon: <CartoonAstroIcon name="panchang" size={38} />,
      gradient: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 55%, #fdba74 100%)',
      glow: 'rgba(234, 88, 12, 0.34)',
    },
    {
      id: 'varshaphal',
      view: 'varshaphala',
      label: mh.tools.varshaphal,
      icon: <CartoonAstroIcon name="deepak" size={38} />,
      gradient: 'linear-gradient(135deg, #ffedd5 0%, #fdba74 55%, #fb923c 100%)',
      glow: 'rgba(234, 88, 12, 0.34)',
    },
    {
      id: 'astro-vastu',
      view: 'astro-vastu',
      label: isHi ? 'वास्तु शास्त्र' : 'Vastu Shastra',
      icon: <CartoonAstroIcon name="vastu" size={38} />,
      gradient: 'linear-gradient(135deg, #fff1f5 0%, #fce7f3 55%, #fbcfe8 100%)',
      glow: 'rgba(236, 72, 153, 0.34)',
    },
    {
      id: 'medini',
      view: 'medini',
      label: isHi ? 'एवी मेदिनी' : 'AV Medini',
      icon: <CartoonAstroIcon name="medini" size={38} />,
      gradient: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 55%, #d97706 100%)',
      glow: 'rgba(146, 64, 14, 0.36)',
    },
    {
      id: 'workstation',
      view: 'workstation',
      label: isHi ? 'कार्यशाला F1–F8' : 'Workstation',
      icon: <CartoonAstroIcon name="workstation" size={38} />,
      gradient: 'linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 55%, #a5b4fc 100%)',
      glow: 'rgba(79, 70, 229, 0.32)',
    },
    {
      id: 'progeny-muhurta',
      view: 'progeny-muhurta',
      label: isHi ? 'संतान मुहूर्त' : 'Baby Muhurat',
      icon: <CartoonAstroIcon name="baby_muhurta" size={38} />,
      gradient: 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 55%, #f9a8d4 100%)',
      glow: 'rgba(236, 72, 153, 0.32)',
    },
    {
      id: 'remedies',
      view: 'holistic-remedies',
      label: mh.tools.remedies,
      icon: <CartoonAstroIcon name="gemstones" size={38} />,
      gradient: 'linear-gradient(135deg, #cffafe 0%, #a5f3fc 55%, #67e8f9 100%)',
      glow: 'rgba(6, 182, 212, 0.34)',
    },
    {
      id: 'research-lab',
      view: 'relationship-explorer',
      label: mh.tools.researchLab,
      icon: <CartoonAstroIcon name="kp_system" size={38} />,
      gradient: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 55%, #7dd3fc 100%)',
      glow: 'rgba(2, 132, 199, 0.34)',
    },
    {
      id: 'booklet',
      view: 'booklet',
      label: mh.tools.booklet,
      icon: <CartoonAstroIcon name="calendars" size={38} />,
      gradient: 'linear-gradient(135deg, #fef3c7 0%, #fed7aa 55%, #fca5a5 100%)',
      glow: 'rgba(220, 38, 38, 0.28)',
    },
    {
      id: 'share-app',
      view: 'share-app',
      label: shareCopied ? (isHi ? 'लिंक कॉपी!' : 'Copied!') : (isHi ? 'ऐप साझा करें' : 'Share App'),
      icon: (
        <DecorativeGradientBadge tone="rose" size={36} radius={11}>
          <Share2 size={18} />
        </DecorativeGradientBadge>
      ),
      gradient: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 55%, #fecdd3 100%)',
      glow: 'rgba(225, 29, 72, 0.32)',
    },
  ];

  return (
    <div className="mob-home-root">
      {/* 1. Native Profile Hero Card */}
      <section className="mob-native-hero-card">
        <div className="mob-native-hero-top">
          <div className="mob-native-avatar">
            <User size={20} />
          </div>
          <div className="mob-native-identity">
            <div className="mob-native-name-row">
              <h2 className="mob-native-name">{activeInput.name}</h2>
              <span className="mob-native-gender-pill">
                {activeInput.gender === 'female' ? mh.genderShort.female : activeInput.gender === 'male' ? mh.genderShort.male : mh.genderShort.other}
              </span>
            </div>
            <div className="mob-native-birthline">
              {formatDateTimeDmyAmPm(activeInput.date, activeInput.time)} · {activeInput.city}
            </div>
          </div>
          <button
            type="button"
            className="mob-hero-icon-pill"
            onClick={onOpenEditor}
            aria-label={mh.editBirthAria}
          >
            <Edit3 size={15} />
          </button>
        </div>

        {/* Instant Vedic Pills */}
        <div className="mob-native-specs-row">
          <div className="mob-spec-chip">
            <span className="mob-spec-k">{mh.lagna}</span>
            <strong className="mob-spec-v">{trSign(chart.ascendant.signIndex, lang)}</strong>
          </div>
          <div className="mob-spec-chip">
            <span className="mob-spec-k">{mh.moonSign}</span>
            <strong className="mob-spec-v">{trSign(moon.signIndex, lang)}</strong>
          </div>
          <div className="mob-spec-chip">
            <span className="mob-spec-k">{mh.nakshatra}</span>
            <strong className="mob-spec-v">{trTerm(moon.nakshatraName, lang)} · P{moon.pada}</strong>
          </div>
        </div>

        {/* Hero CTAs */}
        <div className="mob-native-hero-actions">
          <button
            type="button"
            className="mob-cta-primary"
            onClick={() => onNavigate('vedic-horoscope')}
          >
            <Compass size={16} />
            <span>{mh.openKundli}</span>
          </button>
          <button
            type="button"
            className="mob-cta-secondary"
            onClick={openQuickNewSheet}
          >
            <Plus size={16} />
            <span>{mh.newKundli}</span>
          </button>
        </div>
      </section>

      {/* 2. Quick Profile Switcher Chips (if multiple profiles saved) */}
      {profiles.length > 1 && (
        <div className="mob-profile-rail" aria-label={mh.savedProfiles}>
          {profiles.map((p) => {
            const isSel = p.id === activeInput.id;
            return (
              <button
                key={p.id}
                type="button"
                className={`mob-profile-chip ${isSel ? 'is-active' : ''}`}
                onClick={() => onSelectProfile(p.id)}
              >
                <Users size={12} />
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* 3. Feature App Icon Launcher Grid (4x2) */}
      <section className="mob-section-card">
        <div className="mob-section-head">
          <h3>{mh.astroServices}</h3>
          <span className="mob-section-hint">{mh.quickAccess}</span>
        </div>
        <div className="mob-app-grid">
          {appGridTools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              className="mob-app-tile"
              onClick={() => {
                if (tool.view === 'booklet') {
                  onOpenBooklet();
                } else if (tool.view === 'share-app') {
                  void shareAvAstroVibe(lang).then((r) => {
                    if (r === 'copied') {
                      setShareCopied(true);
                      window.setTimeout(() => setShareCopied(false), 2600);
                    }
                  });
                } else {
                  onNavigate(tool.view, tool.sub);
                }
              }}
            >
              <div
                className="mob-app-tile-icon"
                style={{
                  background: tool.gradient,
                  color: '#ffffff',
                  boxShadow: `0 6px 14px ${tool.glow}`,
                }}
              >
                {tool.icon}
              </div>
              <span className="mob-app-tile-label">{tool.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Prashna + Natal Dynamic Oracle Callout Card */}
      <button
        type="button"
        className="mob-oracle-banner"
        onClick={() => onNavigate('workstation', 'oracle')}
      >
        <div className="mob-oracle-banner-icon">
          <Sparkles size={22} />
        </div>
        <div className="mob-oracle-banner-body">
          <div className="mob-oracle-banner-tag">
            {mh.natalOracleBadge}
          </div>
          <div className="mob-oracle-banner-title">
            {mh.askOracleTitle}
          </div>
          <div className="mob-oracle-banner-sub">
            {mh.askOracleSub}
          </div>
        </div>
        <ChevronRight size={20} className="mob-oracle-arrow" />
      </button>

      <AstroSagePortalSections onNavigate={onNavigate} />

      {/* 5. Active Running Dasha Strip */}
      {activeDasha.maha && (
        <section
          className="mob-section-card mob-dasha-mini-card"
          onClick={() => onNavigate('multi-dasha')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter') onNavigate('multi-dasha'); }}
        >
          <div className="mob-section-head">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={15} style={{ color: 'var(--pl-accent-gold, #c59b27)' }} />
              <span>{mh.activeDasha}</span>
            </h3>
            <span className="mob-link-inline">
              {mh.allDashas} <ArrowRight size={13} />
            </span>
          </div>

          <div className="mob-dasha-lords-line">
            <strong>{trPlanet(activeDasha.maha.lord, lang)}</strong>
            <span className="mob-dasha-sep">/</span>
            <strong>{activeDasha.antar ? trPlanet(activeDasha.antar.lord, lang) : '—'}</strong>
            <span className="mob-dasha-sep">/</span>
            <span>{activeDasha.praty ? trPlanet(activeDasha.praty.lord, lang) : '—'}</span>
          </div>

          <div className="mob-dasha-bar-track">
            <div className="mob-dasha-bar-fill" style={{ width: `${activeDasha.progress}%` }} />
          </div>

          <div className="mob-dasha-dates-row">
            <span>{formatDateDmy(formatEpochMsToLocalIso(activeDasha.maha.startMs, chart.offsetMinutesUsed))}</span>
            <span>{Math.round(activeDasha.progress)}%</span>
            <span>{formatDateDmy(formatEpochMsToLocalIso(activeDasha.maha.endMs, chart.offsetMinutesUsed))}</span>
          </div>
        </section>
      )}

      {/* 6. Live Today's Panchang Card */}
      <section className="mob-section-card">
        <div className="mob-section-head">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sun size={15} style={{ color: '#d97706' }} />
            <span>{mh.todayPanchang}</span>
          </h3>
          <button
            type="button"
            className="mob-link-inline-btn"
            onClick={() => onNavigate('daily-panchanga')}
          >
            <span>{activeInput.city || 'Delhi'}</span>
            <ArrowRight size={13} />
          </button>
        </div>

        <div className="mob-panchang-grid">
          <div className="mob-panchang-tile">
            <span className="mob-p-lbl">{mh.tithi}</span>
            <strong className="mob-p-val">
              {trTerm(livePanchangChart.panchang.tithi.name, lang)}
            </strong>
          </div>
          <div className="mob-panchang-tile">
            <span className="mob-p-lbl">{mh.nakshatra}</span>
            <strong className="mob-p-val">
              {trTerm(livePanchangChart.panchang.nakshatra.name, lang)} (P{livePanchangChart.panchang.nakshatra.pada})
            </strong>
          </div>
          <div className="mob-panchang-tile">
            <span className="mob-p-lbl">{mh.yoga}</span>
            <strong className="mob-p-val">
              {trTerm(livePanchangChart.panchang.yoga.name, lang)}
            </strong>
          </div>
          <div className="mob-panchang-tile">
            <span className="mob-p-lbl">{mh.sunriseSunset}</span>
            <strong className="mob-p-val">{choghadiyaToday.sunrise} · {choghadiyaToday.sunset}</strong>
          </div>
          <div className="mob-panchang-tile is-warn">
            <span className="mob-p-lbl">{mh.rahuKalam}</span>
            <strong className="mob-p-val" style={{ color: '#dc2626' }}>
              {livePanchangChart.panchang.rahuKalam || '--'}
            </strong>
          </div>
          <div className="mob-panchang-tile is-good">
            <span className="mob-p-lbl">{mh.choghadiya}</span>
            <strong
              className="mob-p-val"
              style={{
                color: activeChoghadiya.quality === 'best' || activeChoghadiya.quality === 'good' ? '#059669' : '#d97706',
              }}
            >
              {isHi ? activeChoghadiya.nameHi : activeChoghadiya.nameEn}
            </strong>
          </div>
        </div>
      </section>

      {/* 7. 12-Rashi Daily Rashifal Horizontal Carousel */}
      <section className="mob-section-card">
        <div className="mob-section-head">
          <h3>{mh.dailyRashifal}</h3>
          <button
            type="button"
            className="mob-link-inline-btn"
            onClick={() => onNavigate('rashifal')}
          >
            <span>{mh.fullForecast}</span>
            <ArrowRight size={13} />
          </button>
        </div>

        {/* Snap-scroll horizontal Rashi selector */}
        <div className="mob-rashi-rail">
          {rashifalReport.map((r, idx) => (
            <button
              key={r.signIndex}
              type="button"
              className={`mob-rashi-chip ${selectedRashiIdx === idx ? 'is-active' : ''}`}
              onClick={() => setSelectedRashiIdx(idx)}
            >
              {trSign(r.signIndex, lang)}
            </button>
          ))}
        </div>

        {activeRashi && (
          <div className="mob-rashi-summary-box">
            <div className="mob-rashi-sum-head">
              <div>
                <strong>{trSign(activeRashi.signIndex, lang)}</strong>
                <span className="mob-rashi-lord">
                  {' '}· {trPlanet(SIGNS[activeRashi.signIndex].lord, lang)}
                </span>
              </div>
              <span className="mob-score-badge">
                {activeRashi.score}/100
              </span>
            </div>

            <p className="mob-rashi-daily-text">
              {isHi ? activeRashi.dailyHi : activeRashi.dailyEn}
            </p>

            {/* Concise 3-pill highlight metrics so Home stays clean */}
            {activeRashi.thematicDomains && (
              <div className="mob-domain-pills-row">
                {activeRashi.thematicDomains.slice(0, 3).map((dom) => {
                  const barColor = dom.score >= 80 ? '#10b981' : dom.score >= 65 ? '#3b82f6' : '#f59e0b';
                  return (
                    <div key={dom.domainId} className="mob-domain-chip-mini">
                      <span className="mob-domain-chip-lbl">{isHi ? dom.domainNameHi : dom.domainNameEn}</span>
                      <strong style={{ color: barColor }}>{dom.score}%</strong>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Quick Create Kundli Bottom Sheet */}
      {quickAddOpen && (
        <div className="av-btr-backdrop" onClick={() => setQuickAddOpen(false)}>
          <div className="av-btr-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="av-btr-handle" />
            <div className="av-btr-header">
              <div className="av-btr-title">
                <BookOpen size={18} style={{ color: 'var(--pl-accent-gold, #c59b27)' }} />
                <span>{mh.createKundliTitle}</span>
              </div>
              <button
                type="button"
                className="icon-tool-btn"
                onClick={() => setQuickAddOpen(false)}
                aria-label={t.common.close}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleQuickSubmit} className="mob-quick-form">
              <div className="mob-form-field">
                <label>{mh.fullName}</label>
                <input
                  type="text"
                  required
                  placeholder={mh.enterName}
                  value={quickForm.name}
                  onChange={(e) => setQuickForm({ ...quickForm, name: e.target.value })}
                />
              </div>

              <div className="mob-form-row-2">
                <div className="mob-form-field">
                  <label>{mh.gender}</label>
                  <select
                    value={quickForm.gender}
                    onChange={(e) => setQuickForm({ ...quickForm, gender: e.target.value as BirthInput['gender'] })}
                  >
                    <option value="male">{mh.male}</option>
                    <option value="female">{mh.female}</option>
                    <option value="other">{mh.other}</option>
                  </select>
                </div>

                <div className="mob-form-field">
                  <label>{mh.birthTime}</label>
                  <input
                    type="time"
                    step="1"
                    required
                    value={quickForm.time.slice(0, 8)}
                    onChange={(e) => setQuickForm({ ...quickForm, time: e.target.value })}
                  />
                </div>
              </div>

              <div className="mob-form-field">
                <label>{mh.birthDate}</label>
                <DateDmyInput
                  value={quickForm.date}
                  onChange={(d) => setQuickForm({ ...quickForm, date: d })}
                />
              </div>

              <div className="mob-form-field">
                <label>{mh.birthPlace}</label>
                <InlineCityAutocomplete
                  value={quickForm.city}
                  country={quickForm.country}
                  lang={lang}
                  placeholder={mh.searchCity}
                  onChangeText={(txt) => setQuickForm((prev) => ({ ...prev, city: txt }))}
                  onSelectCity={handleQuickCitySelect}
                />
              </div>

              <button type="submit" className="mob-cta-primary" style={{ width: '100%', height: '48px', marginTop: '6px' }}>
                <Layers size={16} />
                <span>{mh.generateOpen}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
