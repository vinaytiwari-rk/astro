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
import { formatDateDmy, formatDateTimeDmyAmPm } from '../../astro/time';
import type { BirthInput, CalcSettings, ChartData } from '../../astro/types';
import type { CityEntry } from '../../data/cities';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet, trSign, trTerm } from '../../i18n/translations';
import { DateDmyInput } from '../DateDmyInput';
import { InlineCityAutocomplete } from '../InlineCityAutocomplete';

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
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [quickAddOpen, setQuickAddOpen] = useState(false);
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
      name: quickForm.name.trim() || (isHi ? 'नवीन जातक' : 'New Native'),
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
      label: isHi ? 'कुंडली' : 'Kundli',
      icon: <Compass size={22} strokeWidth={1.9} />,
      gradient: 'linear-gradient(135deg, #d97706 0%, #92400e 100%)',
      glow: 'rgba(217, 119, 6, 0.28)',
    },
    {
      id: 'dasha',
      view: 'multi-dasha',
      label: isHi ? 'दशाएं' : 'Dashas',
      icon: <Clock size={22} strokeWidth={1.9} />,
      gradient: 'linear-gradient(135deg, #0284c7 0%, #1e40af 100%)',
      glow: 'rgba(2, 132, 199, 0.28)',
    },
    {
      id: 'predictions',
      view: 'predictions',
      sub: 'parashara_interpretations',
      label: isHi ? 'फलादेश' : 'Predict',
      icon: <Zap size={22} strokeWidth={1.9} />,
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #b45309 100%)',
      glow: 'rgba(245, 158, 11, 0.28)',
    },
    {
      id: 'milan',
      view: 'marriage-matching',
      label: isHi ? 'मिलान' : 'Match',
      icon: <Heart size={22} strokeWidth={1.9} />,
      gradient: 'linear-gradient(135deg, #e11d48 0%, #9f1239 100%)',
      glow: 'rgba(225, 29, 72, 0.26)',
    },
    {
      id: 'panchang',
      view: 'daily-panchanga',
      label: isHi ? 'पंचांग' : 'Panchang',
      icon: <Calendar size={22} strokeWidth={1.9} />,
      gradient: 'linear-gradient(135deg, #059669 0%, #065f46 100%)',
      glow: 'rgba(5, 150, 105, 0.26)',
    },
    {
      id: 'varshaphal',
      view: 'varshaphala',
      label: isHi ? 'वर्षफल' : 'Varshaphal',
      icon: <Sun size={22} strokeWidth={1.9} />,
      gradient: 'linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%)',
      glow: 'rgba(124, 58, 237, 0.26)',
    },
    {
      id: 'remedies',
      view: 'holistic-remedies',
      label: isHi ? 'उपाय व रत्न' : 'Remedies',
      icon: <Flame size={22} strokeWidth={1.9} />,
      gradient: 'linear-gradient(135deg, #ea580c 0%, #9a3412 100%)',
      glow: 'rgba(234, 88, 12, 0.26)',
    },
    {
      id: 'research-lab',
      view: 'relationship-explorer',
      label: isHi ? 'शोध केंद्र' : 'Research Lab',
      icon: <Compass size={22} strokeWidth={1.9} />,
      gradient: 'linear-gradient(135deg, #0ea5e9 0%, #0369a1 100%)',
      glow: 'rgba(14, 165, 233, 0.28)',
    },
    {
      id: 'booklet',
      view: 'booklet',
      label: isHi ? 'PDF पत्रिका' : 'PDF Report',
      icon: <FileText size={22} strokeWidth={1.9} />,
      gradient: 'linear-gradient(135deg, #475569 0%, #1e293b 100%)',
      glow: 'rgba(71, 85, 105, 0.26)',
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
                {activeInput.gender === 'female' ? (isHi ? 'स्त्री' : 'F') : activeInput.gender === 'male' ? (isHi ? 'पुरुष' : 'M') : 'O'}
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
            aria-label={isHi ? 'जन्म विवरण संपादित करें' : 'Edit Birth Details'}
          >
            <Edit3 size={15} />
          </button>
        </div>

        {/* Instant Vedic Pills */}
        <div className="mob-native-specs-row">
          <div className="mob-spec-chip">
            <span className="mob-spec-k">{isHi ? 'लग्न' : 'Lagna'}</span>
            <strong className="mob-spec-v">{trSign(chart.ascendant.signIndex, lang)}</strong>
          </div>
          <div className="mob-spec-chip">
            <span className="mob-spec-k">{isHi ? 'राशि' : 'Moon'}</span>
            <strong className="mob-spec-v">{trSign(moon.signIndex, lang)}</strong>
          </div>
          <div className="mob-spec-chip">
            <span className="mob-spec-k">{isHi ? 'नक्षत्र' : 'Nakshatra'}</span>
            <strong className="mob-spec-v">{moon.nakshatraName} · P{moon.pada}</strong>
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
            <span>{isHi ? 'कुंडली खोलें' : 'Open Kundli'}</span>
          </button>
          <button
            type="button"
            className="mob-cta-secondary"
            onClick={openQuickNewSheet}
          >
            <Plus size={16} />
            <span>{isHi ? 'नई कुंडली' : 'New Kundli'}</span>
          </button>
        </div>
      </section>

      {/* 2. Quick Profile Switcher Chips (if multiple profiles saved) */}
      {profiles.length > 1 && (
        <div className="mob-profile-rail" aria-label={isHi ? 'सहेजे गए जातक' : 'Saved Profiles'}>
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
          <h3>{isHi ? 'ज्योतिष टूल्स' : 'Astrology Services'}</h3>
          <span className="mob-section-hint">{isHi ? 'त्वरित सेवाएं' : 'Quick Access'}</span>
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
            {isHi ? 'प्रश्न + जन्म कुंडली हाइब्रिड' : 'PRASHNA + NATAL HYBRID'}
          </div>
          <div className="mob-oracle-banner-title">
            {isHi ? 'अपना प्रश्न पूछें और तुरंत समाधान पाएं' : 'Ask Diagnostic Oracle & Get Remedies'}
          </div>
          <div className="mob-oracle-banner-sub">
            {isHi ? '२३ जीवन क्षेत्र · वर्ग, दशा व गोचर विश्लेषण' : '23 life domains · Live divisional & transit engine'}
          </div>
        </div>
        <ChevronRight size={20} className="mob-oracle-arrow" />
      </button>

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
              <span>{isHi ? 'वर्तमान विंशोत्तरी दशा' : 'Active Vimshottari Dasha'}</span>
            </h3>
            <span className="mob-link-inline">
              {isHi ? 'विस्तार' : 'All Dashas'} <ArrowRight size={13} />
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
            <span>{formatDateDmy(new Date(activeDasha.maha.startMs).toISOString().slice(0, 10))}</span>
            <span>{Math.round(activeDasha.progress)}%</span>
            <span>{formatDateDmy(new Date(activeDasha.maha.endMs).toISOString().slice(0, 10))}</span>
          </div>
        </section>
      )}

      {/* 6. Live Today's Panchang Card */}
      <section className="mob-section-card">
        <div className="mob-section-head">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sun size={15} style={{ color: '#d97706' }} />
            <span>{isHi ? 'आज का पंचांग' : "Today's Panchang"}</span>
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
            <span className="mob-p-lbl">{isHi ? 'तिथि' : 'Tithi'}</span>
            <strong className="mob-p-val">
              {trTerm(livePanchangChart.panchang.tithi.name, lang)}
            </strong>
          </div>
          <div className="mob-panchang-tile">
            <span className="mob-p-lbl">{isHi ? 'नक्षत्र' : 'Nakshatra'}</span>
            <strong className="mob-p-val">
              {trTerm(livePanchangChart.panchang.nakshatra.name, lang)} (P{livePanchangChart.panchang.nakshatra.pada})
            </strong>
          </div>
          <div className="mob-panchang-tile">
            <span className="mob-p-lbl">{isHi ? 'योग' : 'Yoga'}</span>
            <strong className="mob-p-val">
              {trTerm(livePanchangChart.panchang.yoga.name, lang)}
            </strong>
          </div>
          <div className="mob-panchang-tile">
            <span className="mob-p-lbl">{isHi ? 'सूर्योदय / अस्त' : 'Sun Rise / Set'}</span>
            <strong className="mob-p-val">{choghadiyaToday.sunrise} · {choghadiyaToday.sunset}</strong>
          </div>
          <div className="mob-panchang-tile is-warn">
            <span className="mob-p-lbl">{isHi ? 'राहु काल' : 'Rahu Kalam'}</span>
            <strong className="mob-p-val" style={{ color: '#dc2626' }}>
              {livePanchangChart.panchang.rahuKalam || '--'}
            </strong>
          </div>
          <div className="mob-panchang-tile is-good">
            <span className="mob-p-lbl">{isHi ? 'चौघड़िया' : 'Choghadiya'}</span>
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
          <h3>{isHi ? 'आज का राशिफल' : 'Daily Rashifal'}</h3>
          <button
            type="button"
            className="mob-link-inline-btn"
            onClick={() => onNavigate('rashifal')}
          >
            <span>{isHi ? 'वार्षिक व विस्तृत फल' : 'Full Forecast'}</span>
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
                <span>{isHi ? 'नई जन्म कुंडली बनाएं' : 'Create New Kundli'}</span>
              </div>
              <button
                type="button"
                className="icon-tool-btn"
                onClick={() => setQuickAddOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleQuickSubmit} className="mob-quick-form">
              <div className="mob-form-field">
                <label>{isHi ? 'जातक का नाम' : 'Full Name'}</label>
                <input
                  type="text"
                  required
                  placeholder={isHi ? 'नाम दर्ज करें' : 'Enter name'}
                  value={quickForm.name}
                  onChange={(e) => setQuickForm({ ...quickForm, name: e.target.value })}
                />
              </div>

              <div className="mob-form-row-2">
                <div className="mob-form-field">
                  <label>{isHi ? 'लिंग' : 'Gender'}</label>
                  <select
                    value={quickForm.gender}
                    onChange={(e) => setQuickForm({ ...quickForm, gender: e.target.value as BirthInput['gender'] })}
                  >
                    <option value="male">{isHi ? 'पुरुष' : 'Male'}</option>
                    <option value="female">{isHi ? 'स्त्री' : 'Female'}</option>
                    <option value="other">{isHi ? 'अन्य' : 'Other'}</option>
                  </select>
                </div>

                <div className="mob-form-field">
                  <label>{isHi ? 'जन्म समय' : 'Birth Time'}</label>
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
                <label>{isHi ? 'जन्म दिनांक (DD-MM-YYYY)' : 'Date of Birth (DD-MM-YYYY)'}</label>
                <DateDmyInput
                  value={quickForm.date}
                  onChange={(d) => setQuickForm({ ...quickForm, date: d })}
                />
              </div>

              <div className="mob-form-field">
                <label>{isHi ? 'जन्म स्थान (शहर)' : 'Birth Place (City)'}</label>
                <InlineCityAutocomplete
                  value={quickForm.city}
                  country={quickForm.country}
                  lang={lang}
                  placeholder={isHi ? 'शहर खोजें...' : 'Search city...'}
                  onChangeText={(txt) => setQuickForm((prev) => ({ ...prev, city: txt }))}
                  onSelectCity={handleQuickCitySelect}
                />
              </div>

              <button type="submit" className="mob-cta-primary" style={{ width: '100%', height: '48px', marginTop: '6px' }}>
                <Layers size={16} />
                <span>{isHi ? 'कुंडली बनाएं व खोलें' : 'Generate & Open Kundli'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
