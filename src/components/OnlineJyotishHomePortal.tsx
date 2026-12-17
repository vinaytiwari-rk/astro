import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Heart,
  Home,
  RefreshCw,
  Rss,
  Smile,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { calculateChart } from '../astro/calculator';
import { SIGNS } from '../astro/constants';
import { computeDailyChoghadiyaAndGowri } from '../astro/panchangExtra';
import { computeRashifalReport, type RashiForecastItem } from '../astro/rashifalBabyRudraksha';
import {
  fetchClickAstroFeed,
  CLICKASTRO_DAILY_FEED_SNAPSHOT,
  CLICKASTRO_WEEKLY_FEED_SNAPSHOT,
  type FeedSignHoroscope,
} from '../astro/externalHoroscopeFeeds';
import { formatDateDmy, formatDateTimeDmyAmPm } from '../astro/time';
import { getRollingAstroYearContext } from '../astro/autoYearRollover';
import type { BirthInput, CalcSettings, ChartData } from '../astro/types';
import type { CityEntry } from '../data/cities';
import { useLanguage } from '../i18n/LanguageContext';
import { trPlanet, trSign } from '../i18n/translations';
import { DateDmyInput } from './DateDmyInput';
import { VedicChartSvg } from './VedicChartSvg';
import { AstroSagePortalSections } from './onlinejyotish/AstroSagePortalSections';
import { InlineCityAutocomplete } from './InlineCityAutocomplete';

interface OnlineJyotishHomePortalProps {
  chart: ChartData;
  activeInput: BirthInput;
  profiles: BirthInput[];
  settings: CalcSettings;
  onSelectProfile: (id: string) => void;
  onNavigate: (view: string, sub?: string) => void;
  onOpenEditor: () => void;
  onNewKundli?: () => void;
  onOpenBooklet: () => void;
  onOpenCommandPalette?: () => void;
  onApplyBirthInput: (input: BirthInput) => void;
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

export const OnlineJyotishHomePortal: React.FC<OnlineJyotishHomePortalProps> = ({
  chart,
  activeInput,
  profiles,
  settings,
  onSelectProfile,
  onNavigate,
  onOpenEditor,
  onNewKundli,
  onOpenBooklet,
  onApplyBirthInput,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  // --- Quick Kundli Generator Form ---
  const [quickForm, setQuickForm] = useState<BirthInput>(activeInput);
  useEffect(() => {
    setQuickForm(activeInput);
  }, [activeInput]);

  const handleCitySelect = (entry: CityEntry) => {
    setQuickForm((prev) => ({
      ...prev,
      city: entry.city,
      country: entry.country,
      latitude: entry.lat,
      longitude: entry.lng,
      timezone: entry.timezone,
    }));
  };

  const handleGenerateKundli = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyBirthInput(quickForm);
    onNavigate('vedic-horoscope');
  };

  // --- Real-time Live Panchang & Muhurta ---
  const [nowClock, setNowClock] = useState<Date>(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNowClock(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const currentMoment = useMemo(() => getLocalIsoAndTime(nowClock), [nowClock]);

  const livePanchangInput: BirthInput = useMemo(
    () => ({
      id: 'live-portal-panchang',
      name: 'Current Moment',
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

  // Active running Choghadiya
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

  // Rashifal Report (12 items)
  const rashifalReport: RashiForecastItem[] = useMemo(
    () => computeRashifalReport(chart, currentMoment.date),
    [chart, currentMoment.date]
  );

  const [selectedRashiIdx, setSelectedRashiIdx] = useState<number>(0);

  const activeRashiItem = rashifalReport[selectedRashiIdx] || rashifalReport[0];

  // Live Web Feeds State for Home
  const [portalRashifalSource, setPortalRashifalSource] = useState<'engine' | 'live_feeds'>('engine');
  const [portalFeedPeriod, setPortalFeedPeriod] = useState<'daily' | 'weekly'>('daily');
  const [portalFeedStatus, setPortalFeedStatus] = useState<'online' | 'cached'>('cached');
  const [portalFeedItems, setPortalFeedItems] = useState<FeedSignHoroscope[]>(CLICKASTRO_DAILY_FEED_SNAPSHOT);
  const [portalIsRefreshingFeed, setPortalIsRefreshingFeed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchClickAstroFeed(portalFeedPeriod, true).then((res) => {
      if (active) {
        setPortalFeedItems(res.items);
        setPortalFeedStatus(res.status);
      }
    });
    return () => {
      active = false;
    };
  }, [portalFeedPeriod]);

  const handlePortalRefreshFeed = async () => {
    setPortalIsRefreshingFeed(true);
    const res = await fetchClickAstroFeed(portalFeedPeriod, true, true);
    setPortalFeedItems(res.items);
    setPortalFeedStatus(res.status);
    setPortalIsRefreshingFeed(false);
  };

  const activePortalFeedItem = portalFeedItems[selectedRashiIdx] ?? portalFeedItems[0];

  const nowMs = Date.now();
  const activeMd = chart.vimshottari.find((m) => nowMs >= m.startMs && nowMs < m.endMs) ?? chart.vimshottari[0];
  const activeAd = activeMd?.children?.find((a) => nowMs >= a.startMs && nowMs < a.endMs);
  const activePd = activeAd?.children?.find((p) => nowMs >= p.startMs && nowMs < p.endMs);
  const mdPct = activeMd
    ? Math.max(0, Math.min(100, Math.round(((nowMs - activeMd.startMs) / Math.max(1, activeMd.endMs - activeMd.startMs)) * 100)))
    : 0;
  const moonPlanet = chart.planets.find((p) => p.id === 'Moon');

  return (
    <div className="oj-portal-root">
      {/* 1. Clean 3-Column Action Hero: Kundli / Birth Chart | Kundli Matching | Today's Panchang */}
      <div className="oj-container" style={{ paddingTop: '14px' }}>
        <div className="av-as-3col-hero">
          {/* Col 1: Kundli / Birth Chart */}
          <div className="av-as-hero-box">
            <div className="av-as-hero-box-head">{isHi ? 'कुंडली / जन्म पत्री' : 'Kundli / Birth Chart'}</div>
            <form onSubmit={handleGenerateKundli} className="av-as-mini-form">
              <input
                type="text"
                required
                placeholder={isHi ? 'नाम दर्ज करें' : 'Enter Name'}
                value={quickForm.name}
                onChange={(e) => setQuickForm({ ...quickForm, name: e.target.value })}
                className="oj-input"
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <select
                  value={quickForm.gender}
                  onChange={(e) => setQuickForm({ ...quickForm, gender: e.target.value as any })}
                  className="oj-input"
                >
                  <option value="male">{isHi ? 'पुरुष' : 'Male'}</option>
                  <option value="female">{isHi ? 'स्त्री' : 'Female'}</option>
                  <option value="other">{isHi ? 'अन्य' : 'Other'}</option>
                </select>
                <input
                  type="time"
                  step="1"
                  required
                  value={quickForm.time.slice(0, 8)}
                  onChange={(e) => setQuickForm({ ...quickForm, time: e.target.value })}
                  className="oj-input"
                />
              </div>
              <DateDmyInput
                value={quickForm.date}
                onChange={(d) => setQuickForm({ ...quickForm, date: d })}
                className="oj-input"
              />
              <InlineCityAutocomplete
                value={quickForm.city}
                country={quickForm.country}
                lang={lang}
                placeholder={isHi ? 'जन्म स्थान' : 'Birth Place'}
                onChangeText={(txt) => setQuickForm((prev) => ({ ...prev, city: txt }))}
                onSelectCity={handleCitySelect}
              />
              <button type="submit" className="av-as-orange-btn">
                {isHi ? 'कुंडली देखें (GET KUNDLI)' : 'GET KUNDLI'}
              </button>
            </form>
          </div>

          {/* Col 2: Kundli Matching */}
          <div className="av-as-hero-box">
            <div className="av-as-hero-box-head">{isHi ? 'कुंडली मिलान (Match)' : 'Kundli Matching'}</div>
            <div className="av-as-mini-body">
              <p className="muted" style={{ fontSize: '12.5px', margin: 0, lineHeight: 1.5 }}>
                {isHi
                  ? '36 गुण अष्टकूट मिलान, नाड़ी व भकूट दोष परिहार, मांगलिक मिलान तथा दशा सामंजस्य तुरंत जांचें।'
                  : 'Instant 36-Guna Ashtakoota compatibility, Nadi & Bhakoot cancellation, Manglik dosha & Dashakoota matching.'}
              </p>
              <div className="av-as-match-quick">
                <label style={{ fontSize: '11.5px', fontWeight: 700 }}>{isHi ? 'सहेजे गए जातक:' : 'Saved Profile:'}</label>
                <select
                  aria-label="Quick Match Profile"
                  value={activeInput.id}
                  onChange={(e) => onSelectProfile(e.target.value)}
                  className="oj-input"
                >
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({formatDateDmy(p.date)})</option>
                  ))}
                </select>
              </div>
              <button type="button" className="av-as-orange-btn" onClick={() => onNavigate('marriage-matching')}>
                {isHi ? 'मिलान करें (MATCH)' : 'MATCH KUNDLI'}
              </button>
            </div>
          </div>

          {/* Col 3: Today's Panchang */}
          <div className="av-as-hero-box">
            <div className="av-as-hero-box-head">{isHi ? 'आज का पंचांग' : "Today's Panchang"}</div>
            <div className="av-as-mini-body">
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#B45309' }} className="mono">
                {formatDateDmy(currentMoment.date)} · {activeInput.city}
              </div>
              <div className="av-as-panchang-rows">
                <div><span>{isHi ? 'तिथि:' : 'Tithi:'}</span> <strong>{livePanchangChart.panchang.tithi.paksha} {livePanchangChart.panchang.tithi.name}</strong></div>
                <div><span>{isHi ? 'नक्षत्र:' : 'Nakshatra:'}</span> <strong>{livePanchangChart.panchang.nakshatra.name}</strong></div>
                <div><span>{isHi ? 'योग:' : 'Yoga:'}</span> <strong>{livePanchangChart.panchang.yoga.name}</strong></div>
                <div><span>{isHi ? 'चौघड़िया:' : 'Choghadiya:'}</span> <strong>{activeChoghadiya ? activeChoghadiya.nameEn : '—'}</strong></div>
                <div><span>{isHi ? 'सूर्योदय / सूर्यास्त:' : 'Sun:'}</span> <strong className="mono">{choghadiyaToday.sunrise} / {choghadiyaToday.sunset}</strong></div>
              </div>
              <button type="button" className="av-as-orange-btn" onClick={() => onNavigate('daily-panchanga')}>
                {isHi ? 'पूर्ण पंचांग देखें' : 'VIEW PANCHANG'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 1.5 AstroSage-Style 65/35 Services + Auto-Rolling Year Panel & Directories */}
      <div className="oj-container" style={{ marginTop: '14px' }}>
        <AstroSagePortalSections hideNavStrip onNavigate={onNavigate} />
      </div>

      {/* 2. Unified 12 Zodiac Signs Rashifal Section */}
      <section className="oj-section oj-rashifal-preview-section">
        <div className="oj-container">
          <div className="oj-section-header">
            <h2 className="oj-section-title">
              {isHi ? '12 राशियों का राशिफल (Rashifal in Your Language)' : 'Rashifal in your preferred language'}
            </h2>
            <p className="oj-section-desc">
              {isHi
                ? 'अपनी चंद्र राशि का चयन कर आज का फलादेश, ६ प्रमुख जीवन एवं स्वास्थ्य क्षेत्र तथा गोचर विश्लेषण देखें।'
                : 'Select an available Moon-sign forecast below for 6 core life, health & remedy domains and live gochar updates.'}
            </p>
          </div>

          {/* Source Selector Tab */}
          <div
            style={{
              padding: '12px 16px',
              background: 'var(--bg-elevated, #ffffff)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              borderRadius: '10px',
              border: '1px solid var(--border-color, rgba(0,0,0,0.08))',
              marginBottom: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn btn-sm ${portalRashifalSource === 'engine' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setPortalRashifalSource('engine')}
                style={{ fontWeight: portalRashifalSource === 'engine' ? 700 : 500, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Sparkles size={14} />
                <span>{isHi ? 'AV Astro Vibe वैदिक गोचर फलित' : 'AV Astro Vibe Vedic Gochar'}</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm ${portalRashifalSource === 'live_feeds' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setPortalRashifalSource('live_feeds')}
                style={{ fontWeight: portalRashifalSource === 'live_feeds' ? 700 : 500, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Rss size={14} />
                <span>{isHi ? 'दैनिक व साप्ताहिक गोचर फलादेश (लाइव वेब फीड्स)' : 'Daily & Weekly Gochar Forecast (Live Feeds)'}</span>
              </button>
            </div>

            {portalRashifalSource === 'live_feeds' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    padding: '3px 8px',
                    borderRadius: '6px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    background: portalFeedStatus === 'online' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                    color: portalFeedStatus === 'online' ? '#059669' : '#d97706',
                    border: `1px solid ${portalFeedStatus === 'online' ? '#10b981' : '#f59e0b'}`,
                  }}
                >
                  {portalFeedStatus === 'online'
                    ? (isHi ? 'लाइव स्ट्रीम सक्रिय' : 'Live Stream Active')
                    : (isHi ? 'सत्यापित कैश सक्रिय' : 'Verified Cache Active')}
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  disabled={portalIsRefreshingFeed}
                  onClick={handlePortalRefreshFeed}
                  style={{ fontSize: '11.5px', padding: '4px 8px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  <RefreshCw size={12} className={portalIsRefreshingFeed ? 'spin' : ''} />
                  <span>{portalIsRefreshingFeed ? (isHi ? 'लोड हो रहा है...' : 'Refreshing...') : (isHi ? 'रिफ्रेश' : 'Refresh')}</span>
                </button>
              </div>
            )}
          </div>

          {/* ENGINE SOURCE VIEW */}
          {portalRashifalSource === 'engine' && (
            <>
              <div className="oj-rashi-selector-strip">
                {rashifalReport.map((r, idx) => (
                  <button
                    key={r.signIndex}
                    type="button"
                    className={`oj-rashi-pill ${selectedRashiIdx === idx ? 'is-active' : ''}`}
                    onClick={() => setSelectedRashiIdx(idx)}
                  >
                    <span className="oj-rashi-name">{trSign(r.signIndex, lang)}</span>
                  </button>
                ))}
              </div>

              {/* Active Selected Rashi Detail Card */}
              {activeRashiItem && (
                <div className="oj-rashi-detail-card">
                  <div className="oj-rashi-card-top">
                    <div>
                      <h3 className="oj-rashi-heading">
                        {trSign(activeRashiItem.signIndex, lang)}{' '}
                        {isHi ? 'राशि फलादेश' : 'Moon-Sign Guidance'}
                      </h3>
                      <span className="oj-rashi-sub">
                        {isHi ? 'स्वामी ग्रह:' : 'Ruling Planet:'}{' '}
                        <strong>{trPlanet(SIGNS[activeRashiItem.signIndex].lord, lang)}</strong> ·{' '}
                        <span style={{ color: '#059669', fontWeight: 700 }}>
                          {isHi ? activeRashiItem.moodHi : activeRashiItem.moodEn} ({activeRashiItem.score}/100)
                        </span>
                      </span>
                    </div>
                    <button
                      type="button"
                      className="oj-btn-outline btn-sm"
                      onClick={() => onNavigate('rashifal')}
                    >
                      {isHi ? 'संपूर्ण 12 राशियों का वार्षिक फल →' : 'View Full Rashifal Module →'}
                    </button>
                  </div>

                  {/* 6 Balanced Life Domains Grid (3 x 2) */}
                  <div style={{ marginTop: '14px', marginBottom: '16px' }}>
                    <h4 style={{ margin: '0 0 10px', fontSize: '14px', color: 'var(--text)' }}>
                      {isHi ? '६ प्रमुख जीवन व स्वास्थ्य विश्लेषण' : '6 Core Life, Health & Remedy Domains'}
                    </h4>
                    <div className="av-rashifal-domain-grid">
                      {activeRashiItem.thematicDomains && activeRashiItem.thematicDomains.map((dom) => {
                        const iconMap = {
                          mental_state: Smile,
                          work_career: TrendingUp,
                          love_attraction: Heart,
                          finance_relief: Zap,
                          family_siblings: Home,
                        };
                        const IconComp = iconMap[dom.domainId] || Sparkles;
                        const scoreColor =
                          dom.score >= 80 ? '#10b981' : dom.score >= 65 ? '#3b82f6' : '#f59e0b';

                        return (
                          <div
                            key={dom.domainId}
                            style={{
                              padding: '12px 14px',
                              borderRadius: '10px',
                              background: 'var(--bg-subtle, #f8fafc)',
                              border: '1px solid var(--border-color, rgba(0,0,0,0.08))',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '6px',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <IconComp size={15} style={{ color: scoreColor }} />
                                <strong style={{ fontSize: '13px' }}>
                                  {isHi ? dom.domainNameHi : dom.domainNameEn}
                                </strong>
                              </div>
                              <span style={{ fontSize: '12px', fontWeight: 700, color: scoreColor }}>
                                {dom.score}%
                              </span>
                            </div>

                            <div style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-muted)' }}>
                              {isHi ? dom.verdictHi : dom.verdictEn}
                            </div>

                            <p style={{ margin: 0, fontSize: '12px', lineHeight: 1.5, color: 'var(--text)' }}>
                              {isHi ? dom.adviceHi : dom.adviceEn}
                            </p>
                          </div>
                        );
                      })}

                      {/* 6th Balanced Card: Health & Auspicious Colour/Number */}
                      <div
                        style={{
                          padding: '12px 14px',
                          borderRadius: '10px',
                          background: 'var(--bg-subtle, #f8fafc)',
                          border: '1px solid var(--border-color, rgba(0,0,0,0.08))',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Sparkles size={15} style={{ color: '#059669' }} />
                            <strong style={{ fontSize: '13px' }}>
                              {isHi ? 'स्वास्थ्य व शुभ अंक/रंग' : 'Health & Lucky Pulse'}
                            </strong>
                          </div>
                          <span style={{ fontSize: '12px', fontWeight: 700, color: '#059669' }}>
                            #{activeRashiItem.luckyNumber}
                          </span>
                        </div>
                        <div style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-muted)' }}>
                          {isHi ? `शुभ रंग: ${activeRashiItem.luckyColorHi}` : `Lucky Color: ${activeRashiItem.luckyColorEn}`}
                        </div>
                        <p style={{ margin: 0, fontSize: '12px', lineHeight: 1.5, color: 'var(--text)' }}>
                          {isHi ? activeRashiItem.healthHi : activeRashiItem.healthEn}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 3 General Period Boxes */}
                  <div className="oj-rashi-content-grid">
                    <div className="oj-rashi-box">
                      <h4 className="oj-box-title">{isHi ? 'आज का फलादेश (Today)' : "Today's Guidance"}</h4>
                      <p>{isHi ? activeRashiItem.dailyHi : activeRashiItem.dailyEn}</p>
                    </div>
                    <div className="oj-rashi-box">
                      <h4 className="oj-box-title">{isHi ? 'मासिक फलादेश (Monthly Outlook)' : 'Monthly Outlook'}</h4>
                      <p>{isHi ? activeRashiItem.monthlyHi : activeRashiItem.monthlyEn}</p>
                    </div>
                    <div className="oj-rashi-box">
                      <h4 className="oj-box-title">{isHi ? `${getRollingAstroYearContext().featuredYear} वार्षिक गोचर थीम (Yearly Theme)` : `${getRollingAstroYearContext().featuredYear} Yearly Transit Theme`}</h4>
                      <p>{isHi ? activeRashiItem.yearlyHi : activeRashiItem.yearlyEn}</p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* LIVE WEB FEED VIEW */}
          {portalRashifalSource === 'live_feeds' && (
            <div className="oj-rashi-detail-card" style={{ marginTop: '10px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                  borderBottom: '1px solid var(--border-color, rgba(0,0,0,0.08))',
                  paddingBottom: '12px',
                  marginBottom: '14px',
                }}
              >
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Rss size={18} style={{ color: '#B45309' }} />
                    {isHi
                      ? `लाइव गोचर वेब फलादेश — ${portalFeedPeriod === 'daily' ? 'दैनिक राशिफल' : 'साप्ताहिक राशिफल'} (${activePortalFeedItem.pubDateFormatted})`
                      : `Live Gochar Web Forecast — ${portalFeedPeriod === 'daily' ? 'Daily Horoscope' : 'Weekly Horoscope'} (${activePortalFeedItem.pubDateFormatted})`}
                  </h3>
                  <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                    {isHi
                      ? 'प्रत्यक्ष वेब फीड्स द्वारा संकलित दैनिक व साप्ताहिक गोचर फलादेश'
                      : 'Live syndication feed from official astronomical FeedBurner channels'}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${portalFeedPeriod === 'daily' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setPortalFeedPeriod('daily')}
                  >
                    {isHi ? 'दैनिक फीड' : 'Daily Feed'}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${portalFeedPeriod === 'weekly' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setPortalFeedPeriod('weekly')}
                  >
                    {isHi ? 'साप्ताहिक फीड' : 'Weekly Feed'}
                  </button>
                </div>
              </div>

              {/* 12 Rashi Pill Selector */}
              <div className="oj-rashi-selector-strip" style={{ marginBottom: '14px' }}>
                {portalFeedItems.map((item, idx) => (
                  <button
                    key={item.signIndex}
                    type="button"
                    className={`oj-rashi-pill ${selectedRashiIdx === idx ? 'is-active' : ''}`}
                    onClick={() => setSelectedRashiIdx(idx)}
                  >
                    <span className="oj-rashi-name">{isHi ? item.signNameHi : item.signNameEn}</span>
                  </button>
                ))}
              </div>

              {/* Active Sign Feed Card */}
              <div
                style={{
                  padding: '16px 20px',
                  borderRadius: '12px',
                  background: 'var(--bg-elevated, #ffffff)',
                  border: '1px solid var(--border-color, rgba(0,0,0,0.1))',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
                  marginBottom: '14px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px',
                    marginBottom: '12px',
                    borderBottom: '1px solid var(--border-color, rgba(0,0,0,0.08))',
                    paddingBottom: '10px',
                  }}
                >
                  <div>
                    <h4 style={{ margin: 0, fontSize: '16px', color: 'var(--text)' }}>
                      {isHi
                        ? `${activePortalFeedItem.signNameHi} राशि (${activePortalFeedItem.signNameEn}) — ${portalFeedPeriod === 'daily' ? 'दैनिक राशिफल' : 'साप्ताहिक राशिफल'}`
                        : `${activePortalFeedItem.title}`}
                    </h4>
                    <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                      {isHi ? `प्रकाशन दिनांक: ${activePortalFeedItem.pubDateFormatted}` : `Published: ${activePortalFeedItem.pubDate}`}
                    </span>
                  </div>
                </div>

                {/* Bilingual Reading */}
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ fontSize: '13px', lineHeight: 1.6, color: 'var(--text)', marginBottom: '8px' }}>
                    <strong>{isHi ? 'हिंदी अनुवाद:' : 'Hindi Interpretation:'}</strong>{' '}
                    {activePortalFeedItem.descriptionHi}
                  </div>
                  <div
                    style={{
                      fontSize: '12.5px',
                      lineHeight: 1.5,
                      color: 'var(--text-muted)',
                      padding: '10px 14px',
                      background: 'var(--bg-subtle, #f8fafc)',
                      borderRadius: '8px',
                      borderLeft: '3px solid #D4A017',
                    }}
                  >
                    <strong>{isHi ? 'मूल अंग्रेजी पाठ:' : 'Original Feed Text:'}</strong>{' '}
                    {activePortalFeedItem.description}
                  </div>
                </div>

                {/* Key Themes Chips */}
                <div>
                  <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                    {isHi ? 'मुख्य ज्योतिषीय सूत्र व विषय:' : 'Key Astrological Highlights:'}
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {(isHi ? activePortalFeedItem.keyThemesHi : activePortalFeedItem.keyThemesEn).map((th, idx) => (
                      <span
                        key={idx}
                        style={{
                          padding: '3px 10px',
                          borderRadius: '9999px',
                          fontSize: '11px',
                          fontWeight: 600,
                          background: 'rgba(234, 88, 12, 0.1)',
                          color: '#92400E',
                          border: '1px solid rgba(234, 88, 12, 0.25)',
                        }}
                      >
                        {th}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Shastric Rationale Box */}
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: '10px',
                  background: 'rgba(59, 130, 246, 0.08)',
                  border: '1px solid rgba(59, 130, 246, 0.2)',
                  fontSize: '12px',
                  lineHeight: 1.5,
                  color: 'var(--text)',
                }}
              >
                <strong style={{ color: '#1d4ed8', display: 'block', marginBottom: '2px' }}>
                  {isHi ? 'AV Astro Vibe वैदिक गोचर तुलना व विश्लेषण:' : 'AV Astro Vibe Planetary Transit Root Rationale:'}
                </strong>
                {isHi
                  ? `आपकी चयनित ${activePortalFeedItem.signNameHi} राशि से आज चंद्रमा का गोचर ${activeRashiItem.thematicDomains ? activeRashiItem.thematicDomains[0].verdictHi : 'शुभ'} स्थिति दर्शाता है। सूर्य का प्रभाव कार्यक्षेत्र में वरिष्ठों से तालमेल की मांग करता है, जबकि शुक्र प्रेम संबंधों में वाणी की मिठास बनाए रखने का संकेत देते हैं।`
                  : `For ${activePortalFeedItem.signNameEn}, the transit Moon's relative placement underpins the daily emotional momentum (${activeRashiItem.thematicDomains ? activeRashiItem.thematicDomains[0].verdictEn : 'Auspicious'}), while Sun in transit dictates superiors' responsiveness and Venus governs relational harmony.`}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. Compact Active Native Snapshot Strip (Zero Redundant Tiles) */}
      <div className="oj-container" style={{ marginTop: '14px', paddingBottom: '22px' }}>
        <section className="av-home-compact-snapshot" aria-label="Active Chart Summary">
          <div className="av-snapshot-chart-col">
            <VedicChartSvg
              title={isHi ? 'लग्न (D-1)' : 'Lagna (D-1)'}
              style={settings.chartStyle}
              lagnaSignIndex={chart.ascendant.signIndex}
              compact
              items={chart.planets.map((p) => ({
                id: p.id,
                label: p.shortLabel,
                signIndex: p.signIndex,
                houseNumber: p.houseNumber,
                isRetrograde: p.isRetrograde,
                isCombust: p.isCombust,
                isVargottama: p.isVargottama,
                dignity: p.dignity,
              }))}
            />
          </div>

          <div className="av-snapshot-info-col">
            <div className="av-snapshot-head">
              <div>
                <span className="badge badge-accent">{isHi ? 'सक्रिय जन्म कुंडली' : 'ACTIVE NATIVE CHART'}</span>
                <h3 style={{ margin: '6px 0 2px', fontSize: '19px', fontWeight: 800 }}>
                  {activeInput.name} · <span className="mono" style={{ fontSize: '14px', color: 'var(--text-muted)' }}>{formatDateDmy(activeInput.date)} · {activeInput.time}</span>
                </h3>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  {activeInput.city} · {chart.ascendant.signName} {isHi ? 'लग्न' : 'Lagna'} · {moonPlanet?.signName ?? '—'} {isHi ? 'राशि' : 'Rashi'} · {chart.panchang.nakshatra.name}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={onOpenEditor}>
                  {isHi ? 'संपादित करें' : 'Edit Birth'}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={onNewKundli ?? onOpenEditor}>
                  {isHi ? '+ नई कुंडली' : '+ New Chart'}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigate('vedic-horoscope')}>
                  {isHi ? 'पूर्ण कुंडली →' : 'Full Chart →'}
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate('workstation')}>
                  {isHi ? 'प्रो कार्यशाला (F1–F8) →' : 'Open Workstation (F1–F8) →'}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={onOpenBooklet}>
                  {isHi ? 'PDF रिपोर्ट' : 'PDF Report'}
                </button>
              </div>
            </div>

            <div className="av-bento-dasha-card">
              <div className="av-bento-card-head">
                <strong>{isHi ? 'सक्रिय विंशोत्तरी दशा श्रृंखला' : 'Active Vimshottari Dasha'}</strong>
                <span className="mono badge">{mdPct}% {isHi ? 'पूर्ण' : 'elapsed'}</span>
              </div>
              <div className="av-bento-dasha-chain">
                <span><strong>MD:</strong> {activeMd?.lord ?? '—'} ({formatDateDmy(activeMd?.endMs)})</span>
                <span><strong>AD:</strong> {activeAd?.lord ?? '—'} ({formatDateDmy(activeAd?.endMs)})</span>
                {activePd && <span><strong>PD:</strong> {activePd.lord} ({formatDateDmy(activePd.endMs)})</span>}
              </div>
              <div className="av-dasha-progress-track">
                <div className="av-dasha-progress-fill" style={{ width: `${mdPct}%` }} />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};