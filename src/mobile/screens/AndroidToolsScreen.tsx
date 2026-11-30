import React, { useState } from 'react';
import { Activity, CalendarDays, Calculator, Compass, Gem, Heart, Layers, MoonStar, Orbit, Sparkles, Star, Sun, Users, WandSparkles, Wrench, Clock3, BookOpen } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

interface AndroidToolsScreenProps { onNavigate: (view: string, sub?: string) => void; }

type ToolItem = { titleHi: string; titleEn: string; detailHi: string; detailEn: string; view: string; sub?: string; icon: LucideIcon; tone: string };
type ToolGroup = { titleHi: string; titleEn: string; items: ToolItem[] };

const groups: ToolGroup[] = [
  { titleHi: 'दैनिक ज्योतिष', titleEn: 'Daily Astrology', items: [
    { titleHi: 'आज का पंचांग', titleEn: 'Daily Panchang', detailHi: 'तिथि, नक्षत्र, योग, करण और सूर्योदय', detailEn: 'Tithi, nakshatra, yoga, karana and sunrise', view: 'daily-panchanga', icon: CalendarDays, tone: 'saffron' },
    { titleHi: 'पर्व एवं त्योहार', titleEn: 'Festivals', detailHi: 'हिंदू पर्व और व्रत कैलेंडर', detailEn: 'Hindu festivals and vrat calendar', view: 'festivals', icon: Sun, tone: 'coral' },
    { titleHi: 'चौघड़िया', titleEn: 'Choghadiya', detailHi: 'शुभ-अशुभ समय सारणी', detailEn: 'Auspicious and inauspicious time slots', view: 'tools', sub: 'choghadiya', icon: Clock3, tone: 'teal' },
    { titleHi: 'आज का गोचर', titleEn: 'Today’s Transits', detailHi: 'ग्रहों की वर्तमान स्थिति और प्रभाव', detailEn: 'Current planetary positions and effects', view: 'tools', sub: 'transit-today', icon: Orbit, tone: 'violet' },
  ]},
  { titleHi: 'कुंडली गणना', titleEn: 'Chart Calculations', items: [
    { titleHi: 'अष्टकवर्ग', titleEn: 'Ashtakavarga', detailHi: 'भिन्नाष्टकवर्ग और सर्वाष्टकवर्ग', detailEn: 'Bhinnashtakavarga and Sarvashtakavarga', view: 'tools', sub: 'ashtakavarga', icon: Layers, tone: 'teal' },
    { titleHi: 'षड्बल', titleEn: 'Shadbala', detailHi: 'ग्रहों के छह प्रकार के बल', detailEn: 'Six-fold planetary strength', view: 'tools', sub: 'shadbala', icon: Activity, tone: 'saffron' },
    { titleHi: 'ग्रह स्थिति', titleEn: 'Planetary Positions', detailHi: 'डिग्री, नक्षत्र, भाव और दृष्टि', detailEn: 'Degrees, nakshatra, houses and aspects', view: 'planetary-details', icon: Star, tone: 'violet' },
    { titleHi: 'गणना विवरण', titleEn: 'Calculation Details', detailHi: 'कुंडली के गणितीय विवरण', detailEn: 'Detailed chart calculations', view: 'calculations', icon: Calculator, tone: 'coral' },
  ]},
  { titleHi: 'विशेष ज्योतिषीय टूल्स', titleEn: 'Special Astrology Tools', items: [
    { titleHi: 'साढ़ेसाती', titleEn: 'Sade Sati', detailHi: 'शनि की साढ़ेसाती और ढैय्या', detailEn: 'Saturn’s Sade Sati and Dhaiya', view: 'sade-sati', icon: MoonStar, tone: 'violet' },
    { titleHi: 'रत्न एवं रुद्राक्ष', titleEn: 'Gemstones & Rudraksha', detailHi: 'जन्म कुंडली आधारित सुझाव', detailEn: 'Chart-based recommendations', view: 'tools', sub: 'gemstones', icon: Gem, tone: 'teal' },
    { titleHi: 'शिशु नामकरण', titleEn: 'Baby Names', detailHi: 'नक्षत्र से नामाक्षर', detailEn: 'Naming syllables from nakshatra', view: 'tools', sub: 'baby-names', icon: Heart, tone: 'coral' },
    { titleHi: 'जैमिनी ज्योतिष', titleEn: 'Jaimini Astrology', detailHi: 'जैमिनी पद्धति का विश्लेषण', detailEn: 'Jaimini system analysis', view: 'jaimini', icon: Sparkles, tone: 'saffron' },
    { titleHi: 'सर्वतोभद्र चक्र', titleEn: 'Sarvatobhadra Chakra', detailHi: 'नक्षत्र आधारित चक्र', detailEn: 'Nakshatra-based chakra', view: 'sarvatobhadra', icon: Compass, tone: 'teal' },
    { titleHi: 'लाल किताब', titleEn: 'Lal Kitab', detailHi: 'लाल किताब के सिद्धांत', detailEn: 'Lal Kitab principles', view: 'lal-kitab', icon: BookOpen, tone: 'coral' },
    { titleHi: 'उपाय एवं परामर्श', titleEn: 'Remedies', detailHi: 'पारंपरिक उपाय और मार्गदर्शन', detailEn: 'Traditional remedies and guidance', view: 'holistic-remedies', icon: WandSparkles, tone: 'violet' },
    { titleHi: 'प्रश्न मार्ग', titleEn: 'Prashna Marga', detailHi: 'प्रश्न कुंडली विश्लेषण', detailEn: 'Horary chart analysis', view: 'prasna-marga', icon: Compass, tone: 'saffron' },
    { titleHi: 'बीज-क्षेत्र स्फुट', titleEn: 'Beeja-Kshetra', detailHi: 'संतान संबंधी पारंपरिक गणना', detailEn: 'Traditional progeny calculations', view: 'beeja-kshetra', icon: Sparkles, tone: 'teal' },
  ]},
  { titleHi: 'समय एवं मिलान', titleEn: 'Timing & Matching', items: [
    { titleHi: 'दशा विश्लेषण', titleEn: 'Dasha Analysis', detailHi: 'विभिन्न दशा प्रणालियाँ', detailEn: 'Multiple dasha systems', view: 'multi-dasha', icon: Clock3, tone: 'saffron' },
    { titleHi: 'गोचर चक्र', titleEn: 'Transit Wheel', detailHi: 'जन्म और गोचर ग्रहों की तुलना', detailEn: 'Compare natal and transit planets', view: 'dual-transit', icon: Orbit, tone: 'violet' },
    { titleHi: 'गोचर कैलेंडर', titleEn: 'Transit Calendar', detailHi: 'आगामी ग्रह परिवर्तन', detailEn: 'Upcoming planetary changes', view: 'transit-calendar', icon: CalendarDays, tone: 'teal' },
    { titleHi: 'कुंडली मिलान', titleEn: 'Kundali Matching', detailHi: 'अष्टकूट और अन्य मिलान', detailEn: 'Ashtakoota and other matching methods', view: 'marriage-matching', sub: 'ashtakoota', icon: Users, tone: 'coral' },
    { titleHi: 'विशेष कैलकुलेटर', titleEn: 'Special Calculators', detailHi: 'विभिन्न जीवन विषयक कैलकुलेटर', detailEn: 'Calculators for different life topics', view: 'fortune-calculators', icon: Calculator, tone: 'saffron' },
  ]},
];

export const AndroidToolsScreen: React.FC<AndroidToolsScreenProps> = ({ onNavigate }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [activeGroup, setActiveGroup] = useState(0);
  const selectedGroup = groups[activeGroup];
  return (
    <main className="av-android-tools">
      <header className="av-android-tools-hero">
        <span className="av-android-tools-kicker"><Wrench size={13} /> {isHi ? 'AV ASTRO VIBE · सुविधा केंद्र' : 'AV ASTRO VIBE · FEATURE CENTRE'}</span>
        <h1>{isHi ? 'ज्योतिषीय टूल्स' : 'Astrology Tools'}</h1>
        <p>{isHi ? 'अपनी जरूरत की सुविधा चुनें। हर कार्ड सीधे संबंधित टूल खोलेगा।' : 'Choose a feature. Each card opens its dedicated tool.'}</p>
        <div className="av-android-tools-hero-stats"><span><Sparkles size={14} /> {isHi ? 'वैदिक ज्योतिष' : 'Vedic Astrology'}</span><span><Layers size={14} /> {groups.reduce((n, g) => n + g.items.length, 0)} {isHi ? 'सुविधाएँ' : 'Features'}</span></div>
      </header>
      <div className="av-android-tools-tabs" role="tablist" aria-label={isHi ? 'टूल श्रेणी' : 'Tool categories'}>
        {groups.map((group, index) => <button key={group.titleEn} type="button" role="tab" aria-selected={activeGroup === index} className={activeGroup === index ? 'is-active' : ''} onClick={() => setActiveGroup(index)}>{isHi ? group.titleHi : group.titleEn}</button>)}
      </div>
      <section className="av-android-tools-section" key={selectedGroup.titleEn}>
        <div className="av-android-tools-section-heading"><h2>{isHi ? selectedGroup.titleHi : selectedGroup.titleEn}</h2><span>{selectedGroup.items.length}</span></div>
        <div className="av-android-tools-grid">
          {selectedGroup.items.map((item) => {
            const Icon = item.icon;
            return <button key={item.view + (item.sub || '') + item.titleEn} type="button" className={`av-android-tool-card tone-${item.tone}`} onClick={() => onNavigate(item.view, item.sub)}>
              <span className="av-android-tool-icon"><Icon size={20} /></span>
              <strong>{isHi ? item.titleHi : item.titleEn}</strong>
              <small>{isHi ? item.detailHi : item.detailEn}</small>
              <span className="av-android-tool-arrow">↗</span>
            </button>;
          })}
        </div>
      </section>
    </main>
  );
};
