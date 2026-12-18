import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Calendar, Sparkles } from 'lucide-react';
import {
  ABUJHA_UNIVERSAL_MUHURTAS,
  findAuspiciousMuhurtas,
  findAuspiciousMuhurtasAsync,
  MUHURTA_CATEGORY_LABELS,
  PURPOSE_META,
  type MuhurtaCategoryGroup,
  type MuhurtaPurpose,
} from '../../astro/muhurtaFinder';
import { computeDailyChoghadiyaAndGowri, computeShraddhaAndVarshiki } from '../../astro/panchangExtra';
import { computeDailySpecials } from '../../astro/panchangSpecialsEngine';
import {
  computeJainPachchakkhanReport,
  computePanchakaRahitaReport,
  computeShubhaHoraiAndAbhijit,
} from '../../astro/drikMuhuratEngine';
import { ACTIVITY_META, BIRD_META, computePanchaPakshiDay } from '../../astro/panchaPakshiAndKaksha';
import { computeComprehensiveNadiReport } from '../../astro/nadiAstrology';
import { computeBhriguChakraAndNadiAmsas } from '../../astro/predictions/bhriguChakraPaddhati';
import { formatDateDmy, getLocalTodayIso } from '../../astro/time';
import type { CalcSettings, ChartData } from '../../astro/types';
import { DEFAULT_SETTINGS } from '../../data/cities';
import { useLanguage } from '../../i18n/LanguageContext';
import { DateDmyInput } from '../DateDmyInput';
import { CartoonAstroIcon, type CartoonIconName } from '../icons/CartoonAstroIcons';

export type MuhurtaSectionId =
  | 'vivah'
  | 'griha_pravesh'
  | 'vehicle'
  | 'property'
  | 'all_spheres'
  | 'abhijit'
  | 'choghadiya'
  | 'do_ghati'
  | 'lagna'
  | 'hora'
  | 'panchaka_rahita'
  | 'jain_pachchakkhan'
  | 'pancha_pakshi'
  | 'shraddha';

interface MuhurtaPrashnaViewProps {
  chart: ChartData;
  settings?: CalcSettings;
  initialTab?: 'muhurta' | 'nadi';
  initialSection?: MuhurtaSectionId;
  initialCategory?: MuhurtaCategoryGroup;
  initialPurpose?: MuhurtaPurpose;
}

const MUHURAT_CARDS: Array<{
  id: MuhurtaSectionId;
  group: 'ceremonial' | 'daily' | 'special';
  titleEn: string;
  titleHi: string;
  subEn: string;
  subHi: string;
  icon: CartoonIconName;
}> = [
  { id: 'vivah', group: 'ceremonial', titleEn: 'Vivah Muhurat', titleHi: 'विवाह मुहूर्त', subEn: 'Auspicious Marriage Dates', subHi: 'शुभ विवाह तिथियाँ', icon: 'dhol_shehnai' },
  { id: 'griha_pravesh', group: 'ceremonial', titleEn: 'Griha Pravesh', titleHi: 'गृह प्रवेश', subEn: 'Housewarming Dates', subHi: 'नवीन गृह प्रवेश मुहूर्त', icon: 'griha_pravesh' },
  { id: 'vehicle', group: 'ceremonial', titleEn: 'Vehicle Purchase Dates', titleHi: 'वाहन क्रय मुहूर्त', subEn: 'Vahan Muhurat Dates', subHi: 'नई गाड़ी / वाहन खरीदी', icon: 'vahan' },
  { id: 'property', group: 'ceremonial', titleEn: 'Property Purchase Dates', titleHi: 'भूमि व संपत्ति क्रय', subEn: 'Plot, Home & Registry', subHi: 'ज़मीन, फ्लैट व रजिस्ट्री', icon: 'property' },
  { id: 'abhijit', group: 'daily', titleEn: 'Abhijit Muhurat', titleHi: 'अभिजित मुहूर्त', subEn: 'Daily Midday & Sandhya', subHi: 'दैनिक मध्याह्न शुभ समय', icon: 'deepak' },
  { id: 'choghadiya', group: 'daily', titleEn: 'Choghadiya Muhurat', titleHi: 'चौघड़िया मुहूर्त', subEn: 'Amrit, Shubh & Labh Slots', subHi: 'दिन व रात के ८-८ चौघड़िया', icon: 'deepak' },
  { id: 'do_ghati', group: 'daily', titleEn: 'Do Ghati Muhurat', titleHi: 'दो घटी मुहूर्त', subEn: '15 Daytime Muhurtas', subHi: 'सूर्योदय से १५ दैनिक मुहूर्त', icon: 'deepak' },
  { id: 'lagna', group: 'daily', titleEn: 'Lagna Muhurat', titleHi: 'लग्न मुहूर्त सारणी', subEn: '24-Hour Rising Lagnas', subHi: '१२ राशियों का उदय समय', icon: 'deepak' },
  { id: 'hora', group: 'daily', titleEn: 'Shubha Horai', titleHi: 'शुभ होरा चक्र', subEn: '24 Planetary Hours', subHi: '२४ ग्रह होरा समय सारणी', icon: 'deepak' },
  { id: 'panchaka_rahita', group: 'daily', titleEn: 'Panchaka Rahita Muhurat', titleHi: 'पंचक रहित मुहूर्त', subEn: 'Dosha-Free Lagna Check', subHi: 'मृत्यु/अग्नि/चोर पंचक जांच', icon: 'deepak' },
  { id: 'jain_pachchakkhan', group: 'special', titleEn: 'Jain Pachchakkhan', titleHi: 'जैन पच्चक्खाण समय', subEn: 'Navkarshi, Porsi & Chauvihar', subHi: 'नवकारशी, पोरसी व चौविहार', icon: 'jain_pachchakkhan' },
  { id: 'pancha_pakshi', group: 'special', titleEn: 'Pancha Pakshi Activities', titleHi: 'पंच पक्षी शास्त्र', subEn: '5-Bird Ruling & Eating Slots', subHi: 'राज व भोजन शुभ घड़ी', icon: 'pancha_pakshi' },
  { id: 'shraddha', group: 'special', titleEn: 'Varshiki & Pitru Paksha Shraddha', titleHi: 'वार्षिकी एवं पितृ पक्ष श्राद्ध', subEn: 'Death Tithi, Varshiki & Mahalaya', subHi: 'मृत व्यक्ति की वार्षिकी व श्राद्ध तिथि', icon: 'deepak' },
  { id: 'all_spheres', group: 'ceremonial', titleEn: '16 Sanskaras & All 8 Spheres', titleHi: '१६ संस्कार व सभी मुहूर्त', subEn: 'Politics · Cinema · Tech · Agri · Health', subHi: 'राजनीति · सिनेमा · व्यापार · कृषि · स्वास्थ्य', icon: 'election_badge' },
];

function mergeContiguousWindows<T extends { startTime: string; endTime: string; quality: string; lagna?: string; choghadiya?: string; hora?: string; isNight?: boolean }>(windows: T[]): T[] {
  if (windows.length <= 1) return windows;
  const merged: T[] = [];
  for (const w of windows) {
    const prev = merged[merged.length - 1];
    if (
      prev &&
      prev.endTime === w.startTime &&
      prev.quality === w.quality &&
      (prev.lagna ?? '') === (w.lagna ?? '') &&
      (prev.choghadiya ?? '') === (w.choghadiya ?? '') &&
      (prev.hora ?? '') === (w.hora ?? '') &&
      Boolean(prev.isNight) === Boolean(w.isNight)
    ) {
      merged[merged.length - 1] = { ...prev, endTime: w.endTime };
    } else {
      merged.push({ ...w });
    }
  }
  return merged;
}

const CATEGORY_ICON_MAP: Record<MuhurtaCategoryGroup, CartoonIconName> = {
  sanskaras: 'dhol_shehnai',
  vivah_family: 'dhol_shehnai',
  vastu_construction: 'griha_pravesh',
  business_assets: 'vahan',
  politics_governance: 'election_badge',
  cinema_media_tech: 'cinema_clap',
  education_career_travel: 'media_broadcast',
  agriculture_health: 'agriculture_crop',
};

const ALL_PURPOSES = Object.keys(PURPOSE_META) as MuhurtaPurpose[];

export const MuhurtaPrashnaView: React.FC<MuhurtaPrashnaViewProps> = ({
  chart,
  settings = DEFAULT_SETTINGS,
  initialTab = 'muhurta',
  initialSection = 'vivah',
  initialCategory = 'sanskaras',
  initialPurpose = 'namkaran',
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [activeTab, setActiveTab] = useState<'muhurta' | 'nadi'>(initialTab === 'nadi' ? 'nadi' : 'muhurta');
  const [section, setSection] = useState<MuhurtaSectionId>(initialSection);
  const [selectedCategory, setSelectedCategory] = useState<MuhurtaCategoryGroup>(initialCategory);
  const [selectedPurpose, setSelectedPurpose] = useState<MuhurtaPurpose>(initialPurpose);
  const [muhurtaMode, setMuhurtaMode] = useState<'general' | 'personal'>('general');

  useEffect(() => {
    setActiveTab(initialTab === 'nadi' ? 'nadi' : 'muhurta');
  }, [initialTab]);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    setSelectedPurpose(initialPurpose);
  }, [initialPurpose]);

  const [startDate, setStartDate] = useState(() => getLocalTodayIso(chart.input.timezone));
  const [daysCount, setDaysCount] = useState(15);
  const [deathDate, setDeathDate] = useState('2025-09-15');
  const [deathTime, setDeathTime] = useState('12:00');
  const [shraddhaYear, setShraddhaYear] = useState(() => Number(getLocalTodayIso(chart.input.timezone).slice(0, 4)) || 2026);
  const [unnaturalDeath, setUnnaturalDeath] = useState(false);
  // Keep initial SSR render idle/fast, then auto-scan immediately on client mount so Muhurat dates show right away.
  const [searchRequested, setSearchRequested] = useState(false);
  const [rulesExpanded, setRulesExpanded] = useState(false);
  const [expandedWindowsByDate, setExpandedWindowsByDate] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSearchRequested(true);
  }, []);

  const isCoreCeremonial = section === 'vivah' || section === 'griha_pravesh' || section === 'vehicle' || section === 'property';
  const isElectional = isCoreCeremonial || section === 'all_spheres';
  const purposeMap: Record<'vivah' | 'griha_pravesh' | 'vehicle' | 'property', MuhurtaPurpose> = {
    vivah: 'marriage',
    griha_pravesh: 'griha_pravesh',
    vehicle: 'vehicle',
    property: 'property',
  };

  const activePurpose: MuhurtaPurpose = isCoreCeremonial
    ? purposeMap[section]
    : section === 'all_spheres'
      ? selectedPurpose
      : 'marriage';

  const categoryPurposes = useMemo(
    () =>
      ALL_PURPOSES.filter((p) => {
        if (p === 'antyeshti') return false;
        if (selectedCategory === 'sanskaras') {
          return PURPOSE_META[p].category === 'sanskaras' || /^\d+\.\s/.test(PURPOSE_META[p].labelEn);
        }
        return PURPOSE_META[p].category === selectedCategory;
      }),
    [selectedCategory]
  );

  const handleSelectCategory = (cat: MuhurtaCategoryGroup) => {
    setSelectedCategory(cat);
    const first = ALL_PURPOSES.find((p) => PURPOSE_META[p].category === cat);
    if (first) setSelectedPurpose(first);
  };

  const natalMoon = useMemo(() => chart.planets.find((p) => p.id === 'Moon'), [chart]);

  const [muhurtaReport, setMuhurtaReport] = useState<ReturnType<typeof findAuspiciousMuhurtas> | null>(null);
  const [isScanningMuhurta, setIsScanningMuhurta] = useState(false);
  const [scanProgressText, setScanProgressText] = useState('');

  useEffect(() => {
    if (!isElectional || !searchRequested) {
      setMuhurtaReport(null);
      setIsScanningMuhurta(false);
      setScanProgressText('');
      return;
    }
    let cancelled = false;
    setIsScanningMuhurta(true);
    setScanProgressText(`0/${daysCount}`);
    void findAuspiciousMuhurtasAsync(
      {
        purpose: activePurpose,
        startDate,
        daysToScan: daysCount,
        latitude: chart.input.latitude,
        longitude: chart.input.longitude,
        timezone: chart.input.timezone,
        ...(muhurtaMode === 'personal' ? {
          natalMoonNakshatraIndex: natalMoon?.nakshatraIndex,
          natalMoonSignIndex: natalMoon?.signIndex,
        } : {}),
      },
      (done, total, partial) => {
        if (cancelled) return;
        setScanProgressText(`${done}/${total}`);
        setMuhurtaReport(partial);
      },
      () => cancelled,
    ).then((finalReport) => {
      if (!cancelled) {
        setMuhurtaReport(finalReport);
        setIsScanningMuhurta(false);
      }
    }).catch(() => {
      if (!cancelled) setIsScanningMuhurta(false);
    });
    return () => {
      cancelled = true;
    };
  }, [isElectional, searchRequested, activePurpose, startDate, daysCount, chart.input, natalMoon, muhurtaMode]);

  const choghadiyaReport = useMemo(
    () => section === 'choghadiya' ? computeDailyChoghadiyaAndGowri(
        startDate,
        chart.input.latitude,
        chart.input.longitude,
        chart.offsetMinutesUsed
      ) : null,
    [section, startDate, chart.input.latitude, chart.input.longitude, chart.offsetMinutesUsed]
  );

  const dailySpecials = useMemo(
    () => section === 'do_ghati' ? computeDailySpecials({
        dateIso: startDate,
        latitude: chart.input.latitude,
        longitude: chart.input.longitude,
        timezone: chart.input.timezone,
        settings,
      }) : null,
    [section, startDate, chart.input.latitude, chart.input.longitude, chart.input.timezone, settings]
  );

  const horaiAbhijit = useMemo(
    () => ['hora', 'abhijit', 'lagna'].includes(section) ? computeShubhaHoraiAndAbhijit({
        dateIso: startDate,
        latitude: chart.input.latitude,
        longitude: chart.input.longitude,
        timezone: chart.input.timezone,
        settings,
      }) : null,
    [section, startDate, chart.input.latitude, chart.input.longitude, chart.input.timezone, settings]
  );

  const panchakaReport = useMemo(
    () => section === 'panchaka_rahita' ? computePanchakaRahitaReport({
        dateIso: startDate,
        latitude: chart.input.latitude,
        longitude: chart.input.longitude,
        timezone: chart.input.timezone,
        settings,
      }) : null,
    [section, startDate, chart.input.latitude, chart.input.longitude, chart.input.timezone, settings]
  );

  const jainReport = useMemo(
    () => section === 'jain_pachchakkhan' ? computeJainPachchakkhanReport({
        dateIso: startDate,
        latitude: chart.input.latitude,
        longitude: chart.input.longitude,
        timezone: chart.input.timezone,
        settings,
      }) : null,
    [section, startDate, chart.input.latitude, chart.input.longitude, chart.input.timezone, settings]
  );

  const panchaPakshiReport = useMemo(
    () => section === 'pancha_pakshi' ? computePanchaPakshiDay(
        chart,
        startDate,
        '12:00:00',
        chart.input.latitude,
        chart.input.longitude,
        chart.offsetMinutesUsed
      ) : null,
    [section, chart, startDate]
  );

  const shraddhaReport = useMemo(
    () => section === 'shraddha' ? computeShraddhaAndVarshiki({
        deathDate,
        deathTime,
        targetYear: shraddhaYear,
        latitude: chart.input.latitude,
        longitude: chart.input.longitude,
        offsetMinutes: chart.offsetMinutesUsed,
        ayanamsa: settings.ayanamsa,
        unnaturalDeath,
      }) : null,
    [section, deathDate, deathTime, shraddhaYear, chart.input.latitude, chart.input.longitude, chart.offsetMinutesUsed, settings.ayanamsa, unnaturalDeath]
  );

  const nadiReport = useMemo(() => activeTab === 'nadi' ? computeComprehensiveNadiReport(chart) : null, [activeTab, chart]);
  const bcpReport = useMemo(() => activeTab === 'nadi' ? computeBhriguChakraAndNadiAmsas(chart) : null, [activeTab, chart]);
  const [selectedBcpAge, setSelectedBcpAge] = useState<number>(0);
  const activeBcpForecast = bcpReport ? (bcpReport.timeline120Years[selectedBcpAge] || bcpReport.currentYearForecast) : null;

  const activeCardMeta = MUHURAT_CARDS.find((c) => c.id === section) ?? MUHURAT_CARDS[0];

  return (
    <div className="av-drik-muhurat-page">
      {/* DrikPanchang Header Banner */}
      <div className="av-drik-page-banner">
        <div className="av-drik-banner-left">
          <CartoonAstroIcon name={activeTab === 'nadi' ? 'predictions' : activeCardMeta.icon} size={44} />
          <div>
            <h1 className="av-drik-banner-title">
              {activeTab === 'nadi'
                ? (isHi ? 'भृगु नाड़ी एवं चंद्रकला नाड़ी केंद्र' : 'Bhrigu & Chandra Kala Nadi Shastra')
                : (isHi ? 'मुहूर्त एवं शुभ समय केंद्र (वैदिक पंचांग प्रणाली)' : 'Muhurat & Shubh Timings (Vedic Panchang)')}
            </h1>
            <p className="av-drik-banner-sub">
              {chart.input.city} · {formatDateDmy(startDate)} ·{' '}
              {isHi
                ? 'विवाह, गृह प्रवेश, वाहन, संपत्ति, चौघड़िया, दो घटी, लग्न, होरा, पंचक रहित, जैन पच्चक्खाण एवं पंच पक्षी'
                : 'Vivah, Griha Pravesh, Vahan, Property, Abhijit, Choghadiya, Do Ghati, Lagna, Shubha Horai, Panchaka Rahita, Jain Pachchakkhan & Pancha Pakshi'}
            </p>
          </div>
        </div>

        <div className="av-drik-mode-pills">
            <button
            type="button"
            onClick={() => setActiveTab('muhurta')}
            className={`av-drik-tab-btn ${activeTab === 'muhurta' ? 'is-active' : ''}`}
          >
            <Calendar size={14} />
            <span>{isHi ? 'मुहूर्त व १६ संस्कार' : 'Drik Muhurat & 16 Sanskaras'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('nadi')}
            className={`av-drik-tab-btn ${activeTab === 'nadi' ? 'is-active' : ''}`}
          >
            <BookOpen size={14} />
            <span>{isHi ? 'भृगु नाड़ी व BCP' : 'Nadi & Bhrigu Chakra'}</span>
          </button>
        </div>
      </div>

      {activeTab === 'muhurta' && (
        <div className="av-drik-muhurat-body">
          {/* Compact Single-Row Horizontal Muhurat Tool Strip (Minimal Scroll) */}
          <div className="av-drik-card-directory" role="tablist" aria-label="Muhurat Categories">
            {MUHURAT_CARDS.map((card) => {
              const isSelected = section === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSection(card.id)}
                  className={`av-drik-dir-card ${isSelected ? 'is-active' : ''}`}
                >
                  <CartoonAstroIcon name={card.icon} size={24} />
                  <div className="av-drik-dir-text">
                    <strong>{isHi ? card.titleHi : card.titleEn}</strong>
                  </div>
                </button>
              );
            })}
          </div>

          {isElectional && !searchRequested && (
            <section className="av-drik-panel av-drik-panel-compact">
              <p className="av-drik-rule-note" style={{ margin: 0 }}>
                {isHi
                  ? 'गणना शुरू करने के लिए दिनांक और अवधि चुनकर “शुभ मुहूर्त खोजें” दबाएँ।'
                  : 'Choose a start date and scan window, then select “Find Auspicious Muhurtas” to run the calculation.'}
              </p>
            </section>
          )}

          {section === 'all_spheres' && selectedCategory === 'sanskaras' && (
            <section className="av-drik-panel av-drik-alert-warn av-drik-panel-compact">
              <strong>{isHi ? 'अंत्येष्टि — अलग प्रक्रिया' : 'Antyeshti — separate post-death ritual guidance'}</strong>
              <p style={{ margin: 0 }}>{isHi ? 'अंत्येष्टि किसी जीवित व्यक्ति का व्यक्तिगत भविष्य-मुहूर्त नहीं है। इसे सामान्य शुभ तारीखों की सूची से अलग रखा गया है। मृत्यु के बाद वास्तविक परिस्थिति, स्थानीय परंपरा और पंचांग के आधार पर परिवार/पुरोहित से समय निश्चित किया जाता है।' : 'Antyeshti is not a future personal muhurta for a living person. It is excluded from the ordinary auspicious-date list. After a death, timing is considered for the actual circumstances, local tradition and Panchang with the family/priest.'}</p>
            </section>
          )}

          {/* Unified Compact Control Bar (Date + Window + Mode + Sunrise/Sunset + Scan) */}
          <div className="av-drik-filter-strip">
            <div className="av-drik-filter-group">
              <label>{isHi ? 'दिनांक:' : 'Date:'}</label>
              <DateDmyInput value={startDate} onChange={(value) => setStartDate(value)} compact />
            </div>

            {isElectional && (
              <>
                <div className="av-drik-filter-group">
                  <label>{isHi ? 'अवधि:' : 'Window:'}</label>
                  <select
                    className="oj-input"
                    value={daysCount}
                    onChange={(e) => setDaysCount(Number(e.target.value))}
                  >
                    <option value={15}>{isHi ? '15 दिन' : '15 Days'}</option>
                    <option value={30}>{isHi ? '30 दिन' : '30 Days'}</option>
                    <option value={45}>{isHi ? '45 दिन' : '45 Days'}</option>
                    <option value={60}>{isHi ? '60 दिन' : '60 Days'}</option>
                    <option value={90}>{isHi ? '90 दिन' : '90 Days'}</option>
                  </select>
                </div>

                <div className="av-drik-mode-pills">
                  <button
                    type="button"
                    onClick={() => setMuhurtaMode('general')}
                    className={`av-drik-tab-btn is-sm ${muhurtaMode === 'general' ? 'is-active' : ''}`}
                    title={isHi ? 'सामान्य पंचांग शुद्धि' : 'General Panchang (no birth chart)'}
                  >
                    {isHi ? 'सामान्य' : 'General'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMuhurtaMode('personal')}
                    className={`av-drik-tab-btn is-sm ${muhurtaMode === 'personal' ? 'is-active' : ''}`}
                    title={isHi ? `${chart.input.name || 'जातक'} — ताराबल व चंद्रबल सहित` : `Personal Tarabala & Chandrabala for ${chart.input.name || 'Native'}`}
                  >
                    {isHi ? 'व्यक्तिगत (कुंडली)' : 'Personal'}
                  </button>
                </div>
              </>
            )}

            {horaiAbhijit && (
              <div className="av-drik-city-chip">
                <strong>{chart.input.city}</strong> · ☀ <span className="mono">{horaiAbhijit.sunrise}</span> / <span className="mono">{horaiAbhijit.sunset}</span>
              </div>
            )}
            {isElectional && (
              <button type="button" className="av-drik-tab-btn is-active is-sm" onClick={() => setSearchRequested(true)}>
                {isHi ? 'शुभ मुहूर्त खोजें' : 'Find Auspicious Muhurtas'}
              </button>
            )}
          </div>

          {/* ALL-SPHERES & 16 SHODASHA SANSKARAS COMPACT SELECTOR */}
          {section === 'all_spheres' && (
            <section className="av-drik-panel av-drik-panel-compact">
              <div className="av-drik-cat-pills" role="tablist">
                {MUHURTA_CATEGORY_LABELS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === cat.id}
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`av-drik-cat-pill ${selectedCategory === cat.id ? 'is-active' : ''}`}
                  >
                    <CartoonAstroIcon name={CATEGORY_ICON_MAP[cat.id]} size={18} />
                    <span>{isHi ? cat.labelHi : cat.labelEn}</span>
                  </button>
                ))}
              </div>

              <div className="av-drik-purpose-pills">
                {categoryPurposes.map((pId) => {
                  const meta = PURPOSE_META[pId];
                  return (
                    <button
                      key={pId}
                      type="button"
                      onClick={() => setSelectedPurpose(pId)}
                      className={`av-drik-purpose-btn ${selectedPurpose === pId ? 'is-active' : ''}`}
                    >
                      {isHi ? meta.labelHi : meta.labelEn}
                    </button>
                  );
                })}
                {selectedCategory === 'sanskaras' && (
                  <button
                    type="button"
                    onClick={() => setSection('shraddha')}
                    className="av-drik-purpose-btn"
                  >
                    {isHi ? '१६. वार्षिकी व पितृ पक्ष श्राद्ध तिथि' : '16. Varshiki & Pitru Paksha Shraddha'}
                  </button>
                )}
              </div>
            </section>
          )}

          {/* ========================================================== */}
          {/* ELECTIONAL DATES (Core 4 + All 43 Sphere & Sanskara Dates) */}
          {/* ========================================================== */}
          {isElectional && searchRequested && muhurtaReport && (
            <section className="av-drik-panel">
              <div className="av-drik-panel-head">
                <h2>
                  <CartoonAstroIcon
                    name={section === 'all_spheres' ? CATEGORY_ICON_MAP[selectedCategory] : activeCardMeta.icon}
                    size={28}
                  />
                  <span>
                    {isHi ? muhurtaReport?.purposeLabelHi : muhurtaReport?.purposeLabelEn} —{' '}
                    {isHi
                      ? `${muhurtaReport?.bestDates.length} शुद्ध मुहूर्त (${muhurtaReport?.scannedDays} दिन)`
                      : `${muhurtaReport?.bestDates.length} Auspicious Dates (${muhurtaReport?.scannedDays} Days Scanned)`}
                  </span>
                </h2>
                <span className="av-drik-pill-note">
                  {muhurtaMode === 'personal' ? (isHi ? 'व्यक्तिगत ताराबल · चंद्रबल + पंचांग शुद्धि' : 'Personal Tarabala · Chandrabala + Panchang checks') : (isHi ? 'सामान्य पंचांग शुद्धि — जन्म-कुंडली शामिल नहीं' : 'General Panchang Shuddhi — no birth chart used')}
                </span>
              </div>

              {/* Collapsible Classical Shastra Rules Banner (saves vertical scroll) */}
              <div className="av-drik-rule-banner" style={{ marginBottom: 4 }}>
                <button
                  type="button"
                  onClick={() => setRulesExpanded((v) => !v)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    background: 'transparent',
                    border: 0,
                    padding: 0,
                    cursor: 'pointer',
                    fontSize: '12.5px',
                    fontWeight: 800,
                    color: '#78350F',
                    textAlign: 'left',
                  }}
                >
                  <span>{isHi ? '📜 शास्त्रीय नियम व वर्जनाएँ (खोलें/बंद करें)' : '📜 Classical Rules & Key Exclusions'}</span>
                  <span>{rulesExpanded ? '▲' : '▼'}</span>
                </button>
                {rulesExpanded && (
                  <>
                    <div className="av-drik-rule-item">
                      <strong>{isHi ? 'मुख्य कारक ग्रह व भाव:' : 'Ruling Planets & Houses:'}</strong>{' '}
                      <span>{isHi ? muhurtaReport?.ruleSummary.rulingPlanetsHi : muhurtaReport?.ruleSummary.rulingPlanetsEn}</span>
                    </div>
                    <div className="av-drik-rule-item">
                      <strong>{isHi ? 'अनुकूल लग्न:' : 'Favorable Lagnas:'}</strong>{' '}
                      <span>{isHi ? muhurtaReport?.ruleSummary.favLagnasHi : muhurtaReport?.ruleSummary.favLagnasEn}</span>
                    </div>
                    <div className="av-drik-rule-item">
                      <strong>{isHi ? 'मुख्य वर्जनाएँ:' : 'Key Exclusions:'}</strong>{' '}
                      <span>{isHi ? muhurtaReport?.ruleSummary.keyExclusionsHi : muhurtaReport?.ruleSummary.keyExclusionsEn}</span>
                    </div>
                    <div className="av-drik-rule-note">
                      {isHi ? muhurtaReport?.ruleSummary.ritualNoteHi : muhurtaReport?.ruleSummary.ritualNoteEn}
                    </div>
                  </>
                )}
              </div>

              {isScanningMuhurta && (
                <div className="av-drik-rule-banner" style={{ textAlign: 'center', fontWeight: 700, color: '#92400E' }}>
                  {isHi
                    ? `पंचांग, राहुकाल, दुर्मूहूर्त व लग्न शुद्धि की गणना हो रही है (${scanProgressText})...`
                    : `Scanning Panchang, Rahu Kalam, Durmuhurta & Lagna Shuddhi (${scanProgressText})...`}
                </div>
              )}

              <div className="av-drik-results-grid">
                {muhurtaReport?.bestDates.map((w, idx) => (
                  <div
                    key={idx}
                    className={`av-drik-slot-card ${w.verdict === 'Highly Auspicious' ? 'is-best' : 'is-good'}`}
                  >
                    <div className="av-drik-slot-top">
                      <strong>{formatDateDmy(w.date)} · {w.dayOfWeek}</strong>
                    </div>
                    <div className="av-drik-slot-meta">
                      {isHi ? 'तिथि:' : 'Tithi:'} <strong>{w.tithiName}</strong> ({w.tithiPaksha}) ·{' '}
                      {isHi ? 'नक्षत्र:' : 'Nakshatra:'} <strong>{w.nakshatraName}</strong> · {w.yogaName}
                    </div>
                    <div className="av-drik-slot-meta">
                      <strong>{isHi ? 'वास्तविक शुभ समय:' : 'Purpose-specific auspicious timing:'}</strong>
                    </div>
                    {(() => {
                      const merged = mergeContiguousWindows(w.windows);
                      if (merged.length === 0) {
                        return (
                          <p className="av-drik-slot-caution">
                            {isHi
                              ? 'इस तारीख पर चुने गए कार्य के लिए कोई मान्य शुभ समय-अवधि नहीं मिली।'
                              : 'No valid auspicious time interval was found for this purpose on this date.'}
                          </p>
                        );
                      }
                      const shown = expandedWindowsByDate[w.date] ? merged : merged.slice(0, 4);
                      return (
                        <div className="av-drik-purpose-windows">
                          {shown.map((window, windowIndex) => (
                            <span key={windowIndex} className="av-drik-window-pill mono">
                              {window.startTime} – {window.endTime}
                              {window.lagna ? ` · ${window.lagna}${isHi ? ' लग्न' : ' Lagna'}` : ''}
                              {window.choghadiya ? ` · ${window.choghadiya}` : ''}
                              {window.hora ? ` · ${window.hora} Hora` : ''}
                              {window.isNight ? (isHi ? ' (रात्रि)' : ' (Night)') : ''}
                            </span>
                          ))}
                          {merged.length > 4 && (
                            <button
                              type="button"
                              className="av-drik-window-more-btn"
                              onClick={() =>
                                setExpandedWindowsByDate((prev) => ({
                                  ...prev,
                                  [w.date]: !prev[w.date],
                                }))
                              }
                            >
                              {expandedWindowsByDate[w.date]
                                ? (isHi ? 'कम देखें' : 'Show less')
                                : `+${merged.length - 4} ${isHi ? 'और' : 'more'}`}
                            </button>
                          )}
                        </div>
                      );
                    })()}
                    <div className="av-drik-slot-times mono">
                      <span>{isHi ? 'अभिजित:' : 'Abhijit:'} {w.abhijitMuhurta || '—'}</span>
                      <span>{isHi ? 'राहुकाल (वर्जित):' : 'Rahu Kalam (avoid):'} {w.rahuKalam || '—'}</span>
                    </div>
                    <p className="av-drik-slot-desc">
                      {isHi && w.strengthsHi ? w.strengthsHi.join(' · ') : w.strengthsEn.join(' · ')}
                    </p>
                    {w.cautionsEn.length > 0 && (
                      <p className="av-drik-slot-caution">
                        ⚠ {isHi && w.cautionsHi ? w.cautionsHi.join(' · ') : w.cautionsEn.join(' · ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Universal Abujha / Swayamsiddha Muhurta Strip */}
              <div className="av-drik-abujha-wrap">
                <div className="av-drik-abujha-head">
                  <Sparkles size={15} />
                  <strong>{isHi ? 'अबूझ / स्वयंसिद्ध सार्वभौमिक मुहूर्त (जब विशेष मुहूर्त उपलब्ध न हो)' : 'Universal Abujha / Swayamsiddha Muhurtas (Self-Proven Sacred Days)'}</strong>
                </div>
                <div className="av-drik-abujha-row">
                  {ABUJHA_UNIVERSAL_MUHURTAS.map((ab) => (
                    <div key={ab.nameEn} className="av-drik-abujha-chip">
                      <strong>{isHi ? ab.nameHi : ab.nameEn}</strong>
                      <small>{ab.tithiEn}</small>
                      <span>{isHi ? ab.bestForHi : ab.bestForEn}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* ========================================================== */}
          {/* 5: ABHIJIT MUHURAT & DAILY SANDHYA WINDOWS                 */}
          {/* ========================================================== */}
          {section === 'abhijit' && (
            <section className="av-drik-panel">
              <div className="av-drik-panel-head">
                <h2>
                  <CartoonAstroIcon name="deepak" size={28} />
                  <span>{isHi ? `अभिजित एवं दैनिक शुभ मुहूर्त (${formatDateDmy(startDate)})` : `Abhijit & Daily Auspicious Timings (${formatDateDmy(startDate)})`}</span>
                </h2>
              </div>

              {horaiAbhijit?.abhijitWednesdayCaution && (
                <div className="av-drik-alert-warn">
                  {isHi
                    ? 'बुधवार चेतावनी: शास्त्रीय मतानुसार बुधवार को अभिजित मुहूर्त यात्रा व महत्वपूर्ण नवीन कार्य हेतु वर्जित माना जाता है।'
                    : 'Wednesday Notice: Classically, Abhijit Muhurat falling on Wednesday is avoided for journeys and key commencements.'}
                </div>
              )}

              <div className="av-drik-kv-grid">
                <div className="av-drik-kv-card is-shubh">
                  <span className="av-drik-kv-lbl">{isHi ? 'अभिजित मुहूर्त (8वाँ मुहूर्त)' : 'Abhijit Muhurat (Solar Midday)'}</span>
                  <strong className="mono">{horaiAbhijit?.abhijitStart} – {horaiAbhijit?.abhijitEnd}</strong>
                  <small>{isHi ? 'सर्वकार्य सिद्धि व निर्णय हेतु श्रेष्ठतम मध्याह्न बेला' : 'Supreme midday 48-min victory window between 7th and 9th Muhurta'}</small>
                </div>
                <div className="av-drik-kv-card">
                  <span className="av-drik-kv-lbl">{isHi ? 'ब्रह्म मुहूर्त' : 'Brahma Muhurat'}</span>
                  <strong className="mono">{horaiAbhijit?.brahmaMuhurat}</strong>
                  <small>{isHi ? 'ध्यान, मंत्र जप व स्वाध्याय हेतु श्रेष्ठ प्रभात समय' : 'Pre-dawn window (96–48 min before Sunrise)'}</small>
                </div>
                <div className="av-drik-kv-card is-shubh">
                  <span className="av-drik-kv-lbl">{isHi ? 'विजय मुहूर्त' : 'Vijay Muhurat'}</span>
                  <strong className="mono">{horaiAbhijit?.vijayMuhurat}</strong>
                  <small>{isHi ? 'प्रतिस्पर्धा, न्यायालय व विजय प्राप्ति कार्य' : '11th day muhurta for triumph & legal/career action'}</small>
                </div>
                <div className="av-drik-kv-card">
                  <span className="av-drik-kv-lbl">{isHi ? 'गोधूलि मुहूर्त' : 'Godhuli Muhurat'}</span>
                  <strong className="mono">{horaiAbhijit?.godhuliMuhurat}</strong>
                  <small>{isHi ? 'सूर्यास्त के ±12 मिनट — पूजा व आरती हेतु शुभ' : 'Twilight window (±12 min around Sunset)'}</small>
                </div>
                <div className="av-drik-kv-card">
                  <span className="av-drik-kv-lbl">{isHi ? 'निशीथ मुहूर्त' : 'Nishita Muhurat'}</span>
                  <strong className="mono">{horaiAbhijit?.nishitaMuhurat}</strong>
                  <small>{isHi ? 'रात्रि मध्य तंत्र-साधना व लक्ष्मी/शिव पूजन' : 'Midnight sacred 48-min contemplation window'}</small>
                </div>
              </div>
            </section>
          )}

          {/* ========================================================== */}
          {/* 6: CHOGHADIYA MUHURAT (DAY & NIGHT)                        */}
          {/* ========================================================== */}
          {section === 'choghadiya' && (
            <section className="av-drik-panel">
              <div className="av-drik-panel-head">
                <h2>
                  <CartoonAstroIcon name="deepak" size={28} />
                  <span>{isHi ? `चौघड़िया मुहूर्त — दिन व रात (${formatDateDmy(startDate)})` : `Choghadiya Muhurat — Day & Night (${formatDateDmy(startDate)})`}</span>
                </h2>
              </div>

              <div className="av-drik-two-tables">
                <div>
                  <h3 className="av-drik-subhead">{isHi ? 'दिन के चौघड़िया (Day Choghadiya)' : 'Day Choghadiya'}</h3>
                  <div className="av-drik-table-wrap">
                    <table className="av-drik-table">
                      <thead>
                        <tr>
                          <th>{isHi ? 'चौघड़िया' : 'Muhurat'}</th>
                          <th>{isHi ? 'समय' : 'Timings'}</th>
                          <th>{isHi ? 'फल' : 'Verdict'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {choghadiyaReport?.dayChoghadiya.map((s) => (
                          <tr key={s.index} className={s.quality === 'best' || s.quality === 'good' ? 'is-row-shubh' : s.quality === 'avoid' ? 'is-row-ashubh' : ''}>
                            <td><strong>{isHi ? s.nameHi : s.nameEn}</strong> ({isHi ? s.rulerHi : s.rulerEn})</td>
                            <td className="mono">{s.startTime} – {s.endTime}</td>
                            <td>
                              <span className={`av-drik-badge ${s.quality === 'best' || s.quality === 'good' ? 'is-shubh' : s.quality === 'avoid' ? 'is-ashubh' : 'is-madhyam'}`}>
                                {isHi ? s.qualityLabelHi : s.qualityLabelEn}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h3 className="av-drik-subhead">{isHi ? 'रात्रि के चौघड़िया (Night Choghadiya)' : 'Night Choghadiya'}</h3>
                  <div className="av-drik-table-wrap">
                    <table className="av-drik-table">
                      <thead>
                        <tr>
                          <th>{isHi ? 'चौघड़िया' : 'Muhurat'}</th>
                          <th>{isHi ? 'समय' : 'Timings'}</th>
                          <th>{isHi ? 'फल' : 'Verdict'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {choghadiyaReport?.nightChoghadiya.map((s) => (
                          <tr key={s.index} className={s.quality === 'best' || s.quality === 'good' ? 'is-row-shubh' : s.quality === 'avoid' ? 'is-row-ashubh' : ''}>
                            <td><strong>{isHi ? s.nameHi : s.nameEn}</strong> ({isHi ? s.rulerHi : s.rulerEn})</td>
                            <td className="mono">{s.startTime} – {s.endTime}</td>
                            <td>
                              <span className={`av-drik-badge ${s.quality === 'best' || s.quality === 'good' ? 'is-shubh' : s.quality === 'avoid' ? 'is-ashubh' : 'is-madhyam'}`}>
                                {isHi ? s.qualityLabelHi : s.qualityLabelEn}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ========================================================== */}
          {/* 7: DO GHATI MUHURAT (15 MUHURTAS FROM SUNRISE)             */}
          {/* ========================================================== */}
          {section === 'do_ghati' && (
            <section className="av-drik-panel">
              <div className="av-drik-panel-head">
                <h2>
                  <CartoonAstroIcon name="deepak" size={28} />
                  <span>{isHi ? `दो घटी मुहूर्त सारणी (सूर्योदय से १५ भाग · ${formatDateDmy(startDate)})` : `Do Ghati Muhurat Table (${formatDateDmy(startDate)})`}</span>
                </h2>
              </div>

              <div className="av-drik-table-wrap">
                <table className="av-drik-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>{isHi ? 'मुहूर्त नाम' : 'Do Ghati Name'}</th>
                      <th>{isHi ? 'समय (48 मि.)' : 'Window'}</th>
                      <th>{isHi ? 'शुभाशुभ स्थिति' : 'Auspiciousness'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dailySpecials?.doGhatiSlots.map((slot) => (
                      <tr key={slot.index} className={slot.isAuspicious ? 'is-row-shubh' : 'is-row-ashubh'}>
                        <td className="mono">{slot.index}</td>
                        <td><strong>{isHi ? slot.nameHi : slot.nameEn}</strong></td>
                        <td className="mono">{slot.startTime} – {slot.endTime}</td>
                        <td>
                          <span className={`av-drik-badge ${slot.isAuspicious ? 'is-shubh' : 'is-ashubh'}`}>
                            {slot.isAuspicious ? (isHi ? 'शुभ (Shubh)' : 'Auspicious') : (isHi ? 'अशुभ / सावधानी' : 'Inauspicious')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ========================================================== */}
          {/* 8: LAGNA MUHURAT TABLE                                     */}
          {/* ========================================================== */}
          {section === 'lagna' && (
            <section className="av-drik-panel">
              <div className="av-drik-panel-head">
                <h2>
                  <CartoonAstroIcon name="deepak" size={28} />
                  <span>{isHi ? `दैनिक १२ लग्न मुहूर्त सारणी (${formatDateDmy(startDate)})` : `Daily Lagna Muhurat Table (${formatDateDmy(startDate)})`}</span>
                </h2>
              </div>

              <div className="av-drik-table-wrap">
                <table className="av-drik-table">
                  <thead>
                    <tr>
                      <th>{isHi ? 'उदित लग्न' : 'Rising Lagna'}</th>
                      <th>{isHi ? 'स्वामी ग्रह' : 'Ruling Lord'}</th>
                      <th>{isHi ? 'प्रारंभ — समाप्त' : 'Start – End Time'}</th>
                      <th>{isHi ? 'अवधि' : 'Duration'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dailySpecials?.lagnaTable.map((row, idx) => (
                      <tr key={`${row.signIndex}-${idx}`}>
                        <td><strong>{row.signName}</strong></td>
                        <td>{row.lord}</td>
                        <td className="mono">{row.startTime} – {row.endTime}</td>
                        <td className="mono">{row.durationMin} min</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ========================================================== */}
          {/* 9: SHUBHA HORAI (24 PLANETARY HORAS)                       */}
          {/* ========================================================== */}
          {section === 'hora' && (
            <section className="av-drik-panel">
              <div className="av-drik-panel-head">
                <h2>
                  <CartoonAstroIcon name="deepak" size={28} />
                  <span>{isHi ? `शुभ होरा चक्र — २४ ग्रह होरा (${formatDateDmy(startDate)})` : `Shubha Horai — 24 Planetary Hours (${formatDateDmy(startDate)})`}</span>
                </h2>
              </div>

              <div className="av-drik-two-tables">
                <div>
                  <h3 className="av-drik-subhead">{isHi ? 'दिन की १२ होरा (Day Horas)' : 'Day Horas (12 Hours)'}</h3>
                  <div className="av-drik-table-wrap">
                    <table className="av-drik-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>{isHi ? 'होरा स्वामी' : 'Hora Lord'}</th>
                          <th>{isHi ? 'समय' : 'Time'}</th>
                          <th>{isHi ? 'प्रभाव' : 'Nature'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {horaiAbhijit?.dayHoras.map((h) => (
                          <tr key={h.horaNumber} className={h.quality === 'Shubh' ? 'is-row-shubh' : h.quality === 'Ashubh' ? 'is-row-ashubh' : ''}>
                            <td className="mono">{h.horaNumber}</td>
                            <td>
                              <strong>{isHi ? h.planetHi : h.planetEn}</strong>
                              <div className="av-drik-cell-sub">{isHi ? h.suitableHi : h.suitableEn}</div>
                            </td>
                            <td className="mono">{h.startTime} – {h.endTime}</td>
                            <td>
                              <span className={`av-drik-badge ${h.quality === 'Shubh' ? 'is-shubh' : h.quality === 'Ashubh' ? 'is-ashubh' : 'is-madhyam'}`}>
                                {h.quality}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h3 className="av-drik-subhead">{isHi ? 'रात्रि की १२ होरा (Night Horas)' : 'Night Horas (12 Hours)'}</h3>
                  <div className="av-drik-table-wrap">
                    <table className="av-drik-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>{isHi ? 'होरा स्वामी' : 'Hora Lord'}</th>
                          <th>{isHi ? 'समय' : 'Time'}</th>
                          <th>{isHi ? 'प्रभाव' : 'Nature'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {horaiAbhijit?.nightHoras.map((h) => (
                          <tr key={h.horaNumber} className={h.quality === 'Shubh' ? 'is-row-shubh' : h.quality === 'Ashubh' ? 'is-row-ashubh' : ''}>
                            <td className="mono">{h.horaNumber}</td>
                            <td>
                              <strong>{isHi ? h.planetHi : h.planetEn}</strong>
                              <div className="av-drik-cell-sub">{isHi ? h.suitableHi : h.suitableEn}</div>
                            </td>
                            <td className="mono">{h.startTime} – {h.endTime}</td>
                            <td>
                              <span className={`av-drik-badge ${h.quality === 'Shubh' ? 'is-shubh' : h.quality === 'Ashubh' ? 'is-ashubh' : 'is-madhyam'}`}>
                                {h.quality}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ========================================================== */}
          {/* 10: PANCHAKA RAHITA MUHURAT                                */}
          {/* ========================================================== */}
          {section === 'panchaka_rahita' && (
            <section className="av-drik-panel">
              <div className="av-drik-panel-head">
                <h2>
                  <CartoonAstroIcon name="deepak" size={28} />
                  <span>{isHi ? `पंचक रहित मुहूर्त सारणी (${formatDateDmy(startDate)})` : `Panchaka Rahita Muhurat Table (${formatDateDmy(startDate)})`}</span>
                </h2>
                <span className="av-drik-badge is-shubh">
                  {isHi ? `${panchakaReport?.shubhCount} पंचक-रहित लग्न` : `${panchakaReport?.shubhCount} Dosha-Free Lagnas`}
                </span>
              </div>

              <div className="av-drik-pill-row">
                <span><strong>{isHi ? 'तिथि अंक:' : 'Tithi:'}</strong> {panchakaReport?.tithiNumber} ({panchakaReport?.tithiName})</span>
                <span><strong>{isHi ? 'वार अंक:' : 'Vara:'}</strong> {panchakaReport?.varaNumber} ({panchakaReport?.varaName})</span>
                <span><strong>{isHi ? 'नक्षत्र अंक:' : 'Nakshatra:'}</strong> {panchakaReport?.nakshatraNumber} ({panchakaReport?.nakshatraName})</span>
                <span><strong>Formula:</strong> (Tithi + Vara + Nak + Lagna) mod 9</span>
              </div>

              <div className="av-drik-table-wrap">
                <table className="av-drik-table">
                  <thead>
                    <tr>
                      <th>{isHi ? 'लग्न' : 'Lagna'}</th>
                      <th>{isHi ? 'समय' : 'Window'}</th>
                      <th>{isHi ? 'योग / शेष' : 'Sum / Mod 9'}</th>
                      <th>{isHi ? 'पंचक स्थिति' : 'Panchaka Status'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {panchakaReport?.slots.map((s, idx) => (
                      <tr key={idx} className={s.isAuspicious ? 'is-row-shubh' : 'is-row-ashubh'}>
                        <td><strong>{s.signName}</strong></td>
                        <td className="mono">{s.startTime} – {s.endTime}</td>
                        <td className="mono">{s.sumTotal} (R={s.remainder})</td>
                        <td>
                          <span className={`av-drik-badge ${s.isAuspicious ? 'is-shubh' : 'is-ashubh'}`}>
                            {s.panchakaType}
                          </span>
                          <div className="av-drik-cell-sub">{isHi ? s.meaningHi : s.meaningEn}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ========================================================== */}
          {/* 11: JAIN PACHCHAKKHAN TIMINGS                              */}
          {/* ========================================================== */}
          {section === 'jain_pachchakkhan' && (
            <section className="av-drik-panel">
              <div className="av-drik-panel-head">
                <h2>
                  <CartoonAstroIcon name="jain_pachchakkhan" size={28} />
                  <span>{isHi ? `जैन पच्चक्खाण व नवकारशी सारणी (${formatDateDmy(startDate)})` : `Jain Pachchakkhan & Navkarshi Timings (${formatDateDmy(startDate)})`}</span>
                </h2>
                <span className="av-drik-pill-note">
                  {jainReport?.paksha} {jainReport?.tithiName} · Dinamana {jainReport?.dinamanaHours}
                </span>
              </div>

              <div className="av-drik-vow-note">
                {isHi ? jainReport?.vowNoteHi : jainReport?.vowNoteEn}
              </div>

              <div className="av-drik-table-wrap">
                <table className="av-drik-table">
                  <thead>
                    <tr>
                      <th>{isHi ? 'पच्चक्खाण / व्रत' : 'Pachchakkhan Milestone'}</th>
                      <th>{isHi ? 'स्थानीय समय' : 'Local Time'}</th>
                      <th>{isHi ? 'शास्त्रीय नियम' : 'Rule & Observation'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jainReport?.timings.map((item) => (
                      <tr key={item.id}>
                        <td><strong>{isHi ? item.nameHi : item.nameEn}</strong></td>
                        <td className="mono"><strong>{item.timeStr}</strong></td>
                        <td>{isHi ? item.ruleHi : item.ruleEn}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ========================================================== */}
          {/* 12: PANCHA PAKSHI ACTIVITIES                               */}
          {/* ========================================================== */}
          {section === 'pancha_pakshi' && (
            <section className="av-drik-panel">
              <div className="av-drik-panel-head">
                <h2>
                  <CartoonAstroIcon name="pancha_pakshi" size={28} />
                  <span>{isHi ? `पंच पक्षी दैनिक गतिविधि चक्र (${formatDateDmy(startDate)})` : `Pancha Pakshi 5-Bird Activities (${formatDateDmy(startDate)})`}</span>
                </h2>
                <span className="av-drik-badge is-shubh">
                  {isHi
                    ? `जन्म पक्षी: ${panchaPakshiReport?.birthBird ? BIRD_META[panchaPakshiReport.birthBird].hi : '—'}`
                    : `Birth Bird: ${panchaPakshiReport?.birthBird ?? '—'} (${panchaPakshiReport?.birthPaksha ?? '—'} Paksha)`}
                </span>
              </div>

              <div className="av-drik-vow-note">
                <strong>{isHi ? 'विशेष फल:' : 'Guidance:'}</strong>{' '}
                {isHi ? panchaPakshiReport?.guidanceHi : panchaPakshiReport?.guidanceEn}
              </div>

              <div className="av-drik-two-tables">
                <div>
                  <h3 className="av-drik-subhead">{isHi ? 'दिन के ५ याम (Day Yamas)' : 'Day Yamas (5 Slots)'}</h3>
                  <div className="av-drik-table-wrap">
                    <table className="av-drik-table">
                      <thead>
                        <tr>
                          <th>Yama</th>
                          <th>{isHi ? 'समय' : 'Window'}</th>
                          <th>{isHi ? 'अवस्था (Activity)' : 'Bird Activity'}</th>
                          <th>{isHi ? 'बल' : 'Power'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {panchaPakshiReport?.dayYamas.map((y) => {
                          const meta = ACTIVITY_META[y.birthBirdActivity];
                          return (
                            <tr key={y.yamaNumber} className={meta.quality === 'best' || meta.quality === 'good' ? 'is-row-shubh' : meta.quality === 'avoid' ? 'is-row-ashubh' : ''}>
                              <td className="mono">Y{y.yamaNumber}</td>
                              <td className="mono">{y.startTime} – {y.endTime}</td>
                              <td>
                                <strong>{y.birthBirdActivity}</strong> ({meta.hi})
                                <div className="av-drik-cell-sub">{isHi ? meta.descHi : meta.descEn}</div>
                              </td>
                              <td className="mono">{Math.round(y.strengthScore * 100)}%</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h3 className="av-drik-subhead">{isHi ? 'रात्रि के ५ याम (Night Yamas)' : 'Night Yamas (5 Slots)'}</h3>
                  <div className="av-drik-table-wrap">
                    <table className="av-drik-table">
                      <thead>
                        <tr>
                          <th>Yama</th>
                          <th>{isHi ? 'समय' : 'Window'}</th>
                          <th>{isHi ? 'अवस्था (Activity)' : 'Bird Activity'}</th>
                          <th>{isHi ? 'बल' : 'Power'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {panchaPakshiReport?.nightYamas.map((y) => {
                          const meta = ACTIVITY_META[y.birthBirdActivity];
                          return (
                            <tr key={y.yamaNumber} className={meta.quality === 'best' || meta.quality === 'good' ? 'is-row-shubh' : meta.quality === 'avoid' ? 'is-row-ashubh' : ''}>
                              <td className="mono">Y{y.yamaNumber}</td>
                              <td className="mono">{y.startTime} – {y.endTime}</td>
                              <td>
                                <strong>{y.birthBirdActivity}</strong> ({meta.hi})
                                <div className="av-drik-cell-sub">{isHi ? meta.descHi : meta.descEn}</div>
                              </td>
                              <td className="mono">{Math.round(y.strengthScore * 100)}%</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* VARSHIKI & PITRU PAKSHA SHRADDHA TITHI CALCULATOR */}
          {section === 'shraddha' && (
            <section className="av-drik-panel">
              <div className="av-drik-panel-head">
                <div className="av-drik-panel-title">
                  <CartoonAstroIcon name="deepak" size={26} />
                  <h2>{isHi ? 'मृत व्यक्ति की वार्षिकी एवं पितृ पक्ष श्राद्ध तिथि कैलकुलेटर' : 'Varshiki (Annual) & Pitru Paksha Shraddha Tithi Calculator'}</h2>
                </div>
                <span className="av-drik-pill">{isHi ? 'धर्मसिंधु अपराह्न काल आधारित' : 'Dharma Sindhu Aparahna Kala'}</span>
              </div>

              <div className="av-drik-filter-bar" style={{ marginBottom: 12 }}>
                <div className="av-drik-filter-group">
                  <label>{isHi ? 'मृत्यु तिथि:' : 'Death Date:'}</label>
                  <DateDmyInput value={deathDate} onChange={setDeathDate} className="oj-input" />
                </div>
                <div className="av-drik-filter-group">
                  <label>{isHi ? 'समय:' : 'Time:'}</label>
                  <input type="time" className="oj-input" value={deathTime} onChange={(e) => setDeathTime(e.target.value || '12:00')} />
                </div>
                <div className="av-drik-filter-group">
                  <label>{isHi ? 'श्राद्ध वर्ष:' : 'Target Year:'}</label>
                  <select className="oj-input" value={shraddhaYear} onChange={(e) => setShraddhaYear(Number(e.target.value))}>
                    {[2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}>
                  <input type="checkbox" checked={unnaturalDeath} onChange={(e) => setUnnaturalDeath(e.target.checked)} />
                  <span>{isHi ? 'अकाल/दुर्घटना मृत्यु (चतुर्दशी नियम)' : 'Accidental/Unnatural (Chaturdashi rule)'}</span>
                </label>
              </div>

              {shraddhaReport && (
                <>
                  <div className="av-drik-results-grid" style={{ marginBottom: 14 }}>
                    <div className="av-drik-slot-card is-good">
                      <div className="av-drik-slot-top">
                        <strong>{isHi ? 'मृत्यु पंचांग विवरण' : 'Death Lunar Panchang'}</strong>
                      </div>
                      <div className="av-drik-slot-meta">
                        {isHi ? 'तिथि:' : 'Tithi:'}{' '}
                        <strong>{isHi ? `${shraddhaReport.deathPaksha === 'Shukla' ? 'शुक्ल' : 'कृष्ण'} ${shraddhaReport.deathTithiNameHi}` : `${shraddhaReport.deathPaksha} ${shraddhaReport.deathTithiNameEn}`}</strong>
                      </div>
                      <div className="av-drik-slot-meta">
                        {isHi ? 'पूर्णिमांत मास:' : 'Purnimanta Month:'}{' '}
                        <strong>{isHi ? shraddhaReport.deathPurnimantaMonthHi : shraddhaReport.deathPurnimantaMonthEn}</strong>
                        {' · '}
                        {isHi ? 'अमांत:' : 'Amanta:'} {isHi ? shraddhaReport.deathAmantaMonthHi : shraddhaReport.deathAmantaMonthEn}
                      </div>
                    </div>

                    <div className="av-drik-slot-card is-best">
                      <div className="av-drik-slot-top">
                        <strong>{isHi ? `वार्षिकी / बरसी (${shraddhaReport.targetYear})` : `Varshiki / Annual Shraddha (${shraddhaReport.targetYear})`}</strong>
                      </div>
                      <div className="av-drik-slot-meta" style={{ fontSize: 15 }}>
                        <strong>{formatDateDmy(shraddhaReport.varshikiDate)} · {shraddhaReport.varshikiDayOfWeek}</strong>
                      </div>
                      <div className="av-drik-slot-times mono">
                        <span>{isHi ? 'कुतप:' : 'Kutap:'} {shraddhaReport.varshikiKutapMuhurta}</span>
                        <span>{isHi ? 'रोहिण:' : 'Rohina:'} {shraddhaReport.varshikiRohinaMuhurta}</span>
                        <span>{isHi ? 'अपराह्न:' : 'Aparahna:'} {shraddhaReport.varshikiAparahnaKala}</span>
                      </div>
                      <p className="av-drik-slot-desc mono">{isHi ? 'तिथि:' : 'Tithi:'} {shraddhaReport.varshikiTithiWindow}</p>
                    </div>

                    <div className="av-drik-slot-card is-best">
                      <div className="av-drik-slot-top">
                        <strong>{isHi ? `पितृ पक्ष (महालय) श्राद्ध (${shraddhaReport.targetYear})` : `Pitru Paksha (Mahalaya) Shraddha (${shraddhaReport.targetYear})`}</strong>
                      </div>
                      <div className="av-drik-slot-meta" style={{ fontSize: 15 }}>
                        <strong>{formatDateDmy(shraddhaReport.pitruPakshaShraddhaDate)} · {shraddhaReport.pitruPakshaDayOfWeek}</strong>
                      </div>
                      <div className="av-drik-slot-meta">
                        <strong>{isHi ? shraddhaReport.pitruPakshaTithiNameHi : shraddhaReport.pitruPakshaTithiNameEn}</strong>
                      </div>
                      <div className="av-drik-slot-times mono">
                        <span>{isHi ? 'कुतप:' : 'Kutap:'} {shraddhaReport.pitruPakshaKutapMuhurta}</span>
                        <span>{isHi ? 'अपराह्न:' : 'Aparahna:'} {shraddhaReport.pitruPakshaAparahnaKala}</span>
                      </div>
                      <p className="av-drik-slot-desc mono">{isHi ? 'तिथि:' : 'Tithi:'} {shraddhaReport.pitruPakshaTithiWindow}</p>
                    </div>
                  </div>

                  <div className="av-drik-vow-note" style={{ marginBottom: 14 }}>
                    <strong>{isHi ? 'शास्त्रीय नियम:' : 'Shastra Note:'}</strong>{' '}
                    {isHi ? shraddhaReport.shastraNoteHi : shraddhaReport.shastraNoteEn}
                  </div>

                  <h3 className="av-drik-subhead">
                    {isHi ? `पितृ पक्ष ${shraddhaReport.targetYear} — संपूर्ण १६ श्राद्ध तिथियाँ` : `Pitru Paksha ${shraddhaReport.targetYear} — Complete 16 Shraddha Dates`}
                  </h3>
                  <div className="av-drik-table-wrap">
                    <table className="av-drik-table">
                      <thead>
                        <tr>
                          <th>{isHi ? 'श्राद्ध तिथि' : 'Shraddha Tithi'}</th>
                          <th>{isHi ? 'दिनांक (DD-MM-YYYY)' : 'Date (DD-MM-YYYY)'}</th>
                          <th>{isHi ? 'कुतप मुहूर्त' : 'Kutap Muhurta'}</th>
                          <th>{isHi ? 'रोहिण मुहूर्त' : 'Rohina Muhurta'}</th>
                          <th>{isHi ? 'अपराह्न काल' : 'Aparahna Kala'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {shraddhaReport.pitruPakshaCalendar.map((row) => {
                          const isMatch = row.date === shraddhaReport.pitruPakshaShraddhaDate;
                          return (
                            <tr key={row.tithiNum} className={isMatch ? 'is-row-shubh' : ''}>
                              <td>
                                <strong>{isHi ? row.tithiNameHi : row.tithiNameEn}</strong>
                                {(row.specialNameEn || isMatch) && (
                                  <div className="av-drik-cell-sub">
                                    {isMatch ? (isHi ? '★ आपकी श्राद्ध तिथि' : '★ Matching Shraddha Date') : ''}
                                    {isMatch && row.specialNameEn ? ' · ' : ''}
                                    {row.specialNameEn ? (isHi ? row.specialNameHi : row.specialNameEn) : ''}
                                  </div>
                                )}
                              </td>
                              <td className="mono"><strong>{formatDateDmy(row.date)}</strong> · {row.dayOfWeek.slice(0, 3)}</td>
                              <td className="mono">{row.kutapMuhurta}</td>
                              <td className="mono">{row.rohinaMuhurta}</td>
                              <td className="mono">{row.aparahnaKala}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>
          )}
        </div>
      )}

      {/* Tab 2: Nadi Shastra (Preserved 100%) */}
      {activeTab === 'nadi' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '14px' }}>
          <div style={{ padding: '20px', borderRadius: '10px', background: 'rgba(109, 40, 217, 0.08)', border: '1.5px solid #6d28d9' }}>
            <h3 style={{ margin: '0 0 10px', fontSize: '17px', fontWeight: 700, color: '#6d28d9', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={18} />
              <span>{isHi ? 'देव केरळम् (चंद्रकला नाड़ी) — 150 नाड़ी अंश फलादेश' : 'Deva Keralam (Chandra Kala Nadi) — 150 Nadi Amsas'}</span>
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '14px' }}>
              <div style={{ background: 'var(--bg-elevated)', padding: '14px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '11px', color: '#6d28d9', fontWeight: 700, textTransform: 'uppercase' }}>
                  {isHi ? 'लग्न नाड़ी अंश (Ascendant Nadi Amsa)' : 'Lagna Nadi Amsa'}
                </div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text)', marginTop: '2px' }}>
                  {bcpReport?.ascendantNadiAmsa.shlokaRef}
                </div>
                <p style={{ margin: '6px 0 0', fontSize: '12.5px', lineHeight: 1.5, color: 'var(--text)' }}>
                  {isHi ? bcpReport?.ascendantNadiAmsa.destinyReadingHi : bcpReport?.ascendantNadiAmsa.destinyReadingEn}
                </p>
              </div>

              <div style={{ background: 'var(--bg-elevated)', padding: '14px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '11px', color: '#6d28d9', fontWeight: 700, textTransform: 'uppercase' }}>
                  {isHi ? 'चंद्र नाड़ी अंश (Moon Nadi Amsa)' : 'Moon Nadi Amsa'}
                </div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text)', marginTop: '2px' }}>
                  {bcpReport?.moonNadiAmsa.shlokaRef}
                </div>
                <p style={{ margin: '6px 0 0', fontSize: '12.5px', lineHeight: 1.5, color: 'var(--text)' }}>
                  {isHi ? bcpReport?.moonNadiAmsa.destinyReadingHi : bcpReport?.moonNadiAmsa.destinyReadingEn}
                </p>
              </div>
            </div>
          </div>

          <div style={{ padding: '20px', borderRadius: '10px', background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: 'var(--text)' }}>
                  {isHi ? 'भृगु चक्र पद्धति (BCP) — 12-वर्षीय भाव चक्र काल-निर्धारण' : 'Bhrigu Chakra Paddhati (BCP) — 12-Year House Cycle Wheel'}
                </h3>
                <p style={{ margin: '3px 0 0', fontSize: '12.5px', color: 'var(--text-muted)' }}>
                  {isHi ? `वर्तमान आयु: ${bcpReport?.currentAge} वर्ष (सक्रिय भाव: ${bcpReport?.currentActiveHouse})` : `Current Age: ${bcpReport?.currentAge} Yrs (Active House: H${bcpReport?.currentActiveHouse})`}
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)' }}>
                  {isHi ? 'आयु चुनें:' : 'Select Age:'}
                </label>
                <select
                  value={selectedBcpAge}
                  onChange={(e) => setSelectedBcpAge(Number(e.target.value))}
                  style={{ padding: '4px 10px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-subtle)', color: 'var(--text)', fontWeight: 700 }}
                >
                  {Array.from({ length: 101 }, (_, i) => (
                    <option key={i} value={i}>
                      {isHi ? `आयु ${i} वर्ष (${bcpReport?.timeline120Years[i]?.yearRange})` : `Age ${i} (${bcpReport?.timeline120Years[i]?.yearRange})`}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div
              style={{
                background: 'rgba(180, 83, 9, 0.08)',
                border: '1.5px solid var(--accent)',
                borderRadius: '8px',
                padding: '16px',
                marginBottom: '10px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <strong style={{ fontSize: '15px', color: 'var(--text)' }}>
                  {isHi ? activeBcpForecast?.houseTitleHi : activeBcpForecast?.houseTitleEn} · {isHi ? activeBcpForecast?.themeHi : activeBcpForecast?.themeEn}
                </strong>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#059669' }}>
                  {activeBcpForecast?.favorableIndex}% {isHi ? 'अनुकूल' : 'Favorable'}
                </span>
              </div>
              <p style={{ margin: '0 0 8px', fontSize: '13px', lineHeight: 1.6, color: 'var(--text)' }}>
                {isHi ? activeBcpForecast?.predictionHi : activeBcpForecast?.predictionEn}
              </p>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                {isHi ? activeBcpForecast?.bhriguPrincipleHi : activeBcpForecast?.bhriguPrincipleEn}
              </div>
            </div>
          </div>

          <div style={{ padding: '20px', borderRadius: '10px', background: 'rgba(180, 83, 9, 0.08)', border: '1.5px solid var(--accent)' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '6px' }}>
              {isHi
                ? `शिव-पार्वती नाड़ी संवाद · ${nadiReport?.shivaNadi.karmaClassificationHi} कर्म`
                : `Shiva-Parvati Nadi Dialogue · ${nadiReport?.shivaNadi.karmaClassification} Karma`}
            </div>
            <div style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--text)', marginBottom: '8px' }}>
              "{isHi ? nadiReport?.shivaNadi.divineDecreeHi : nadiReport?.shivaNadi.divineDecreeEn}"
            </div>
            <div style={{ fontSize: '12.5px', color: '#059669', fontWeight: 600 }}>
              {isHi
                ? `अनुशंसित ज्योतिर्लिंग तीर्थ: ${nadiReport?.shivaNadi.recommendedJyotirlingaHi}`
                : `Recommended Jyotirlinga Pilgrimage: ${nadiReport?.shivaNadi.recommendedJyotirlingaEn}`}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
            {nadiReport?.agastyaKandams.map((k) => (
              <div
                key={k.kandamNumber}
                style={{
                  padding: '16px',
                  borderRadius: '8px',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  borderLeft: `4px solid ${k.isFortunate ? '#059669' : '#d97706'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text)' }}>
                    {isHi ? `काण्ड ${k.kandamNumber}: ${k.nameHi}` : `Kandam ${k.kandamNumber}: ${k.nameEn}`}
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--accent)', fontWeight: 600 }}>
                    {isHi ? k.nameEn : k.nameHi}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {isHi ? (k.themeHi || k.themeEn) : k.themeEn}
                </div>
                <div style={{ fontSize: '12.5px', color: 'var(--text)', lineHeight: 1.5, marginTop: '4px' }}>
                  {isHi ? (k.verdictHi || k.verdictEn) : k.verdictEn}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MuhurtaPrashnaView;
