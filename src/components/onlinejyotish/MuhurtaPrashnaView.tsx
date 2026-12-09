import React, { useMemo, useState } from 'react';
import { findAuspiciousMuhurtas, type MuhurtaPurpose } from '../../astro/muhurtaFinder';
import { computeComprehensiveNadiReport } from '../../astro/nadiAstrology';
import { computeBhriguChakraAndNadiAmsas } from '../../astro/predictions/bhriguChakraPaddhati';
import { formatDateDmy, getLocalTodayIso } from '../../astro/time';
import type { ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { DateDmyInput } from '../DateDmyInput';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  Flame,
  Layers,
  Printer,
  Shield,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';

interface MuhurtaPrashnaViewProps {
  chart: ChartData;
  initialTab?: 'muhurta' | 'nadi';
}

export const MuhurtaPrashnaView: React.FC<MuhurtaPrashnaViewProps> = ({ chart, initialTab = 'muhurta' }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [activeTab, setActiveTab] = useState<'muhurta' | 'nadi'>(initialTab === 'nadi' ? 'nadi' : 'muhurta');

  // Muhurta State
  const [purpose, setPurpose] = useState<MuhurtaPurpose>('marriage');
  const [startDate, setStartDate] = useState(() => getLocalTodayIso(chart.input.timezone));
  const [daysCount, setDaysCount] = useState(30);

  const natalMoon = useMemo(() => chart.planets.find((p) => p.id === 'Moon'), [chart]);

  const muhurtaReport = useMemo(() => {
    return findAuspiciousMuhurtas({
      purpose,
      startDate,
      daysToScan: daysCount,
      latitude: chart.input.latitude,
      longitude: chart.input.longitude,
      timezone: chart.input.timezone,
      natalMoonNakshatraIndex: natalMoon?.nakshatraIndex,
      natalMoonSignIndex: natalMoon?.signIndex,
    });
  }, [purpose, startDate, daysCount, chart.input, natalMoon]);

  // Nadi Reports (14 Agastya Kandams + BCP + Deva Keralam 150 Amsas)
  const nadiReport = useMemo(() => computeComprehensiveNadiReport(chart), [chart]);
  const bcpReport = useMemo(() => computeBhriguChakraAndNadiAmsas(chart), [chart]);

  const [selectedBcpAge, setSelectedBcpAge] = useState<number>(bcpReport.currentAge);
  const activeBcpForecast = bcpReport.timeline120Years[selectedBcpAge] || bcpReport.currentYearForecast;

  return (
    <div style={{ padding: '20px', width: '100%', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: 'var(--text)' }}>
            {isHi ? 'मुहूर्त चयन एवं नाड़ी ज्योतिष केंद्र' : 'Electional Muhurta & Nadi Shastra'}
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--text-muted)' }}>
            {isHi
              ? 'विवाह त्रिबल शुद्धि, पंचांग शोधन, भृगु चक्र पद्धति एवं देव केरळम् 150 नाड़ी अंश'
              : 'Tribal Shuddhi Vivaha Muhurta, Panchang Purification, Bhrigu Chakra Paddhati & Deva Keralam 150 Nadi Amsas'}
          </p>
        </div>

        {/* Tab Pills */}
        <div className="oj-tab-pills-row">
          <button
            type="button"
            onClick={() => setActiveTab('muhurta')}
            className={`oj-tab-pill ${activeTab === 'muhurta' ? 'is-active' : ''}`}
          >
            <Calendar size={13} style={{ marginRight: '5px' }} />
            {isHi ? 'मुहूर्त चयनकर्ता' : 'Muhurta Finder'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('nadi')}
            className={`oj-tab-pill ${activeTab === 'nadi' ? 'is-active' : ''}`}
          >
            <BookOpen size={13} style={{ marginRight: '5px' }} />
            {isHi ? 'भृगु नाड़ी व BCP चक्र' : 'Nadi & Bhrigu Chakra'}
          </button>
        </div>
      </div>

      {/* Tab 1: Muhurta Finder */}
      {activeTab === 'muhurta' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Filter Bar */}
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', background: 'var(--bg-elevated)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                {isHi ? 'मुहूर्त प्रयोजन:' : 'Muhurta Purpose:'}
              </label>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value as MuhurtaPurpose)}
                style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-subtle)', color: 'var(--text)', fontWeight: 600 }}
              >
                <option value="marriage">{isHi ? 'विवाह (त्रिबल शुद्धि)' : 'Marriage (Vivaha)'}</option>
                <option value="griha_pravesh">{isHi ? 'गृह प्रवेश' : 'House Warming (Griha Pravesh)'}</option>
                <option value="vehicle">{isHi ? 'वाहन क्रय' : 'Vehicle Purchase'}</option>
                <option value="business">{isHi ? 'व्यापार प्रारंभ' : 'Business Launch'}</option>
                <option value="property">{isHi ? 'भूमि क्रय व शिलान्यास' : 'Property / Land Acquisition'}</option>
                <option value="surgery">{isHi ? 'शल्य क्रिया (सर्जरी)' : 'Surgery / Medical Procedure'}</option>
                <option value="travel">{isHi ? 'यात्रा मुहूर्त' : 'Travel / Journey'}</option>
                <option value="namkaran">{isHi ? 'नामकरण मुहूर्त' : 'Namkaran (Naming Ceremony)'}</option>
                <option value="mundan">{isHi ? 'मुंडन / चूड़ाकर्म मुहूर्त' : 'Mundan (Chudakarma)'}</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                {isHi ? 'आरंभ तिथि (DD-MM-YYYY):' : 'Search From Date (DD-MM-YYYY):'}
              </label>
              <DateDmyInput
                value={startDate}
                onChange={setStartDate}
                compact
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                {isHi ? 'अवधि:' : 'Window Range:'}
              </label>
              <select
                value={daysCount}
                onChange={(e) => setDaysCount(Number(e.target.value))}
                style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-subtle)', color: 'var(--text)', fontWeight: 600 }}
              >
                <option value={15}>{isHi ? 'अगले 15 दिन' : 'Next 15 Days'}</option>
                <option value={30}>{isHi ? 'अगले 30 दिन (1 माह)' : 'Next 30 Days (1 Month)'}</option>
                <option value={60}>{isHi ? 'अगले 60 दिन (2 माह)' : 'Next 60 Days (2 Months)'}</option>
                <option value={90}>{isHi ? 'अगले 90 दिन (त्रैमासिक)' : 'Next 90 Days (Quarter)'}</option>
              </select>
            </div>
          </div>

          {/* Results Summary Strip */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)' }}>
              {isHi
                ? `कुल ${muhurtaReport.bestDates.length} शुभ मुहूर्त उपलब्ध (${muhurtaReport.scannedDays} दिनों में)`
                : `Found ${muhurtaReport.bestDates.length} Auspicious Muhurtas across ${muhurtaReport.scannedDays} Days`}
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {isHi ? 'लत्ता, युति, बाण, जामित्र, कर्त्तरी व एकाधल दोष शोधन सहित' : 'Purified against Latta, Yuti, Baana, Jamitra, Kartari & Ekadhala doshas'}
            </span>
          </div>

          {/* Windows Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px' }}>
            {muhurtaReport.bestDates.map((w, idx) => (
              <div
                key={idx}
                style={{
                  padding: '16px',
                  borderRadius: '8px',
                  background: 'var(--bg-elevated)',
                  border: w.verdict === 'Highly Auspicious' ? '1.5px solid #059669' : '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '15px', color: 'var(--text)' }}>{formatDateDmy(w.date)} ({w.dayOfWeek})</strong>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      background: w.verdict === 'Highly Auspicious' ? 'rgba(5, 150, 105, 0.15)' : 'rgba(37, 99, 235, 0.15)',
                      color: w.verdict === 'Highly Auspicious' ? '#059669' : '#2563eb',
                    }}
                  >
                    {isHi ? w.verdictHi : w.verdict} ({w.score}%)
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {isHi ? 'तिथि:' : 'Tithi:'} {w.tithiName} · {isHi ? 'नक्षत्र:' : 'Nakshatra:'} {w.nakshatraName} · {isHi ? 'योग:' : 'Yoga:'} {w.yogaName}
                </div>
                <div style={{ fontSize: '12.5px', color: '#059669', fontWeight: 600 }}>
                  {isHi ? 'अभिजित:' : 'Abhijit:'} {w.abhijitMuhurta || 'N/A'} · {isHi ? 'राहु काल:' : 'Rahu Kalam:'} {w.rahuKalam || 'N/A'}
                </div>
                <p style={{ margin: 0, fontSize: '12px', lineHeight: 1.5, color: 'var(--text)' }}>
                  {isHi && w.strengthsHi ? w.strengthsHi.join('; ') : w.strengthsEn.join('; ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Nadi Shastra (BCP + Deva Keralam 150 Amsas + 14 Kandams) */}
      {activeTab === 'nadi' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Deva Keralam 150 Nadi Amsa Hero */}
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
                  {bcpReport.ascendantNadiAmsa.shlokaRef}
                </div>
                <p style={{ margin: '6px 0 0', fontSize: '12.5px', lineHeight: 1.5, color: 'var(--text)' }}>
                  {isHi ? bcpReport.ascendantNadiAmsa.destinyReadingHi : bcpReport.ascendantNadiAmsa.destinyReadingEn}
                </p>
              </div>

              <div style={{ background: 'var(--bg-elevated)', padding: '14px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '11px', color: '#6d28d9', fontWeight: 700, textTransform: 'uppercase' }}>
                  {isHi ? 'चंद्र नाड़ी अंश (Moon Nadi Amsa)' : 'Moon Nadi Amsa'}
                </div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text)', marginTop: '2px' }}>
                  {bcpReport.moonNadiAmsa.shlokaRef}
                </div>
                <p style={{ margin: '6px 0 0', fontSize: '12.5px', lineHeight: 1.5, color: 'var(--text)' }}>
                  {isHi ? bcpReport.moonNadiAmsa.destinyReadingHi : bcpReport.moonNadiAmsa.destinyReadingEn}
                </p>
              </div>
            </div>
          </div>

          {/* Bhrigu Chakra Paddhati (BCP) 120-Year Wheel */}
          <div style={{ padding: '20px', borderRadius: '10px', background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: 'var(--text)' }}>
                  {isHi ? 'भृगु चक्र पद्धति (BCP) — 12-वर्षीय भाव चक्र काल-निर्धारण' : 'Bhrigu Chakra Paddhati (BCP) — 12-Year House Cycle Wheel'}
                </h3>
                <p style={{ margin: '3px 0 0', fontSize: '12.5px', color: 'var(--text-muted)' }}>
                  {isHi ? `वर्तमान आयु: ${bcpReport.currentAge} वर्ष (सक्रिय भाव: ${bcpReport.currentActiveHouse})` : `Current Age: ${bcpReport.currentAge} Yrs (Active House: H${bcpReport.currentActiveHouse})`}
                </p>
              </div>

              {/* Age Selector */}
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
                      {isHi ? `आयु ${i} वर्ष (${bcpReport.timeline120Years[i]?.yearRange})` : `Age ${i} (${bcpReport.timeline120Years[i]?.yearRange})`}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Active Year Card */}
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
                  {isHi ? activeBcpForecast.houseTitleHi : activeBcpForecast.houseTitleEn} · {isHi ? activeBcpForecast.themeHi : activeBcpForecast.themeEn}
                </strong>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#059669' }}>
                  {activeBcpForecast.favorableIndex}% {isHi ? 'अनुकूल' : 'Favorable'}
                </span>
              </div>
              <p style={{ margin: '0 0 8px', fontSize: '13px', lineHeight: 1.6, color: 'var(--text)' }}>
                {isHi ? activeBcpForecast.predictionHi : activeBcpForecast.predictionEn}
              </p>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                {isHi ? activeBcpForecast.bhriguPrincipleHi : activeBcpForecast.bhriguPrincipleEn}
              </div>
            </div>
          </div>

          {/* Shiva Dialogue Decree Hero */}
          <div style={{ padding: '20px', borderRadius: '10px', background: 'rgba(180, 83, 9, 0.08)', border: '1.5px solid var(--accent)' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '6px' }}>
              {isHi
                ? `शिव-पार्वती नाड़ी संवाद · ${nadiReport.shivaNadi.karmaClassificationHi} कर्म`
                : `Shiva-Parvati Nadi Dialogue · ${nadiReport.shivaNadi.karmaClassification} Karma`}
            </div>
            <div style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--text)', marginBottom: '8px' }}>
              "{isHi ? nadiReport.shivaNadi.divineDecreeHi : nadiReport.shivaNadi.divineDecreeEn}"
            </div>
            <div style={{ fontSize: '12.5px', color: '#059669', fontWeight: 600 }}>
              {isHi
                ? `अनुशंसित ज्योतिर्लिंग तीर्थ: ${nadiReport.shivaNadi.recommendedJyotirlingaHi}`
                : `Recommended Jyotirlinga Pilgrimage: ${nadiReport.shivaNadi.recommendedJyotirlingaEn}`}
            </div>
          </div>

          {/* 14 Agastya Kandams Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
            {nadiReport.agastyaKandams.map((k) => (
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
