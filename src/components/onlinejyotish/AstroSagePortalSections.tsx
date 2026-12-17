import React, { useMemo, useState } from 'react';
import { getRollingAstroYearContext } from '../../astro/autoYearRollover';
import { computeAnnualHinduCalendar } from '../../astro/panchangExtra';
import { formatDateDmy } from '../../astro/time';
import { useLanguage } from '../../i18n/LanguageContext';
import { CartoonAstroIcon, type CartoonIconName } from '../icons/CartoonAstroIcons';

interface AstroSagePortalSectionsProps {
  onNavigate: (view: string, sub?: string) => void;
  hideNavStrip?: boolean;
}

export const AstroSagePortalSections: React.FC<AstroSagePortalSectionsProps> = ({
  onNavigate,
  hideNavStrip = false,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [rightTab, setRightTab] = useState<'festivals' | 'transits' | 'eclipses'>('festivals');

  const yearCtx = useMemo(() => getRollingAstroYearContext(new Date()), []);
  const yrLabel = yearCtx.activeHeadlineYearsLabel;
  const nextYr = yearCtx.nextYear;

  const upcomingFestivals = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const list = [
      ...computeAnnualHinduCalendar(yearCtx.currentYear, 'lahiri'),
      ...computeAnnualHinduCalendar(yearCtx.nextYear, 'lahiri'),
    ].filter((f) => f.date >= todayIso);
    return list.slice(0, 8);
  }, [yearCtx.currentYear, yearCtx.nextYear]);

  const navStrip = [
    { label: isHi ? 'होम' : 'Home', onClick: () => onNavigate('home') },
    { label: isHi ? 'मुफ्त कुंडली' : 'Free Kundli', onClick: () => onNavigate('vedic-horoscope') },
    { label: isHi ? 'कुंडली मिलान' : 'Matching', onClick: () => onNavigate('marriage-matching') },
    { label: isHi ? `राशिफल ${yrLabel}` : `Horoscope ${yrLabel}`, onClick: () => onNavigate('daily-rashifal') },
    { label: isHi ? 'पंचांग' : 'Panchang', onClick: () => onNavigate('daily-panchanga') },
    { label: isHi ? `त्यौहार ${nextYr}` : `Festivals ${nextYr}`, onClick: () => onNavigate('festivals') },
    { label: isHi ? 'मुहूर्त' : 'Muhurat', onClick: () => onNavigate('muhurta', 'vivah') },
    { label: isHi ? 'वास्तु शास्त्र' : 'Vastu Shastra', onClick: () => onNavigate('astro-vastu') },
    { label: isHi ? 'मेदिनी (विश्व)' : 'AV Medini', onClick: () => onNavigate('medini') },
  ];

  const coreServices: Array<{
    label: string;
    icon: CartoonIconName;
    onClick: () => void;
    tone?: 'vastu' | 'medini' | 'pro' | 'match';
  }> = [
    { label: isHi ? 'जन्म कुंडली' : 'Janam Kundli', icon: 'kundli', onClick: () => onNavigate('vedic-horoscope') },
    { label: isHi ? 'कुंडली मिलान' : 'Kundli Matching', icon: 'matching', tone: 'match', onClick: () => onNavigate('marriage-matching') },
    { label: isHi ? 'दैनिक पंचांग' : 'Daily Panchang', icon: 'panchang', onClick: () => onNavigate('daily-panchanga') },
    { label: isHi ? `त्यौहार ${nextYr}` : `Festivals ${nextYr}`, icon: 'festivals', onClick: () => onNavigate('festivals') },
    { label: isHi ? 'वास्तु शास्त्र' : 'Vastu Shastra', icon: 'vastu', tone: 'vastu', onClick: () => onNavigate('astro-vastu') },
    { label: isHi ? 'एवी मेदिनी' : 'AV Medini World', icon: 'medini', tone: 'medini', onClick: () => onNavigate('medini') },
    { label: isHi ? 'जीवन फलादेश' : 'Life Predictions', icon: 'predictions', onClick: () => onNavigate('predictions') },
    { label: isHi ? 'अनुसंधान डेस्क' : 'Workstation F1–F8', icon: 'workstation', tone: 'pro', onClick: () => onNavigate('workstation') },
    { label: isHi ? 'अंकज्योतिष' : 'Numerology', icon: 'numerology', onClick: () => onNavigate('numerology') },
    { label: isHi ? 'शनि साढ़े साती' : 'Sade Sati', icon: 'sade_sati', onClick: () => onNavigate('sade-sati') },
    { label: isHi ? 'मांगलिक / कालसर्प' : 'Manglik & Kalsarpa', icon: 'doshas', tone: 'match', onClick: () => onNavigate('classical-doshas') },
    { label: isHi ? 'लाल किताब' : 'Lal Kitab', icon: 'lal_kitab', onClick: () => onNavigate('lal-kitab') },
    { label: isHi ? 'केपी पद्धति' : 'KP System', icon: 'kp_system', tone: 'pro', onClick: () => onNavigate('kp-horoscope') },
    { label: isHi ? 'संतान मुहूर्त' : 'Baby Muhurta', icon: 'baby_muhurta', tone: 'match', onClick: () => onNavigate('progeny-muhurta') },
    { label: isHi ? 'रत्न व उपाय' : 'Gemstones', icon: 'gemstones', onClick: () => onNavigate('gemstones') },
    { label: isHi ? 'जन्म समय सुधार' : 'Rectification (BTR)', icon: 'btr', tone: 'pro', onClick: () => onNavigate('btr') },
  ];

  // Exact DrikPanchang Muhurat Directory (12 Active Tools)
  const muhurtaTiles: Array<{ label: string; icon: CartoonIconName; onClick: () => void }> = [
    { label: isHi ? 'विवाह मुहूर्त' : 'Vivah Muhurat', icon: 'dhol_shehnai', onClick: () => onNavigate('muhurta', 'vivah') },
    { label: isHi ? 'गृह प्रवेश' : 'Griha Pravesh', icon: 'griha_pravesh', onClick: () => onNavigate('muhurta', 'griha_pravesh') },
    { label: isHi ? 'वाहन क्रय (Vahan)' : 'Vehicle Purchase Dates', icon: 'vahan', onClick: () => onNavigate('muhurta', 'vehicle') },
    { label: isHi ? 'संपत्ति क्रय (Property)' : 'Property Purchase Dates', icon: 'property', onClick: () => onNavigate('muhurta', 'property') },
    { label: isHi ? 'अभिजित मुहूर्त' : 'Abhijit Muhurat', icon: 'deepak', onClick: () => onNavigate('muhurta', 'abhijit') },
    { label: isHi ? 'चौघड़िया मुहूर्त' : 'Choghadiya Muhurat', icon: 'deepak', onClick: () => onNavigate('muhurta', 'choghadiya') },
    { label: isHi ? 'दो घटी मुहूर्त' : 'Do Ghati Muhurat', icon: 'deepak', onClick: () => onNavigate('muhurta', 'do_ghati') },
    { label: isHi ? 'लग्न मुहूर्त' : 'Lagna Muhurat', icon: 'deepak', onClick: () => onNavigate('muhurta', 'lagna') },
    { label: isHi ? 'शुभ होरा (Horai)' : 'Shubha Horai', icon: 'deepak', onClick: () => onNavigate('muhurta', 'hora') },
    { label: isHi ? 'पंचक रहित मुहूर्त' : 'Panchaka Rahita Muhurat', icon: 'deepak', onClick: () => onNavigate('muhurta', 'panchaka_rahita') },
    { label: isHi ? 'जैन पच्चक्खाण' : 'Jain Pachchakkhan', icon: 'jain_pachchakkhan', onClick: () => onNavigate('muhurta', 'jain_pachchakkhan') },
    { label: isHi ? 'पंच पक्षी (Pancha Pakshi)' : 'Pancha Pakshi Activities', icon: 'pancha_pakshi', onClick: () => onNavigate('muhurta', 'pancha_pakshi') },
  ];

  const calendarTiles: Array<{ label: string; icon: CartoonIconName; onClick: () => void }> = [
    { label: isHi ? `एकादशी व्रत ${yrLabel}` : `Ekadashi ${yrLabel}`, icon: 'festivals', onClick: () => onNavigate('festivals') },
    { label: isHi ? `पूर्णिमा / अमावस्या ${nextYr}` : `Purnima / Amavasya`, icon: 'sade_sati', onClick: () => onNavigate('festivals') },
    { label: isHi ? 'प्रदोष / शिवरात्रि' : 'Pradosh & Shivratri', icon: 'deepak', onClick: () => onNavigate('festivals') },
    { label: isHi ? `नवरात्रि ${nextYr}` : `Navratri ${nextYr}`, icon: 'jain_pachchakkhan', onClick: () => onNavigate('festivals') },
    { label: isHi ? `पंचांग ${yrLabel}` : `Panchangam ${yrLabel}`, icon: 'panchang', onClick: () => onNavigate('daily-panchanga') },
    { label: isHi ? 'क्षेत्रीय कैलेंडर' : 'Regional Calendars', icon: 'calendars', onClick: () => onNavigate('daily-panchanga') },
    { label: isHi ? 'हस्तरेखा शास्त्र' : 'Palmistry', icon: 'palmistry', onClick: () => onNavigate('samudrika-shastra') },
    { label: isHi ? 'शिशु नामकरण' : 'Baby Names', icon: 'baby_muhurta', onClick: () => onNavigate('baby-names') },
  ];

  return (
    <div className="av-astrosage-portal">
      {!hideNavStrip && (
        <nav className="av-as-strip" aria-label="Drik Category Bar">
          {navStrip.map((n) => (
            <button key={n.label} type="button" className="av-as-strip-btn" onClick={n.onClick}>
              {n.label}
            </button>
          ))}
        </nav>
      )}

      {/* 65% Services Grid + 35% Drik Almanac */}
      <div className="av-as-main-split">
        <section className="card av-as-directory">
          <div className="av-as-dir-header">
            <h3 className="av-as-dir-title">
              {isHi ? 'ज्योतिष, वास्तु एवं मेदिनी सेवाएँ' : 'Astrology, Vastu & Medini Services'}
            </h3>
            <span className="badge badge-accent">{yrLabel}</span>
          </div>
          <div className="av-as-service-grid">
            {coreServices.map((s) => (
              <button
                key={s.label}
                type="button"
                className={`av-as-service-card ${s.tone ? `is-tone-${s.tone}` : ''}`}
                onClick={s.onClick}
              >
                <span className="av-as-service-cartoon">
                  <CartoonAstroIcon name={s.icon} size={38} />
                </span>
                <span className="av-as-service-lbl">{s.label}</span>
              </button>
            ))}
          </div>
        </section>

        <aside className="card av-as-directory av-as-sidebox">
          <div className="av-as-sidebox-tabs">
            <button
              type="button"
              className={rightTab === 'festivals' ? 'is-on' : ''}
              onClick={() => setRightTab('festivals')}
            >
              {isHi ? `त्यौहार ${yrLabel}` : `Festivals`}
            </button>
            <button
              type="button"
              className={rightTab === 'transits' ? 'is-on' : ''}
              onClick={() => setRightTab('transits')}
            >
              {isHi ? `गोचर ${nextYr}` : `Transits ${nextYr}`}
            </button>
            <button
              type="button"
              className={rightTab === 'eclipses' ? 'is-on' : ''}
              onClick={() => setRightTab('eclipses')}
            >
              {isHi ? 'ग्रहण' : 'Eclipses'}
            </button>
          </div>

          <div className="av-as-sidebox-meta">
            <span>
              {yearCtx.isNearYearTransition
                ? (isHi ? `नया वर्ष ${nextYr} (${yearCtx.daysUntilNextYear} दिन शेष)` : `Rolling to ${nextYr} (${yearCtx.daysUntilNextYear}d left)`)
                : `Year ${yrLabel}`}
            </span>
            <span className="mono">Makar: {yearCtx.makarSankrantiNextYearDmy}</span>
          </div>

          <ul className="av-as-sidebox-list">
            {rightTab === 'festivals' && upcomingFestivals.map((f, i) => (
              <li key={i} onClick={() => onNavigate('festivals')}>
                <strong>{isHi ? f.nameHi : f.nameEn}</strong>
                <span className="mono">{formatDateDmy(f.date)}</span>
              </li>
            ))}
            {rightTab === 'transits' && yearCtx.upcomingYearEvents.slice(0, 8).map((ev, i) => (
              <li key={i} onClick={() => onNavigate('transit-calendar')}>
                <strong>{isHi ? ev.eventHi : ev.eventEn}</strong>
                <span className="mono">{ev.dateDmy}</span>
              </li>
            ))}
            {rightTab === 'eclipses' && yearCtx.upcomingEclipses.slice(0, 8).map((ec, i) => (
              <li key={i} onClick={() => onNavigate('medini')}>
                <strong>{ec.kind} ({ec.signName})</strong>
                <span className="mono">{ec.dateDmy}</span>
              </li>
            ))}
          </ul>

          <button type="button" className="av-as-orange-btn" onClick={() => onNavigate('festivals')}>
            {isHi ? `सभी त्यौहार व पंचांग ${nextYr} →` : `View Full ${nextYr} Calendar →`}
          </button>
        </aside>
      </div>

      {/* Bottom 2-Col Directories: Drik Muhurat (12) + Vrat & Calendars */}
      <div className="av-as-two-col">
        <section className="card av-as-directory av-drik-dir-box">
          <div className="av-as-dir-header">
            <h3 className="av-as-dir-title">{isHi ? `मुहूर्त एवं शुभ समय (${yrLabel})` : `Muhurat & Shubh Timings (${yrLabel})`}</h3>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigate('muhurta', 'vivah')}>
              {isHi ? 'सभी 12 खोलें →' : 'Open Hub →'}
            </button>
          </div>
          <div className="av-as-tile-grid is-compact">
            {muhurtaTiles.map((t) => (
              <button key={t.label} type="button" className="av-as-tile av-drik-cartoon-tile" onClick={t.onClick}>
                <CartoonAstroIcon name={t.icon} size={30} />
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="card av-as-directory av-drik-dir-box">
          <h3 className="av-as-dir-title">{isHi ? `व्रत, कैलेंडर एवं सामुद्रिक (${yrLabel})` : `Vrat, Calendars & Holistic (${yrLabel})`}</h3>
          <div className="av-as-tile-grid is-compact">
            {calendarTiles.map((t) => (
              <button key={t.label} type="button" className="av-as-tile av-drik-cartoon-tile" onClick={t.onClick}>
                <CartoonAstroIcon name={t.icon} size={30} />
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
