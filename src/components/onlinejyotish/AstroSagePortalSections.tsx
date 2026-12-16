import React, { useMemo } from 'react';
import {
  Baby,
  BookOpen,
  Calendar,
  Clock,
  Compass,
  Flame,
  Gem,
  Heart,
  Home,
  Moon,
  Shield,
  Sparkles,
  Star,
  Sun,
} from 'lucide-react';
import { getRollingAstroYearContext } from '../../astro/autoYearRollover';
import { SIGNS } from '../../astro/constants';
import { useLanguage } from '../../i18n/LanguageContext';

const ZODIAC_GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];

interface AstroSagePortalSectionsProps {
  onNavigate: (view: string, sub?: string) => void;
}

export const AstroSagePortalSections: React.FC<AstroSagePortalSectionsProps> = ({
  onNavigate,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const yearCtx = useMemo(() => getRollingAstroYearContext(new Date()), []);
  const yrLabel = yearCtx.activeHeadlineYearsLabel;
  const nextYr = yearCtx.nextYear;

  const navStrip = [
    { label: isHi ? 'होम' : 'Home', onClick: () => onNavigate('home') },
    { label: isHi ? 'मुफ्त कुंडली' : 'Free Kundli', onClick: () => onNavigate('vedic-horoscope') },
    { label: isHi ? 'कुंडली मिलान' : 'Matching', onClick: () => onNavigate('marriage-matching') },
    { label: isHi ? `राशिफल ${yrLabel}` : `Horoscope ${yrLabel}`, onClick: () => onNavigate('daily-rashifal') },
    { label: isHi ? 'पंचांग' : 'Panchang', onClick: () => onNavigate('daily-panchanga') },
    { label: isHi ? `त्यौहार ${nextYr}` : `Festivals ${nextYr}`, onClick: () => onNavigate('festivals') },
    { label: isHi ? 'कैलकुलेटर' : 'Calculators', onClick: () => onNavigate('calculators') },
    { label: isHi ? 'केपी / लाल किताब' : 'KP / Lal Kitab', onClick: () => onNavigate('kp-horoscope') },
    { label: isHi ? 'वास्तु शास्त्र' : 'Vastu Shastra', onClick: () => onNavigate('astro-vastu') },
    { label: isHi ? 'मेदिनी (विश्व)' : 'AV Medini', onClick: () => onNavigate('medini') },
    { label: isHi ? 'प्रो स्टूडियो' : 'Pro Studio', onClick: () => onNavigate('pro-studio') },
  ];

  const muhurtaTiles = [
    { label: isHi ? 'अभिजित मुहूर्त' : 'Abhijit Muhurat', icon: <Clock size={16} />, onClick: () => onNavigate('astrosage-tools', 'muhurta') },
    { label: isHi ? 'दो घटी मुहूर्त' : 'Do Ghati Muhurat', icon: <Compass size={16} />, onClick: () => onNavigate('astrosage-tools', 'muhurta') },
    { label: isHi ? 'गौरी पंचांगम' : 'Gowri Panchangam', icon: <Sun size={16} />, onClick: () => onNavigate('astrosage-tools', 'muhurta') },
    { label: isHi ? 'गुरु/रवि पुष्य योग' : 'Guru/Ravi Pushya', icon: <Star size={16} />, onClick: () => onNavigate('astrosage-tools', 'muhurta') },
    { label: isHi ? 'अमृत/सर्वार्थ सिद्धि' : 'Amrit / Sarvartha Siddhi', icon: <Sparkles size={16} />, onClick: () => onNavigate('astrosage-tools', 'muhurta') },
    { label: isHi ? 'वाहन/संपत्ति मुहूर्त' : 'Vehicle & Property', icon: <Home size={16} />, onClick: () => onNavigate('astrosage-tools', 'muhurta') },
    { label: isHi ? 'गृह प्रवेश / नामकरण' : 'Griha Pravesh / Namkaran', icon: <Baby size={16} />, onClick: () => onNavigate('astrosage-tools', 'muhurta') },
    { label: isHi ? 'गर्भाधान व प्रसव मुहूर्त' : 'Conception & Delivery', icon: <Heart size={16} />, onClick: () => onNavigate('progeny-muhurta') },
    { label: isHi ? 'चौघड़िया / राहु काल' : 'Choghadiya & Rahu Kaal', icon: <Clock size={16} />, onClick: () => onNavigate('daily-panchanga') },
    { label: isHi ? 'पंचक व भद्रा (विष्टि)' : 'Panchak & Bhadra', icon: <Shield size={16} />, onClick: () => onNavigate('astrosage-tools', 'muhurta') },
    { label: isHi ? 'होरा कैलकुलेटर' : 'Hora Calculator', icon: <Sun size={16} />, onClick: () => onNavigate('daily-panchanga') },
    { label: isHi ? 'लग्न सारणी' : 'Lagna Table', icon: <Compass size={16} />, onClick: () => onNavigate('calculations') },
  ];

  const vratCalendarTiles = [
    { label: isHi ? `एकादशी व्रत ${yrLabel}` : `Ekadashi ${yrLabel}`, icon: <Moon size={16} />, onClick: () => onNavigate('festivals') },
    { label: isHi ? `पूर्णिमा / अमावस्या ${nextYr}` : `Purnima / Amavasya ${nextYr}`, icon: <Moon size={16} />, onClick: () => onNavigate('festivals') },
    { label: isHi ? 'प्रदोष / शिवरात्रि' : 'Pradosh & Shivratri', icon: <Flame size={16} />, onClick: () => onNavigate('festivals') },
    { label: isHi ? 'संकष्टी चतुर्थी' : 'Sankashti Chaturthi', icon: <Star size={16} />, onClick: () => onNavigate('festivals') },
    { label: isHi ? `नवरात्रि ${nextYr}` : `Navratri ${nextYr}`, icon: <Sparkles size={16} />, onClick: () => onNavigate('festivals') },
    { label: isHi ? `पंचांग ${yearCtx.currentYear}–${nextYr}` : `Panchangam ${yrLabel}`, icon: <Calendar size={16} />, onClick: () => onNavigate('daily-panchanga') },
    { label: isHi ? 'हिंदी / तमिल / तेलुगु' : 'Regional Calendars', icon: <Calendar size={16} />, onClick: () => onNavigate('astrosage-tools', 'calendars') },
    { label: isHi ? `संक्रांति / दिवाली ${nextYr}` : `Sankranti & Diwali ${nextYr}`, icon: <Sun size={16} />, onClick: () => onNavigate('festivals') },
  ];

  const esotericTiles = [
    { label: isHi ? 'अंकज्योतिष (Numerology)' : 'Numerology', icon: <Sparkles size={16} />, onClick: () => onNavigate('numerology') },
    { label: isHi ? 'मांगलिक व कालसर्प' : 'Manglik & Kalsarpa', icon: <Shield size={16} />, onClick: () => onNavigate('classical-doshas') },
    { label: isHi ? 'शनि साढ़े साती' : 'Saturn Sade Sati', icon: <Moon size={16} />, onClick: () => onNavigate('sade-sati') },
    { label: isHi ? 'रत्न व रुद्राक्ष' : 'Gemstones & Rudraksha', icon: <Gem size={16} />, onClick: () => onNavigate('gemstones') },
    { label: isHi ? 'लाल किताब व उपाय' : 'Lal Kitab & Remedies', icon: <BookOpen size={16} />, onClick: () => onNavigate('lal-kitab') },
    { label: isHi ? 'सामुद्रिक / हस्तरेखा' : 'Palmistry & Samudrika', icon: <Sparkles size={16} />, onClick: () => onNavigate('samudrika-shastra') },
    { label: isHi ? '78 टैरो व वास्तु' : 'Tarot & Astro-Vastu', icon: <Compass size={16} />, onClick: () => onNavigate('astro-vastu') },
    { label: isHi ? 'शिशु नामकरण' : 'Baby Names', icon: <Baby size={16} />, onClick: () => onNavigate('baby-names') },
  ];

  return (
    <div className="av-astrosage-portal">
      {/* 1. AstroSage-Style Clean Category Navigation Strip (Zero Ads / Zero Login / Zero AI) */}
      <nav className="av-as-strip" aria-label="AstroSage-style Category Bar">
        {navStrip.map((n) => (
          <button key={n.label} type="button" className="av-as-strip-btn" onClick={n.onClick}>
            {n.label}
          </button>
        ))}
      </nav>

      {/* 1.5 12-Zodiac Horoscope Grid (AstroSage Style, Auto-Rolling Year) */}
      <section className="card av-as-directory">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
          <h3 className="av-as-dir-title" style={{ margin: 0, borderBottom: 0, paddingBottom: 0 }}>
            {isHi ? `दैनिक व वार्षिक राशिफल (${yrLabel})` : `Horoscope & Rashifal (${yrLabel})`}
          </h3>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigate('daily-rashifal')}>
            {isHi ? 'सभी 12 राशियाँ देखें →' : 'View All 12 Signs →'}
          </button>
        </div>
        <div className="av-as-rashi-grid">
          {SIGNS.map((s, idx) => (
            <button
              key={s.index}
              type="button"
              className="av-as-rashi-card"
              onClick={() => onNavigate('daily-rashifal')}
            >
              <span className="av-as-rashi-glyph" aria-hidden="true">{ZODIAC_GLYPHS[idx]}</span>
              <strong>{isHi ? s.sanskrit : s.name}</strong>
              <span className="muted" style={{ fontSize: '11px' }}>{isHi ? s.name : s.sanskrit}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 2. Auto-Rolling Near-Year & Astronomical Transition Engine Card */}
      <section className="card av-rolling-year-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <span className="badge badge-accent">
              {yearCtx.isNearYearTransition
                ? (isHi ? `नया वर्ष ${nextYr} आगमन (${yearCtx.daysUntilNextYear} दिन शेष)` : `Auto-Rolling Year: ${yrLabel} (${yearCtx.daysUntilNextYear}d to ${nextYr})`)
                : (isHi ? `वार्षिक खगोलीय पंचांग ${yrLabel}` : `Rolling Astro Year ${yrLabel}`)}
            </span>
            <h3 style={{ margin: '6px 0 2px', fontSize: '16px', fontWeight: 800 }}>
              {isHi
                ? `${yearCtx.currentYear}–${nextYr} प्रमुख ग्रह गोचर, संक्रांति व ग्रहण कैलेंडर`
                : `${yearCtx.currentYear}–${nextYr} Automatic Planetary Ingresses, Sankrantis & Eclipses`}
            </h3>
          </div>
          <div style={{ fontSize: '12px', fontWeight: 600 }} className="mono">
            Makar Sankranti {nextYr}: <strong>{yearCtx.makarSankrantiNextYearDmy}</strong> · Mesha Sankranti {nextYr}: <strong>{yearCtx.meshaSankrantiNextYearDmy}</strong>
          </div>
        </div>

        <div className="av-rolling-events-grid">
          {yearCtx.upcomingYearEvents.slice(0, 4).map((ev, i) => (
            <div key={i} className="av-rolling-pill">
              <strong className="mono">{ev.dateDmy}</strong>
              <span>{isHi ? ev.eventHi : ev.eventEn}</span>
            </div>
          ))}
          {yearCtx.upcomingEclipses.slice(0, 2).map((ec, i) => (
            <div key={`ec-${i}`} className="av-rolling-pill is-eclipse">
              <strong className="mono">{ec.dateDmy}</strong>
              <span>{ec.kind} ({ec.signName})</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. AstroSage-Style Categorized Tile Directories */}
      <section className="card av-as-directory">
        <h3 className="av-as-dir-title">{isHi ? `मुहूर्त एवं शुभ समय (${yrLabel})` : `Muhurat & Shubh Timings (${yrLabel})`}</h3>
        <div className="av-as-tile-grid">
          {muhurtaTiles.map((t) => (
            <button key={t.label} type="button" className="av-as-tile" onClick={t.onClick}>
              <span className="av-as-tile-ico">{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="av-as-two-col">
        <section className="card av-as-directory">
          <h3 className="av-as-dir-title">{isHi ? `व्रत, त्यौहार एवं पंचांग (${yrLabel})` : `Vrat, Festivals & Calendars (${yrLabel})`}</h3>
          <div className="av-as-tile-grid is-compact">
            {vratCalendarTiles.map((t) => (
              <button key={t.label} type="button" className="av-as-tile" onClick={t.onClick}>
                <span className="av-as-tile-ico">{t.icon}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="card av-as-directory">
          <h3 className="av-as-dir-title">{isHi ? 'ज्योतिष कैलकुलेटर, रत्न, हस्तरेखा व वास्तु' : 'Calculators, Remedies, Palmistry & Vastu'}</h3>
          <div className="av-as-tile-grid is-compact">
            {esotericTiles.map((t) => (
              <button key={t.label} type="button" className="av-as-tile" onClick={t.onClick}>
                <span className="av-as-tile-ico">{t.icon}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
