import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Edit3,
  ExternalLink,
  FileText,
  Globe,
  Grid3x3,
  Heart,
  HelpCircle,
  Home,
  Layers,
  Moon,
  RefreshCw,
  Rss,
  Search,
  ShieldAlert,
  Smile,
  Sparkles,
  Star,
  Sun,
  TrendingUp,
  User,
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
import type { BirthInput, CalcSettings, ChartData } from '../astro/types';
import type { CityEntry } from '../data/cities';
import { useLanguage } from '../i18n/LanguageContext';
import { trPlanet, trSign, trPortal, trTerm, trNav } from '../i18n/translations';
import { DateDmyInput } from './DateDmyInput';
import { InlineCityAutocomplete } from './InlineCityAutocomplete';

interface OnlineJyotishHomePortalProps {
  chart: ChartData;
  activeInput: BirthInput;
  profiles: BirthInput[];
  settings: CalcSettings;
  onSelectProfile: (id: string) => void;
  onNavigate: (view: string, sub?: string) => void;
  onOpenEditor: () => void;
  onOpenBooklet: () => void;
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
  onOpenBooklet,
  onApplyBirthInput,
}) => {
  const { lang, setLang } = useLanguage();
  const isHi = lang === 'hi';

  const trP = (key: string, hiText: string, enText: string): string => {
    if (lang === 'en') return enText;
    if (lang === 'hi') return hiText;
    const mapped = trPortal(key, lang);
    if (mapped && mapped !== key) return mapped;
    return enText;
  };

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

  return (
    <div className="oj-portal-root">
      {/* 1. Header Emblem & Hero Section */}
      <section className="oj-hero-banner">
        <div className="oj-hero-container">
          <div className="oj-emblem-row">
            <div className="oj-emblem-badge">
              <span className="oj-om-symbol" aria-hidden="true">ॐ</span>
              <div className="oj-emblem-text">
                <span className="oj-site-title">AV Astro Vibe</span>
                <span className="oj-site-org">{isHi ? 'वैदिक ज्योतिष एवं पंचांग' : 'Vedic Astrology & Panchang'}</span>
              </div>
            </div>
            <div className="oj-hero-tag">
              <span className="oj-pill-badge">{isHi ? 'वैदिक ज्योतिष सॉफ्टवेयर' : 'Vedic Astrology Software'}</span>
            </div>
          </div>

          <h1 className="oj-hero-heading">
            {trP('heroHeading', 'दैनिक जीवन के प्रश्नों हेतु प्रामाणिक वैदिक ज्योतिष', 'Vedic astrology for your everyday questions')}
          </h1>
          <p className="oj-hero-subtitle">
            {isHi
              ? 'जन्म कुंडली बनाएं, स्थानीय पंचांग देखें, कुंडली मिलान करें, दैनिक व वार्षिक राशिफल पढ़ें और विशिष्ट ज्योतिषीय कैलकुलेटरों का उपयोग करें। हमारे सॉफ्टवेयर में समस्त गणनाएं एवं संपूर्ण जन्म पत्रिका (Birth Report) उपलब्ध हैं।'
              : 'Create a Janam Kundli, check your local Panchang, compare horoscopes, read Rashifal and use specialist astrology calculators. Complete calculations and comprehensive Birth Report PDF documents.'}
          </p>

          {/* 4 Hero Action Buttons */}
          <div className="oj-hero-actions-grid">
            <button
              type="button"
              className="oj-btn-hero-primary"
              onClick={() => onNavigate('vedic-horoscope')}
            >
              <FileText size={17} />
              <span>{trP('createKundli', 'निःशुल्क कुंडली बनाएं', 'Create free Kundli')}</span>
            </button>

            <button
              type="button"
              className="oj-btn-hero-secondary"
              onClick={() => onNavigate('daily-panchanga')}
            >
              <Calendar size={17} />
              <span>{trP('viewPanchang', 'पंचांग देखें', 'View Panchang')}</span>
            </button>

            <button
              type="button"
              className="oj-btn-hero-secondary"
              onClick={() => onNavigate('marriage-matching')}
            >
              <Heart size={17} />
              <span>{trP('checkMatching', 'कुंडली मिलान', 'Check matching')}</span>
            </button>

            <button
              type="button"
              className="oj-btn-hero-secondary"
              onClick={() => onNavigate('workstation')}
            >
              <Sparkles size={17} />
              <span>{isHi ? 'डेस्कटॉप कार्यशाला' : 'Desktop Workstation'}</span>
            </button>
          </div>

          {/* Quick Feature Pills Bar */}
          <div className="oj-quick-pills-row">
            <button type="button" className="oj-link-pill" onClick={() => onNavigate('daily-rashifal')}>
              {isHi ? 'दैनिक राशिफल (Rashifal)' : 'Daily Rashifal'}
            </button>
            <button type="button" className="oj-link-pill" onClick={() => onNavigate('vedic-horoscope')}>
              {isHi ? 'जन्म कुंडली (Kundli)' : 'Birth chart (Kundli)'}
            </button>
            <button type="button" className="oj-link-pill" onClick={() => onNavigate('kp-horoscope')}>
              {isHi ? 'KP कुंडली (KP System)' : 'KP horoscope'}
            </button>
            <button type="button" className="oj-link-pill" onClick={() => onNavigate('baby-names')}>
              {isHi ? 'शिशु नामकरण (Newborn)' : 'Newborn horoscope'}
            </button>
            <button type="button" className="oj-link-pill" onClick={() => onNavigate('marriage-matching')}>
              {isHi ? 'गुण मिलान व दोष भंग' : 'Guna Milan with Dosha Bhanga'}
            </button>
            <button type="button" className="oj-link-pill" onClick={() => onNavigate('marriage-matching')}>
              {isHi ? 'नक्षत्र मिलान' : 'Nakshatra Matching'}
            </button>
            <button type="button" className="oj-link-pill" onClick={() => onNavigate('marriage-matching')}>
              {isHi ? 'दश कूट मिलान' : 'Dasha Koota matching'}
            </button>
            <button type="button" className="oj-link-pill" onClick={() => onNavigate('dasha-predictions')}>
              {isHi ? 'दशा फलादेश (Dasha)' : 'Dasha Prediction'}
            </button>
            <button type="button" className="oj-link-pill" onClick={() => onNavigate('transit-calendar')}>
              {isHi ? '365-दिवसीय गोचर कैलेंडर' : '365-Day Transit Calendar'}
            </button>
            <button type="button" className="oj-link-pill" onClick={() => onNavigate('workstation')}>
              {isHi ? 'AV Astro Vibe डेस्कटॉप कार्यशाला' : 'AV Astro Vibe Desktop Workstation'}
            </button>
            <button type="button" className="oj-link-pill" onClick={() => onNavigate('parashara-workstation')}>
              {isHi ? 'कक्ष्य गोचर, सहम व CIL कार्यशाला' : 'Kakshya, 50 Sahams & CIL Desk'}
            </button>
            <button type="button" className="oj-link-pill" onClick={() => onNavigate('financial-astrology')}>
              {isHi ? 'शेयर बाजार व इंदु लग्न' : 'Financial Astrology & Indu Lagna'}
            </button>
            <button type="button" className="oj-link-pill" onClick={() => onNavigate('samudrika-shastra')}>
              {isHi ? 'सामुद्रिक शास्त्र व हस्तरेखा' : 'Samudrika Shastra & Palmistry'}
            </button>
            <button type="button" className="oj-link-pill" onClick={() => onNavigate('astro-vastu')}>
              {isHi ? 'एस्ट्रो वास्तु शास्त्र (चक्र व गैलरी)' : 'Astro Vastu Shastra (Chakra & Gallery)'}
            </button>
            <button type="button" className="oj-link-pill" onClick={onOpenBooklet}>
              {isHi ? 'जन्म पत्रिका PDF (निःशुल्क)' : 'Birth Report PDF (Free)'}
            </button>
          </div>
        </div>
      </section>

      {/* Modern At-a-Glance Active Chart Hero Card */}
      <section className="oj-section" style={{ paddingBottom: 0 }}>
        <div className="oj-container">
          <div className="av-home-hero-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <span className="badge badge-accent">{isHi ? 'सक्रिय कुंडली सारांश' : 'Active Chart At-a-Glance'}</span>
                <h2 style={{ margin: '6px 0 0', fontSize: '18px', fontWeight: 800 }}>
                  {activeInput.name} · <span className="mono">{formatDateDmy(activeInput.date)}</span>
                </h2>
                <div className="muted" style={{ fontSize: '12.5px' }}>{activeInput.city} · {activeInput.time}</div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate('vedic-horoscope')}>
                  {isHi ? 'कुंडली खोलें' : 'Open Kundli'}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigate('daily-rashifal')}>
                  {isHi ? 'आज का राशिफल' : "Today's Forecast"}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigate('pro-studio')}>
                  {isHi ? 'प्रो स्टूडियो' : 'Pro Studio'}
                </button>
              </div>
            </div>
            <div className="av-home-hero-pills">
              <div className="av-home-hero-stat">
                <div className="av-home-hero-stat-label">{isHi ? 'लग्न (Ascendant)' : 'Lagna'}</div>
                <div className="av-home-hero-stat-val">{chart.ascendant.signName}</div>
              </div>
              <div className="av-home-hero-stat">
                <div className="av-home-hero-stat-label">{isHi ? 'चंद्र राशि (Moon)' : 'Moon Sign'}</div>
                <div className="av-home-hero-stat-val">{chart.planets.find((p) => p.id === 'Moon')?.signName ?? '—'}</div>
              </div>
              <div className="av-home-hero-stat">
                <div className="av-home-hero-stat-label">{isHi ? 'जन्म नक्षत्र' : 'Nakshatra'}</div>
                <div className="av-home-hero-stat-val">{chart.panchang.nakshatra.name}</div>
              </div>
              <div className="av-home-hero-stat">
                <div className="av-home-hero-stat-label">{isHi ? 'वर्तमान महादशा' : 'Active Dasha'}</div>
                <div className="av-home-hero-stat-val">
                  {(() => {
                    const nowMs = Date.now();
                    const md = chart.vimshottari.find((m) => nowMs >= m.startMs && nowMs < m.endMs);
                    const ad = md?.children?.find((a) => nowMs >= a.startMs && nowMs < a.endMs);
                    return md ? (ad ? `${md.lord} – ${ad.lord}` : md.lord) : '—';
                  })()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quick Birth Entry & Native Profile Card */}
      <section className="oj-section oj-quick-entry-section">
        <div className="oj-container">
          <div className="oj-entry-card">
            <div className="oj-entry-header">
              <div>
                <h3 className="oj-entry-title">
                  <User size={18} />
                  {trP('quickEntryTitle', 'त्वरित जन्म विवरण प्रविष्टि (Quick Birth Entry)', 'Quick Birth Details & Instant Horoscope')}
                </h3>
                <p className="oj-entry-sub">
                  {trP('quickEntrySub', 'जातक का नाम, जन्म दिनांक, समय व स्थान दर्ज करें। तुरंत संपूर्ण कुंडली गणना व फलादेश प्राप्त करें।', 'Enter birth date, exact time, and location to generate comprehensive Vedic calculations.')}
                </p>
              </div>
              <div className="oj-profile-switch-inline">
                <span className="small-text muted">{isHi ? 'सहेजे गए जातक:' : 'Saved Native:'}</span>
                <select
                  aria-label="Select Saved Native Profile"
                  value={activeInput.id}
                  onChange={(e) => onSelectProfile(e.target.value)}
                  className="oj-select-profile"
                >
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({formatDateTimeDmyAmPm(p.date, p.time)} · {p.city})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <form onSubmit={handleGenerateKundli} className="oj-entry-form-grid">
              <div className="oj-form-group">
                <label>{isHi ? 'जातक का नाम' : 'Native Name'}</label>
                <input
                  type="text"
                  required
                  placeholder={isHi ? 'नाम दर्ज करें' : 'Enter full name'}
                  value={quickForm.name}
                  onChange={(e) => setQuickForm({ ...quickForm, name: e.target.value })}
                  className="oj-input"
                />
              </div>

              <div className="oj-form-group">
                <label>{isHi ? 'लिंग' : 'Gender'}</label>
                <select
                  value={quickForm.gender}
                  onChange={(e) => setQuickForm({ ...quickForm, gender: e.target.value as any })}
                  className="oj-input"
                >
                  <option value="male">{trP('male', 'पुरुष (Male)', 'Male')}</option>
                  <option value="female">{isHi ? 'स्त्री (Female)' : 'Female'}</option>
                  <option value="other">{isHi ? 'अन्य (Other)' : 'Other'}</option>
                </select>
              </div>

              <div className="oj-form-group">
                <label>{isHi ? 'जन्म दिनांक (DD-MM-YYYY)' : 'Date of Birth (DD-MM-YYYY)'}</label>
                <DateDmyInput
                  value={quickForm.date}
                  onChange={(d) => setQuickForm({ ...quickForm, date: d })}
                  className="oj-input"
                />
              </div>

              <div className="oj-form-group">
                <label>{isHi ? 'जन्म समय (HH:MM:SS)' : 'Time of Birth (HH:MM:SS)'}</label>
                <input
                  type="time"
                  step="1"
                  required
                  value={quickForm.time.slice(0, 8)}
                  onChange={(e) => setQuickForm({ ...quickForm, time: e.target.value })}
                  className="oj-input"
                />
              </div>

              <div className="oj-form-group oj-form-group-full">
                <label>{isHi ? 'जन्म स्थान (शहर/राज्य/देश)' : 'Birth Place (City, State, Country)'}</label>
                <InlineCityAutocomplete
                  value={quickForm.city}
                  country={quickForm.country}
                  lang={lang}
                  placeholder={isHi ? 'शहर का नाम खोजें (उदा. Delhi, Mumbai, London)...' : 'Search city or birthplace...'}
                  onChangeText={(txt) => setQuickForm((prev) => ({ ...prev, city: txt }))}
                  onSelectCity={handleCitySelect}
                />
              </div>

              <div className="oj-form-actions oj-form-group-full">
                <button type="submit" className="oj-btn-primary">
                  <FileText size={16} />
                  <span>{trP('generateKundli', 'जन्म कुंडली बनाएं (Open Kundli) →', 'Generate Janam Kundli →')}</span>
                </button>
                <button
                  type="button"
                  className="oj-btn-outline"
                  onClick={() => {
                    onApplyBirthInput(quickForm);
                    onOpenBooklet();
                  }}
                >
                  <BookOpen size={16} />
                  <span>{isHi ? 'संपूर्ण जन्म पत्रिका PDF खोलें' : 'Open Birth Report (जन्म पत्रिका)'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* 3. Live Today's Panchang & Transits Bar */}
      <section className="oj-section oj-live-panchang-section">
        <div className="oj-container">
          <div className="oj-panchang-strip">
            <div className="oj-strip-head">
              <div className="oj-strip-title">
                <Clock size={16} />
                <strong>{trP('todayPanchang', 'आज का स्थानीय पंचांग एवं ग्रह गोचर', "Today's Live Panchang & Planetary Transits")}</strong>
                <span className="oj-badge-city">{activeInput.city || 'New Delhi'} · {formatDateDmy(currentMoment.date)}</span>
              </div>
              <button
                type="button"
                className="oj-btn-text"
                onClick={() => onNavigate('panchang')}
              >
                <span>{isHi ? 'विस्तृत पंचांग खोलें →' : 'View Full Panchang →'}</span>
              </button>
            </div>

            <div className="oj-strip-grid">
              <div className="oj-strip-item">
                <span className="oj-label">{trP('tithi', 'तिथि:', 'Tithi:')}</span>
                <span className="oj-val">
                  {trTerm(livePanchangChart.panchang.tithi.name, lang)} ({trTerm(livePanchangChart.panchang.tithi.paksha, lang)})
                </span>
              </div>
              <div className="oj-strip-item">
                <span className="oj-label">{trP('nakshatra', 'नक्षत्र:', 'Nakshatra:')}</span>
                <span className="oj-val">
                  {trTerm(livePanchangChart.panchang.nakshatra.name, lang)} (P{livePanchangChart.panchang.nakshatra.pada})
                </span>
              </div>
              <div className="oj-strip-item">
                <span className="oj-label">{trP('yoga', 'योग / करण:', 'Yoga / Karana:')}</span>
                <span className="oj-val">
                  {trTerm(livePanchangChart.panchang.yoga.name, lang)} · {trTerm(livePanchangChart.panchang.karana.name, lang)}
                </span>
              </div>
              <div className="oj-strip-item">
                <span className="oj-label">{isHi ? 'सूर्योदय / सूर्यास्त:' : 'Sun Rise / Set:'}</span>
                <span className="oj-val">{choghadiyaToday.sunrise} · {choghadiyaToday.sunset}</span>
              </div>
              <div className="oj-strip-item">
                <span className="oj-label">{trP('rahuKalam', 'राहु काल:', 'Rahu Kalam:')}</span>
                <span className="oj-val" style={{ color: 'var(--bad, #b91c1c)' }}>
                  {livePanchangChart.panchang.rahuKalam || '--'}
                </span>
              </div>
              <div className="oj-strip-item">
                <span className="oj-label">{isHi ? 'वर्तमान चौघड़िया:' : 'Active Choghadiya:'}</span>
                <span
                  className="oj-val"
                  style={{
                    color: activeChoghadiya.quality === 'best' || activeChoghadiya.quality === 'good' ? 'var(--good, #15803d)' : 'var(--warn, #b45309)',
                    fontWeight: 600,
                  }}
                >
                  {isHi ? activeChoghadiya.nameHi : activeChoghadiya.nameEn} ({activeChoghadiya.startTime} - {activeChoghadiya.endTime})
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. 12 Zodiac Signs Rashifal Section */}
      <section className="oj-section oj-rashifal-preview-section">
        <div className="oj-container">
          <div className="oj-section-header">
            <h2 className="oj-section-title">
              {isHi ? '12 राशियों का राशिफल (Rashifal in Your Language)' : 'Rashifal in your preferred language'}
            </h2>
            <p className="oj-section-desc">
              {isHi
                ? 'अपनी चंद्र राशि का चयन कर आज का फलादेश, ५ प्रमुख जीवन क्षेत्र एवं दैनिक व साप्ताहिक गोचर फलादेश देखें।'
                : 'Select an available Moon-sign forecast below for 5 core life domains and live planetary gochar syndication.'}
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

                  {/* 5 Core Thematic Domains Breakdown */}
                  <div style={{ marginTop: '14px', marginBottom: '16px' }}>
                    <h4 style={{ margin: '0 0 10px', fontSize: '14px', color: 'var(--text)' }}>
                      {isHi ? '५ प्रमुख जीवन क्षेत्र विस्तृत विश्लेषण' : '5 Core Thematic Domains Breakdown'}
                    </h4>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                        gap: '12px',
                      }}
                    >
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
                      <h4 className="oj-box-title">{isHi ? '2026 वार्षिक गोचर थीम (Yearly Theme)' : '2026 Yearly Transit Theme'}</h4>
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
                    <Rss size={18} style={{ color: '#ea580c' }} />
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
                      borderLeft: '3px solid #ea580c',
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
                          color: '#c2410c',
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

          </div>
  );
};